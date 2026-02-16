-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Question type enum
create type question_type as enum ('definition', 'mc', 'fib');

-- Folders table
create table folders (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

-- Sets table
create table sets (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  folder_id uuid references folders(id) on delete set null,
  title text not null,
  description text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Questions table
create table questions (
  id uuid primary key default uuid_generate_v4(),
  set_id uuid not null references sets(id) on delete cascade,
  type question_type not null,
  prompt text not null,
  answer text not null default '',
  choices jsonb,          -- for MC: ["option1","option2",...]
  correct_index int,      -- for MC: index into choices array
  explanation text,
  position int not null default 0
);

-- Indexes
create index idx_folders_user on folders(user_id);
create index idx_sets_user on sets(user_id);
create index idx_sets_folder on sets(folder_id);
create index idx_questions_set on questions(set_id);
create index idx_questions_position on questions(set_id, position);

-- Updated_at trigger
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger sets_updated_at
  before update on sets
  for each row execute function update_updated_at();

-- ============================================
-- Row Level Security
-- ============================================

alter table folders enable row level security;
alter table sets enable row level security;
alter table questions enable row level security;

-- Folders: owner only
create policy "Users can view own folders"
  on folders for select
  using (auth.uid() = user_id);

create policy "Users can insert own folders"
  on folders for insert
  with check (auth.uid() = user_id);

create policy "Users can update own folders"
  on folders for update
  using (auth.uid() = user_id);

create policy "Users can delete own folders"
  on folders for delete
  using (auth.uid() = user_id);

-- Sets: owner only
create policy "Users can view own sets"
  on sets for select
  using (auth.uid() = user_id);

create policy "Users can insert own sets"
  on sets for insert
  with check (auth.uid() = user_id);

create policy "Users can update own sets"
  on sets for update
  using (auth.uid() = user_id);

create policy "Users can delete own sets"
  on sets for delete
  using (auth.uid() = user_id);

-- Questions: via set ownership
create policy "Users can view own questions"
  on questions for select
  using (
    exists (
      select 1 from sets where sets.id = questions.set_id and sets.user_id = auth.uid()
    )
  );

create policy "Users can insert own questions"
  on questions for insert
  with check (
    exists (
      select 1 from sets where sets.id = questions.set_id and sets.user_id = auth.uid()
    )
  );

create policy "Users can update own questions"
  on questions for update
  using (
    exists (
      select 1 from sets where sets.id = questions.set_id and sets.user_id = auth.uid()
    )
  );

create policy "Users can delete own questions"
  on questions for delete
  using (
    exists (
      select 1 from sets where sets.id = questions.set_id and sets.user_id = auth.uid()
    )
  );
