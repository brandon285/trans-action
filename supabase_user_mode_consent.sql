-- Supabase migration: user_mode_consent table
create table if not exists public.user_mode_consent (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) not null,
  mode text not null,
  accepted_at timestamptz not null default now(),
  unique (user_id, mode)
);
create index if not exists idx_user_mode_consent_user_mode on public.user_mode_consent(user_id, mode);

-- Enable Row Level Security
alter table public.user_mode_consent enable row level security;

-- Policy: Allow SELECT for own records
create policy "Allow SELECT for own consent" on public.user_mode_consent
  for select using (user_id = auth.uid());

-- Policy: Allow INSERT for own records
create policy "Allow INSERT for own consent" on public.user_mode_consent
  for insert with check (user_id = auth.uid());

-- Policy: Disallow UPDATE and DELETE (no policies created)
