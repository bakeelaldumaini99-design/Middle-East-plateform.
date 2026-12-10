"""طبقة قاعدة البيانات (SQLite). كل الأوقات بالثواني (Unix)."""
import random
import time

import aiosqlite

SCHEMA = """
CREATE TABLE IF NOT EXISTS users(
  user_id INTEGER PRIMARY KEY,
  username TEXT, full_name TEXT,
  invite_link TEXT,
  registered_at INTEGER NOT NULL,
  banned INTEGER NOT NULL DEFAULT 0,
  last_checkin TEXT
);
CREATE TABLE IF NOT EXISTS referrals(
  invited_id INTEGER PRIMARY KEY,
  invited_name TEXT, invited_username TEXT,
  referrer_id INTEGER NOT NULL,
  joined_at INTEGER NOT NULL,
  left_at INTEGER,
  active INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS ix_ref_referrer ON referrals(referrer_id);
CREATE TABLE IF NOT EXISTS activity(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  kind TEXT NOT NULL,
  points INTEGER NOT NULL,
  day TEXT NOT NULL,
  ts INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_act_user ON activity(user_id, kind, day);
CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS winners(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL, place INTEGER NOT NULL,
  points INTEGER NOT NULL, method TEXT NOT NULL, drawn_at INTEGER NOT NULL
);
"""


class DB:
    def __init__(self, path: str):
        self.path = path
        self.conn: aiosqlite.Connection | None = None

    async def connect(self):
        self.conn = await aiosqlite.connect(self.path)
        self.conn.row_factory = aiosqlite.Row
        await self.conn.execute("PRAGMA journal_mode=WAL")
        await self.conn.executescript(SCHEMA)
        await self.conn.commit()

    async def close(self):
        if self.conn:
            await self.conn.close()

    async def _all(self, q, args=()):
        async with self.conn.execute(q, args) as cur:
            return [dict(r) for r in await cur.fetchall()]

    async def _one(self, q, args=()):
        rows = await self._all(q, args)
        return rows[0] if rows else None

    # ---------- settings ----------
    async def get(self, key, default=None):
        r = await self._one("SELECT value FROM settings WHERE key=?", (key,))
        return r["value"] if r else default

    async def set(self, key, value):
        await self.conn.execute(
            "INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
            (key, str(value)),
        )
        await self.conn.commit()

    async def contest(self) -> dict:
        return {
            "active": (await self.get("active", "0")) == "1",
            "start": int(await self.get("start_ts", "0")),
            "end": int(await self.get("end_ts", "0")),
            "prize": await self.get("prize", ""),
            "board_msg": int(await self.get("board_msg_id", "0")),
        }

    # ---------- users ----------
    async def upsert_user(self, uid, username, full_name):
        await self.conn.execute(
            """INSERT INTO users(user_id,username,full_name,registered_at) VALUES(?,?,?,?)
               ON CONFLICT(user_id) DO UPDATE SET username=excluded.username, full_name=excluded.full_name""",
            (uid, username, full_name, int(time.time())),
        )
        await self.conn.commit()

    async def get_user(self, uid):
        return await self._one("SELECT * FROM users WHERE user_id=?", (uid,))

    async def set_link(self, uid, link):
        await self.conn.execute("UPDATE users SET invite_link=? WHERE user_id=?", (link, uid))
        await self.conn.commit()

    async def user_by_link(self, link):
        return await self._one("SELECT * FROM users WHERE invite_link=?", (link,))

    async def set_banned(self, uid, banned: bool):
        cur = await self.conn.execute("UPDATE users SET banned=? WHERE user_id=?", (int(banned), uid))
        await self.conn.commit()
        return cur.rowcount > 0

    async def all_user_ids(self):
        return [r["user_id"] for r in await self._all("SELECT user_id FROM users WHERE banned=0")]

    # ---------- referrals ----------
    async def add_referral(self, invited_id, name, username, referrer_id, ts=None) -> str:
        """يرجع: new | rejoin | dup | self | unknown_referrer"""
        ts = ts or int(time.time())
        if invited_id == referrer_id:
            return "self"
        if not await self.get_user(referrer_id):
            return "unknown_referrer"
        ex = await self._one("SELECT * FROM referrals WHERE invited_id=?", (invited_id,))
        if ex:
            if ex["active"]:
                return "dup"
            # عاد بعد المغادرة: يبقى المُحيل الأول ووقت الانضمام الأول (لا يمكن تدوير الدعوات)
            await self.conn.execute(
                "UPDATE referrals SET active=1,left_at=NULL,invited_name=?,invited_username=? WHERE invited_id=?",
                (name, username, invited_id),
            )
            await self.conn.commit()
            return "rejoin"
        await self.conn.execute(
            "INSERT INTO referrals(invited_id,invited_name,invited_username,referrer_id,joined_at) VALUES(?,?,?,?,?)",
            (invited_id, name, username, referrer_id, ts),
        )
        await self.conn.commit()
        return "new"

    async def mark_left(self, invited_id, ts=None):
        cur = await self.conn.execute(
            "UPDATE referrals SET active=0,left_at=? WHERE invited_id=? AND active=1",
            (ts or int(time.time()), invited_id),
        )
        await self.conn.commit()
        return cur.rowcount > 0

    async def referral_rows(self):
        return await self._all(
            """SELECT r.*, u.full_name AS referrer_name, u.username AS referrer_username
               FROM referrals r LEFT JOIN users u ON u.user_id=r.referrer_id ORDER BY r.joined_at"""
        )

    # ---------- activity ----------
    async def add_activity(self, uid, kind, points, day, cap_per_day) -> bool:
        r = await self._one(
            "SELECT COUNT(*) AS c FROM activity WHERE user_id=? AND kind=? AND day=?", (uid, kind, day)
        )
        if r["c"] >= cap_per_day:
            return False
        await self.conn.execute(
            "INSERT INTO activity(user_id,kind,points,day,ts) VALUES(?,?,?,?,?)",
            (uid, kind, points, day, int(time.time())),
        )
        await self.conn.commit()
        return True

    async def do_checkin(self, uid, day, points) -> bool:
        u = await self.get_user(uid)
        if not u or u["last_checkin"] == day:
            return False
        await self.conn.execute("UPDATE users SET last_checkin=? WHERE user_id=?", (day, uid))
        await self.conn.commit()
        return await self.add_activity(uid, "checkin", points, day, 1)

    # ---------- scoreboard ----------
    async def scoreboard(self, p_invite, min_stay_hours, start_ts=0, include_zero=False):
        cut = int(time.time()) - min_stay_hours * 3600
        rows = await self._all(
            """SELECT u.user_id,u.username,u.full_name,u.invite_link,u.registered_at,
              (SELECT COUNT(*) FROM referrals r WHERE r.referrer_id=u.user_id AND r.active=1
                  AND r.joined_at>=:s AND r.joined_at<=:cut) AS valid_inv,
              (SELECT COUNT(*) FROM referrals r WHERE r.referrer_id=u.user_id AND r.active=1
                  AND r.joined_at>=:s AND r.joined_at>:cut) AS pending_inv,
              (SELECT COUNT(*) FROM referrals r WHERE r.referrer_id=u.user_id AND r.active=0
                  AND r.joined_at>=:s) AS left_inv,
              (SELECT COUNT(*) FROM referrals r WHERE r.referrer_id=u.user_id AND r.joined_at>=:s) AS total_inv,
              COALESCE((SELECT SUM(points) FROM activity a WHERE a.user_id=u.user_id AND a.ts>=:s),0) AS act_pts,
              COALESCE((SELECT COUNT(*) FROM activity a WHERE a.user_id=u.user_id AND a.kind='checkin' AND a.ts>=:s),0) AS checkins,
              COALESCE((SELECT COUNT(*) FROM activity a WHERE a.user_id=u.user_id AND a.kind='comment' AND a.ts>=:s),0) AS comments,
              COALESCE((SELECT COUNT(*) FROM activity a WHERE a.user_id=u.user_id AND a.kind='reaction' AND a.ts>=:s),0) AS reactions
            FROM users u WHERE u.banned=0""",
            {"s": start_ts, "cut": cut},
        )
        for r in rows:
            r["points"] = r["valid_inv"] * p_invite + r["act_pts"]
        if not include_zero:
            rows = [r for r in rows if r["points"] > 0]
        rows.sort(key=lambda r: (-r["points"], -r["valid_inv"], r["registered_at"]))
        for i, r in enumerate(rows, 1):
            r["rank"] = i
        return rows

    # ---------- winners ----------
    async def save_winners(self, rows, method):
        now = int(time.time())
        for place, r in enumerate(rows, 1):
            await self.conn.execute(
                "INSERT INTO winners(user_id,place,points,method,drawn_at) VALUES(?,?,?,?,?)",
                (r["user_id"], place, r["points"], method, now),
            )
        await self.conn.commit()

    async def winners(self):
        return await self._all(
            """SELECT w.*, u.full_name, u.username FROM winners w LEFT JOIN users u ON u.user_id=w.user_id
               ORDER BY w.drawn_at DESC, w.place"""
        )

    async def stats(self, start_ts=0):
        u = await self._one("SELECT COUNT(*) c FROM users")
        b = await self._one("SELECT COUNT(*) c FROM users WHERE banned=1")
        t = await self._one("SELECT COUNT(*) c FROM referrals WHERE joined_at>=?", (start_ts,))
        a = await self._one("SELECT COUNT(*) c FROM referrals WHERE active=1 AND joined_at>=?", (start_ts,))
        x = await self._one("SELECT COUNT(*) c FROM activity WHERE ts>=?", (start_ts,))
        return {"users": u["c"], "banned": b["c"], "joins": t["c"], "active": a["c"], "activities": x["c"]}


def pick_winners(board, n, mode):
    """board مرتبة تنازلياً. top = الأعلى نقاطاً، raffle = قرعة موزونة بالنقاط دون تكرار."""
    if mode == "raffle":
        pool = list(board)
        out = []
        while pool and len(out) < n:
            w = random.choices(pool, weights=[max(p["points"], 1) for p in pool], k=1)[0]
            out.append(w)
            pool.remove(w)
        return out
    return board[:n]
