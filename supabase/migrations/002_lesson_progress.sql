create table if not exists public.lesson_progress (
  course_id uuid not null references public.courses(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_index integer not null check (lesson_index >= 0),
  completed_at timestamptz not null default now(),
  primary key (course_id, lesson_index)
);

alter table public.lesson_progress enable row level security;

create policy "Users can view their lesson progress" on public.lesson_progress
  for select using (auth.uid() = user_id);

create policy "Users can create their lesson progress" on public.lesson_progress
  for insert with check (auth.uid() = user_id);

create policy "Users can update their lesson progress" on public.lesson_progress
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
