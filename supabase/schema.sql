-- ============================================================================
-- Courses backend (Supabase). Run once in: Supabase dashboard -> SQL Editor.
-- ============================================================================

create extension if not exists pgcrypto;

-- ---------- profiles (one row per signed-in user) ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  name text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', new.email))
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false)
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
alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.lessons enable row level security;
alter table public.enrollments enable row level security;
alter table public.payment_requests enable row level security;
alter table public.comments enable row level security;

drop policy if exists p_profiles_self on public.profiles;
create policy p_profiles_self on public.profiles for select using (id = auth.uid() or public.is_admin());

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
--   update public.profiles set is_admin = true where email = 'you@example.com';
