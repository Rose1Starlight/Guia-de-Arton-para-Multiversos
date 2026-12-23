-- 💥 Dano/cura em tokens de aliados (rode UMA vez no SQL Editor do Supabase, depois de vtt.sql)
-- Hoje a política de UPDATE de vtt_tokens só deixa o mestre e o dono alterar um token. Esta função deixa
-- qualquer membro da campanha mudar SOMENTE PV e PV temporário de:
--   • tokens de OUTRO jogador (aliados) — sempre;
--   • tokens sem dono (ameaças / criados pelo mestre) — só se o mestre marcou "Jogadores podem aplicar dano/cura"
--     na ficha do token (campo d.pvLivre).
-- Nada mais no token pode ser alterado por aqui, e token oculto não é acessível a quem não pode vê-lo.
create or replace function public.vtt_aplica_pv(p_id uuid, p_pv integer, p_pvt integer default 0)
returns void language plpgsql security definer set search_path = public as $$
declare r public.vtt_tokens%rowtype;
begin
  select * into r from public.vtt_tokens where id = p_id;
  if not found then raise exception 'token não encontrado'; end if;
  if not public.is_member(r.campaign_id) then raise exception 'sem acesso a esta campanha'; end if;
  if r.oculto and not public.is_gm(r.campaign_id) and r.owner_id is distinct from auth.uid() then
    raise exception 'sem acesso a este token'; end if;
  if not (public.is_gm(r.campaign_id)
          or r.owner_id is not null
          or coalesce((r.d->>'pvLivre')::boolean, false)) then
    raise exception 'o mestre não liberou dano/cura neste token'; end if;
  update public.vtt_tokens
     set d = jsonb_set(jsonb_set(d, '{pv}', to_jsonb(p_pv)), '{pvt}', to_jsonb(greatest(0, coalesce(p_pvt, 0))))
   where id = p_id;
end $$;
revoke all on function public.vtt_aplica_pv(uuid, integer, integer) from public;
grant execute on function public.vtt_aplica_pv(uuid, integer, integer) to authenticated;
