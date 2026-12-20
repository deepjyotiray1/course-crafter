create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  request jsonb not null,
  course jsonb not null,
  is_favorite boolean not null default false,
  archived_at timestamptz,
  created_at timestamptz not null default now()

);

alter table public.courses enable row level security;
create policy "Users can view their own courses" on public.courses for select using (auth.uid() = user_id);
create policy "Users can create their own courses" on public.courses for insert with check (auth.uid() = user_id);
create policy "Users can update their own courses" on public.courses for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update on table public.courses to authenticated;

create table if not exists public.lesson_progress (
  course_id uuid not null references public.courses(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_index integer not null check (lesson_index >= 0),
  completed_at timestamptz not null default now(),
  primary key (course_id, lesson_index)
);

alter table public.lesson_progress enable row level security;
create policy "Users can view their lesson progress" on public.lesson_progress for select using (auth.uid() = user_id);
create policy "Users can create their lesson progress" on public.lesson_progress for insert with check (auth.uid() = user_id);
create policy "Users can update their lesson progress" on public.lesson_progress for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can remove their lesson progress" on public.lesson_progress for delete using (auth.uid() = user_id);
grant select, insert, update, delete on table public.lesson_progress to authenticated;

create table if not exists public.lesson_quiz_results (
  course_id uuid not null references public.courses(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_index integer not null check (lesson_index >= 0),
  correct_answers integer not null check (correct_answers >= 0),
  total_questions integer not null check (total_questions > 0),
  submitted_at timestamptz not null default now(),
  primary key (course_id, lesson_index)
);

alter table public.lesson_quiz_results enable row level security;
create policy "Users can view their own quiz results" on public.lesson_quiz_results for select using (auth.uid() = user_id);
create policy "Users can save their own quiz results" on public.lesson_quiz_results for insert with check (auth.uid() = user_id);
create policy "Users can update their own quiz results" on public.lesson_quiz_results for update using (auth.uid() = user_id);
grant select, insert, update on table public.lesson_quiz_results to authenticated;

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
grant select, insert, update on table public.lesson_materials to authenticated;

create table if not exists public.lesson_quizzes (
  course_id uuid not null references public.courses(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_index integer not null check (lesson_index >= 0),
  quiz jsonb not null,
  created_at timestamptz not null default now(),
  primary key (course_id, lesson_index)
);

alter table public.lesson_quizzes enable row level security;
create policy "Users can view their own lesson quizzes" on public.lesson_quizzes for select using (auth.uid() = user_id);
create policy "Users can save their own lesson quizzes" on public.lesson_quizzes for insert with check (auth.uid() = user_id);
create policy "Users can update their own lesson quizzes" on public.lesson_quizzes for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update on table public.lesson_quizzes to authenticated;
