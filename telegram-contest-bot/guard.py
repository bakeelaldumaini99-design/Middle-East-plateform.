"""🛡️ وحدة الحماية: مكافحة الانقلاب والتخريب، حماية هوية القناة، تنظيف مجموعة النقاش،
التحقق من الأعضاء الجدد، إحصاء تفاعلات كل منشور، وتقارير يومية."""
import asyncio
import functools
import html
import logging
import os
import re
import time
from collections import defaultdict, deque
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

from aiogram import Bot, F, Router
from aiogram.exceptions import TelegramAPIError
from aiogram.filters import Command, CommandObject
from aiogram.types import (BufferedInputFile, CallbackQuery, ChatMemberUpdated, ChatPermissions,
                           InlineKeyboardButton, InlineKeyboardMarkup, Message, MessageReactionCountUpdated)

import config
import contest
import state as S

log = logging.getLogger("guard")
router = Router(name="guard")

ADMIN_ST = {"administrator", "creator"}
NO_RIGHTS = dict(
    is_anonymous=False, can_manage_chat=False, can_post_messages=False, can_edit_messages=False,
    can_delete_messages=False, can_manage_video_chats=False, can_restrict_members=False,
    can_promote_members=False, can_change_info=False, can_invite_users=False, can_pin_messages=False,
    can_post_stories=False, can_edit_stories=False, can_delete_stories=False,
)
# صلاحيات /promote — لا تشمل أبداً «إضافة مشرفين» ولا «تغيير معلومات القناة» (منع الانقلاب)
PRESETS = {
    "post": dict(can_post_messages=True, can_invite_users=True),
    "full": dict(can_post_messages=True, can_edit_messages=True, can_delete_messages=True,
                 can_invite_users=True, can_manage_video_chats=True, can_post_stories=True),
    "group": dict(can_delete_messages=True, can_restrict_members=True, can_pin_messages=True,
                  can_invite_users=True),
}
OPEN_PERMS = ChatPermissions(
    can_send_messages=True, can_send_audios=True, can_send_documents=True, can_send_photos=True,
    can_send_videos=True, can_send_video_notes=True, can_send_voice_notes=True, can_send_polls=True,
    can_send_other_messages=True, can_add_web_page_previews=True, can_invite_users=True,
)
MUTED = ChatPermissions(can_send_messages=False)

URL_RE = re.compile(
    r"(?:https?://|www\.)\S+|(?:t(?:elegram)?\.me|telegram\.dog)/\S+|tg://\S+"
    r"|\b[\w-]{2,}\.(?:com|net|org|io|me|ly|gg|xyz|info|site|online|store|shop|app|link|top|club|live|ru|sa|ae|cc|tk)\b",
    re.I,
)

_flood: dict = defaultdict(deque)
_nuke: dict = defaultdict(deque)
_admin_cache: dict = {}


# ============================ أدوات ============================
def esc(s):
    return html.escape(str(s or ""))


def who(u):
    if not u:
        return "؟"
    n = esc(u.full_name or u.username or u.id)
    return f"<a href=\"tg://user?id={u.id}\">{n}</a> (<code>{u.id}</code>)"


def fmt_dt(ts):
    return datetime.fromtimestamp(ts, ZoneInfo(S.cfg.timezone)).strftime("%m-%d %H:%M")


def is_channel(chat):
    return chat.id == S.channel_id or contest.chat_matches(chat, S.cfg.channel)


def is_discussion(chat):
    return S.cfg.discussion_chat is not None and chat.id == S.cfg.discussion_chat


async def on(name: str) -> bool:
    v = await S.db.get("tg_" + name)
    return S.cfg.toggles.get(name, False) if v is None else v == "1"


def alert_targets():
    """المشرفون في ADMIN_IDS، ومالك القناة دائماً (حتى لو نُسي ضبط ADMIN_IDS)."""
    t = set(S.cfg.admins)
    if S.owner_id:
        t.add(S.owner_id)
    return t


async def alert(bot: Bot, text: str):
    for a in alert_targets():
        try:
            await bot.send_message(a, text, disable_web_page_preview=True)
        except TelegramAPIError:
            pass


async def is_chat_admin(bot: Bot, chat_id: int, uid: int) -> bool:
    if trusted(uid):
        return True
    ts, ids = _admin_cache.get(chat_id, (0, set()))
    if time.time() - ts > 600:
        try:
            ids = {m.user.id for m in await bot.get_chat_administrators(chat_id)}
        except TelegramAPIError:
            ids = set()
        _admin_cache[chat_id] = (time.time(), ids)
    return uid in ids


async def demote(bot: Bot, chat_id, uid) -> bool:
    try:
        await bot.promote_chat_member(chat_id, uid, **NO_RIGHTS)
        _admin_cache.pop(chat_id, None)
        return True
    except TelegramAPIError as e:
        log.warning("demote %s in %s failed: %s", uid, chat_id, e)
        return False


async def delete_later(bot: Bot, chat_id, msg_id, delay=15):
    await asyncio.sleep(delay)
    try:
        await bot.delete_message(chat_id, msg_id)
    except TelegramAPIError:
        pass


async def whitelist() -> set:
    items = set(S.cfg.whitelist) | set(await S.db.list_items("whitelist"))
    if S.channel_username:
        items.add(S.channel_username.lower())
    return items


# ============================ كشف المخالفات (دوال نقية قابلة للاختبار) ============================
def _norm(link: str) -> str:
    """يحوّل الرابط إلى نطاق أو يوزر للمقارنة مع القائمة البيضاء."""
    l = link.lower().strip().rstrip(".,!?)»\"'")
    l = re.sub(r"^(https?://|tg://)", "", l)
    l = l.removeprefix("www.")
    m = re.match(r"(?:t(?:elegram)?\.me|telegram\.dog)/(?:s/)?([\w+]+)", l)
    if m:
        return m.group(1)
    return l.split("/")[0]


def find_links(text: str, entities=None) -> list[str]:
    text = text or ""
    out = [m.group(0) for m in URL_RE.finditer(text)]
    for e in entities or []:
        if e.type == "text_link" and e.url:
            out.append(e.url)
        elif e.type == "url":
            out.append(text[e.offset:e.offset + e.length])
    return out


def bad_links(text, entities, allowed: set) -> list[str]:
    bad = []
    for l in find_links(text, entities):
        n = _norm(l)
        if n in allowed or any(n.endswith("." + a) for a in allowed):
            continue
        bad.append(n)
    return bad


def bad_words(text, words) -> list[str]:
    t = (text or "").lower()
    return [w for w in words if w and w.lower() in t]


def flood_hit(uid, chat_id, now=None) -> bool:
    now = now or time.time()
    q = _flood[(chat_id, uid)]
    q.append(now)
    while q and now - q[0] > S.cfg.flood_seconds:
        q.popleft()
    return len(q) > S.cfg.flood_msgs


def nuke_hit(actor_id, now=None) -> bool:
    now = now or time.time()
    q = _nuke[actor_id]
    q.append(now)
    while q and now - q[0] > S.cfg.nuke_window:
        q.popleft()
    return len(q) > S.cfg.nuke_limit


# ============================ /id: معرفة الأرقام اللازمة للإعداد ============================
@router.message(Command("id"))
async def cmd_id(m: Message, bot: Bot):
    """في الخاص: يعطي رقمك. في المجموعة (للمشرفين): يعطي رقم المجموعة لوضعه في DISCUSSION_CHAT_ID."""
    if m.chat.type == "private":
        return await m.answer(f"🆔 رقمك: <code>{m.from_user.id}</code>\nضعه في <code>ADMIN_IDS</code>.")
    if not m.from_user or not await is_chat_admin(bot, m.chat.id, m.from_user.id):
        return
    r = await m.answer(f"🆔 رقم هذه المجموعة: <code>{m.chat.id}</code>\nضعه في <code>DISCUSSION_CHAT_ID</code>.")
    asyncio.create_task(delete_later(bot, m.chat.id, r.message_id, 60))


# ============================ مجموعة النقاش ============================
async def punish(bot: Bot, m: Message, reason: str):
    chat, u = m.chat.id, m.from_user
    try:
        await m.delete()
    except TelegramAPIError:
        pass
    strikes = await S.db.add_strike(chat, u.id)
    await S.db.log_security("spam_deleted", u.id, None, reason)
    action = ""
    try:
        if strikes >= S.cfg.strikes_ban:
            await bot.ban_chat_member(chat, u.id)
            action = "⛔ حُظر نهائياً"
            await S.db.log_security("user_banned", None, u.id, reason)
        elif strikes >= S.cfg.strikes_mute:
            until = datetime.now() + timedelta(minutes=S.cfg.mute_minutes)
            await bot.restrict_chat_member(chat, u.id, MUTED, until_date=until)
            action = f"🔇 كُتم {S.cfg.mute_minutes // 60} ساعة"
    except TelegramAPIError as e:
        log.warning("punish failed: %s", e)
    warn = await bot.send_message(
        chat, f"🌑 حذف الظل رسالة {who(u)}\nالسبب: {reason} — مخالفة {strikes}/{S.cfg.strikes_ban} {action}")
    asyncio.create_task(delete_later(bot, chat, warn.message_id))


async def check_message(bot: Bot, m: Message) -> str | None:
    """يرجع سبب المخالفة أو None."""
    text = m.text or m.caption or ""
    ents = (m.entities or []) + (m.caption_entities or [])
    if await on("forwards") and m.forward_origin:
        origin_chat = getattr(m.forward_origin, "chat", None) or getattr(m.forward_origin, "sender_chat", None)
        if not (origin_chat and origin_chat.id == S.channel_id):
            return "إعادة توجيه"
    if await on("links") and bad_links(text, ents, await whitelist()):
        return "رابط غير مسموح"
    if await on("words") and bad_words(text, await S.db.list_items("words")):
        return "كلمة محظورة"
    if await on("flood") and flood_hit(m.from_user.id, m.chat.id):
        return "إغراق/تكرار"
    return None


@router.message(F.chat.type.in_({"group", "supergroup"}))
async def on_group_message(m: Message, bot: Bot):
    if not is_discussion(m.chat):
        return
    # رسائل الخدمة: دخل/غادر + منع إضافة البوتات
    if m.new_chat_members or m.left_chat_member:
        for nu in m.new_chat_members or []:
            if nu.is_bot and nu.id != S.bot_id and not await is_chat_admin(bot, m.chat.id, m.from_user.id):
                try:
                    await bot.ban_chat_member(m.chat.id, nu.id)
                    await S.db.log_security("bot_kicked", m.from_user.id, nu.id, nu.username or "")
                    await alert(bot, f"🤖 طُرد بوت <b>@{esc(nu.username)}</b> أضافه {who(m.from_user)} للمجموعة.")
                except TelegramAPIError:
                    pass
        if await on("service"):
            try:
                await m.delete()
            except TelegramAPIError:
                pass
        return
    # منشور القناة المُعاد تلقائياً: نربطه لعدّ التعليقات
    if m.is_automatic_forward:
        pid = getattr(m.forward_origin, "message_id", None)
        if pid:
            await S.db.map_thread(m.message_id, pid)
        return
    # رسائل باسم قناة أخرى (أسلوب شائع للإعلانات)
    if m.sender_chat:
        if m.sender_chat.id in (m.chat.id, S.channel_id):
            return
        try:
            await m.delete()
            await bot.ban_chat_sender_chat(m.chat.id, m.sender_chat.id)
            await S.db.log_security("channel_banned", None, m.sender_chat.id, m.sender_chat.title or "")
        except TelegramAPIError:
            pass
        return
    u = m.from_user
    if not u or u.is_bot:
        return
    if not await is_chat_admin(bot, m.chat.id, u.id):
        reason = await check_message(bot, m)
        if reason:
            return await punish(bot, m, reason)
    # رسالة نظيفة: تعليق على منشور؟
    thread = m.message_thread_id or (m.reply_to_message.message_id if m.reply_to_message else None)
    if thread:
        await S.db.add_comment(thread)
    await contest.award_comment(m)


async def captcha_on_join(ev: ChatMemberUpdated, bot: Bot):
    old, new = ev.old_chat_member.status, ev.new_chat_member.status
    user = ev.new_chat_member.user
    if new != "member" or old not in ("left", "kicked") or user.is_bot or not await on("captcha"):
        return
    if await is_chat_admin(bot, ev.chat.id, user.id):
        return
    try:
        await bot.restrict_chat_member(ev.chat.id, user.id, MUTED)
        kb = InlineKeyboardMarkup(inline_keyboard=[[
            InlineKeyboardButton(text="✋ لست روبوتاً", callback_data=f"cap:{user.id}")]])
        msg = await bot.send_message(
            ev.chat.id, f"🌑 {who(user)}، الظل لا يثق بالغرباء.\nاضغط الزر خلال {S.cfg.captcha_seconds} ثانية وإلا طُردت.",
            reply_markup=kb)
        await S.db.add_captcha(ev.chat.id, user.id, msg.message_id, int(time.time()) + S.cfg.captcha_seconds)
    except TelegramAPIError as e:
        log.warning("captcha failed: %s", e)


@router.callback_query(F.data.startswith("cap:"))
async def cb_captcha(q: CallbackQuery, bot: Bot):
    uid = int(q.data.split(":")[1])
    if q.from_user.id != uid:
        return await q.answer("هذا الزر ليس لك 👁️", show_alert=True)
    row = await S.db.pop_captcha(q.message.chat.id, uid)
    if not row:
        return await q.answer("انتهت المهلة.", show_alert=True)
    try:
        chat = await bot.get_chat(q.message.chat.id)
        await bot.restrict_chat_member(q.message.chat.id, uid, chat.permissions or OPEN_PERMS)
        await q.message.delete()
    except TelegramAPIError:
        pass
    await q.answer("✅ مرحباً بك. الظل يراقب... التزم بالقواعد.", show_alert=True)


async def expire_captchas(bot: Bot):
    for r in await S.db.expired_captchas():
        await S.db.pop_captcha(r["chat_id"], r["user_id"])
        try:
            await bot.ban_chat_member(r["chat_id"], r["user_id"])
            await bot.unban_chat_member(r["chat_id"], r["user_id"], only_if_banned=True)
            await bot.delete_message(r["chat_id"], r["msg_id"])
        except TelegramAPIError:
            pass
        await S.db.log_security("captcha_kick", None, r["user_id"], "")


# ============================ مراقبة المشرفين (ضد الانقلاب والتخريب) ============================
def trusted(uid) -> bool:
    return uid in S.cfg.admins or uid == S.bot_id or (S.owner_id is not None and uid == S.owner_id)


async def admin_watch(ev: ChatMemberUpdated, bot: Bot):
    old, new = ev.old_chat_member.status, ev.new_chat_member.status
    actor, target = ev.from_user, ev.new_chat_member.user
    where = "القناة" if is_channel(ev.chat) else "المجموعة"
    defend = await on("autodefense")

    if new == "creator" and old != "creator" and target.id not in S.cfg.admins:
        S.owner_id = None  # المالك تغيّر: لا نثق بالمالك الجديد تلقائياً
        await S.db.log_security("ownership_change", actor.id, target.id, where)
        await alert(bot, f"🚨🚨 <b>تغيّرت ملكية {where}!</b>\nالمالك الجديد: {who(target)}\n"
                         "إن لم تكن أنت من فعلها فحسابك مخترق: غيّر كلمة السر وفعّل التحقق بخطوتين فوراً.")
        return

    if new == "administrator" and old not in ADMIN_ST:
        await S.db.log_security("admin_added", actor.id, target.id, where)
        _admin_cache.pop(ev.chat.id, None)
        if trusted(actor.id):
            if actor.id != S.bot_id:
                await alert(bot, f"ℹ️ أُضيف مشرف في {where}: {who(target)} بواسطة {who(actor)}.")
            return
        txt = f"🚨 <b>محاولة انقلاب؟</b> {who(actor)} رقّى {who(target)} مشرفاً في {where}."
        if defend:
            t_ok = await demote(bot, ev.chat.id, target.id)
            a_ok = await demote(bot, ev.chat.id, actor.id)
            txt += f"\n🛡️ عزل المشرف الجديد: {'✅' if t_ok else '❌'} | عزل الفاعل: {'✅' if a_ok else '❌ (رقّاه المالك مباشرة)'}"
        await alert(bot, txt)
        return

    if old in ADMIN_ST and new not in ADMIN_ST:
        await S.db.log_security("admin_removed", actor.id, target.id, where)
        await S.db.del_promoted(target.id)
        _admin_cache.pop(ev.chat.id, None)
        if trusted(actor.id) or actor.id == target.id:
            return
        txt = f"🚨 <b>انقلاب!</b> {who(actor)} أزال إشراف {who(target)} في {where}."
        if defend:
            ok = await demote(bot, ev.chat.id, actor.id)
            txt += f"\n🛡️ عزل الفاعل: {'✅' if ok else '❌ (رقّاه المالك مباشرة — اعزله يدوياً)'}"
        await alert(bot, txt)
        return

    if old == "administrator" and new == "administrator" and not trusted(actor.id) and actor.id != target.id:
        await S.db.log_security("admin_rights_changed", actor.id, target.id, where)
        await alert(bot, f"⚠️ {who(actor)} غيّر صلاحيات {who(target)} في {where}.")
        return

    if new == "kicked" and not trusted(actor.id) and actor.id != target.id:
        if nuke_hit(actor.id):
            await S.db.log_security("nuke_detected", actor.id, None, where)
            txt = f"🚨 <b>تخريب!</b> {who(actor)} يطرد الأعضاء بسرعة ({S.cfg.nuke_limit}+ خلال {S.cfg.nuke_window} ثانية) في {where}."
            if defend:
                ok = await demote(bot, ev.chat.id, actor.id)
                txt += f"\n🛡️ عزله: {'✅' if ok else '❌'}"
            await alert(bot, txt)
            _nuke.pop(actor.id, None)


@router.my_chat_member()
async def on_my_status(ev: ChatMemberUpdated, bot: Bot):
    if not (is_channel(ev.chat) or is_discussion(ev.chat)):
        return
    new = ev.new_chat_member
    where = "القناة" if is_channel(ev.chat) else "المجموعة"
    if new.status != "administrator":
        await S.db.log_security("bot_removed", ev.from_user.id, S.bot_id, where)
        await alert(bot, f"🚨🚨 <b>الظل فقد الإشراف في {where}!</b> الفاعل: {who(ev.from_user)}\n"
                         "الحماية متوقفة هناك. إن لم تكن أنت فهذا مؤشر انقلاب: راجع المشرفين فوراً.")
    elif not trusted(ev.from_user.id) and ev.old_chat_member.status == "administrator":
        await S.db.log_security("bot_rights_changed", ev.from_user.id, S.bot_id, where)
        await alert(bot, f"⚠️ {who(ev.from_user)} غيّر صلاحيات الظل في {where}.")


async def member_watch(ev: ChatMemberUpdated, bot: Bot):
    old, new = ev.old_chat_member.status, ev.new_chat_member.status
    if ev.new_chat_member.user.is_bot:
        return
    was_in = old in contest.MEMBER or (old == "restricted" and getattr(ev.old_chat_member, "is_member", False))
    now_in = new in contest.MEMBER or (new == "restricted" and getattr(ev.new_chat_member, "is_member", False))
    if was_in == now_in:
        return
    await S.db.member_event(ev.new_chat_member.user.id, "join" if now_in else "leave", bool(ev.invite_link))
    if now_in:
        now = int(time.time())
        joins = await S.db.count_events("join", now - 600)
        last = int(await S.db.get("spike_alert_ts", "0"))
        if joins > S.cfg.spike_joins and now - last > 3600:
            await S.db.set("spike_alert_ts", now)
            await S.db.log_security("join_spike", None, None, str(joins))
            await alert(bot, f"⚠️ <b>انضمام غير طبيعي:</b> {joins} عضو خلال 10 دقائق.\n"
                             "قد يكون هجوم حسابات وهمية أو إعلاناً ناجحاً. راجع /stats.")


@router.chat_member()
async def on_chat_member(ev: ChatMemberUpdated, bot: Bot):
    if is_channel(ev.chat):
        await admin_watch(ev, bot)
        await member_watch(ev, bot)
        await contest.track_referral(ev, bot)
    elif is_discussion(ev.chat):
        await admin_watch(ev, bot)
        await captcha_on_join(ev, bot)


# ============================ منشورات القناة وهويتها ============================
def _protected_photo_path():
    return os.path.join(os.path.dirname(os.path.abspath(S.cfg.db_path)), "protected_photo.jpg")


async def snapshot_info(bot: Bot) -> str:
    chat = await bot.get_chat(S.cfg.channel)
    await S.db.set("prot_title", chat.title or "")
    await S.db.set("prot_desc", chat.description or "")
    photo = "لا توجد"
    if chat.photo:
        buf = await bot.download(chat.photo.big_file_id)
        with open(_protected_photo_path(), "wb") as f:
            f.write(buf.read())
        await S.db.set("prot_photo_uid", chat.photo.big_file_unique_id)
        photo = "محفوظة ✅"
    else:
        await S.db.set("prot_photo_uid", "")
    return f"🔒 تم تثبيت هوية القناة:\nالاسم: <b>{esc(chat.title)}</b>\nالوصف: {esc((chat.description or '')[:100])}\nالصورة: {photo}"


async def restore_info(bot: Bot, reason="فحص دوري"):
    """يعيد الاسم والوصف والصورة إن تغيّرت عن النسخة المحمية."""
    if not await on("protect_info"):
        return
    title = await S.db.get("prot_title")
    if title is None:
        return  # لم يُنفّذ /protect بعد
    chat = await bot.get_chat(S.cfg.channel)
    fixed = []
    try:
        if title and chat.title != title:
            await bot.set_chat_title(chat.id, title)
            fixed.append(f"الاسم («{esc(chat.title)}» ← «{esc(title)}»)")
        desc = await S.db.get("prot_desc", "")
        if (chat.description or "") != desc:
            await bot.set_chat_description(chat.id, desc)
            fixed.append("الوصف")
        uid = await S.db.get("prot_photo_uid", "")
        cur = chat.photo.big_file_unique_id if chat.photo else ""
        if uid and cur != uid and os.path.exists(_protected_photo_path()):
            with open(_protected_photo_path(), "rb") as f:
                await bot.set_chat_photo(chat.id, BufferedInputFile(f.read(), "p.jpg"))
            new = await bot.get_chat(chat.id)
            if new.photo:
                await S.db.set("prot_photo_uid", new.photo.big_file_unique_id)
            fixed.append("الصورة")
    except TelegramAPIError as e:
        await alert(bot, f"⚠️ تغيّرت هوية القناة ولم أستطع استرجاعها: {esc(e)}\nتأكد أن للبوت صلاحية «تغيير معلومات القناة».")
        return
    if fixed:
        await S.db.log_security("info_restored", None, None, "، ".join(fixed))
        await alert(bot, f"🛡️ <b>حاول أحدهم تغيير هوية القناة</b> ({reason}).\nأعاد الظل: {'، '.join(fixed)}")


async def channel_ad_check(bot: Bot, m: Message, edited=False) -> bool:
    if not await on("channel_ads"):
        return False
    links = bad_links(m.text or m.caption or "", (m.entities or []) + (m.caption_entities or []), await whitelist())
    if not links:
        return False
    try:
        await m.delete()
    except TelegramAPIError:
        return False
    sig = f"\nالناشر: {esc(m.author_signature)}" if m.author_signature else ""
    await S.db.log_security("channel_ad_deleted", None, m.message_id, ",".join(links))
    await alert(bot, f"🧹 حُذف منشور {'مُعدَّل ' if edited else ''}من القناة يحوي روابط غير مسموحة: "
                     f"<code>{esc(', '.join(links[:5]))}</code>{sig}")
    return True


@router.channel_post()
async def on_channel_post(m: Message, bot: Bot):
    if not is_channel(m.chat):
        return
    if m.new_chat_title or m.new_chat_photo or m.delete_chat_photo:
        await restore_info(bot, "تغيير مباشر")
        return
    if await channel_ad_check(bot, m):
        return
    await S.db.add_post(m.message_id, int(m.date.timestamp()), (m.text or m.caption or "📎 وسائط")[:80])


@router.edited_channel_post()
async def on_channel_edit(m: Message, bot: Bot):
    if is_channel(m.chat):
        await channel_ad_check(bot, m, edited=True)


@router.message_reaction_count()
async def on_reaction_count(ev: MessageReactionCountUpdated):
    if not is_channel(ev.chat):
        return
    d: dict = {}
    for r in ev.reactions:
        t = r.type
        key = getattr(t, "emoji", None) or ("⭐" if t.type == "paid" else "✨")
        d[key] = d.get(key, 0) + r.total_count
    await S.db.set_reactions(ev.message_id, d)


# ============================ التقارير ============================
async def build_report(bot: Bot, hours=24) -> str:
    import json
    now = int(time.time())
    since = now - hours * 3600
    try:
        members = await bot.get_chat_member_count(S.cfg.channel)
    except TelegramAPIError:
        members = None
    prev = int(await S.db.get("members_snapshot", "0"))
    delta = f" ({members - prev:+d})" if members is not None and prev else ""
    if members is not None:
        await S.db.set("members_snapshot", members)
    joins = await S.db.count_events("join", since)
    leaves = await S.db.count_events("leave", since)
    ev = await S.db.security_events(500, since)
    kinds: dict = {}
    for e in ev:
        kinds[e["kind"]] = kinds.get(e["kind"], 0) + 1
    names = {"spam_deleted": "🧹 رسائل محذوفة", "user_banned": "⛔ محظورون", "captcha_kick": "🤖 مطرودون بالتحقق",
             "channel_banned": "📢 قنوات محظورة", "bot_kicked": "🤖 بوتات مطرودة", "info_restored": "🛡️ استرجاع هوية",
             "admin_added": "➕ مشرفون أضيفوا", "admin_removed": "➖ مشرفون أزيلوا", "nuke_detected": "🚨 تخريب",
             "join_spike": "⚠️ انضمام غير طبيعي", "channel_ad_deleted": "🧹 منشورات إعلانية حُذفت",
             "bot_removed": "🚨 إزالة الظل", "ownership_change": "🚨 تغيير ملكية"}
    lines = [f"🌑 <b>تقرير الظل — آخر {hours} ساعة</b>", ""]
    lines.append(f"👥 المشتركون: <b>{members if members is not None else '؟'}</b>{delta}")
    lines.append(f"➕ انضم: {joins} | ➖ غادر: {leaves} | الصافي: {joins - leaves:+d}")
    lines.append("")
    lines.append("<b>🛡️ الحماية</b>")
    lines += [f"{names.get(k, k)}: {v}" for k, v in sorted(kinds.items(), key=lambda x: -x[1])] or ["هدوء تام ✅"]
    top = await S.db.top_posts(now - 7 * 86400, 5)
    if top:
        lines += ["", "<b>🔥 أقوى المنشورات (7 أيام)</b>"]
        for p in top:
            r = json.loads(p["reactions"] or "{}")
            emo = " ".join(f"{k}{v}" for k, v in sorted(r.items(), key=lambda x: -x[1])[:3])
            lines.append(f"#{p['post_id']} — ❤️{p['reaction_total']} 💬{p['comments']} {emo}\n   {esc((p['preview'] or '')[:50])}")
    return "\n".join(lines)


async def maybe_daily_report(bot: Bot):
    now = datetime.now(ZoneInfo(S.cfg.timezone))
    day = now.strftime("%Y-%m-%d")
    if now.hour >= S.cfg.report_hour and await S.db.get("last_report_day") != day:
        await S.db.set("last_report_day", day)
        await alert(bot, await build_report(bot))


async def periodic(bot: Bot):
    """تُستدعى كل 30 ثانية من المجدول."""
    await expire_captchas(bot)
    now = time.time()
    if now - getattr(periodic, "_last_info", 0) > 300:
        periodic._last_info = now
        await restore_info(bot)
    await maybe_daily_report(bot)


# ============================ أوامر المشرف ============================
def admin_only(handler):
    @functools.wraps(handler)
    async def wrapper(m: Message, *a, **kw):
        if m.chat.type != "private" or m.from_user.id not in alert_targets():
            return
        return await handler(m, *a, **kw)
    return wrapper


@router.message(Command("guard"))
@admin_only
async def cmd_guard(m: Message):
    lines = ["🛡️ <b>حالة الحماية</b>", ""]
    for k, (label, _) in config.TOGGLES.items():
        lines.append(f"{'🟢' if await on(k) else '🔴'} <code>{k}</code> — {label}")
    lines += ["", "للتبديل: <code>/toggle اسم</code>  مثال: <code>/toggle channel_ads</code>",
              f"المشرفون الموثوقون: {', '.join(map(str, S.cfg.admins))}",
              f"هوية القناة محمية: {'✅' if await S.db.get('prot_title') is not None else '❌ نفّذ /protect'}"]
    await m.answer("\n".join(lines))


@router.message(Command("toggle"))
@admin_only
async def cmd_toggle(m: Message, command: CommandObject):
    k = (command.args or "").strip()
    if k not in config.TOGGLES:
        return await m.answer("الأسماء المتاحة: " + ", ".join(config.TOGGLES))
    v = not await on(k)
    await S.db.set("tg_" + k, int(v))
    await m.answer(f"{'🟢 فُعّل' if v else '🔴 عُطّل'}: {config.TOGGLES[k][0]}")


@router.message(Command("protect"))
@admin_only
async def cmd_protect(m: Message, bot: Bot):
    try:
        await m.answer(await snapshot_info(bot) + "\nأي تغيير لاحق سيُسترجع تلقائياً.")
    except TelegramAPIError as e:
        await m.answer(f"تعذّر: {esc(e)}")


@router.message(Command("admins"))
@admin_only
async def cmd_admins(m: Message, bot: Bot):
    out = []
    chats = [("📢 القناة", S.cfg.channel)] + ([("💬 المجموعة", S.cfg.discussion_chat)] if S.cfg.discussion_chat else [])
    for label, cid in chats:
        out.append(f"<b>{label}</b>")
        try:
            for a in await bot.get_chat_administrators(cid):
                if a.status == "creator":
                    out.append(f"👑 {who(a.user)} — المالك")
                    continue
                danger = []
                if getattr(a, "can_promote_members", False):
                    danger.append("يضيف مشرفين")
                if getattr(a, "can_change_info", False):
                    danger.append("يغيّر المعلومات")
                ctl = "✅ الظل يستطيع عزله" if a.can_be_edited else "⚠️ لا يستطيع الظل عزله"
                tag = " 🤖" if a.user.is_bot else ""
                out.append(f"• {who(a.user)}{tag} — {ctl}" + (f" — ⚠️ {'، '.join(danger)}" if danger else ""))
        except TelegramAPIError as e:
            out.append(f"تعذّر: {esc(e)}")
        out.append("")
    out.append("💡 المشرف الذي «لا يستطيع الظل عزله» رقّاه المالك مباشرة. أعد تعيينه عبر /promote ليصبح تحت حماية الظل.")
    await m.answer("\n".join(out))


@router.message(Command("promote"))
@admin_only
async def cmd_promote(m: Message, command: CommandObject, bot: Bot):
    args = (command.args or "").split()
    if not args or not args[0].lstrip("-").isdigit():
        return await m.answer("الاستخدام: /promote id [post|full|group]\n"
                              "post = نشر فقط، full = نشر وتعديل وحذف، group = مشرف للمجموعة.\n"
                              "لا يُعطى أحد صلاحية «إضافة مشرفين» أو «تغيير المعلومات» حمايةً من الانقلاب.")
    uid, mode = int(args[0]), (args[1] if len(args) > 1 and args[1] in PRESETS else "post")
    chat = S.cfg.discussion_chat if mode == "group" else S.cfg.channel
    if chat is None:
        return await m.answer("لم تُضبط مجموعة النقاش في .env")
    try:
        await bot.promote_chat_member(chat, uid, **{**NO_RIGHTS, **PRESETS[mode]})
        await S.db.add_promoted(uid)
        await S.db.log_security("admin_promoted_by_bot", m.from_user.id, uid, mode)
        await m.answer(f"✅ رُقّي <code>{uid}</code> ({mode}). الظل يستطيع عزله متى شاء.")
    except TelegramAPIError as e:
        await m.answer(f"تعذّر: {esc(e)}\n(يجب أن يكون الشخص عضواً، وأن يملك البوت صلاحية إضافة مشرفين)")


@router.message(Command("demote"))
@admin_only
async def cmd_demote(m: Message, command: CommandObject, bot: Bot):
    if not (command.args or "").strip().lstrip("-").isdigit():
        return await m.answer("الاستخدام: /demote id")
    uid = int(command.args)
    res = [await demote(bot, S.cfg.channel, uid)]
    if S.cfg.discussion_chat:
        res.append(await demote(bot, S.cfg.discussion_chat, uid))
    await S.db.del_promoted(uid)
    await m.answer("✅ عُزل." if any(res) else "❌ لم أستطع عزله (رقّاه المالك مباشرة أو ليس مشرفاً).")


@router.message(Command("lockdown"))
@admin_only
async def cmd_lockdown(m: Message, bot: Bot):
    """طوارئ: عزل كل المشرفين القابلين للعزل وإغلاق المجموعة."""
    import json
    done, failed = [], []
    chats = [S.cfg.channel] + ([S.cfg.discussion_chat] if S.cfg.discussion_chat else [])
    for cid in chats:
        try:
            for a in await bot.get_chat_administrators(cid):
                if a.status == "creator" or trusted(a.user.id):
                    continue
                if a.can_be_edited and await demote(bot, cid, a.user.id):
                    done.append(a.user)
                else:
                    failed.append(a.user)
        except TelegramAPIError:
            pass
    if S.cfg.discussion_chat:
        try:
            chat = await bot.get_chat(S.cfg.discussion_chat)
            if chat.permissions:
                await S.db.set("saved_perms", json.dumps(chat.permissions.model_dump(exclude_none=True)))
            await bot.set_chat_permissions(S.cfg.discussion_chat, MUTED)
        except TelegramAPIError:
            pass
    await S.db.set("lockdown", 1)
    await S.db.log_security("lockdown", m.from_user.id, None, f"{len(done)} demoted")
    txt = ["🔒 <b>وضع الطوارئ مفعّل</b>", f"عُزل: {len(done)}"] + [f"• {who(u)}" for u in done]
    if failed:
        txt += [f"⚠️ لم أستطع عزل ({len(failed)}) — اعزلهم يدوياً من إعدادات القناة:"] + [f"• {who(u)}" for u in failed]
    txt.append("المجموعة مغلقة للكتابة. للفتح: /unlock — ثم أعد تعيين المشرفين الموثوقين بـ /promote")
    await m.answer("\n".join(txt))


@router.message(Command("unlock"))
@admin_only
async def cmd_unlock(m: Message, bot: Bot):
    import json
    if S.cfg.discussion_chat:
        saved = await S.db.get("saved_perms")
        perms = ChatPermissions(**json.loads(saved)) if saved else OPEN_PERMS
        try:
            await bot.set_chat_permissions(S.cfg.discussion_chat, perms)
        except TelegramAPIError as e:
            return await m.answer(f"تعذّر: {esc(e)}")
    await S.db.set("lockdown", 0)
    await S.db.log_security("unlock", m.from_user.id)
    await m.answer("🔓 انتهى وضع الطوارئ.")


@router.message(Command("security"))
@admin_only
async def cmd_security(m: Message):
    ev = await S.db.security_events(25)
    if not ev:
        return await m.answer("🌑 لا أحداث أمنية بعد.")
    lines = ["🛡️ <b>آخر الأحداث الأمنية</b>"]
    for e in ev:
        lines.append(f"{fmt_dt(e['ts'])} <code>{e['kind']}</code> "
                     f"{'👤' + str(e['actor_id']) if e['actor_id'] else ''} "
                     f"{'🎯' + str(e['target_id']) if e['target_id'] else ''} {esc((e['details'] or '')[:40])}")
    await m.answer("\n".join(lines))


def _list_cmd(name, table, label, normalize=lambda s: s.strip().lower()):
    @router.message(Command("add" + name if table == "words" else "allow"))
    @admin_only
    async def add(m: Message, command: CommandObject):
        if not command.args:
            return await m.answer(f"الاستخدام: /{'add' + name if table == 'words' else 'allow'} قيمة")
        for v in command.args.split(","):
            if normalize(v):
                await S.db.add_item(table, normalize(v))
        await m.answer(f"✅ أُضيف إلى {label}.")

    @router.message(Command("del" + name if table == "words" else "disallow"))
    @admin_only
    async def rem(m: Message, command: CommandObject):
        ok = await S.db.del_item(table, normalize(command.args or ""))
        await m.answer("✅ حُذف." if ok else "غير موجود.")

    @router.message(Command(name + "s" if table == "words" else "whitelist"))
    @admin_only
    async def lst(m: Message):
        items = await S.db.list_items(table)
        extra = f"\n(من .env: {', '.join(S.cfg.whitelist)})" if table == "whitelist" and S.cfg.whitelist else ""
        await m.answer(f"<b>{label}</b>\n" + ("\n".join(f"• {esc(i)}" for i in items) or "فارغة") + extra)

    add.__name__, rem.__name__, lst.__name__ = f"add_{table}", f"del_{table}", f"list_{table}"


_list_cmd("word", "words", "الكلمات المحظورة")
_list_cmd("allow", "whitelist", "القائمة البيضاء للروابط", normalize=lambda s: _norm(s.strip().lstrip("@")))


@router.message(Command("topposts"))
@admin_only
async def cmd_topposts(m: Message, command: CommandObject):
    import json
    days = int(command.args) if (command.args or "").strip().isdigit() else 7
    top = await S.db.top_posts(int(time.time()) - days * 86400, 10)
    if not top:
        return await m.answer("لا توجد بيانات تفاعل بعد (تُجمع من لحظة إضافة الظل مشرفاً).")
    link = f"https://t.me/{S.channel_username}/" if S.channel_username else ""
    lines = [f"🔥 <b>أقوى المنشورات — {days} يوم</b>", ""]
    for i, p in enumerate(top, 1):
        r = json.loads(p["reactions"] or "{}")
        emo = " ".join(f"{k}{v}" for k, v in sorted(r.items(), key=lambda x: -x[1])[:4])
        ref = f"<a href=\"{link}{p['post_id']}\">#{p['post_id']}</a>" if link else f"#{p['post_id']}"
        lines.append(f"{i}. {ref} ❤️{p['reaction_total']} 💬{p['comments']}  {emo}\n    {esc((p['preview'] or '')[:60])}")
    await m.answer("\n".join(lines), disable_web_page_preview=True)


@router.message(Command("post"))
@admin_only
async def cmd_post(m: Message, command: CommandObject):
    import json
    arg = (command.args or "").strip().rstrip("/").split("/")[-1]
    if not arg.isdigit():
        return await m.answer("الاستخدام: /post رقم_المنشور أو رابطه")
    p = await S.db.get_post(int(arg))
    if not p:
        return await m.answer("لا توجد بيانات لهذا المنشور.")
    r = json.loads(p["reactions"] or "{}")
    emo = "\n".join(f"{k} {v}" for k, v in sorted(r.items(), key=lambda x: -x[1])) or "لا تفاعلات"
    await m.answer(f"📊 <b>منشور #{p['post_id']}</b>\n{esc(p['preview'])}\n\n❤️ مجموع التفاعلات: {p['reaction_total']}\n"
                   f"💬 التعليقات: {p['comments']}\n\n{emo}")


@router.message(Command("report"))
@admin_only
async def cmd_report(m: Message, bot: Bot):
    await m.answer(await build_report(bot))
