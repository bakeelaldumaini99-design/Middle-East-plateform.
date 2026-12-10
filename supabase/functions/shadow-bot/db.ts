// طبقة البيانات: كل الاستعلامات هنا، على مساحة `shadow` في Postgres.
import { now } from "./util.ts";

// deno-lint-ignore no-explicit-any
export type Row = Record<string, any>;
export interface Db {
  q(text: string, params?: unknown[]): Promise<Row[]>;
}

// يحوّل أعمدة bigint إلى أرقام عادية (معرّفات تيليجرام أصغر من 2^53)
function norm(r: Row): Row {
  for (const k in r) if (typeof r[k] === "bigint") r[k] = Number(r[k]);
  return r;
}

export class Store {
  constructor(private db: Db) {}

  async all(t: string, p: unknown[] = []) {
    return (await this.db.q(t, p)).map(norm);
  }
  async one(t: string, p: unknown[] = []) {
    return (await this.all(t, p))[0] ?? null;
  }
  async exec(t: string, p: unknown[] = []) {
    return await this.db.q(t, p);
  }

  // ---------- settings ----------
  async loadSettings(): Promise<Map<string, string>> {
    return new Map((await this.all("select key, value from shadow.settings")).map((r) => [r.key, r.value]));
  }
  async set(key: string, value: unknown) {
    await this.exec(
      "insert into shadow.settings(key,value) values($1,$2) on conflict(key) do update set value=excluded.value",
      [key, String(value)],
    );
  }
  async del(key: string) {
    await this.exec("delete from shadow.settings where key=$1", [key]);
  }
  async setBlob(key: string, data: Uint8Array) {
    await this.exec(
      "insert into shadow.blobs(key,data) values($1,$2) on conflict(key) do update set data=excluded.data", [key, data]);
  }
  async getBlob(key: string): Promise<Uint8Array | null> {
    const r = await this.one("select data from shadow.blobs where key=$1", [key]);
    return r ? new Uint8Array(r.data) : null;
  }

  /** يرجع true إن كان هذا التحديث عولج سابقاً (تيليجرام يعيد الإرسال عند الفشل). */
  async seen(updateId: number): Promise<boolean> {
    const r = await this.exec(
      "insert into shadow.updates(update_id,ts) values($1,$2) on conflict do nothing returning update_id",
      [updateId, now()]);
    return r.length === 0;
  }

  // ---------- users ----------
  /** يسجّل المستخدم أو يحدّثه؛ الحقل inserted = true إن كانت هذه أول مرة يدخل البوت. */
  async upsertUser(uid: number, username: string | null, fullName: string, lang: string | null = null, source: string | null = null) {
    const t = now();
    const r = await this.one(
      `insert into shadow.users(user_id,username,full_name,registered_at,lang,source,last_seen) values($1,$2,$3,$4,$5,$6,$4)
       on conflict(user_id) do update set username=excluded.username, full_name=excluded.full_name, last_seen=excluded.last_seen,
         lang=coalesce(excluded.lang, shadow.users.lang)
       returning *, (xmax = 0) as inserted`,
      [uid, username, fullName, t, lang, source]);
    return r!;
  }
  recentUsers(limit = 20) {
    return this.all("select * from shadow.users order by registered_at desc limit $1", [limit]);
  }
  allUsers() {
    return this.all("select * from shadow.users order by registered_at");
  }
  async userCounts(since: number) {
    return (await this.one(
      `select (select count(*) from shadow.users)::int total,
              (select count(*) from shadow.users where registered_at>=$1)::int new_today,
              (select count(*) from shadow.users where last_seen>=$1)::int active_today`, [since]))!;
  }
  getUser(uid: number) {
    return this.one("select * from shadow.users where user_id=$1", [uid]);
  }
  async setLink(uid: number, link: string) {
    await this.exec("update shadow.users set invite_link=$1 where user_id=$2", [link, uid]);
  }
  userByLink(link: string) {
    return this.one("select * from shadow.users where invite_link=$1", [link]);
  }
  async setBanned(uid: number, banned: boolean) {
    return (await this.exec("update shadow.users set banned=$1 where user_id=$2 returning user_id", [banned, uid])).length > 0;
  }

  // ---------- referrals ----------
  /** new | rejoin | dup | self | unknown_referrer */
  async addReferral(invitedId: number, name: string, username: string | null, referrerId: number, ts = now()) {
    if (invitedId === referrerId) return "self";
    if (!await this.getUser(referrerId)) return "unknown_referrer";
    const ex = await this.one("select * from shadow.referrals where invited_id=$1", [invitedId]);
    if (ex) {
      if (ex.active) return "dup";
      // عاد بعد المغادرة: يبقى المُحيل الأول ووقت الانضمام الأول
      await this.exec(
        "update shadow.referrals set active=true,left_at=null,invited_name=$1,invited_username=$2 where invited_id=$3",
        [name, username, invitedId]);
      return "rejoin";
    }
    await this.exec(
      "insert into shadow.referrals(invited_id,invited_name,invited_username,referrer_id,joined_at) values($1,$2,$3,$4,$5)",
      [invitedId, name, username, referrerId, ts]);
    return "new";
  }
  /** يرجع معرّف المُحيل إن كان المغادر منضماً عبر رابط. */
  async markLeft(invitedId: number, ts = now()): Promise<number | null> {
    const r = await this.all(
      "update shadow.referrals set active=false,left_at=$1 where invited_id=$2 and active returning referrer_id",
      [ts, invitedId]);
    return r[0]?.referrer_id ?? null;
  }
  referralRows() {
    return this.all(
      `select r.*, u.full_name as referrer_name, u.username as referrer_username, u.real_name as referrer_real,
              iu.real_name as invited_real
       from shadow.referrals r left join shadow.users u on u.user_id=r.referrer_id
       left join shadow.users iu on iu.user_id=r.invited_id order by r.joined_at`);
  }

  // ---------- activity ----------
  async addActivity(uid: number, kind: string, points: number, day: string, cap: number) {
    const r = await this.one(
      "select count(*)::int c from shadow.activity where user_id=$1 and kind=$2 and day=$3", [uid, kind, day]);
    if (r!.c >= cap) return false;
    await this.exec(
      "insert into shadow.activity(user_id,kind,points,day,ts) values($1,$2,$3,$4,$5)", [uid, kind, points, day, now()]);
    return true;
  }
  /** نشاط يُحتسب مرة واحدة لكل عنصر (منشور/رسالة)، مع حد يومي. */
  async addRefActivity(uid: number, kind: string, points: number, day: string, cap: number, ref: number): Promise<"ok" | "dup" | "cap"> {
    if (await this.one("select 1 from shadow.activity where user_id=$1 and kind=$2 and ref=$3", [uid, kind, ref])) return "dup";
    const r = await this.one(
      "select count(*)::int c from shadow.activity where user_id=$1 and kind=$2 and day=$3", [uid, kind, day]);
    if (r!.c >= cap) return "cap";
    await this.exec(
      "insert into shadow.activity(user_id,kind,points,day,ts,ref) values($1,$2,$3,$4,$5,$6)", [uid, kind, points, day, now(), ref]);
    return "ok";
  }
  async doCheckin(uid: number, day: string, points: number) {
    const r = await this.exec(
      "update shadow.users set last_checkin=$1 where user_id=$2 and last_checkin is distinct from $1 returning user_id",
      [day, uid]);
    return r.length > 0 && await this.addActivity(uid, "checkin", points, day, 1);
  }

  // ---------- scoreboard ----------
  async scoreboard(pInvite: number, minStayHours: number, start = 0, includeZero = false) {
    const cut = now() - minStayHours * 3600;
    const rows = await this.all(
      `select u.user_id,u.username,u.full_name,u.real_name,u.invite_link,u.registered_at,
        (select count(*) from shadow.referrals r where r.referrer_id=u.user_id and r.active and r.joined_at>=$1 and r.joined_at<=$2)::int valid_inv,
        (select count(*) from shadow.referrals r where r.referrer_id=u.user_id and r.active and r.joined_at>=$1 and r.joined_at>$2)::int pending_inv,
        (select count(*) from shadow.referrals r where r.referrer_id=u.user_id and not r.active and r.joined_at>=$1)::int left_inv,
        (select count(*) from shadow.referrals r where r.referrer_id=u.user_id and r.joined_at>=$1)::int total_inv,
        coalesce((select sum(points) from shadow.activity a where a.user_id=u.user_id and a.ts>=$1),0)::int act_pts,
        (select count(*) from shadow.activity a where a.user_id=u.user_id and a.kind='checkin' and a.ts>=$1)::int checkins,
        (select count(*) from shadow.activity a where a.user_id=u.user_id and a.kind='comment' and a.ts>=$1)::int comments,
        (select count(*) from shadow.activity a where a.user_id=u.user_id and a.kind='reaction' and a.ts>=$1)::int reactions,
        (select count(*) from shadow.activity a where a.user_id=u.user_id and a.kind='star' and a.ts>=$1)::int stars,
        (select count(*) from shadow.activity a where a.user_id=u.user_id and a.kind='view' and a.ts>=$1)::int views
       from shadow.users u where not u.banned`,
      [start, cut]);
    for (const r of rows) r.points = r.valid_inv * pInvite + r.act_pts;
    const out = rows.filter((r) => includeZero || r.points > 0);
    out.sort((a, b) => b.points - a.points || b.valid_inv - a.valid_inv || a.registered_at - b.registered_at);
    out.forEach((r, i) => (r.rank = i + 1));
    return out;
  }

  // ---------- winners ----------
  async saveWinners(rows: Row[], method: string) {
    const t = now();
    for (let i = 0; i < rows.length; i++) {
      await this.exec(
        "insert into shadow.winners(user_id,place,points,method,drawn_at) values($1,$2,$3,$4,$5)",
        [rows[i].user_id, i + 1, rows[i].points, method, t]);
    }
  }
  winners() {
    return this.all(
      `select w.*, u.full_name, u.username from shadow.winners w left join shadow.users u on u.user_id=w.user_id
       order by w.drawn_at desc, w.place`);
  }
  async stats(start = 0) {
    return (await this.one(
      `select (select count(*) from shadow.users)::int users,
              (select count(*) from shadow.users where banned)::int banned,
              (select count(*) from shadow.referrals where joined_at>=$1)::int joins,
              (select count(*) from shadow.referrals where active and joined_at>=$1)::int active,
              (select count(*) from shadow.activity where ts>=$1)::int activities`, [start]))!;
  }

  // ---------- broadcasts (طابور الإرسال الجماعي) ----------
  async addBroadcast(text: string, by: number) {
    await this.exec("insert into shadow.broadcasts(text,created_by,created_at) values($1,$2,$3)", [text, by, now()]);
    return (await this.one("select count(*)::int c from shadow.users where not banned"))!.c as number;
  }
  activeBroadcast() {
    return this.one("select * from shadow.broadcasts where not done order by id limit 1");
  }
  broadcastTargets(lastUid: number, limit: number) {
    return this.all(
      "select user_id from shadow.users where not banned and user_id>$1 order by user_id limit $2", [lastUid, limit]);
  }
  async updateBroadcast(id: number, lastUid: number, ok: number, fail: number, done: boolean) {
    await this.exec(
      "update shadow.broadcasts set last_uid=$2, ok=ok+$3, fail=fail+$4, done=$5 where id=$1", [id, lastUid, ok, fail, done]);
  }

  // ================= الحماية =================
  async logSecurity(kind: string, actor: number | null = null, target: number | null = null, details = "") {
    await this.exec(
      "insert into shadow.security_log(ts,kind,actor_id,target_id,details) values($1,$2,$3,$4,$5)",
      [now(), kind, actor, target, details]);
  }
  securityEvents(limit = 20, since = 0) {
    return this.all("select * from shadow.security_log where ts>=$1 order by id desc limit $2", [since, limit]);
  }
  async addStrike(chatId: number, uid: number, decayDays = 7): Promise<number> {
    const t = now();
    const r = await this.one("select * from shadow.violations where chat_id=$1 and user_id=$2", [chatId, uid]);
    const count = !r || t - r.last_ts > decayDays * 86400 ? 1 : r.count + 1;
    await this.exec(
      `insert into shadow.violations(chat_id,user_id,count,last_ts) values($1,$2,$3,$4)
       on conflict(chat_id,user_id) do update set count=excluded.count,last_ts=excluded.last_ts`, [chatId, uid, count, t]);
    return count;
  }

  /** نافذة زمنية منزلقة في قاعدة البيانات (للإغراق والتخريب)؛ ترجع عدد الأحداث داخل النافذة. */
  async windowHit(key: string, windowSec: number, t = Date.now() / 1000): Promise<number> {
    await this.exec("insert into shadow.window_events(k,ts) values($1,$2)", [key, t]);
    const r = await this.one("select count(*)::int c from shadow.window_events where k=$1 and ts>$2", [key, t - windowSec]);
    return r!.c;
  }
  async windowClear(key: string) {
    await this.exec("delete from shadow.window_events where k=$1", [key]);
  }

  private col(table: "words" | "whitelist") {
    return table === "words" ? "word" : "item";
  }
  async listItems(table: "words" | "whitelist"): Promise<string[]> {
    const c = this.col(table);
    return (await this.all(`select ${c} v from shadow.${table} order by ${c}`)).map((r) => r.v);
  }
  async addItem(table: "words" | "whitelist", v: string) {
    await this.exec(`insert into shadow.${table}(${this.col(table)}) values($1) on conflict do nothing`, [v]);
  }
  async delItem(table: "words" | "whitelist", v: string) {
    return (await this.exec(`delete from shadow.${table} where ${this.col(table)}=$1 returning 1`, [v])).length > 0;
  }
  async addPromoted(uid: number) {
    await this.exec("insert into shadow.promoted(user_id,ts) values($1,$2) on conflict(user_id) do update set ts=$2", [uid, now()]);
  }
  async delPromoted(uid: number) {
    await this.exec("delete from shadow.promoted where user_id=$1", [uid]);
  }

  // ---------- المنشورات ----------
  async addPost(postId: number, date: number, preview: string) {
    await this.exec("insert into shadow.posts(post_id,date,preview) values($1,$2,$3) on conflict do nothing", [postId, date, preview]);
  }
  async setReactions(postId: number, reactions: Record<string, number>) {
    const total = Object.values(reactions).reduce((a, b) => a + b, 0);
    await this.exec(
      `insert into shadow.posts(post_id,date,preview,reactions,reaction_total) values($1,$2,'',$3,$4)
       on conflict(post_id) do update set reactions=excluded.reactions, reaction_total=excluded.reaction_total`,
      [postId, now(), JSON.stringify(reactions), total]);
    return total;
  }
  async mapThread(groupMsgId: number, postId: number) {
    await this.exec(
      "insert into shadow.post_threads(group_msg_id,post_id) values($1,$2) on conflict(group_msg_id) do update set post_id=$2",
      [groupMsgId, postId]);
  }
  async addComment(groupMsgId: number): Promise<number | null> {
    const r = await this.all(
      `update shadow.posts set comments=comments+1 where post_id=(select post_id from shadow.post_threads where group_msg_id=$1)
       returning post_id`, [groupMsgId]);
    return r[0]?.post_id ?? null;
  }
  // ---------- كشف الرشق ----------
  async logReaction(postId: number, ts: number, total: number) {
    await this.exec(
      "insert into shadow.reaction_log(post_id,ts,total) values($1,$2,$3) on conflict(post_id,ts) do update set total=excluded.total",
      [postId, ts, total]);
  }
  async reactionLog(postId: number): Promise<{ ts: number; total: number }[]> {
    return (await this.all(
      "select ts,total from (select ts,total from shadow.reaction_log where post_id=$1 order by ts desc limit 500) x order by ts",
      [postId])).map((r) => ({ ts: Number(r.ts), total: Number(r.total) }));
  }
  /** وسيط تفاعلات آخر 20 منشوراً قبل هذا المنشور. */
  async reactionBaseline(postId: number): Promise<number> {
    const r = await this.one(
      `select coalesce(percentile_cont(0.5) within group (order by reaction_total), 0)::float8 m
       from (select reaction_total from shadow.posts where post_id<$1 order by post_id desc limit 20) x`, [postId]);
    return Number(r?.m ?? 0);
  }
  async setBoost(postId: number, score: number) {
    await this.exec("update shadow.posts set boost_score=$2 where post_id=$1", [postId, score]);
  }
  async setBoostAlerted(postId: number, level: number) {
    await this.exec("update shadow.posts set boost_alerted=$2 where post_id=$1", [postId, level]);
  }
  postsSince(since: number) {
    return this.all("select post_id from shadow.posts where date>=$1 order by post_id desc limit 300", [since]);
  }
  getPost(postId: number) {
    return this.one("select * from shadow.posts where post_id=$1", [postId]);
  }
  topPosts(since: number, limit = 10) {
    return this.all(
      `select *, reaction_total+comments*2 as score from shadow.posts where date>=$1
       order by score desc, post_id desc limit $2`, [since, limit]);
  }

  // ---------- حركة الأعضاء ----------
  async memberEvent(uid: number, kind: string, viaLink: boolean, name: string | null = null, username: string | null = null) {
    await this.exec(
      "insert into shadow.member_events(user_id,kind,ts,via_link,name,username) values($1,$2,$3,$4,$5,$6)",
      [uid, kind, now(), viaLink, name, username]);
  }
  recentJoins(limit = 20) {
    return this.all(
      `select me.*, r.referrer_id, ru.full_name referrer_name, ru.real_name referrer_real, iu.real_name real_name
       from shadow.member_events me
       left join shadow.referrals r on r.invited_id=me.user_id
       left join shadow.users ru on ru.user_id=r.referrer_id
       left join shadow.users iu on iu.user_id=me.user_id
       where me.kind='join' order by me.id desc limit $1`, [limit]);
  }

  // ---------- الاسم الحقيقي ----------
  async setNameState(uid: number, state: string) {
    await this.exec("update shadow.users set name_state=$1 where user_id=$2", [state, uid]);
  }
  async acceptName(uid: number, name: string) {
    await this.exec(
      `update shadow.users set real_name=$1, name_state='ok', name_attempts=0, name_lock_until=null,
         name_at=coalesce(name_at, $3) where user_id=$2`, [name, uid, now()]);
  }
  /** المسجّلون بأسمائهم الحقيقية بترتيب التسجيل (الأقدم أولاً). */
  namedUsers() {
    return this.all(
      "select user_id, real_name, name_at from shadow.users where real_name is not null and not banned order by name_at, user_id");
  }
  /** يسجّل محاولة فاشلة؛ بعد maxTries يُقفل المستخدم lockSec ثانية. */
  async failNameAttempt(uid: number, maxTries: number, lockSec: number) {
    const r = await this.one(
      `update shadow.users set name_attempts=name_attempts+1,
         name_lock_until = case when name_attempts+1 >= $2 then $3::bigint else name_lock_until end
       where user_id=$1 returning name_attempts`, [uid, maxTries, now() + lockSec]);
    if (r && r.name_attempts >= maxTries) await this.exec("update shadow.users set name_attempts=0 where user_id=$1", [uid]);
    return r?.name_attempts ?? 0;
  }
  async resetName(uid: number) {
    return (await this.exec(
      "update shadow.users set real_name=null, name_state='pending', name_attempts=0, name_lock_until=null where user_id=$1 returning 1",
      [uid])).length > 0;
  }
  async countEvents(kind: string, since: number): Promise<number> {
    return (await this.one("select count(*)::int c from shadow.member_events where kind=$1 and ts>=$2", [kind, since]))!.c;
  }

  // ---------- التحقق والحذف المؤجل ----------
  async addCaptcha(chatId: number, uid: number, msgId: number, deadline: number) {
    await this.exec(
      `insert into shadow.captcha(chat_id,user_id,msg_id,deadline) values($1,$2,$3,$4)
       on conflict(chat_id,user_id) do update set msg_id=$3, deadline=$4`, [chatId, uid, msgId, deadline]);
  }
  async popCaptcha(chatId: number, uid: number) {
    return (await this.all("delete from shadow.captcha where chat_id=$1 and user_id=$2 returning *", [chatId, uid]))[0] ?? null;
  }
  expiredCaptchas(t = now()) {
    return this.all("select * from shadow.captcha where deadline<=$1", [t]);
  }
  async deleteLater(chatId: number, msgId: number, delaySec: number) {
    await this.exec(
      "insert into shadow.pending_deletes(chat_id,msg_id,due) values($1,$2,$3) on conflict do nothing", [chatId, msgId, now() + delaySec]);
  }
  duePendingDeletes(t = now()) {
    return this.all("delete from shadow.pending_deletes where due<=$1 returning *", [t]);
  }

  /** تنظيف دوري للجداول المؤقتة. */
  async cleanup() {
    const t = now();
    await this.exec("delete from shadow.updates where ts<$1", [t - 3 * 86400]);
    await this.exec("delete from shadow.window_events where ts<$1", [t - 3600]);
    await this.exec("delete from shadow.reaction_log where ts<$1", [t - 30 * 86400]);
  }
}

export function pickWinners(board: Row[], n: number, mode: string, rnd = Math.random): Row[] {
  if (mode !== "raffle") return board.slice(0, n);
  const pool = [...board];
  const out: Row[] = [];
  while (pool.length && out.length < n) {
    const weights = pool.map((p) => Math.max(p.points, 1));
    let x = rnd() * weights.reduce((a, b) => a + b, 0);
    let i = 0;
    while (x >= weights[i] && i < pool.length - 1) x -= weights[i++];
    out.push(pool.splice(i, 1)[0]);
  }
  return out;
}
