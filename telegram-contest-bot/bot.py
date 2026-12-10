"""بوت إدارة مسابقات نمو قناة تيليجرام: روابط دعوة شخصية، نقاط، متصدرون، تصدير، سحب."""
import asyncio
import functools
import html
import logging
import time
from datetime import datetime
from zoneinfo import ZoneInfo

from aiogram import Bot, Dispatcher, F, Router
from aiogram.client.default import DefaultBotProperties
from aiogram.enums import ParseMode
from aiogram.exceptions import TelegramAPIError, TelegramBadRequest, TelegramForbiddenError
from aiogram.filters import Command, CommandObject, CommandStart
from aiogram.types import (BufferedInputFile, CallbackQuery, ChatMemberUpdated, InlineKeyboardButton,
                           InlineKeyboardMarkup, Message, MessageReactionUpdated)

import config
from db import DB, pick_winners
from exporter import build_csv, build_xlsx

log = logging.getLogger("contest")
router = Router()
MEMBER = {"member", "administrator", "creator"}
GONE = {"left", "kicked"}

cfg: config.Config
db: DB


def esc(s):
    return html.escape(s or "")


def name_of(u):
    n = u.full_name or u.username or str(u.id)
    return esc(n)


def today(c=None):
    return datetime.now(ZoneInfo((c or cfg).timezone)).strftime("%Y-%m-%d")


def fmt_dt(ts):
    return datetime.fromtimestamp(ts, ZoneInfo(cfg.timezone)).strftime("%Y-%m-%d %H:%M")


def is_admin(uid):
    return uid in cfg.admins


def chat_matches(chat, target):
    return chat.id == target or (chat.username and isinstance(target, str) and "@" + chat.username.lower() == target.lower())


async def is_subscribed(bot: Bot, uid) -> bool:
    try:
        m = await bot.get_chat_member(cfg.channel, uid)
        return m.status in MEMBER or (m.status == "restricted" and getattr(m, "is_member", False))
    except TelegramAPIError:
        return False


async def channel_url(bot: Bot) -> str:
    if cfg.channel_url:
        return cfg.channel_url
    chat = await bot.get_chat(cfg.channel)
    return f"https://t.me/{chat.username}" if chat.username else (chat.invite_link or "")


def main_kb():
    return InlineKeyboardMarkup(inline_keyboard=[
        [InlineKeyboardButton(text="🔗 رابطي الخاص", callback_data="link"),
         InlineKeyboardButton(text="📊 إحصائياتي", callback_data="me")],
        [InlineKeyboardButton(text="🏆 المتصدرون", callback_data="top"),
         InlineKeyboardButton(text="✅ حضور يومي", callback_data="checkin")],
    ])


async def get_or_create_link(bot: Bot, uid) -> str:
    u = await db.get_user(uid)
    if u and u["invite_link"]:
        return u["invite_link"]
    link = await bot.create_chat_invite_link(cfg.channel, name=f"r{uid}")
    await db.set_link(uid, link.invite_link)
    return link.invite_link


def board_text(board, c, limit=10, title="💀 <b>قائمة الظل: من يحكم الشرق؟</b>"):
    medals = ["🥇", "🥈", "🥉"]
    lines = [title, ""]
    if not board:
        lines.append("الساحة فارغة... كن أول من يكتب اسمه في الظلام 🌑")
    for r in board[:limit]:
        m = medals[r["rank"] - 1] if r["rank"] <= 3 else f"{r['rank']}."
        who = f"@{esc(r['username'])}" if r["username"] else esc(r["full_name"])
        lines.append(f"{m} {who} — <b>{r['points']}</b> نقطة ({r['valid_inv']} منضم)")
    if c["prize"]:
        lines += ["", f"🎁 الجائزة: {esc(c['prize'])}"]
    if c["active"] and c["end"]:
        lines.append(f"⏳ تنتهي: {fmt_dt(c['end'])}")
    lines += ["", f"🕒 آخر تحديث: {fmt_dt(int(time.time()))}"]
    return "\n".join(lines)


async def get_board(include_zero=False):
    c = await db.contest()
    return c, await db.scoreboard(cfg.p_invite, cfg.min_stay_hours, c["start"], include_zero)


# =============================== المستخدمون ===============================
@router.message(CommandStart(), F.chat.type == "private")
async def cmd_start(m: Message, bot: Bot):
    u = m.from_user
    await db.upsert_user(u.id, u.username, u.full_name)
    row = await db.get_user(u.id)
    if row["banned"]:
        return await m.answer("⛔ تم استبعادك من المسابقة.")
    c = await db.contest()
    state = "🟢 المسابقة جارية... والظل يراقب" if c["active"] else "⚪ الظل نائم الآن، لا مسابقة نشطة"
    txt = (
        f"🌑 استيقظ الظل...\n👁️ أراك يا <b>{name_of(u)}</b>.\n{state}\n\n"
        f"كل صديق ينضم للقناة عبر رابطك = <b>{cfg.p_invite}</b> نقطة (بشرط بقائه {cfg.min_stay_hours} ساعة).\n"
        f"حضور يومي = {cfg.p_checkin} نقطة، وتعليق في المجموعة = {cfg.p_comment} نقطة (حتى {cfg.comment_cap} يومياً).\n"
        + (f"\n🎁 الجائزة: {esc(c['prize'])}\n" if c["prize"] else "")
        + "\nاضغط «رابطي الخاص» لتبدأ."
    )
    await m.answer(txt, reply_markup=main_kb())


@router.message(Command("help"), F.chat.type == "private")
async def cmd_help(m: Message):
    txt = "/start القائمة\n/me إحصائياتي\n/top المتصدرون\n/link رابطي"
    if is_admin(m.from_user.id):
        txt += ("\n\n<b>أوامر المشرف</b>\n/startcontest ساعات [الجائزة]\n/endcontest\n/stats\n/export\n"
                "/draw [عدد] [top|raffle]\n/announce\n/postboard\n/setprize نص\n/broadcast نص\n"
                "/ban id\n/unban id\n/winners")
    await m.answer(txt)


async def _need_sub(target, bot: Bot, uid) -> bool:
    """يرجع True إذا كان المستخدم غير مشترك (ويرسل له التنبيه)."""
    msg = target.message if isinstance(target, CallbackQuery) else target
    if await is_subscribed(bot, uid):
        return False
    url = await channel_url(bot)
    kb = InlineKeyboardMarkup(inline_keyboard=[[InlineKeyboardButton(text="📢 اشترك في القناة", url=url)]]) if url else None
    await msg.answer("⚠️ يجب أن تكون مشتركاً في القناة أولاً، ثم أعد المحاولة.", reply_markup=kb)
    return True


async def _ensure_user(u):
    await db.upsert_user(u.id, u.username, u.full_name)
    return await db.get_user(u.id)


async def send_link(target, bot: Bot, user):
    msg = target.message if isinstance(target, CallbackQuery) else target
    row = await _ensure_user(user)
    if row["banned"]:
        return await msg.answer("⛔ تم استبعادك من المسابقة.")
    if await _need_sub(target, bot, user.id):
        return
    link = await get_or_create_link(bot, user.id)
    await msg.answer(
        f"🔗 <b>رابطك الخاص... الظل يتتبّعه:</b>\n{link}\n\nكل من ينضم عبره أحصيه لك، وكل من يهرب أعرفه أيضاً. 👁️",
        disable_web_page_preview=True,
    )


async def send_me(target, user):
    msg = target.message if isinstance(target, CallbackQuery) else target
    row = await _ensure_user(user)
    if row["banned"]:
        return await msg.answer("⛔ تم استبعادك من المسابقة.")
    c, board = await get_board(include_zero=True)
    me = next((r for r in board if r["user_id"] == user.id), None)
    if not me:
        return await msg.answer("لم يتم العثور على بياناتك.")
    ahead = ""
    if me["rank"] > 1:
        gap = board[me["rank"] - 2]["points"] - me["points"]
        ahead = f"\n📈 تحتاج <b>{gap + 1}</b> نقطة للتقدم مركزاً."
    await msg.answer(
        f"👁️ <b>هذا ما يعرفه الظل عنك</b>\n"
        f"🏅 الترتيب: <b>{me['rank']}</b> من {len(board)}\n"
        f"⭐ النقاط: <b>{me['points']}</b>\n"
        f"👥 منضمون محتسبون: {me['valid_inv']}\n"
        f"⏳ قيد الانتظار ({cfg.min_stay_hours}س): {me['pending_inv']}\n"
        f"🚪 غادروا: {me['left_inv']}\n"
        f"✅ حضور: {me['checkins']} | 💬 تعليقات: {me['comments']} | ❤️ تفاعلات: {me['reactions']}"
        f"{ahead}"
    )


@router.message(Command("link"), F.chat.type == "private")
async def cmd_link(m: Message, bot: Bot):
    await send_link(m, bot, m.from_user)


@router.message(Command("me"), F.chat.type == "private")
async def cmd_me(m: Message):
    await send_me(m, m.from_user)


@router.message(Command("top"), F.chat.type == "private")
async def cmd_top(m: Message):
    c, board = await get_board()
    await m.answer(board_text(board, c))


@router.callback_query(F.data == "link")
async def cb_link(q: CallbackQuery, bot: Bot):
    await q.answer()
    await send_link(q, bot, q.from_user)


@router.callback_query(F.data == "me")
async def cb_me(q: CallbackQuery):
    await q.answer()
    await send_me(q, q.from_user)


@router.callback_query(F.data == "top")
async def cb_top(q: CallbackQuery):
    await q.answer()
    c, board = await get_board()
    await q.message.answer(board_text(board, c))


@router.callback_query(F.data == "checkin")
async def cb_checkin(q: CallbackQuery, bot: Bot):
    row = await _ensure_user(q.from_user)
    if row["banned"]:
        return await q.answer("⛔ مستبعد", show_alert=True)
    if not await is_subscribed(bot, q.from_user.id):
        return await q.answer("اشترك في القناة أولاً", show_alert=True)
    if await db.do_checkin(q.from_user.id, today(), cfg.p_checkin):
        await q.answer(f"🌑 سجّل الظل حضورك. +{cfg.p_checkin} نقطة. عد غداً!", show_alert=True)
    else:
        await q.answer("الظل رآك اليوم بالفعل 👁️ عد غداً", show_alert=True)


# =============================== تتبع الانضمام ===============================
async def notify(bot, uid, text):
    """إشعار خاص للمشارك؛ يُتجاهل الفشل (لم يبدأ المحادثة مع البوت أو حظره)."""
    if bot is None:
        return
    try:
        await bot.send_message(uid, text)
    except TelegramAPIError:
        pass


@router.chat_member()
async def on_chat_member(ev: ChatMemberUpdated, bot: Bot | None = None):
    if not chat_matches(ev.chat, cfg.channel):
        return
    old, new = ev.old_chat_member.status, ev.new_chat_member.status
    user = ev.new_chat_member.user
    if user.is_bot:
        return
    was_in = old in MEMBER or (old == "restricted" and getattr(ev.old_chat_member, "is_member", False))
    now_in = new in MEMBER or (new == "restricted" and getattr(ev.new_chat_member, "is_member", False))
    if not was_in and now_in:
        link = ev.invite_link
        if not link:
            return
        ref = None
        if link.name and link.name.startswith("r") and link.name[1:].isdigit():
            ref = int(link.name[1:])
        else:
            owner = await db.user_by_link(link.invite_link)
            ref = owner["user_id"] if owner else None
        if ref is None:
            return
        res = await db.add_referral(user.id, user.full_name, user.username, ref)
        log.info("join %s via %s -> %s", user.id, ref, res)
        if res == "new":
            await notify(bot, ref, f"👁️ انضم <b>{name_of(user)}</b> عبر رابطك. الظل سجّله لك... سيُحتسب بعد {cfg.min_stay_hours} ساعة من بقائه.")
    elif was_in and not now_in:
        ref_row = await db._one("SELECT referrer_id FROM referrals WHERE invited_id=? AND active=1", (user.id,))
        if await db.mark_left(user.id):
            log.info("left %s", user.id)
            if ref_row:
                await notify(bot, ref_row["referrer_id"], f"🚪 هرب <b>{name_of(user)}</b> من القناة... والظل لا ينسى. خُصمت نقطته منك.")


# =============================== التعليقات والتفاعلات ===============================
@router.message(F.chat.type.in_({"group", "supergroup"}))
async def on_group_message(m: Message):
    if cfg.discussion_chat is None or m.chat.id != cfg.discussion_chat:
        return
    if m.is_automatic_forward or m.sender_chat or not m.from_user or m.from_user.is_bot:
        return
    text = (m.text or m.caption or "").strip()
    if len(text) < 3:
        return
    u = await db.get_user(m.from_user.id)
    if not u or u["banned"]:
        return
    await db.add_activity(u["user_id"], "comment", cfg.p_comment, today(), cfg.comment_cap)


@router.message_reaction()
async def on_reaction(ev: MessageReactionUpdated):
    if cfg.discussion_chat is None or ev.chat.id != cfg.discussion_chat or not ev.user:
        return
    if len(ev.new_reaction) <= len(ev.old_reaction):
        return
    u = await db.get_user(ev.user.id)
    if not u or u["banned"]:
        return
    await db.add_activity(u["user_id"], "reaction", cfg.p_reaction, today(), cfg.reaction_cap)


# =============================== المشرف ===============================
def admin_only(handler):
    @functools.wraps(handler)  # يحافظ على توقيع الدالة ليحقن aiogram المتغيرات الصحيحة
    async def wrapper(m: Message, *a, **kw):
        if not is_admin(m.from_user.id):
            return
        return await handler(m, *a, **kw)
    return wrapper


async def bot_username(bot: Bot):
    return (await bot.get_me()).username


@router.message(Command("startcontest"), F.chat.type == "private")
@admin_only
async def cmd_startcontest(m: Message, command: CommandObject):
    args = (command.args or "").split(maxsplit=1)
    if not args or not args[0].isdigit():
        return await m.answer("الاستخدام: /startcontest عدد_الساعات [الجائزة]\nمثال: /startcontest 168 آيفون 16")
    hours = int(args[0])
    now = int(time.time())
    await db.set("active", 1)
    await db.set("start_ts", now)
    await db.set("end_ts", now + hours * 3600)
    await db.set("board_msg_id", 0)
    if len(args) > 1:
        await db.set("prize", args[1])
    await m.answer(f"🟢 بدأت المسابقة لمدة {hours} ساعة. تنتهي: {fmt_dt(now + hours * 3600)}\nالنقاط تُحتسب من الآن فقط.\nاستخدم /announce لنشر الإعلان في القناة.")


@router.message(Command("setprize"), F.chat.type == "private")
@admin_only
async def cmd_setprize(m: Message, command: CommandObject):
    if not command.args:
        return await m.answer("الاستخدام: /setprize نص الجائزة")
    await db.set("prize", command.args)
    await m.answer("✅ تم حفظ الجائزة.")


@router.message(Command("announce"), F.chat.type == "private")
@admin_only
async def cmd_announce(m: Message, bot: Bot):
    c = await db.contest()
    uname = await bot_username(bot)
    kb = InlineKeyboardMarkup(inline_keyboard=[[InlineKeyboardButton(text="🌑 استدعِ الظل وشارك", url=f"https://t.me/{uname}?start=contest")]])
    txt = (
        "🌑 <b>استيقظ الظل... بدأت المسابقة الكبرى!</b>\n\n"
        + (f"🎁 الجائزة: <b>{esc(c['prize'])}</b>\n" if c["prize"] else "")
        + f"\n1️⃣ اضغط «شارك الآن» واحصل على رابطك الخاص\n2️⃣ ادعُ أصدقاءك — كل منضم = {cfg.p_invite} نقطة\n"
        f"3️⃣ سجّل حضورك يومياً وتفاعل في التعليقات لنقاط إضافية\n\n"
        + (f"⏳ تنتهي: {fmt_dt(c['end'])}\n" if c["end"] else "")
        + f"🏅 الفائزون: {cfg.winners_count}"
    )
    sent = await bot.send_message(cfg.channel, txt, reply_markup=kb)
    try:
        await bot.pin_chat_message(cfg.channel, sent.message_id, disable_notification=True)
    except TelegramAPIError:
        pass
    await m.answer("✅ تم النشر والتثبيت في القناة.")


async def publish_board(bot: Bot):
    c, board = await get_board()
    txt = board_text(board, c)
    uname = await bot_username(bot)
    kb = InlineKeyboardMarkup(inline_keyboard=[[InlineKeyboardButton(text="🌑 اصعد قبل أن يسبقك غيرك", url=f"https://t.me/{uname}?start=board")]])
    if c["board_msg"]:
        try:
            await bot.edit_message_text(txt, chat_id=cfg.channel, message_id=c["board_msg"], reply_markup=kb)
            return
        except TelegramBadRequest as e:
            if "not modified" in str(e).lower():
                return
    sent = await bot.send_message(cfg.channel, txt, reply_markup=kb)
    await db.set("board_msg_id", sent.message_id)


@router.message(Command("postboard"), F.chat.type == "private")
@admin_only
async def cmd_postboard(m: Message, bot: Bot):
    await publish_board(bot)
    await m.answer("✅ تم تحديث لوحة المتصدرين في القناة.")


@router.message(Command("stats"), F.chat.type == "private")
@admin_only
async def cmd_stats(m: Message, bot: Bot):
    c = await db.contest()
    s = await db.stats(c["start"])
    try:
        members = await bot.get_chat_member_count(cfg.channel)
    except TelegramAPIError:
        members = "؟"
    await m.answer(
        f"📈 <b>إحصائيات</b>\n👥 مشتركو القناة: <b>{members}</b>\n🤖 مسجلون في البوت: {s['users']} (مستبعد {s['banned']})\n"
        f"➕ انضمام عبر الروابط: {s['joins']} (داخل القناة الآن: {s['active']})\n⚡ نشاطات: {s['activities']}\n"
        f"الحالة: {'🟢 جارية حتى ' + fmt_dt(c['end']) if c['active'] else '⚪ متوقفة'}"
    )


@router.message(Command("export"), F.chat.type == "private")
@admin_only
async def cmd_export(m: Message):
    c, board = await get_board(include_zero=True)
    refs = await db.referral_rows()
    wins = await db.winners()
    stamp = datetime.now(ZoneInfo(cfg.timezone)).strftime("%Y%m%d_%H%M")
    await m.answer_document(BufferedInputFile(build_xlsx(board, refs, wins, cfg.timezone), f"contest_{stamp}.xlsx"),
                            caption="📄 المتصدرون + المنضمون + الفائزون")
    await m.answer_document(BufferedInputFile(build_csv(refs, cfg.timezone), f"joins_{stamp}.csv"),
                            caption="📄 قائمة المنضمين (CSV)")


async def do_draw(bot: Bot, n: int, mode: str) -> str:
    c, board = await get_board()
    winners = pick_winners(board, n, mode)
    if not winners:
        return "لا يوجد مشاركون بنقاط لإجراء السحب."
    await db.save_winners(winners, mode)
    medals = ["🥇", "🥈", "🥉"]
    lines = ["💀 <b>حكم الظل... هؤلاء هم الفائزون</b>", ""]
    for i, w in enumerate(winners, 1):
        who = f"@{esc(w['username'])}" if w["username"] else esc(w["full_name"])
        lines.append(f"{medals[i - 1] if i <= 3 else str(i) + '.'} {who} — {w['points']} نقطة")
    if c["prize"]:
        lines += ["", f"🎁 الجائزة: {esc(c['prize'])}"]
    lines += ["", "مبروك للفائزين، والظل يشكر كل من شارك 🌑"]
    text = "\n".join(lines)
    await bot.send_message(cfg.channel, text)
    for w in winners:
        try:
            await bot.send_message(w["user_id"], "👁️ اختارك الظل... مبروك، فزت! سيتواصل معك المشرف قريباً.")
        except TelegramAPIError:
            pass
    return text


@router.message(Command("draw"), F.chat.type == "private")
@admin_only
async def cmd_draw(m: Message, command: CommandObject, bot: Bot):
    args = (command.args or "").split()
    n = next((int(a) for a in args if a.isdigit()), cfg.winners_count)
    mode = next((a for a in args if a in ("top", "raffle")), cfg.draw_mode)
    await db.set("active", 0)
    await do_draw(bot, n, mode)
    await m.answer("✅ تم السحب والإعلان في القناة. استخدم /export لتنزيل الأسماء.")


@router.message(Command("endcontest"), F.chat.type == "private")
@admin_only
async def cmd_endcontest(m: Message, bot: Bot):
    await db.set("active", 0)
    await publish_board(bot)
    await m.answer("🔴 أُوقفت المسابقة. استخدم /draw لسحب الفائزين.")


@router.message(Command("winners"), F.chat.type == "private")
@admin_only
async def cmd_winners(m: Message):
    w = await db.winners()
    if not w:
        return await m.answer("لا يوجد فائزون بعد.")
    await m.answer("\n".join(f"{x['place']}. {esc(x['full_name'])} (@{esc(x['username'] or '-')}) id={x['user_id']} — {x['points']}" for x in w[:30]))


@router.message(Command("ban"), F.chat.type == "private")
@admin_only
async def cmd_ban(m: Message, command: CommandObject):
    if not (command.args or "").strip().isdigit():
        return await m.answer("الاستخدام: /ban معرّف_رقمي")
    ok = await db.set_banned(int(command.args), True)
    await m.answer("⛔ تم الاستبعاد." if ok else "المستخدم غير موجود.")


@router.message(Command("unban"), F.chat.type == "private")
@admin_only
async def cmd_unban(m: Message, command: CommandObject):
    if not (command.args or "").strip().isdigit():
        return await m.answer("الاستخدام: /unban معرّف_رقمي")
    ok = await db.set_banned(int(command.args), False)
    await m.answer("✅ أُعيد." if ok else "المستخدم غير موجود.")


@router.message(Command("broadcast"), F.chat.type == "private")
@admin_only
async def cmd_broadcast(m: Message, command: CommandObject, bot: Bot):
    if not command.args:
        return await m.answer("الاستخدام: /broadcast نص الرسالة")
    ids = await db.all_user_ids()
    await m.answer(f"جارٍ الإرسال إلى {len(ids)} مستخدم…")
    ok = fail = 0
    for uid in ids:
        try:
            await bot.send_message(uid, command.args)
            ok += 1
        except TelegramForbiddenError:
            fail += 1
        except TelegramAPIError:
            fail += 1
        await asyncio.sleep(0.05)
    await m.answer(f"تم: {ok} ✅ | فشل: {fail} ❌")


# =============================== المهام الدورية ===============================
async def scheduler(bot: Bot):
    last_board = 0
    while True:
        try:
            c = await db.contest()
            now = int(time.time())
            if c["active"] and c["end"] and now >= c["end"]:
                await db.set("active", 0)
                await publish_board(bot)
                await do_draw(bot, cfg.winners_count, cfg.draw_mode)
                for a in cfg.admins:
                    try:
                        await bot.send_message(a, "⏰ انتهت المسابقة وتم سحب الفائزين وإعلانهم. استخدم /export لتنزيل الأسماء.")
                    except TelegramAPIError:
                        pass
            elif c["active"] and cfg.board_interval_min and now - last_board >= cfg.board_interval_min * 60:
                await publish_board(bot)
                last_board = now
        except Exception:
            log.exception("scheduler error")
        await asyncio.sleep(30)


async def main():
    global cfg, db
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
    cfg = config.load()
    db = DB(cfg.db_path)
    await db.connect()
    bot = Bot(cfg.token, default=DefaultBotProperties(parse_mode=ParseMode.HTML))
    dp = Dispatcher()
    dp.include_router(router)
    me = await bot.get_me()
    log.info("started as @%s", me.username)
    task = asyncio.create_task(scheduler(bot))
    try:
        await dp.start_polling(bot, allowed_updates=dp.resolve_used_update_types())
    finally:
        task.cancel()
        await db.close()
        await bot.session.close()


if __name__ == "__main__":
    asyncio.run(main())
