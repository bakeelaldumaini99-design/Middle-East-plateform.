import os
import sys
import time
from datetime import datetime

import pytest
import pytest_asyncio
from aiogram.types import (Chat, ChatMemberAdministrator, ChatMemberBanned, ChatMemberMember, ChatMemberOwner,
                           ChatMemberUpdated, MessageEntity, MessageReactionCountUpdated, ReactionCount,
                           ReactionTypeEmoji, User)

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
import config  # noqa: E402
import guard  # noqa: E402
import state as S  # noqa: E402
from db import DB  # noqa: E402
from test_contest import FB, make_dp  # noqa: E402

CH = Chat(id=-100123, type="channel", username="chan")
OWNER, BOT = 1, 99


@pytest_asyncio.fixture
async def d(tmp_path):
    db = DB(str(tmp_path / "g.db"))
    await db.connect()
    S.db = db
    S.cfg = config.Config(token="x", channel="@chan", admins=frozenset({OWNER}), db_path=str(tmp_path / "g.db"),
                          toggles={k: bool(v) for k, (_, v) in config.TOGGLES.items()}, whitelist=("youtube.com",),
                          nuke_limit=3, nuke_window=60, flood_msgs=3, flood_seconds=10)
    S.bot_id, S.channel_id, S.channel_username = BOT, -100123, "chan"
    guard._admin_cache.clear(); guard._nuke.clear(); guard._flood.clear()
    yield db
    await db.close()


def u(i):
    return User(id=i, is_bot=False, first_name=f"U{i}")


def adm(i):
    return ChatMemberAdministrator.model_construct(status="administrator", user=u(i), can_be_edited=True, is_anonymous=False, can_manage_chat=True,
        can_delete_messages=False, can_manage_video_chats=False, can_restrict_members=False,
        can_promote_members=False, can_change_info=False, can_invite_users=True,
        can_post_stories=False, can_edit_stories=False, can_delete_stories=False)


def upd(actor, old, new):
    return ChatMemberUpdated(chat=CH, from_user=u(actor), date=datetime.now(), old_chat_member=old, new_chat_member=new)


# ---------------- كشف الروابط ----------------
@pytest.mark.parametrize("text,bad", [
    ("ادخل https://spam.xyz/free", ["spam.xyz"]),
    ("قناتي t.me/scamchannel تعالوا", ["scamchannel"]),
    ("شوف www.ads.com", ["ads.com"]),
    ("رابط مسموح https://www.youtube.com/watch?v=1", []),
    ("قناتنا t.me/chan/55", []),
    ("نص عادي بدون روابط. شكراً", []),
    ("اربح bit.ly/abc", ["bit.ly"]),
])
def test_bad_links(text, bad):
    assert guard.bad_links(text, None, {"youtube.com", "chan"}) == bad


def test_hidden_text_link():
    e = [MessageEntity(type="text_link", offset=0, length=4, url="https://evil.io/x")]
    assert guard.bad_links("اضغط", e, set()) == ["evil.io"]


def test_bad_words():
    assert guard.bad_words("اربح الآن CASINO مجاناً", ["casino", "قمار"]) == ["casino"]


def test_flood(d):
    now = time.time()
    hits = [guard.flood_hit(5, -1, now + i * 0.1) for i in range(5)]
    assert hits == [False, False, False, True, True]
    assert guard.flood_hit(5, -1, now + 100) is False  # بعد انتهاء النافذة


# ---------------- مكافحة الانقلاب ----------------
async def test_untrusted_promotion_is_reverted(d):
    fb = FB()
    await guard.on_chat_member(upd(50, ChatMemberMember(user=u(60)), adm(60)), fb)
    demoted = [a[1] for n, a, kw in fb.calls if n == "promote_chat_member"]
    assert demoted == [60, 50]          # عزل المشرف الجديد ثم الفاعل
    assert "انقلاب" in fb.sent[0][1] and fb.sent[0][0] == OWNER
    assert (await d.security_events())[0]["kind"] == "admin_added"


async def test_trusted_promotion_only_informs(d):
    fb = FB()
    await guard.on_chat_member(upd(OWNER, ChatMemberMember(user=u(60)), adm(60)), fb)
    assert not [c for c in fb.calls if c[0] == "promote_chat_member"]
    assert "أُضيف مشرف" in fb.sent[0][1]


async def test_admin_removed_by_untrusted(d):
    fb = FB()
    await guard.on_chat_member(upd(50, adm(70), ChatMemberMember(user=u(70))), fb)
    assert [a[1] for n, a, kw in fb.calls if n == "promote_chat_member"] == [50]
    assert "انقلاب" in fb.sent[0][1]


async def test_autodefense_off_only_alerts(d):
    await d.set("tg_autodefense", 0)
    fb = FB()
    await guard.on_chat_member(upd(50, ChatMemberMember(user=u(60)), adm(60)), fb)
    assert not fb.calls and fb.sent


async def test_nuke_detection(d):
    fb = FB()
    for t in range(10, 15):
        await guard.on_chat_member(upd(50, ChatMemberMember(user=u(t)), ChatMemberBanned(user=u(t), until_date=0)), fb)
    assert [a[1] for n, a, kw in fb.calls if n == "promote_chat_member"] == [50]
    assert any("تخريب" in s for _, s in fb.sent)


async def test_ownership_change_alert(d):
    fb = FB()
    await guard.on_chat_member(upd(50, adm(50), ChatMemberOwner(user=u(50), is_anonymous=False)), fb)
    assert "ملكية" in fb.sent[0][1]


# ---------------- إحصاءات المنشورات ----------------
async def test_reactions_and_comments(d):
    await d.add_post(55, int(time.time()), "منشور")
    ev = MessageReactionCountUpdated(chat=CH, message_id=55, date=datetime.now(), reactions=[
        ReactionCount(type=ReactionTypeEmoji(emoji="❤"), total_count=7),
        ReactionCount(type=ReactionTypeEmoji(emoji="🔥"), total_count=3)])
    await guard.on_reaction_count(ev)
    await d.map_thread(900, 55)
    assert await d.add_comment(900) == 55
    assert await d.add_comment(901) is None
    p = await d.get_post(55)
    assert p["reaction_total"] == 10 and p["comments"] == 1
    top = await d.top_posts(0)
    assert top[0]["post_id"] == 55


async def test_member_events_and_spike(d):
    S.cfg = S.cfg.__class__(**{**S.cfg.__dict__, "spike_joins": 2})
    fb = FB()
    from aiogram.types import ChatMemberLeft
    for i in range(200, 204):
        await guard.on_chat_member(upd(i, ChatMemberLeft(user=u(i)), ChatMemberMember(user=u(i))), fb)
    assert await d.count_events("join", 0) == 4
    assert sum("انضمام غير طبيعي" in s for _, s in fb.sent) == 1   # تنبيه واحد فقط في الساعة


async def test_strikes_and_decay(d):
    assert [await d.add_strike(-1, 5) for _ in range(3)] == [1, 2, 3]
    await d.conn.execute("UPDATE violations SET last_ts=0")
    assert await d.add_strike(-1, 5) == 1


async def test_report_builds(d):
    fb = FB()
    async def count(_):
        return 1000
    fb.get_chat_member_count = count
    await d.set("members_snapshot", 900)
    await d.log_security("spam_deleted", 5)
    txt = await guard.build_report(fb)
    assert "تقرير الظل" in txt and "رسائل محذوفة: 1" in txt and "1000</b> (+100)" in txt


async def test_group_ad_deleted_end_to_end(d, monkeypatch):
    """رسالة إعلانية من عضو عادي في مجموعة النقاش تُحذف وتُسجّل مخالفة، ورسالة نظيفة تُحتسب تعليقاً."""
    from aiogram import Bot, Dispatcher
    from aiogram.methods import DeleteMessage, GetChatAdministrators, SendMessage
    from aiogram.types import Message, Update

    import contest
    GROUP = -100777
    S.cfg = S.cfg.__class__(**{**S.cfg.__dict__, "discussion_chat": GROUP})
    calls = []

    async def fake_call(self, method, request_timeout=None):
        calls.append(type(method).__name__)
        if isinstance(method, GetChatAdministrators):
            return []
        if isinstance(method, SendMessage):
            return Message.model_validate({"message_id": 1, "date": 0, "chat": {"id": GROUP, "type": "supergroup"}})
        return True

    monkeypatch.setattr(Bot, "__call__", fake_call)
    dp = make_dp()
    bot = Bot("123456:ABCdefGHIjklMNOpqrsTUVwxyz012345678")

    def msg(i, text, reply=None):
        m = {"message_id": i, "date": int(time.time()), "chat": {"id": GROUP, "type": "supergroup"},
             "from": {"id": 5, "is_bot": False, "first_name": "S"}, "text": text}
        if reply:
            m["reply_to_message"] = {"message_id": reply, "date": 0, "chat": {"id": GROUP, "type": "supergroup"}}
        return Update.model_validate({"update_id": i, "message": m})

    try:
        await d.add_post(55, int(time.time()), "منشور")
        await d.map_thread(500, 55)
        await dp.feed_update(bot, msg(10, "اشترك في t.me/scam_ads الآن"))
        assert "DeleteMessage" in calls
        assert (await d.security_events())[0]["details"] == "رابط غير مسموح"
        calls.clear()
        await dp.feed_update(bot, msg(11, "منشور رائع جداً", reply=500))
        assert "DeleteMessage" not in calls
        assert (await d.get_post(55))["comments"] == 1
    finally:
        await bot.session.close()


async def test_id_command(d, monkeypatch):
    from aiogram import Bot
    from aiogram.methods import SendMessage
    from aiogram.types import Update
    sent = []

    async def fake_call(self, method, request_timeout=None):
        if isinstance(method, SendMessage):
            sent.append(method.text)
        return True

    monkeypatch.setattr(Bot, "__call__", fake_call)
    dp = make_dp()
    bot = Bot("123456:ABCdefGHIjklMNOpqrsTUVwxyz012345678")
    try:
        await dp.feed_update(bot, Update.model_validate({"update_id": 1, "message": {
            "message_id": 1, "date": 0, "chat": {"id": 4242, "type": "private"},
            "from": {"id": 4242, "is_bot": False, "first_name": "A"}, "text": "/id",
            "entities": [{"type": "bot_command", "offset": 0, "length": 3}]}}))
        assert "4242" in sent[0]
    finally:
        await bot.session.close()


async def test_owner_trusted_without_admin_ids(d):
    """إن نُسي ADMIN_IDS، لا يُعامل مالك القناة كمنقلب ويصله التنبيه."""
    S.cfg = S.cfg.__class__(**{**S.cfg.__dict__, "admins": frozenset()})
    S.owner_id = 7
    try:
        fb = FB()
        await guard.on_chat_member(upd(7, ChatMemberMember(user=u(60)), adm(60)), fb)
        assert not [c for c in fb.calls if c[0] == "promote_chat_member"]
        assert fb.sent and fb.sent[0][0] == 7
    finally:
        S.owner_id = None
