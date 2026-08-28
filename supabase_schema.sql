-- ==============================================================================
-- MEDLOG SUPABASE SETUP SCRIPT
-- Jalankan query ini di menu: Supabase Dashboard -> SQL Editor -> New Query -> Run
-- ==============================================================================

-- 1. Buat tabel vault sinkronisasi data keluarga
create table if not exists public.family_sync_vault (
  invite_code text primary key,
  family_id text not null,
  payload jsonb not null,
  updated_at timestamp with time zone default now()
);

-- 2. Aktifkan Row Level Security (RLS)
alter table public.family_sync_vault enable row level security;

-- 3. Berikan izin akses (Read/Write) untuk pengguna dengan anon key
create policy "Allow all access to family_sync_vault"
on public.family_sync_vault
for all
using (true)
with check (true);

-- 4. Aktifkan Realtime Broadcast agar perubahan langsung tersinkronkan antar HP
alter publication supabase_realtime add table public.family_sync_vault;
