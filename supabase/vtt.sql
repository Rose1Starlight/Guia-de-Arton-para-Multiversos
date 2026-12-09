-- =====================================================================
-- VTT (mesa tática) — tabelas vtt_cenas (1 por campanha) e vtt_tokens.
-- Cole no SQL Editor do Supabase e clique em RUN. Pode rodar mais de uma vez.
-- Pré-requisito: schema.sql já executado (usa is_gm / is_member).
--   • Mestre: cria, move, edita e apaga tudo; só ele muda a cena (fundo, grade, regras).
--   • Jogador: vê os tokens não ocultos e mexe apenas nos tokens em que é "dono".
--   • Régua/cone/círculo e movimento ao vivo usam broadcast do Realtime (não gravam nada).
-- =====================================================================
create table if not exists public.vtt_cenas (
  campaign_id uuid primary key references public.campaigns(id) on delete cascade,
  data        jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object' and pg_column_size(data) <= 300000),
  updated_at  timestamptz not null default now()
);
-- v2: várias cenas (com pastas e biblioteca de mapas) ficam no mesmo registro → limite maior.
alter table public.vtt_cenas drop constraint if exists vtt_cenas_data_check;
alter table public.vtt_cenas add constraint vtt_cenas_data_check check (jsonb_typeof(data) = 'object' and pg_column_size(data) <= 300000);
create table if not exists public.vtt_tokens (
  id          uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  owner_id    uuid references auth.users(id) on delete set null,
  oculto      boolean not null default false,
  d           jsonb not null default '{}'::jsonb check (jsonb_typeof(d) = 'object' and pg_column_size(d) <= 400000),
  updated_at  timestamptz not null default now()
);
create index if not exists vtt_tokens_camp_idx on public.vtt_tokens (campaign_id);

create or replace function public.vtt_touch() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;
drop trigger if exists vtt_tokens_touch on public.vtt_tokens;
create trigger vtt_tokens_touch before update on public.vtt_tokens for each row execute function public.vtt_touch();
drop trigger if exists vtt_cenas_touch on public.vtt_cenas;
create trigger vtt_cenas_touch before update on public.vtt_cenas for each row execute function public.vtt_touch();

alter table public.vtt_cenas  enable row level security;
alter table public.vtt_tokens enable row level security;

drop policy if exists vtt_cenas_sel on public.vtt_cenas;
create policy vtt_cenas_sel on public.vtt_cenas for select to authenticated using (public.is_member(campaign_id));
drop policy if exists vtt_cenas_ins on public.vtt_cenas;
create policy vtt_cenas_ins on public.vtt_cenas for insert to authenticated with check (public.is_gm(campaign_id));
drop policy if exists vtt_cenas_upd on public.vtt_cenas;
create policy vtt_cenas_upd on public.vtt_cenas for update to authenticated using (public.is_gm(campaign_id)) with check (public.is_gm(campaign_id));

drop policy if exists vtt_tokens_sel on public.vtt_tokens;
create policy vtt_tokens_sel on public.vtt_tokens for select to authenticated
  using (public.is_member(campaign_id) and (not oculto or public.is_gm(campaign_id) or owner_id = auth.uid()));
drop policy if exists vtt_tokens_ins on public.vtt_tokens;
create policy vtt_tokens_ins on public.vtt_tokens for insert to authenticated
  with check (public.is_gm(campaign_id) or (owner_id = auth.uid() and public.is_member(campaign_id) and not oculto));
drop policy if exists vtt_tokens_upd on public.vtt_tokens;
create policy vtt_tokens_upd on public.vtt_tokens for update to authenticated
  using (public.is_gm(campaign_id) or (owner_id = auth.uid() and public.is_member(campaign_id)))
  with check (public.is_gm(campaign_id) or (owner_id = auth.uid() and not oculto));
drop policy if exists vtt_tokens_del on public.vtt_tokens;
create policy vtt_tokens_del on public.vtt_tokens for delete to authenticated
  using (public.is_gm(campaign_id) or owner_id = auth.uid());

grant select, insert, update, delete on public.vtt_cenas, public.vtt_tokens to authenticated;

do $$
begin
  begin alter publication supabase_realtime add table public.vtt_tokens; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.vtt_cenas;  exception when duplicate_object then null; end;
end $$;
