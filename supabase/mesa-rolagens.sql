-- =====================================================================
-- MESA (chat + rolagens compartilhadas) — acrescenta a tabela "rolagens".
-- Cole no SQL Editor do Supabase e clique em RUN. Pode rodar mais de uma vez.
-- (Quem rodar o schema.sql completo de novo já recebe isto, pois está no final dele.)
--
-- Quem vê o quê (aplicado pelo servidor):
--   • rolagem/mensagem pública: todos os membros da campanha;
--   • rolagem oculta (oculto = true): só quem rolou e o mestre.
-- =====================================================================
create table if not exists public.rolagens (
  id          uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  autor       text not null default '' check (char_length(autor) <= 80),
  personagem  text not null default '' check (char_length(personagem) <= 120),
  kind        text not null default 'roll' check (kind in ('roll', 'msg')),
  texto       text not null default '' check (char_length(texto) <= 1000),
  partes      jsonb not null default '[]'::jsonb check (jsonb_typeof(partes) = 'array' and pg_column_size(partes) <= 20000),
  oculto      boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists rolagens_camp_idx on public.rolagens (campaign_id, created_at desc);

alter table public.rolagens enable row level security;

drop policy if exists rolagens_sel on public.rolagens;
create policy rolagens_sel on public.rolagens for select to authenticated
  using (public.is_member(campaign_id) and (not oculto or user_id = auth.uid() or public.is_gm(campaign_id)));

drop policy if exists rolagens_ins on public.rolagens;
create policy rolagens_ins on public.rolagens for insert to authenticated
  with check (user_id = auth.uid() and public.is_member(campaign_id));

drop policy if exists rolagens_del on public.rolagens;
create policy rolagens_del on public.rolagens for delete to authenticated
  using (public.is_gm(campaign_id));

grant select, insert, delete on public.rolagens to authenticated;

do $$
begin
  begin
    alter publication supabase_realtime add table public.rolagens;
  exception when duplicate_object then null;
  end;
end $$;
