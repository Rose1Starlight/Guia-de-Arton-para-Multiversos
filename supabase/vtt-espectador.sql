-- 👁 ESPECTADORES da mesa tática: cada campanha pode ter um LINK (?assistir=TOKEN) que deixa qualquer pessoa, sem conta,
-- ASSISTIR a mesa: ver o mapa e os tokens, mexer o mapa (arrastar/zoom), ouvir a jukebox e "analisar" criaturas (só nome e tipo).
-- Não pode mover tokens, rolar dados, abrir fichas nem ver tokens ocultos. PV/PM/Defesa e a ficha vinculada NÃO saem do servidor.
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
    )), '[]'::jsonb) into toks
  from public.vtt_tokens t where t.campaign_id = cid and not t.oculto;
  return jsonb_build_object('ok', true, 'stamp', stamp, 'cid', cid, 'nome', nm, 'gm', gm, 'mesa', coalesce(cena, '{}'::jsonb), 'tokens', toks);
end $$;

revoke all on function public.vtt_esp_gerenciar(uuid, text) from public, anon;
revoke all on function public.vtt_esp_ver(text, text) from public;
grant execute on function public.vtt_esp_gerenciar(uuid, text) to authenticated;
grant execute on function public.vtt_esp_ver(text, text) to anon, authenticated;
