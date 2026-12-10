-- 🌑 ظل الشرق — جداول بوت تيليجرام (حماية القناة + المسابقات)
-- في مساحة منفصلة `shadow` لا تتعارض مع جداول الموقع ولا تُعرض عبر واجهة Supabase العامة.
create schema if not exists shadow;
revoke all on schema shadow from anon, authenticated;

create table if not exists shadow.settings(key text primary key, value text);
create table if not exists shadow.blobs(key text primary key, data bytea);
create table if not exists shadow.updates(update_id bigint primary key, ts bigint not null);

-- ===== المسابقات =====
create table if not exists shadow.users(
  user_id bigint primary key, username text, full_name text, invite_link text,
  registered_at bigint not null, banned boolean not null default false, last_checkin text
);
create table if not exists shadow.referrals(
  invited_id bigint primary key, invited_name text, invited_username text,
  referrer_id bigint not null, joined_at bigint not null, left_at bigint,
  active boolean not null default true
);
create index if not exists ix_ref_referrer on shadow.referrals(referrer_id);
create table if not exists shadow.activity(
  id bigserial primary key, user_id bigint not null, kind text not null,
  points int not null, day text not null, ts bigint not null
);
create index if not exists ix_act_user on shadow.activity(user_id, kind, day);
create table if not exists shadow.winners(
  id bigserial primary key, user_id bigint not null, place int not null,
  points int not null, method text not null, drawn_at bigint not null
);
create table if not exists shadow.broadcasts(
  id bigserial primary key, text text not null, created_by bigint not null, last_uid bigint not null default 0,
  ok int not null default 0, fail int not null default 0, done boolean not null default false, created_at bigint not null
);

-- ===== الحماية والإحصاءات =====
create table if not exists shadow.posts(
  post_id bigint primary key, date bigint not null, preview text,
  reactions jsonb not null default '{}', reaction_total int not null default 0, comments int not null default 0
);
create table if not exists shadow.post_threads(group_msg_id bigint primary key, post_id bigint not null);
create table if not exists shadow.violations(
  chat_id bigint, user_id bigint, count int not null, last_ts bigint not null, primary key(chat_id, user_id)
);
create table if not exists shadow.security_log(
  id bigserial primary key, ts bigint not null, kind text not null,
  actor_id bigint, target_id bigint, details text
);
create index if not exists ix_sec_ts on shadow.security_log(ts);
create table if not exists shadow.member_events(
  id bigserial primary key, user_id bigint not null, kind text not null, ts bigint not null,
  via_link boolean not null default false
);
create index if not exists ix_me_ts on shadow.member_events(kind, ts);
create table if not exists shadow.captcha(
  chat_id bigint, user_id bigint, msg_id bigint, deadline bigint not null, primary key(chat_id, user_id)
);
create table if not exists shadow.words(word text primary key);
create table if not exists shadow.whitelist(item text primary key);
create table if not exists shadow.promoted(user_id bigint primary key, ts bigint not null);
create table if not exists shadow.window_events(k text not null, ts double precision not null);
create index if not exists ix_win on shadow.window_events(k, ts);
create table if not exists shadow.pending_deletes(
  chat_id bigint, msg_id bigint, due bigint not null, primary key(chat_id, msg_id)
);

-- ===== v2: تتبع مستخدمي البوت =====
alter table shadow.users add column if not exists lang text;
alter table shadow.users add column if not exists source text;
alter table shadow.users add column if not exists last_seen bigint;
create index if not exists ix_users_reg on shadow.users(registered_at);

-- ===== v3: الاسم الحقيقي الإلزامي + أسماء المنضمين للقناة =====
alter table shadow.users add column if not exists real_name text;
alter table shadow.users add column if not exists name_state text not null default 'pending';
alter table shadow.users add column if not exists name_attempts int not null default 0;
alter table shadow.users add column if not exists name_lock_until bigint;
alter table shadow.member_events add column if not exists name text;
alter table shadow.member_events add column if not exists username text;

-- ===== v4: ترتيب تسلسلي للأسماء حسب وقت التسجيل =====
alter table shadow.users add column if not exists name_at bigint;
update shadow.users set name_at = registered_at where real_name is not null and name_at is null;

-- ===== v5: كشف الرشق =====
create table if not exists shadow.reaction_log(
  post_id bigint not null, ts bigint not null, total int not null, primary key(post_id, ts)
);
alter table shadow.posts add column if not exists boost_score int not null default 0;
alter table shadow.posts add column if not exists boost_alerted int not null default 0;

-- ===== v6: نقاط المشاهدات والنجوم (مرة واحدة لكل منشور) =====
alter table shadow.activity add column if not exists ref bigint;
create index if not exists ix_act_ref on shadow.activity(user_id, kind, ref);
