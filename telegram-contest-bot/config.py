import os
from dataclasses import dataclass, field

from dotenv import load_dotenv

load_dotenv()


def _int(name: str, default: int) -> int:
    v = os.getenv(name, "").strip()
    return int(v) if v else default


def _channel(v: str):
    v = v.strip()
    if v.lstrip("-").isdigit():
        return int(v)
    return v if v.startswith("@") else "@" + v


@dataclass(frozen=True)
class Config:
    token: str
    channel: object
    channel_url: str = ""
    discussion_chat: int | None = None
    admins: frozenset = field(default_factory=frozenset)
    p_invite: int = 10
    p_checkin: int = 1
    p_comment: int = 1
    comment_cap: int = 5
    p_reaction: int = 1
    reaction_cap: int = 5
    min_stay_hours: int = 24
    winners_count: int = 3
    draw_mode: str = "top"
    board_interval_min: int = 180
    timezone: str = "Asia/Aden"
    db_path: str = "contest.db"
    # ---- الحماية ----
    toggles: dict = field(default_factory=dict)
    whitelist: tuple = ()
    captcha_seconds: int = 120
    flood_msgs: int = 6
    flood_seconds: int = 10
    strikes_mute: int = 3
    strikes_ban: int = 5
    mute_minutes: int = 1440
    nuke_limit: int = 5
    nuke_window: int = 60
    spike_joins: int = 150
    report_hour: int = 21


# مفاتيح الحماية وقيمها الافتراضية (يمكن تغييرها من .env أو بالأمر /toggle)
TOGGLES = {
    "links": ("حذف الروابط في المجموعة", 1),
    "forwards": ("حذف الرسائل المُعاد توجيهها", 1),
    "captcha": ("التحقق من الأعضاء الجدد", 1),
    "flood": ("منع التكرار والإغراق", 1),
    "words": ("حذف الكلمات المحظورة", 1),
    "service": ("حذف رسائل دخل/غادر", 1),
    "channel_ads": ("حذف الروابط من منشورات القناة", 0),
    "autodefense": ("الدفاع التلقائي ضد الانقلاب", 1),
    "protect_info": ("استرجاع اسم/وصف/صورة القناة", 1),
}


def load() -> Config:
    token = os.getenv("BOT_TOKEN", "").strip()
    channel = os.getenv("CHANNEL_ID", "").strip()
    if not token or not channel:
        raise SystemExit("ضع BOT_TOKEN و CHANNEL_ID في ملف .env")
    disc = os.getenv("DISCUSSION_CHAT_ID", "").strip()
    admins = frozenset(int(x) for x in os.getenv("ADMIN_IDS", "").replace(" ", "").split(",") if x)
    return Config(
        token=token,
        channel=_channel(channel),
        channel_url=os.getenv("CHANNEL_URL", "").strip(),
        discussion_chat=int(disc) if disc else None,
        admins=admins,
        p_invite=_int("POINTS_PER_INVITE", 10),
        p_checkin=_int("POINTS_CHECKIN", 1),
        p_comment=_int("POINTS_COMMENT", 1),
        comment_cap=_int("COMMENT_DAILY_CAP", 5),
        p_reaction=_int("POINTS_REACTION", 1),
        reaction_cap=_int("REACTION_DAILY_CAP", 5),
        min_stay_hours=_int("MIN_STAY_HOURS", 24),
        winners_count=_int("WINNERS_COUNT", 3),
        draw_mode=os.getenv("DRAW_MODE", "top").strip() or "top",
        board_interval_min=_int("BOARD_INTERVAL_MIN", 180),
        timezone=os.getenv("TIMEZONE", "Asia/Aden").strip() or "Asia/Aden",
        db_path=os.getenv("DB_PATH", "contest.db").strip() or "contest.db",
        toggles={k: bool(_int("GUARD_" + k.upper(), d)) for k, (_, d) in TOGGLES.items()},
        whitelist=tuple(x.strip().lower().lstrip("@") for x in os.getenv("WHITELIST", "").split(",") if x.strip()),
        captcha_seconds=_int("CAPTCHA_SECONDS", 120),
        flood_msgs=_int("FLOOD_MSGS", 6),
        flood_seconds=_int("FLOOD_SECONDS", 10),
        strikes_mute=_int("STRIKES_MUTE", 3),
        strikes_ban=_int("STRIKES_BAN", 5),
        mute_minutes=_int("MUTE_MINUTES", 1440),
        nuke_limit=_int("NUKE_LIMIT", 5),
        nuke_window=_int("NUKE_WINDOW", 60),
        spike_joins=_int("SPIKE_JOINS", 150),
        report_hour=_int("REPORT_HOUR", 21),
    )
