-- ⚖️ Regras opcionais por campanha. Rodar no SQL Editor do Supabase (depois de schema.sql). Pode repetir.
alter table public.campaigns add column if not exists regras jsonb not null default '{}'::jsonb;
