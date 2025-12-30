-- Table: user_blocks
create table if not exists public.user_blocks (
  id uuid primary key default gen_random_uuid(),
  blocker_id uuid references auth.users(id) not null,
  blocked_id uuid references auth.users(id) not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_user_blocks_blocker_blocked on public.user_blocks(blocker_id, blocked_id);

-- Table: user_reports
create table if not exists public.user_reports (
  id uuid primary key default gen_random_uuid(),
  reporting_user_id uuid references auth.users(id) not null,
  reported_user_id uuid references auth.users(id) not null,
  mode text not null,
  category text not null,
  description text,
  created_at timestamptz not null default now()
);
create index if not exists idx_user_reports_reporting_reported on public.user_reports(reporting_user_id, reported_user_id);
