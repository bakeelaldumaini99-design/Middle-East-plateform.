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
    )
