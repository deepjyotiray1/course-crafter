create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default 'Course Crafter learner',
  completed_courses integer not null default 0 check (completed_courses >= 0),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
create policy "Profiles are publicly viewable" on public.profiles for select using (true);

create or replace function public.create_profile_for_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), 'Course Crafter learner'))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.create_profile_for_user();

insert into public.profiles (id, full_name)
select id, coalesce(nullif(trim(raw_user_meta_data ->> 'full_name'), ''), 'Course Crafter learner')
from auth.users
on conflict (id) do nothing;

create or replace function public.refresh_completed_course_count()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  affected_user uuid := coalesce(new.user_id, old.user_id);
begin
  update public.profiles
  set completed_courses = (
    select count(*)::integer
    from public.courses c
    where c.user_id = affected_user
      and jsonb_array_length(c.course -> 'lessons') > 0
      and (select count(*) from public.lesson_progress lp where lp.course_id = c.id) >= jsonb_array_length(c.course -> 'lessons')
  )
  where id = affected_user;
  return coalesce(new, old);
end;
$$;

drop trigger if exists refresh_completed_courses_on_progress on public.lesson_progress;
create trigger refresh_completed_courses_on_progress
after insert or delete on public.lesson_progress
for each row execute procedure public.refresh_completed_course_count();

update public.profiles p
set completed_courses = (
  select count(*)::integer
  from public.courses c
  where c.user_id = p.id
    and jsonb_array_length(c.course -> 'lessons') > 0
    and (select count(*) from public.lesson_progress lp where lp.course_id = c.id) >= jsonb_array_length(c.course -> 'lessons')
);
