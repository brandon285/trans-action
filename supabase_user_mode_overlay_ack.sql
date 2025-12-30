-- Table to store per-user, per-mode overlay acknowledgement
create table if not exists user_mode_overlay_ack (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  mode text not null,
  acknowledged_at timestamptz not null default now(),
  unique (user_id, mode)
);
