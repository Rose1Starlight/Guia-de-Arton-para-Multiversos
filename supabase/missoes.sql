-- 📋 Quadro de Missões. Rodar no SQL Editor do Supabase (depois de schema.sql). Pode repetir.
create table if not exists public.vtt_missoes (
  id uuid primary key,
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  d jsonb not null default '{}'::jsonb check (pg_column_size(d) <= 1500000),
  criada timestamptz not null default now()
);
alter table public.vtt_missoes enable row level security;
drop policy if exists missoes_sel on public.vtt_missoes;
create policy missoes_sel on public.vtt_missoes for select to authenticated using (public.is_member(campaign_id));
drop policy if exists missoes_gm on public.vtt_missoes;
create policy missoes_gm on public.vtt_missoes for all to authenticated using (public.is_gm(campaign_id)) with check (public.is_gm(campaign_id));
grant select, insert, update, delete on public.vtt_missoes to authenticated;
-- jogador só mexe na própria assinatura
create or replace function public.missao_assina(p_id uuid, p_nome text) returns void
language plpgsql security definer set search_path = public as $$
begin
  update vtt_missoes set d = jsonb_set(d, '{ass}',
    case when coalesce(p_nome,'') = '' then coalesce(d->'ass','{}'::jsonb) - auth.uid()::text
    else coalesce(d->'ass','{}'::jsonb) || jsonb_build_object(auth.uid()::text, left(p_nome,60)) end)
  where id = p_id and (is_member(campaign_id) or is_gm(campaign_id)) and d->>'status' <> 'completa';
end $$;
revoke all on function public.missao_assina(uuid,text) from public;
grant execute on function public.missao_assina(uuid,text) to authenticated;
do $$ begin alter publication supabase_realtime add table public.vtt_missoes;
exception when duplicate_object then null; end $$;
