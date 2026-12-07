-- ============================================================================
-- Courses backend (Supabase). Run once in: Supabase dashboard -> SQL Editor.
-- ============================================================================

create extension if not exists pgcrypto;

-- ---------- profiles ----------
-- Uses the existing public.profiles table (id, email, full_name, role). Admin = role 'admin'.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'student',
  created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select role = 'admin' from public.profiles where id = auth.uid()), false)
$$;

-- ---------- courses ----------
create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text,
  description text,
  cover_url text,
  price numeric(10,2) not null default 0,
  currency text not null default 'SAR',
  seats_left int,                       -- optional "only N seats left" badge
  published boolean not null default false,
  position int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- lessons ----------
create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  position int not null default 0,
  title text not null,
  kind text not null default 'video' check (kind in ('video','article')),
  duration_min int,
  video_path text,        -- file uploaded to the private "course-videos" bucket
  video_url text,         -- OR an external link (YouTube / Vimeo / direct mp4)
  content text,           -- explanation text (supports $math$, "# heading", "- bullet", **bold**)
  files jsonb not null default '[]',   -- [{ "name": "...", "path": "lesson-id/file.pdf" }] in "course-files"
  is_free_preview boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists lessons_course_idx on public.lessons(course_id, position);

-- ---------- enrollments / payments / discussion ----------
create table if not exists public.enrollments (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, course_id)
);

create table if not exists public.payment_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  user_name text,
  user_email text,
  reference text,          -- transfer number / sender name
  receipt_path text,       -- image in the private "receipts" bucket
  note text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  user_name text,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

-- ---------- helper: does the current user have access to this course? ----------
create or replace function public.has_access(cid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin() or exists (select 1 from public.enrollments where user_id = auth.uid() and course_id = cid)
$$;

-- Public outline of lessons (titles only, no video/content) so locked lessons can be listed.
create or replace view public.lessons_outline as
  select l.id, l.course_id, l.position, l.title, l.kind, l.duration_min, l.is_free_preview
  from public.lessons l join public.courses c on c.id = l.course_id
  where c.published or public.is_admin();
grant select on public.lessons_outline to anon, authenticated;

-- ---------- row level security ----------
alter table public.courses enable row level security;
alter table public.lessons enable row level security;
alter table public.enrollments enable row level security;
alter table public.payment_requests enable row level security;
alter table public.comments enable row level security;

drop policy if exists p_courses_read on public.courses;
create policy p_courses_read on public.courses for select using (published or public.is_admin());
drop policy if exists p_courses_admin on public.courses;
create policy p_courses_admin on public.courses for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists p_lessons_read on public.lessons;
create policy p_lessons_read on public.lessons for select using (
  public.is_admin()
  or (exists (select 1 from public.courses c where c.id = course_id and c.published)
      and (is_free_preview or public.has_access(course_id))));
drop policy if exists p_lessons_admin on public.lessons;
create policy p_lessons_admin on public.lessons for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists p_enroll_read on public.enrollments;
create policy p_enroll_read on public.enrollments for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists p_enroll_admin on public.enrollments;
create policy p_enroll_admin on public.enrollments for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists p_pay_read on public.payment_requests;
create policy p_pay_read on public.payment_requests for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists p_pay_insert on public.payment_requests;
create policy p_pay_insert on public.payment_requests for insert with check (user_id = auth.uid() and status = 'pending');
drop policy if exists p_pay_admin on public.payment_requests;
create policy p_pay_admin on public.payment_requests for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists p_comments_read on public.comments;
create policy p_comments_read on public.comments for select using (
  exists (select 1 from public.lessons l where l.id = lesson_id));      -- lessons RLS already limits who sees the lesson
drop policy if exists p_comments_insert on public.comments;
create policy p_comments_insert on public.comments for insert with check (
  user_id = auth.uid() and exists (select 1 from public.lessons l where l.id = lesson_id));
drop policy if exists p_comments_delete on public.comments;
create policy p_comments_delete on public.comments for delete using (user_id = auth.uid() or public.is_admin());

-- ---------- admin RPCs ----------
create or replace function public.approve_payment(pid uuid) returns void
language plpgsql security definer set search_path = public as $$
declare r public.payment_requests;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  select * into r from public.payment_requests where id = pid;
  if r.id is null then raise exception 'not found'; end if;
  update public.payment_requests set status = 'approved' where id = pid;
  insert into public.enrollments (user_id, course_id) values (r.user_id, r.course_id) on conflict do nothing;
end $$;

create or replace function public.grant_by_email(p_email text, cid uuid) returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  select id into uid from public.profiles where lower(email) = lower(trim(p_email));
  if uid is null then raise exception 'user has not signed in yet'; end if;
  insert into public.enrollments (user_id, course_id) values (uid, cid) on conflict do nothing;
end $$;

create or replace function public.revoke_access(uid uuid, cid uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  delete from public.enrollments where user_id = uid and course_id = cid;
end $$;

-- ---------- storage buckets ----------
insert into storage.buckets (id, name, public) values
  ('course-videos', 'course-videos', false),
  ('course-files',  'course-files',  false),
  ('receipts',      'receipts',      false),
  ('course-covers', 'course-covers', true)
on conflict (id) do nothing;

-- videos: only users with access to the lesson that references the file (or admin)
drop policy if exists s_videos_read on storage.objects;
create policy s_videos_read on storage.objects for select using (
  bucket_id = 'course-videos' and (
    public.is_admin() or exists (
      select 1 from public.lessons l
      where l.video_path = storage.objects.name
        and (l.is_free_preview or public.has_access(l.course_id)))));
drop policy if exists s_videos_admin on storage.objects;
create policy s_videos_admin on storage.objects for all
  using (bucket_id = 'course-videos' and public.is_admin()) with check (bucket_id = 'course-videos' and public.is_admin());

-- attached files (PDF etc.): files are listed in lessons.files
drop policy if exists s_files_read on storage.objects;
create policy s_files_read on storage.objects for select using (
  bucket_id = 'course-files' and (
    public.is_admin() or exists (
      select 1 from public.lessons l
      where (l.files @> jsonb_build_array(jsonb_build_object('path', storage.objects.name)))
        and (l.is_free_preview or public.has_access(l.course_id)))));
drop policy if exists s_files_admin on storage.objects;
create policy s_files_admin on storage.objects for all
  using (bucket_id = 'course-files' and public.is_admin()) with check (bucket_id = 'course-files' and public.is_admin());

-- receipts: a student uploads into a folder named after their user id; admin reads all
drop policy if exists s_receipts_insert on storage.objects;
create policy s_receipts_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'receipts' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists s_receipts_read on storage.objects;
create policy s_receipts_read on storage.objects for select
  using (bucket_id = 'receipts' and (public.is_admin() or (storage.foldername(name))[1] = auth.uid()::text));

-- covers are public to read, admin to write
drop policy if exists s_covers_admin on storage.objects;
create policy s_covers_admin on storage.objects for all
  using (bucket_id = 'course-covers' and public.is_admin()) with check (bucket_id = 'course-covers' and public.is_admin());

-- ---------- first course ----------
insert into public.courses (title, subtitle, description, price, currency, seats_left, published, position)
select 'CSCA Mathematics – دورة التحضير الشاملة',
       'مقرر رياضيات اختبار CSCA — شرح ثنائي اللغة (عربي/English)',
       'دورة شاملة: المجموعات والمتباينات، الدوال، الهندسة والجبر، الاحتمالات والإحصاء، مع أمثلة محلولة وتدريبات بنمط اختبار CSCA.',
       100, 'SAR', 4, true, 1
where not exists (select 1 from public.courses);

-- After your first Google sign-in, make yourself admin (replace the email):
--   update public.profiles set role = 'admin' where email = 'you@example.com';

-- ---------- activation codes (manager sends a code after receiving the bank receipt) ----------
create table if not exists public.activation_codes (
  code text primary key,
  course_id uuid not null references public.courses(id) on delete cascade,
  note text,                                  -- e.g. the student's name
  created_at timestamptz not null default now(),
  used_by uuid references auth.users(id) on delete set null,
  used_at timestamptz
);
alter table public.activation_codes enable row level security;
drop policy if exists p_codes_admin on public.activation_codes;
create policy p_codes_admin on public.activation_codes for all using (public.is_admin()) with check (public.is_admin());

create or replace function public.generate_codes(cid uuid, n int, p_note text default null) returns setof text
language plpgsql security definer set search_path = public as $$
declare i int := 0; c text; alphabet text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  if n < 1 or n > 100 then raise exception 'n must be 1..100'; end if;
  while i < n loop
    c := 'CSCA-' || (select string_agg(substr(alphabet, 1 + floor(random()*32)::int, 1), '') from generate_series(1,4))
         || '-' || (select string_agg(substr(alphabet, 1 + floor(random()*32)::int, 1), '') from generate_series(1,4));
    begin
      insert into public.activation_codes (code, course_id, note) values (c, cid, p_note);
      i := i + 1; return next c;
    exception when unique_violation then null;
    end;
  end loop;
end $$;

create or replace function public.redeem_code(p_code text) returns uuid
language plpgsql security definer set search_path = public as $$
declare r public.activation_codes;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into r from public.activation_codes where code = upper(trim(p_code)) for update;
  if r.code is null or r.used_by is not null then raise exception 'invalid_code'; end if;
  update public.activation_codes set used_by = auth.uid(), used_at = now() where code = r.code;
  insert into public.enrollments (user_id, course_id) values (auth.uid(), r.course_id) on conflict do nothing;
  return r.course_id;
end $$;

-- ---------- pre-approved admin emails: become admin automatically when they first sign up ----------
create table if not exists public.admin_emails (email text primary key);
alter table public.admin_emails enable row level security;   -- no policies: managed from SQL only
insert into public.admin_emails (email) values ('bakeelaldumaini99@gmail.com'), ('bakeelshajeaaldumaini@gmail.com') on conflict do nothing;

create or replace function public.promote_listed_admin() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from public.admin_emails a where lower(a.email) = lower(new.email)) then new.role := 'admin'; end if;
  return new;
end $$;
drop trigger if exists profiles_promote_admin on public.profiles;
create trigger profiles_promote_admin before insert on public.profiles
  for each row execute function public.promote_listed_admin();
