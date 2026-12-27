-- 🗓️ Calendário de Arton. Rodar no SQL Editor do Supabase (depois de schema.sql). Pode repetir.
-- Linha 'estado' = data/hora da campanha; as demais = eventos. Evento oculto nem chega ao jogador (RLS).
create table if not exists public.vtt_calendario (
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  id text not null check (char_length(id) between 1 and 60),
  publico boolean not null default false,
  d jsonb not null default '{}'::jsonb check (pg_column_size(d) <= 60000),
  primary key (campaign_id, id)
);
alter table public.vtt_calendario enable row level security;
drop policy if exists calendario_sel on public.vtt_calendario;
create policy calendario_sel on public.vtt_calendario for select to authenticated
  using (public.is_gm(campaign_id) or (publico and public.is_member(campaign_id)));
drop policy if exists calendario_gm on public.vtt_calendario;
create policy calendario_gm on public.vtt_calendario for all to authenticated
  using (public.is_gm(campaign_id)) with check (public.is_gm(campaign_id));
grant select, insert, update, delete on public.vtt_calendario to authenticated;
do $$ begin alter publication supabase_realtime add table public.vtt_calendario;
exception when duplicate_object then null; end $$;
