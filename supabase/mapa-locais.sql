-- 📍 Locais criados pelo mestre no Mapa de Arton. Rode no SQL Editor do Supabase (depois de schema.sql). Pode repetir.
create table if not exists public.mapa_locais (
  id uuid primary key,
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  visivel boolean not null default true,
  d jsonb not null default '{}'::jsonb check (pg_column_size(d) <= 100000),
  criado timestamptz not null default now()
);
create index if not exists mapa_locais_camp on public.mapa_locais (campaign_id);
alter table public.mapa_locais enable row level security;
-- jogador só recebe o que está visível; o mestre vê e edita tudo
drop policy if exists mapa_locais_sel on public.mapa_locais;
create policy mapa_locais_sel on public.mapa_locais for select to authenticated
  using (public.is_gm(campaign_id) or (visivel and public.is_member(campaign_id)));
drop policy if exists mapa_locais_gm on public.mapa_locais;
create policy mapa_locais_gm on public.mapa_locais for all to authenticated
  using (public.is_gm(campaign_id)) with check (public.is_gm(campaign_id));
grant select, insert, update, delete on public.mapa_locais to authenticated;
