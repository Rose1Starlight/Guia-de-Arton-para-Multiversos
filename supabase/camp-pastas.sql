-- 📁 Pastas das fichas de campanha, salvas na conta. Rode UMA vez no SQL Editor do Supabase (pode repetir).
-- Cada pessoa só enxerga e altera a própria organização.
create table if not exists public.camp_pastas (
  owner       uuid        not null default auth.uid() references auth.users(id) on delete cascade,
  campaign_id text        not null,
  data        jsonb       not null,
  updated_at  timestamptz not null default now(),
  primary key (owner, campaign_id)
);
alter table public.camp_pastas enable row level security;
drop policy if exists camp_pastas_dono on public.camp_pastas;
create policy camp_pastas_dono on public.camp_pastas for all using (owner = auth.uid()) with check (owner = auth.uid());

create or replace function public.camp_pastas_antes() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;
drop trigger if exists camp_pastas_antes on public.camp_pastas;
create trigger camp_pastas_antes before insert or update on public.camp_pastas
  for each row execute function public.camp_pastas_antes();

grant select, insert, update, delete on public.camp_pastas to authenticated;
