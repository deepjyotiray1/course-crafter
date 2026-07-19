create table if not exists public.lesson_materials (
  course_id uuid not null references public.courses(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_index integer not null check (lesson_index >= 0),
  material jsonb not null,
  created_at timestamptz not null default now(),
  primary key (course_id, lesson_index)
);

alter table public.lesson_materials enable row level security;
create policy "Users can view their own lesson materials" on public.lesson_materials for select using (auth.uid() = user_id);
create policy "Users can save their own lesson materials" on public.lesson_materials for insert with check (auth.uid() = user_id);
create policy "Users can update their own lesson materials" on public.lesson_materials for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
