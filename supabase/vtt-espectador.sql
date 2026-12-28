-- 👁 ESPECTADORES da mesa tática: cada campanha pode ter um LINK (?assistir=TOKEN) que deixa qualquer pessoa, sem conta,
-- ASSISTIR a mesa: ver o mapa e os tokens, mexer o mapa (arrastar/zoom), ouvir a jukebox e "analisar" criaturas (só nome e tipo).
-- Não pode mover tokens, rolar dados, abrir fichas nem ver tokens ocultos. PV/PM seguem as mesmas opções de esconder dos jogadores; Defesa e a ficha vinculada do token NÃO saem do servidor.
-- Rode UMA vez no SQL Editor do Supabase (idempotente). Pré-requisitos: schema.sql e vtt.sql.
-- O mestre liga/desliga e gera um link novo (o antigo deixa de valer na hora) em  Mesa ▸ 👁 Link de espectador.

create table if not exists public.vtt_espectador (
  campaign_id uuid primary key references public.campaigns(id) on delete cascade,
  token       text not null unique,
  ativo       boolean not null default true,
  atualizado  timestamptz not null default now()
);
alter table public.vtt_espectador enable row level security;   -- sem políticas: só as funções abaixo acessam

-- mestre: ver / ligar / desligar / gerar novo link
create or replace function public.vtt_esp_gerenciar(p_camp uuid, p_acao text)
returns table(ativo boolean, token text)
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or not public.is_gm(p_camp) then raise exception 'sem_permissao'; end if;
  if p_acao = 'ligar' then
    insert into public.vtt_espectador (campaign_id, token) values (p_camp, replace(gen_random_uuid()::text, '-', ''))
    on conflict (campaign_id) do update set ativo = true, atualizado = now();
  elsif p_acao = 'desligar' then
    update public.vtt_espectador e set ativo = false, atualizado = now() where e.campaign_id = p_camp;
  elsif p_acao = 'novo' then
    insert into public.vtt_espectador (campaign_id, token) values (p_camp, replace(gen_random_uuid()::text, '-', ''))
    on conflict (campaign_id) do update set token = replace(gen_random_uuid()::text, '-', ''), ativo = true, atualizado = now();
  end if;
  return query select e.ativo, e.token from public.vtt_espectador e where e.campaign_id = p_camp;
end $$;

-- barra de PV (k = 'pv') ou PM (k = 'pm') como um jogador que não é dono do token a vê:
--   barra escondida (hPV/hPM) = nada sai; "PV/PM ocultos" (hN) = sai só a proporção (0 a 100), sem os valores reais.
create or replace function public.vtt_esp_barra(d jsonb, k text)
returns jsonb
language sql immutable as $$
  select case
    when coalesce((d->>(case k when 'pv' then 'hPV' else 'hPM' end))::boolean, false) then '{}'::jsonb
    when not coalesce((d->>'hN')::boolean, false) then
      jsonb_strip_nulls(jsonb_build_object(k, d->k, k || 'm', d->(k || 'm'), k || 't', d->(k || 't')))
    when coalesce((d->>(k || 'm'))::numeric, 0) > 0 then jsonb_build_object(
      k || 'm', 100,
      k, ceil(greatest(coalesce((d->>k)::numeric, 0), 0) * 100 / (d->>(k || 'm'))::numeric),
      k || 't', ceil(greatest(coalesce((d->>(k || 't'))::numeric, 0), 0) * 100 / (d->>(k || 'm'))::numeric))
    else '{}'::jsonb end
$$;
revoke all on function public.vtt_esp_barra(jsonb, text) from public;

-- espectador (sem login): devolve a mesa SÓ se o link estiver ativo. p_stamp = "carimbo" da última resposta: se nada mudou, volta {same:true} (leve).
create or replace function public.vtt_esp_ver(p_token text, p_stamp text default null)
returns jsonb
language plpgsql security definer set search_path = public stable as $$
declare cid uuid; nm text; gm uuid; stamp text; cena jsonb; toks jsonb;
begin
  select e.campaign_id, c.name, c.gm_id into cid, nm, gm
  from public.vtt_espectador e join public.campaigns c on c.id = e.campaign_id
  where e.token = p_token and e.ativo;
  if cid is null then return jsonb_build_object('ok', false); end if;
  select coalesce((select max(updated_at)::text from public.vtt_cenas where campaign_id = cid), '') || '|' ||
         (select count(*) from public.vtt_tokens where campaign_id = cid and not oculto) || '|' ||
         coalesce((select max(updated_at)::text from public.vtt_tokens where campaign_id = cid and not oculto), '')
    into stamp;
  if p_stamp is not null and p_stamp = stamp then return jsonb_build_object('ok', true, 'same', true, 'stamp', stamp); end if;
  select data into cena from public.vtt_cenas where campaign_id = cid;
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', t.id,
      'owner_id', case when t.owner_id is null then null else '00000000-0000-0000-0000-000000000000'::uuid end,   -- não vaza quem é o dono
      'oculto', false,
      'd', case when coalesce((t.d->>'hNome')::boolean, false)
                then (t.d - 'pv' - 'pvm' - 'pvt' - 'pm' - 'pmm' - 'pmt' - 'def' - 'desl' - 'char' - 'am' - 'nome')
                else (t.d - 'pv' - 'pvm' - 'pvt' - 'pm' - 'pmm' - 'pmt' - 'def' - 'desl' - 'char') end
           || public.vtt_esp_barra(t.d, 'pv') || public.vtt_esp_barra(t.d, 'pm')
    )), '[]'::jsonb) into toks
  from public.vtt_tokens t where t.campaign_id = cid and not t.oculto;
  return jsonb_build_object('ok', true, 'stamp', stamp, 'cid', cid, 'nome', nm, 'gm', gm, 'mesa', coalesce(cena, '{}'::jsonb), 'tokens', toks);
end $$;

-- chat da mesa (só leitura): apenas mensagens e rolagens PÚBLICAS (as ocultas / "só mestre" nunca saem daqui)
create or replace function public.vtt_esp_chat(p_token text, p_stamp text default null)
returns jsonb
language plpgsql security definer set search_path = public stable as $$
declare cid uuid; gm uuid; stamp text; msgs jsonb;
begin
  select e.campaign_id, c.gm_id into cid, gm
  from public.vtt_espectador e join public.campaigns c on c.id = e.campaign_id
  where e.token = p_token and e.ativo;
  if cid is null then return jsonb_build_object('ok', false); end if;
  select count(*) || '|' || coalesce(max(created_at)::text, '') into stamp
  from public.rolagens where campaign_id = cid and not oculto;
  if p_stamp = stamp then return jsonb_build_object('ok', true, 'same', true); end if;
  select coalesce(jsonb_agg(jsonb_build_object('autor', r.autor, 'personagem', r.personagem, 'texto', r.texto,
           'partes', r.partes, 'created_at', r.created_at, 'gm', r.user_id = gm) order by r.created_at), '[]'::jsonb) into msgs
  from (select * from public.rolagens where campaign_id = cid and not oculto order by created_at desc limit 80) r;
  return jsonb_build_object('ok', true, 'stamp', stamp, 'msgs', msgs);
end $$;

-- mini-ficha (só leitura): apenas personagem de JOGADOR com token visível e nome não escondido; sem história e anotações
create or replace function public.vtt_esp_ficha(p_token text, p_tok text)
returns jsonb
language plpgsql security definer set search_path = public stable as $$
declare cid uuid; td jsonb; f jsonb;
begin
  select e.campaign_id into cid from public.vtt_espectador e where e.token = p_token and e.ativo;
  if cid is null then return jsonb_build_object('ok', false); end if;
  select t.d into td from public.vtt_tokens t
  where t.campaign_id = cid and t.id::text = p_tok and not t.oculto and not coalesce((t.d->>'hNome')::boolean, false);
  if td is null then return jsonb_build_object('ok', false); end if;
  select c.data - 'bio' - 'bioImg' - 'hist' - 'plano' - 'jog' - 'img' into f
  from public.characters c where c.campaign_id = cid and c.kind = 'pc' and c.id::text = td->>'char';
  if f is null then return jsonb_build_object('ok', false); end if;
  if coalesce((td->>'hPV')::boolean, false) then f := f - 'pv'; end if;
  if coalesce((td->>'hPM')::boolean, false) then f := f - 'pm'; end if;
  return jsonb_build_object('ok', true, 'ficha', f,
    'hPV', coalesce((td->>'hPV')::boolean, false), 'hPM', coalesce((td->>'hPM')::boolean, false), 'hDef', coalesce((td->>'hDef')::boolean, false));
end $$;

revoke all on function public.vtt_esp_chat(text, text) from public;
revoke all on function public.vtt_esp_ficha(text, text) from public;
grant execute on function public.vtt_esp_chat(text, text) to anon, authenticated;
grant execute on function public.vtt_esp_ficha(text, text) to anon, authenticated;

revoke all on function public.vtt_esp_gerenciar(uuid, text) from public, anon;
revoke all on function public.vtt_esp_ver(text, text) from public;
grant execute on function public.vtt_esp_gerenciar(uuid, text) to authenticated;
grant execute on function public.vtt_esp_ver(text, text) to anon, authenticated;

-- calendário, quadro de missões e vínculos (só leitura). Evento privado e vínculo oculto nunca saem daqui.
create or replace function public.vtt_esp_extra(p_token text, p_qual text, p_stamp text default null)
returns jsonb
language plpgsql security definer set search_path = public stable as $$
declare cid uuid; gm uuid; linhas jsonb := '[]'::jsonb; pl jsonb := '[]'::jsonb; stamp text;
begin
  select e.campaign_id, c.gm_id into cid, gm
  from public.vtt_espectador e join public.campaigns c on c.id = e.campaign_id
  where e.token = p_token and e.ativo;
  if cid is null then return jsonb_build_object('ok', false); end if;

  if p_qual = 'calendario' then
    if exists (select 1 from public.vtt_calendario where campaign_id = cid and id = 'estado' and coalesce((d->>'oculto')::boolean, false)) then
      linhas := '[{"id":"estado","d":{"v":2,"oculto":true}}]'::jsonb;
    else
      select coalesce(jsonb_agg(jsonb_build_object('id', v.id, 'd', v.d) order by v.id), '[]'::jsonb) into linhas
      from public.vtt_calendario v where v.campaign_id = cid and (v.id = 'estado' or v.publico);
    end if;

  elsif p_qual = 'missoes' then
    -- assinaturas: só os nomes dos personagens, sem o id de quem assinou
    select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'd', (m.d - 'ass') || jsonb_build_object('ass',
             coalesce((select jsonb_object_agg(md5(a.key), a.value) from jsonb_each(m.d->'ass') a), '{}'::jsonb))) order by m.criada), '[]'::jsonb) into linhas
    from public.vtt_missoes m where m.campaign_id = cid;

  elsif p_qual = 'vinculos' then
    select coalesce(jsonb_agg(jsonb_build_object('id', v.id, 'oculto', false,
             'owner_id', case when v.owner_id = gm then gm end,
             'd', case when v.d->>'de' like 'u:%' then jsonb_set(v.d, '{de}', to_jsonb('u:' || md5(substr(v.d->>'de', 3)))) else v.d end) order by v.id), '[]'::jsonb) into linhas
    from public.vtt_vinculos v where v.campaign_id = cid and not v.oculto;
    select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'nome', x.nome) order by x.nome), '[]'::jsonb) into pl from (
      select c.id::text as id, coalesce(nullif(trim(c.data->>'nome'), ''), 'Sem nome') as nome
      from public.characters c where c.campaign_id = cid and c.kind = 'pc'
      union all
      select 'u:' || md5(substr(v.d->>'de', 3)), coalesce(max(v.d->>'den'), 'Jogador')
      from public.vtt_vinculos v where v.campaign_id = cid and not v.oculto and v.d->>'de' like 'u:%' group by v.d->>'de'
    ) x;
  else
    return jsonb_build_object('ok', false);
  end if;

  stamp := md5(linhas::text || pl::text);
  if p_stamp = stamp then return jsonb_build_object('ok', true, 'same', true); end if;
  return jsonb_build_object('ok', true, 'stamp', stamp, 'linhas', linhas, 'pl', pl);
end $$;
revoke all on function public.vtt_esp_extra(text, text, text) from public;
grant execute on function public.vtt_esp_extra(text, text, text) to anon, authenticated;
