import asyncio
import os
import sys
import time
from datetime import datetime

import pytest
import pytest_asyncio
from aiogram.types import Chat, ChatInviteLink, ChatMemberLeft, ChatMemberMember, ChatMemberUpdated, User

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
import config  # noqa: E402
import contest  # noqa: E402
import guard  # noqa: E402
import state as S  # noqa: E402
from db import DB, pick_winners  # noqa: E402
from exporter import build_csv, build_xlsx  # noqa: E402

pytestmark = pytest.mark.asyncio(loop_scope="function")
CH = Chat(id=-100123, type="channel", username="chan")


def make_dp():
    """موزّع جديد لكل اختبار (aiogram يمنع ربط الـ Router بأكثر من موزّع)."""
    from aiogram import Dispatcher
    dp = Dispatcher()
    for r in (guard.router, contest.router):
        r._parent_router = None
        dp.include_router(r)
    return dp


class FB:
    """بوت وهمي يسجّل الرسائل والطلبات."""
    def __init__(self):
        self.sent, self.calls = [], []

    async def send_message(self, uid, text, **kw):
        self.sent.append((uid, text))

    def __getattr__(self, name):
        async def f(*a, **kw):
            self.calls.append((name, a, kw))
            return True
        return f


@pytest_asyncio.fixture
async def d(tmp_path):
    db = DB(str(tmp_path / "t.db"))
    await db.connect()
    S.db = db
    S.cfg = config.Config(token="x", channel="@chan", admins=frozenset({1}), min_stay_hours=24,
                          toggles={k: bool(v) for k, (_, v) in config.TOGGLES.items()})
    S.bot_id, S.channel_id, S.channel_username = 99, -100123, "chan"
    for uid in (10, 20, 30):
        await db.upsert_user(uid, f"u{uid}", f"User {uid}")
    yield db
    await db.close()


def ev(uid, old, new, link_name=None):
    u = User(id=uid, is_bot=False, first_name=f"N{uid}")
    mk = lambda s: ChatMemberMember(user=u) if s == "m" else ChatMemberLeft(user=u)
    link = ChatInviteLink(invite_link="https://t.me/+abc", creator=User(id=99, is_bot=True, first_name="b"),
                          creates_join_request=False, is_primary=False, is_revoked=False, name=link_name) if link_name else None
    return ChatMemberUpdated(chat=CH, from_user=u, date=datetime.now(), old_chat_member=mk(old),
                             new_chat_member=mk(new), invite_link=link)


async def test_join_leave_rejoin(d):
    await guard.on_chat_member(ev(100, "l", "m", "r10"), FB())
    assert (await d.referral_rows())[0]["referrer_id"] == 10
    await guard.on_chat_member(ev(100, "m", "l"), FB())
    assert (await d.referral_rows())[0]["active"] == 0
    # يعود عبر مُحيل آخر: يبقى الأول ولا يتكرر
    await guard.on_chat_member(ev(100, "l", "m", "r20"), FB())
    rows = await d.referral_rows()
    assert len(rows) == 1 and rows[0]["referrer_id"] == 10 and rows[0]["active"] == 1


async def test_self_and_unknown_and_no_link(d):
    await guard.on_chat_member(ev(10, "l", "m", "r10"), FB())      # ذاتي
    await guard.on_chat_member(ev(101, "l", "m", "r777"), FB())    # مُحيل غير مسجل
    await guard.on_chat_member(ev(102, "l", "m"), FB())            # بلا رابط
    assert await d.referral_rows() == []


async def test_min_stay_and_scoreboard(d):
    old = int(time.time()) - 48 * 3600
    await d.add_referral(1, "a", None, 10, ts=old)             # محتسب
    await d.add_referral(2, "b", None, 10)                     # قيد الانتظار
    await d.add_referral(3, "c", None, 20, ts=old)
    await d.mark_left(3)                                       # غادر
    b = await d.scoreboard(10, 24)
    assert [r["user_id"] for r in b] == [10]
    r = b[0]
    assert (r["valid_inv"], r["pending_inv"], r["points"]) == (1, 1, 10)
    full = await d.scoreboard(10, 24, include_zero=True)
    u20 = next(x for x in full if x["user_id"] == 20)
    assert u20["left_inv"] == 1 and u20["points"] == 0


async def test_checkin_and_caps(d):
    assert await d.do_checkin(10, "2026-01-01", 1)
    assert not await d.do_checkin(10, "2026-01-01", 1)
    assert await d.do_checkin(10, "2026-01-02", 1)
    for i in range(5):
        assert await d.add_activity(10, "comment", 1, "2026-01-01", 5)
    assert not await d.add_activity(10, "comment", 1, "2026-01-01", 5)
    b = await d.scoreboard(10, 24)
    assert b[0]["points"] == 2 + 5


async def test_start_ts_filters(d):
    await d.add_referral(1, "a", None, 10, ts=int(time.time()) - 72 * 3600)
    assert (await d.scoreboard(10, 24, start_ts=int(time.time()) - 3600)) == []


async def test_ban_removes_from_board(d):
    await d.add_referral(1, "a", None, 10, ts=int(time.time()) - 72 * 3600)
    await d.set_banned(10, True)
    assert await d.scoreboard(10, 24) == []


async def test_draw_modes(d):
    old = int(time.time()) - 72 * 3600
    for i in range(3):
        await d.add_referral(100 + i, "x", None, 10, ts=old)
    await d.add_referral(200, "y", None, 20, ts=old)
    b = await d.scoreboard(10, 24)
    assert [w["user_id"] for w in pick_winners(b, 1, "top")] == [10]
    r = pick_winners(b, 5, "raffle")
    assert sorted(w["user_id"] for w in r) == [10, 20]


async def test_export(d):
    await d.add_referral(1, "اسم عربي", "ar", 10, ts=int(time.time()) - 72 * 3600)
    b = await d.scoreboard(10, 24, include_zero=True)
    refs = await d.referral_rows()
    x = build_xlsx(b, refs, [], "Asia/Aden")
    assert x[:2] == b"PK"
    assert "اسم عربي".encode() in build_csv(refs, "Asia/Aden")


async def test_admin_commands_via_dispatcher(d, monkeypatch):
    """يتحقق أن غلاف admin_only يحقن المتغيرات صحيحاً وأن غير المشرف يُتجاهل."""
    from aiogram import Bot, Dispatcher
    from aiogram.types import Update

    sent = []

    async def fake_call(self, method, request_timeout=None):
        sent.append(method)
        return True

    monkeypatch.setattr(Bot, "__call__", fake_call)
    dp = make_dp()
    bot = Bot("123456:ABCdefGHIjklMNOpqrsTUVwxyz012345678")

    def upd(uid, text, i):
        n = len(text.split()[0])
        return Update.model_validate({"update_id": i, "message": {
            "message_id": i, "date": int(time.time()), "chat": {"id": uid, "type": "private"},
            "from": {"id": uid, "is_bot": False, "first_name": "A"}, "text": text,
            "entities": [{"type": "bot_command", "offset": 0, "length": n}]}})

    try:
        await dp.feed_update(bot, upd(2, "/startcontest 24 x", 1))      # غير مشرف
        assert (await d.contest())["active"] is False and sent == []
        await dp.feed_update(bot, upd(1, "/startcontest 24 آيفون 16", 2))  # مشرف
        c = await d.contest()
        assert c["active"] is True and c["prize"] == "آيفون 16" and c["end"] - c["start"] == 24 * 3600
        assert len(sent) == 1
    finally:
        await bot.session.close()


async def test_referrer_notified_on_join_and_leave(d):
    fb = FB()
    await guard.on_chat_member(ev(100, "l", "m", "r10"), fb)
    await guard.on_chat_member(ev(100, "m", "l"), fb)
    assert [u for u, _ in fb.sent] == [10, 10]
    assert "انضم" in fb.sent[0][1] and "هرب" in fb.sent[1][1]
