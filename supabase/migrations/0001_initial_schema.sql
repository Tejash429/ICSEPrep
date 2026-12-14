-- ICSEPrep Initial Schema (PostgreSQL / Supabase)
-- Designed for Milestone 1 (PDF Vault), Milestone 2 (Question Bank), and Milestone 3 (Study Tools & Progress)

-- 1. Subjects
create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  short_code text not null,
  description text,
  syllabus_notes text,
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 2. Units / Chapters (supports both chapter-based and skill-based subjects like English Language / Geography)
create table if not exists public.units (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id) on delete cascade,
  slug text not null,
  name text not null,
  unit_type text not null default 'chapter' check (unit_type in ('chapter', 'skill', 'section')),
  order_index integer not null default 0,
  weightage_min integer,
  weightage_max integer,
  is_removed_from_syllabus boolean not null default false,
  syllabus_note text,
  created_at timestamptz not null default now(),
  unique (subject_id, slug)
);

create index if not exists idx_units_subject_order on public.units (subject_id, order_index);

-- 3. Papers (2016–2026 Board, Specimen, 2022 Sem 1 / Sem 2)
create table if not exists public.papers (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id) on delete cascade,
  year integer not null check (year between 2010 and 2035),
  paper_type text not null default 'board' check (paper_type in ('board', 'specimen', 'sem1_mcq', 'sem2_subjective')),
  title text not null,
  question_pdf_path text,
  marking_scheme_path text,
  solved_pdf_path text,
  has_marking_scheme boolean not null default false,
  has_solutions boolean not null default false,
  syllabus_warning text,
  created_at timestamptz not null default now(),
  unique (subject_id, year, paper_type)
);

create index if not exists idx_papers_subject_year on public.papers (subject_id, year desc);

-- 4. Questions (Structured Bank + FTS)
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  paper_id uuid not null references public.papers(id) on delete cascade,
  unit_id uuid references public.units(id) on delete set null,
  question_number text not null,
  section text not null default 'A' check (section in ('A', 'B')),
  question_type text not null default 'short' check (
    question_type in ('mcq', 'short', 'numerical', 'program', 'diagram', 'essay')
  ),
  marks integer not null check (marks > 0),
  question_markdown text not null,
  diagram_path text,
  solution_markdown text,
  marking_breakdown jsonb not null default '[]'::jsonb,
  examiner_trap_note text,
  is_out_of_syllabus boolean not null default false,
  topic_tags text[] not null default '{}',
  search_tsv tsvector generated always as (
    setweight(to_tsvector('english', coalesce(question_markdown, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(examiner_trap_note, '')), 'B')
  ) stored,
  created_at timestamptz not null default now(),
  unique (paper_id, question_number)
);

create index if not exists idx_questions_paper_id on public.questions (paper_id);
create index if not exists idx_questions_unit_id on public.questions (unit_id);
create index if not exists idx_questions_filters on public.questions (section, question_type, marks, is_out_of_syllabus);
create index if not exists idx_questions_topic_tags on public.questions using gin (topic_tags);
create index if not exists idx_questions_search_tsv on public.questions using gin (search_tsv);

-- 5. MCQ Options (for Section A Sprint)
create table if not exists public.mcq_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  label text not null check (label in ('A', 'B', 'C', 'D')),
  option_text text not null,
  is_correct boolean not null default false,
  explanation text,
  unique (question_id, label)
);

create index if not exists idx_mcq_options_question_id on public.mcq_options (question_id);

-- 6. Optional Authenticated User Progress (Local-first sync)
create table if not exists public.user_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  completed_paper_ids uuid[] not null default '{}',
  bookmarked_question_ids uuid[] not null default '{}',
  mcq_attempts jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- Row-Level Security (RLS)
alter table public.subjects enable row level security;
alter table public.units enable row level security;
alter table public.papers enable row level security;
alter table public.questions enable row level security;
alter table public.mcq_options enable row level security;
alter table public.user_progress enable row level security;

-- Public schema grants (ensures anon/authenticated can read and service_role can manage all tables)
grant usage on schema public to anon, authenticated, service_role;
grant select on all tables in schema public to anon, authenticated;
grant all on all tables in schema public to service_role;

-- Public read-only access for curriculum & past-paper content (zero login wall)
create policy "Public read subjects" on public.subjects for select using (true);
create policy "Public read units" on public.units for select using (true);
create policy "Public read papers" on public.papers for select using (true);
create policy "Public read questions" on public.questions for select using (true);
create policy "Public read mcq_options" on public.mcq_options for select using (true);

-- Authenticated user-only access for personal progress sync
create policy "Users read own progress" on public.user_progress
  for select using ((select auth.uid()) = user_id);
create policy "Users insert own progress" on public.user_progress
  for insert with check ((select auth.uid()) = user_id);
create policy "Users update own progress" on public.user_progress
  for update using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Storage buckets (public read for zero-wait PDF downloads and diagrams)
insert into storage.buckets (id, name, public)
values
  ('papers-pdfs', 'papers-pdfs', true),
  ('question-diagrams', 'question-diagrams', true)
on conflict (id) do nothing;

create policy "Public read papers-pdfs" on storage.objects
  for select using (bucket_id = 'papers-pdfs');
create policy "Public read question-diagrams" on storage.objects
  for select using (bucket_id = 'question-diagrams');
