-- PAPÉIS DA MESA: mestre, assistente e jogador, com permissões definidas pelo mestre.
-- Pode rodar mais de uma vez. Rode depois dos outros arquivos.
alter table public.members   add column if not exists papel text not null default 'jogador' check (papel in ('jogador','assistente'));
alter table public.campaigns add column if not exists permissoes jsonb not null default '{}'::jsonb;

-- o usuário logado tem esta permissão nesta campanha? (padrões iguais aos de js/papeis.js)
create or replace function public.pode(cid uuid, chave text) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_gm(cid) or coalesce((
    select coalesce((c.permissoes -> m.papel ->> chave)::boolean,
                    m.papel = 'assistente' or chave in ('chat','criar_ficha','token'))
    from public.members m join public.campaigns c on c.id = m.campaign_id
    where m.campaign_id = cid and m.user_id = auth.uid()), false)
$$;

-- só o mestre promove ou rebaixa
drop policy if exists mem_upd on public.members;
create policy mem_upd on public.members for update to authenticated using (public.is_gm(campaign_id)) with check (public.is_gm(campaign_id));

create or replace function public.char_perm(p_char uuid, p_camp uuid, p_owner uuid, p_kind text, p_acao text)
returns boolean language plpgsql stable security definer set search_path = public as $$
declare
  uid uuid := auth.uid(); c public.campaigns; g public.grants; papel_ text; v boolean; e boolean;
begin
  if uid is null then return false; end if;
  select * into c from public.campaigns where id = p_camp;
  if c.id is null then return false; end if;
  if c.gm_id = uid then return true; end if;
  select papel into papel_ from public.members where campaign_id = p_camp and user_id = uid;
  if papel_ is null then return false; end if;
  if p_owner = uid then return true; end if;
  if papel_ = 'assistente' and public.pode(p_camp, 'editar_fichas') then return true; end if;
  if papel_ = 'assistente' and p_acao <> 'edit' and public.pode(p_camp, 'ver_fichas') then return true; end if;
  if p_kind = 'pc' then v := c.geral_ver_pcs;  e := c.geral_editar_pcs;
  else                  v := c.geral_ver_npcs; e := c.geral_editar_npcs; end if;
  select * into g from public.grants where character_id = p_char and user_id = uid;
  if g.character_id is not null then v := g.can_view; e := g.can_edit; end if;
  if p_acao = 'edit' then return e; end if;
  return v or e;
end $$;

-- LIBERAÇÕES (somam com as regras que já existiam)
drop policy if exists papel_chars_ins on public.characters;
create policy papel_chars_ins on public.characters for insert to authenticated with check (public.pode(campaign_id,'editar_fichas'));
drop policy if exists papel_cenas on public.vtt_cenas;
create policy papel_cenas on public.vtt_cenas for all to authenticated using (public.pode(campaign_id,'mapa')) with check (public.pode(campaign_id,'mapa'));
drop policy if exists papel_tokens on public.vtt_tokens;
create policy papel_tokens on public.vtt_tokens for all to authenticated using (public.pode(campaign_id,'mapa')) with check (public.pode(campaign_id,'mapa'));
drop policy if exists papel_missoes on public.vtt_missoes;
create policy papel_missoes on public.vtt_missoes for all to authenticated using (public.pode(campaign_id,'missoes')) with check (public.pode(campaign_id,'missoes'));
drop policy if exists papel_vinculos on public.vtt_vinculos;
create policy papel_vinculos on public.vtt_vinculos for all to authenticated using (public.pode(campaign_id,'vinculos')) with check (public.pode(campaign_id,'vinculos'));
drop policy if exists papel_rolagens_sel on public.rolagens;
create policy papel_rolagens_sel on public.rolagens for select to authenticated using (public.pode(campaign_id,'ver_ocultas'));

-- LIMITES (restritivas: valem além das regras antigas; o mestre sempre passa)
drop policy if exists lim_chat on public.rolagens;
create policy lim_chat on public.rolagens as restrictive for insert to authenticated with check (public.pode(campaign_id,'chat'));
drop policy if exists lim_ficha on public.characters;
create policy lim_ficha on public.characters as restrictive for insert to authenticated
  with check (public.pode(campaign_id,'criar_ficha') or public.pode(campaign_id,'editar_fichas'));
drop policy if exists lim_token_ins on public.vtt_tokens;
create policy lim_token_ins on public.vtt_tokens as restrictive for insert to authenticated with check (public.pode(campaign_id,'token') or public.pode(campaign_id,'mapa'));
drop policy if exists lim_token_upd on public.vtt_tokens;
create policy lim_token_upd on public.vtt_tokens as restrictive for update to authenticated using (public.pode(campaign_id,'token') or public.pode(campaign_id,'mapa'));
drop policy if exists lim_token_del on public.vtt_tokens;
create policy lim_token_del on public.vtt_tokens as restrictive for delete to authenticated using (public.pode(campaign_id,'token') or public.pode(campaign_id,'mapa'));

-- passa a mesa para um participante; o mestre antigo vira assistente
create or replace function public.transferir_mestre(p_camp uuid, p_novo uuid) returns void
language plpgsql security definer set search_path = public as $$
declare antigo uuid := auth.uid();
begin
  perform 1 from public.campaigns where id = p_camp and gm_id = antigo for update;
  if not found then raise exception 'Só o mestre pode transferir a mesa.'; end if;
  if not exists (select 1 from public.members where campaign_id = p_camp and user_id = p_novo) then
    raise exception 'O novo mestre precisa ser participante da campanha.';
  end if;
  update public.campaigns set gm_id = p_novo where id = p_camp;
  delete from public.members where campaign_id = p_camp and user_id = p_novo;
  insert into public.members(campaign_id, user_id, papel) values (p_camp, antigo, 'assistente')
    on conflict (campaign_id, user_id) do update set papel = 'assistente';
  -- o link de espectador era do mestre antigo
  delete from public.vtt_espectador where campaign_id = p_camp;
end $$;
revoke all on function public.transferir_mestre(uuid, uuid) from public, anon;
grant execute on function public.transferir_mestre(uuid, uuid) to authenticated;
