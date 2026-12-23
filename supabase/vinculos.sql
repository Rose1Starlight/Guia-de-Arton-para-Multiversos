-- 💞 Vínculos (rank de relacionamento com NPCs e organizações). Rodar no SQL Editor do Supabase
-- (depois de schema.sql). Pode repetir. Uma linha por vínculo = gravações pequenas e tempo real leve.
--   • Mestre: vê e mexe em tudo.
--   • Jogador: vê os vínculos não ocultos da campanha e mexe só nos que ele criou.
--   • "oculto" = só o criador e o mestre veem (o servidor filtra, não é só visual).
create table if not exists public.vtt_vinculos (
  id          uuid primary key,
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  owner_id    uuid references auth.users(id) on delete set null,
  oculto      boolean not null default false,
  d           jsonb not null default '{}'::jsonb check (jsonb_typeof(d) = 'object' and pg_column_size(d) <= 60000),
  updated_at  timestamptz not null default now()
);
create index if not exists vtt_vinculos_camp_idx on public.vtt_vinculos (campaign_id);

create or replace function public.vtt_touch() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;
drop trigger if exists vtt_vinculos_touch on public.vtt_vinculos;
create trigger vtt_vinculos_touch before update on public.vtt_vinculos for each row execute function public.vtt_touch();

alter table public.vtt_vinculos enable row level security;
drop policy if exists vinc_sel on public.vtt_vinculos;
create policy vinc_sel on public.vtt_vinculos for select to authenticated
  using (public.is_member(campaign_id) and (not oculto or owner_id = auth.uid() or public.is_gm(campaign_id)));
drop policy if exists vinc_ins on public.vtt_vinculos;
create policy vinc_ins on public.vtt_vinculos for insert to authenticated
  with check (public.is_gm(campaign_id) or (owner_id = auth.uid() and public.is_member(campaign_id)));
drop policy if exists vinc_upd on public.vtt_vinculos;
create policy vinc_upd on public.vtt_vinculos for update to authenticated
  using (public.is_gm(campaign_id) or (owner_id = auth.uid() and public.is_member(campaign_id)))
  with check (public.is_gm(campaign_id) or owner_id = auth.uid());
drop policy if exists vinc_del on public.vtt_vinculos;
create policy vinc_del on public.vtt_vinculos for delete to authenticated
  using (public.is_gm(campaign_id) or owner_id = auth.uid());
grant select, insert, update, delete on public.vtt_vinculos to authenticated;

do $$ begin alter publication supabase_realtime add table public.vtt_vinculos;
exception when duplicate_object then null; end $$;
