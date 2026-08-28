create table if not exists public.family_sync_vault (
  invite_code text primary key,
  family_id text not null,
  payload jsonb not null,
  updated_at timestamp with time zone default now()
);

alter table public.family_sync_vault enable row level security;

create policy "Allow all access to family_sync_vault"
on public.family_sync_vault
for all
using (true)
with check (true);

alter publication supabase_realtime add table public.family_sync_vault;
