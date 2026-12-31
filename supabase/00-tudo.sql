-- =====================================================================
-- GUIA DE ARTON — TUDO DE UMA VEZ (gerado por tools/build-sql.mjs — não edite à mão)
-- Cole no SQL Editor do Supabase e clique em RUN. Pode repetir sem problema.
-- Inclui: schema, mesa-rolagens, vtt, vtt-espectador, vtt-aliados, vinculos, entregas, missoes, mapa-locais, calendario, scriptorium, fichas-conta, ficha-codigo, camp-pastas, papeis, regras-campanha.
-- Não inclui (opcionais): jukebox.sql, jukebox-limpeza.sql.
-- =====================================================================

-- >>>>>>>>>> schema.sql <<<<<<<<<<
-- =====================================================================
-- GUIA DE ARTON — CAMPANHAS ONLINE (Supabase / PostgreSQL)
-- Cole este arquivo inteiro no "SQL Editor" do Supabase e clique em RUN.
-- Pode ser executado mais de uma vez sem estragar nada.
--
-- Regras de acesso (todas aplicadas AQUI, no servidor):
--   • Mestre (gm_id da campanha): vê e edita tudo da campanha.
--   • Dono da ficha (owner_id): vê e edita a própria ficha.
--   • Outros jogadores: seguem a permissão GERAL da campanha
--     (ver/editar fichas de PCs, ver/editar fichas de NPCs)
--     e a EXCEÇÃO INDIVIDUAL da ficha (tabela grants), que vence a geral —
--     tanto para liberar quanto para bloquear.
--   • Quem não é membro da campanha não vê nada.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- PERFIS (nome de exibição)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id           uuid primary key references auth.users on delete cascade,
  display_name text not null default 'Jogador' check (char_length(display_name) between 1 and 40),
  created_at   timestamptz not null default now()
);

-- LOGIN (nome de usuário): único, sem diferenciar maiúsculas; 3–20 caracteres a-z 0-9 _ .
alter table public.profiles add column if not exists username text;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_username_fmt') then
    alter table public.profiles add constraint profiles_username_fmt
      check (username is null or username ~ '^[a-z0-9_.]{3,20}$');
  end if;
end $$;
create unique index if not exists profiles_username_uq on public.profiles (lower(username));

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_nome text;
  v_user text;
begin
  v_nome := left(coalesce(
    nullif(trim(new.raw_user_meta_data->>'display_name'), ''),
    nullif(trim(new.raw_user_meta_data->>'full_name'), ''),
    nullif(trim(new.raw_user_meta_data->>'name'), ''),
    nullif(trim(new.raw_user_meta_data->>'user_name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Jogador'), 40);
  v_user := lower(nullif(trim(new.raw_user_meta_data->>'username'), ''));
  if v_user is not null and v_user !~ '^[a-z0-9_.]{3,20}$' then v_user := null; end if;
  begin
    insert into public.profiles (id, display_name, username) values (new.id, v_nome, v_user)
    on conflict (id) do nothing;
  exception when unique_violation then
    -- login já em uso (corrida entre duas contas): cria o perfil sem login
    insert into public.profiles (id, display_name) values (new.id, v_nome) on conflict (id) do nothing;
  end;
  return new;
end $$;

-- verificação de login livre (pode ser chamada antes de criar a conta)
create or replace function public.login_disponivel(p text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(lower(trim(p)) ~ '^[a-z0-9_.]{3,20}$', false)
     and not exists (select 1 from public.profiles where lower(username) = lower(trim(p)));
$$;
grant execute on function public.login_disponivel(text) to anon, authenticated;

-- e-mail que o Supabase usa para autenticar um login (entrar com "login + senha")
create or replace function public.email_do_login(p text) returns text
language sql stable security definer set search_path = public, auth as $$
  select u.email from public.profiles pr join auth.users u on u.id = pr.id
  where lower(pr.username) = lower(trim(p)) limit 1;
$$;
grant execute on function public.email_do_login(text) to anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- contas que já existiam antes deste script ganham perfil
insert into public.profiles (id, display_name)
select u.id, left(coalesce(nullif(trim(u.raw_user_meta_data->>'display_name'), ''), split_part(u.email, '@', 1), 'Jogador'), 40)
from auth.users u on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- CAMPANHAS
-- ---------------------------------------------------------------------
create table if not exists public.campaigns (
  id                uuid primary key default gen_random_uuid(),
  name              text not null check (char_length(name) between 1 and 80),
  gm_id             uuid not null default auth.uid() references auth.users on delete cascade,
  invite_code       text not null unique default substr(replace(gen_random_uuid()::text, '-', ''), 1, 8),
  convites_abertos  boolean not null default true,
  -- permissões GERAIS para os jogadores (exceções individuais: tabela grants)
  geral_ver_pcs     boolean not null default false,
  geral_editar_pcs  boolean not null default false,
  geral_ver_npcs    boolean not null default false,
  geral_editar_npcs boolean not null default false,
  created_at        timestamptz not null default now()
);

create table if not exists public.members (
  campaign_id uuid not null references public.campaigns on delete cascade,
  user_id     uuid not null references auth.users on delete cascade,
  joined_at   timestamptz not null default now(),
  primary key (campaign_id, user_id)
);

-- ---------------------------------------------------------------------
-- FICHAS (PCs e NPCs). A ficha inteira do app fica em "data" (jsonb).
-- ---------------------------------------------------------------------
create table if not exists public.characters (
  id          uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns on delete cascade,
  owner_id    uuid references auth.users on delete set null,   -- dono (jogador); NPC não tem dono
  kind        text not null check (kind in ('pc', 'npc')),
  data        jsonb not null check (octet_length(data::text) < 3000000),
  rev         integer not null default 1,                      -- controle de edição simultânea
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  updated_by  uuid,
  check (kind = 'pc' or owner_id is null)
);
create index if not exists characters_campaign_idx on public.characters (campaign_id);

-- exceções individuais (por ficha e por jogador)
--   sem linha                 → segue a permissão geral
--   can_view=t, can_edit=f    → pode ver
--   can_view=t, can_edit=t    → pode ver e editar
--   can_view=f, can_edit=f    → bloqueado (mesmo que a geral libere)
create table if not exists public.grants (
  character_id uuid not null references public.characters on delete cascade,
  user_id      uuid not null references auth.users on delete cascade,
  campaign_id  uuid not null references public.campaigns on delete cascade,
  can_view     boolean not null default false,
  can_edit     boolean not null default false,
  primary key (character_id, user_id),
  check (not can_edit or can_view)
);
create index if not exists grants_campaign_idx on public.grants (campaign_id);

-- ---------------------------------------------------------------------
-- FUNÇÕES AUXILIARES (security definer: leem as tabelas sem recursão de RLS)
-- ---------------------------------------------------------------------
create or replace function public.is_gm(cid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.campaigns c where c.id = cid and c.gm_id = auth.uid())
$$;

create or replace function public.is_member(cid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.campaigns c where c.id = cid and c.gm_id = auth.uid())
      or exists (select 1 from public.members m where m.campaign_id = cid and m.user_id = auth.uid())
$$;

-- o usuário logado pode "ver" ou "editar" esta ficha?
create or replace function public.char_perm(p_char uuid, p_camp uuid, p_owner uuid, p_kind text, p_acao text)
returns boolean language plpgsql stable security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  c public.campaigns;
  g public.grants;
  v boolean;
  e boolean;
begin
  if uid is null then return false; end if;
  select * into c from public.campaigns where id = p_camp;
  if c.id is null then return false; end if;
  if c.gm_id = uid then return true; end if;
  if not exists (select 1 from public.members where campaign_id = p_camp and user_id = uid) then return false; end if;
  if p_owner is not null and p_owner = uid then return true; end if;

  if p_kind = 'pc' then v := c.geral_ver_pcs;  e := c.geral_editar_pcs;
  else                  v := c.geral_ver_npcs; e := c.geral_editar_npcs; end if;

  select * into g from public.grants where character_id = p_char and user_id = uid;
  if g.character_id is not null then v := g.can_view; e := g.can_edit; end if;

  if p_acao = 'edit' then return e; end if;
  return v or e;
end $$;

-- visibilidade de perfis: eu mesmo, ou quem divide uma campanha comigo
create or replace function public.compartilha_campanha(outro uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select outro = auth.uid() or exists (
    select 1 from public.campaigns c
    where public.is_member(c.id)
      and (c.gm_id = outro or exists (select 1 from public.members m where m.campaign_id = c.id and m.user_id = outro))
  )
$$;

-- ---------------------------------------------------------------------
-- TRIGGERS
-- ---------------------------------------------------------------------
create or replace function public.characters_antes() returns trigger
language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  if tg_op = 'INSERT' then
    if not public.is_gm(new.campaign_id) then
      select count(*) into n from public.characters where campaign_id = new.campaign_id and owner_id = auth.uid();
      if n >= 30 then raise exception 'Limite de 30 fichas por jogador nesta campanha.'; end if;
    end if;
    new.rev := 1;
  else
    new.campaign_id := old.campaign_id;                -- ninguém muda a ficha de campanha
    if not public.is_gm(old.campaign_id) then          -- só o mestre muda dono/tipo
      new.owner_id := old.owner_id;
      new.kind     := old.kind;
    end if;
    new.rev := old.rev + 1;
  end if;
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end $$;
drop trigger if exists characters_antes_trg on public.characters;
create trigger characters_antes_trg before insert or update on public.characters
  for each row execute function public.characters_antes();

create or replace function public.grants_antes() returns trigger
language plpgsql security definer set search_path = public as $$
declare cid uuid;
begin
  select campaign_id into cid from public.characters where id = new.character_id;
  if cid is null then raise exception 'Ficha inexistente.'; end if;
  if not exists (select 1 from public.members where campaign_id = cid and user_id = new.user_id) then
    raise exception 'Esse usuário não participa da campanha.';
  end if;
  new.campaign_id := cid;
  if new.can_edit then new.can_view := true; end if;
  return new;
end $$;
drop trigger if exists grants_antes_trg on public.grants;
create trigger grants_antes_trg before insert or update on public.grants
  for each row execute function public.grants_antes();

-- ---------------------------------------------------------------------
-- RLS — liga em todas as tabelas
-- ---------------------------------------------------------------------
alter table public.profiles   enable row level security;
alter table public.campaigns  enable row level security;
alter table public.members    enable row level security;
alter table public.characters enable row level security;
alter table public.grants     enable row level security;

-- perfis
drop policy if exists profiles_sel on public.profiles;
create policy profiles_sel on public.profiles for select to authenticated using (public.compartilha_campanha(id));
drop policy if exists profiles_upd on public.profiles;
create policy profiles_upd on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- campanhas
drop policy if exists camp_sel on public.campaigns;
create policy camp_sel on public.campaigns for select to authenticated using (gm_id = auth.uid() or public.is_member(id));
drop policy if exists camp_ins on public.campaigns;
create policy camp_ins on public.campaigns for insert to authenticated with check (gm_id = auth.uid());
drop policy if exists camp_upd on public.campaigns;
create policy camp_upd on public.campaigns for update to authenticated using (gm_id = auth.uid()) with check (gm_id = auth.uid());
drop policy if exists camp_del on public.campaigns;
create policy camp_del on public.campaigns for delete to authenticated using (gm_id = auth.uid());

-- membros (entrar é só pela função join_campaign)
drop policy if exists mem_sel on public.members;
create policy mem_sel on public.members for select to authenticated using (public.is_member(campaign_id));
drop policy if exists mem_del on public.members;
create policy mem_del on public.members for delete to authenticated using (public.is_gm(campaign_id) or user_id = auth.uid());

-- fichas
drop policy if exists chars_sel on public.characters;
create policy chars_sel on public.characters for select to authenticated
  using (public.char_perm(id, campaign_id, owner_id, kind, 'view'));
drop policy if exists chars_ins on public.characters;
create policy chars_ins on public.characters for insert to authenticated
  with check (
    public.is_gm(campaign_id)
    or (kind = 'pc' and owner_id = auth.uid() and public.is_member(campaign_id))
  );
drop policy if exists chars_upd on public.characters;
create policy chars_upd on public.characters for update to authenticated
  using (public.char_perm(id, campaign_id, owner_id, kind, 'edit'))
  with check (public.char_perm(id, campaign_id, owner_id, kind, 'edit') or public.is_gm(campaign_id));
drop policy if exists chars_del on public.characters;
create policy chars_del on public.characters for delete to authenticated
  using (public.is_gm(campaign_id) or (owner_id = auth.uid() and public.is_member(campaign_id)));

-- exceções individuais: só o mestre escreve; cada jogador lê as suas
drop policy if exists grants_sel on public.grants;
create policy grants_sel on public.grants for select to authenticated using (user_id = auth.uid() or public.is_gm(campaign_id));
drop policy if exists grants_ins on public.grants;
create policy grants_ins on public.grants for insert to authenticated with check (public.is_gm(campaign_id));
drop policy if exists grants_upd on public.grants;
create policy grants_upd on public.grants for update to authenticated using (public.is_gm(campaign_id)) with check (public.is_gm(campaign_id));
drop policy if exists grants_del on public.grants;
create policy grants_del on public.grants for delete to authenticated using (public.is_gm(campaign_id));

-- ---------------------------------------------------------------------
-- FUNÇÕES CHAMADAS PELO APP (rpc)
-- ---------------------------------------------------------------------
create or replace function public.join_campaign(p_code text) returns uuid
language plpgsql security definer set search_path = public as $$
declare c public.campaigns;
begin
  if auth.uid() is null then raise exception 'Faça login primeiro.'; end if;
  select * into c from public.campaigns where invite_code = lower(trim(p_code)) and convites_abertos;
  if c.id is null then raise exception 'Código inválido ou convites fechados.'; end if;
  if c.gm_id <> auth.uid() then
    insert into public.members (campaign_id, user_id) values (c.id, auth.uid()) on conflict do nothing;
  end if;
  return c.id;
end $$;

create or replace function public.regenerate_invite(p_camp uuid) returns text
language plpgsql security definer set search_path = public as $$
declare novo text := substr(replace(gen_random_uuid()::text, '-', ''), 1, 8);
begin
  if not public.is_gm(p_camp) then raise exception 'Só o mestre pode fazer isso.'; end if;
  update public.campaigns set invite_code = novo where id = p_camp;
  return novo;
end $$;

-- quais fichas da campanha EU posso editar (as que não aparecem aqui, ou aparecem com false, são só leitura)
create or replace function public.my_char_perms(p_camp uuid)
returns table (character_id uuid, can_edit boolean)
language sql stable security invoker set search_path = public as $$
  select ch.id, public.char_perm(ch.id, ch.campaign_id, ch.owner_id, ch.kind, 'edit')
  from public.characters ch where ch.campaign_id = p_camp
$$;

-- ---------------------------------------------------------------------
-- PERMISSÕES DE API (o RLS acima é quem realmente protege)
-- ---------------------------------------------------------------------
revoke all on all tables in schema public from anon;
grant usage on schema public to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.campaigns, public.members, public.characters, public.grants to authenticated;
revoke all on function public.join_campaign(text), public.regenerate_invite(uuid), public.my_char_perms(uuid) from public, anon;
grant execute on function public.join_campaign(text), public.regenerate_invite(uuid), public.my_char_perms(uuid) to authenticated;

-- ---------------------------------------------------------------------
-- TEMPO REAL (jogador vê a ficha mudar na hora)
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['characters', 'grants', 'members', 'campaigns'] loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when duplicate_object then null;
    end;
  end loop;
end $$;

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

-- =====================================================================
-- ENTREGA DE ITENS entre jogadores de uma campanha — tabela "entregas".
-- Cole no SQL Editor do Supabase e clique em RUN. Pode rodar mais de uma vez.
-- (Quem rodar o schema.sql completo de novo já recebe isto, pois está no final dele.)
--
-- Como funciona:
--   1. O remetente cria a entrega (status 'pendente'); o app já tira o item da ficha dele.
--   2. O destinatário recebe uma notificação e escolhe a ficha que fica com o item
--      → status 'aceita' (o app põe o item na ficha escolhida).
--      Ou recusa → status 'recusada'; o remetente vê o item para "receber de volta".
--   3. O remetente pode cancelar enquanto estiver pendente → 'cancelada' (também volta para ele).
--   4. Depois que o remetente reaceita o item devolvido, 'devolvida' vira true.
--
-- Quem vê o quê (aplicado pelo servidor): só remetente e destinatário.
-- Quem muda o quê: o item e os participantes nunca mudam; o destinatário só decide
-- (aceita/recusa) entregas pendentes; o remetente só cancela pendentes e marca a devolução.
-- =====================================================================
create table if not exists public.entregas (
  id            uuid primary key default gen_random_uuid(),
  campaign_id   uuid not null references public.campaigns(id) on delete cascade,
  from_user     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  to_user       uuid not null references auth.users(id) on delete cascade,
  de_nome       text not null default '' check (char_length(de_nome) <= 80),     -- nome do jogador que envia
  de_ficha      text not null default '' check (char_length(de_ficha) <= 120),   -- nome do personagem que envia
  de_ficha_id   text not null default '' check (char_length(de_ficha_id) <= 80), -- ficha de origem (para devolver)
  nota          text not null default '' check (char_length(nota) <= 200),
  item          jsonb not null check (jsonb_typeof(item) = 'object' and pg_column_size(item) <= 60000),
  status        text not null default 'pendente' check (status in ('pendente', 'aceita', 'recusada', 'cancelada')),
  destino       text not null default '' check (char_length(destino) <= 80),     -- ficha que recebeu
  devolvida     boolean not null default false,
  created_at    timestamptz not null default now(),
  resolved_at   timestamptz,
  check (from_user <> to_user)
);
create index if not exists entregas_to_idx   on public.entregas (to_user, status);
create index if not exists entregas_from_idx on public.entregas (from_user, status);

-- validações de inserção e de mudança de estado
create or replace function public.entregas_antes() returns trigger
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if tg_op = 'INSERT' then
    if not public.is_member(new.campaign_id) then raise exception 'Você não participa desta campanha.'; end if;
    -- o destinatário precisa ser o mestre ou um membro da campanha
    if not (exists (select 1 from public.campaigns c where c.id = new.campaign_id and c.gm_id = new.to_user)
         or exists (select 1 from public.members m where m.campaign_id = new.campaign_id and m.user_id = new.to_user)) then
      raise exception 'O destinatário não participa desta campanha.';
    end if;
    if (select count(*) from public.entregas e where e.from_user = uid and e.status = 'pendente') >= 50 then
      raise exception 'Muitas entregas pendentes (limite de 50).';
    end if;
    new.from_user := uid; new.status := 'pendente'; new.destino := ''; new.devolvida := false; new.resolved_at := null;
    return new;
  end if;

  -- UPDATE: nada muda além de status / destino / devolvida
  new.campaign_id := old.campaign_id; new.from_user := old.from_user; new.to_user := old.to_user;
  new.item := old.item; new.de_nome := old.de_nome; new.de_ficha := old.de_ficha;
  new.de_ficha_id := old.de_ficha_id; new.nota := old.nota; new.created_at := old.created_at;

  if old.status = 'pendente' then
    if new.status = old.status then
      new.destino := old.destino; new.devolvida := old.devolvida; new.resolved_at := old.resolved_at;
    elsif new.status in ('aceita', 'recusada') and uid = old.to_user then
      if new.status = 'recusada' then new.destino := ''; end if;
      new.devolvida := false; new.resolved_at := now();
    elsif new.status = 'cancelada' and uid = old.from_user then
      new.destino := ''; new.devolvida := false; new.resolved_at := now();
    else
      raise exception 'Mudança de estado não permitida.';
    end if;
  elsif old.status in ('recusada', 'cancelada') and uid = old.from_user and new.devolvida and not old.devolvida then
    new.status := old.status; new.destino := old.destino; new.resolved_at := old.resolved_at;   -- só marca a devolução
  else
    -- entrega já resolvida: congelada
    new.status := old.status; new.destino := old.destino; new.devolvida := old.devolvida; new.resolved_at := old.resolved_at;
  end if;
  return new;
end $$;
drop trigger if exists entregas_antes_trg on public.entregas;
create trigger entregas_antes_trg before insert or update on public.entregas
  for each row execute function public.entregas_antes();

alter table public.entregas enable row level security;

drop policy if exists entregas_sel on public.entregas;
create policy entregas_sel on public.entregas for select to authenticated
  using (from_user = auth.uid() or to_user = auth.uid());

drop policy if exists entregas_ins on public.entregas;
create policy entregas_ins on public.entregas for insert to authenticated
  with check (from_user = auth.uid() and public.is_member(campaign_id));

drop policy if exists entregas_upd on public.entregas;
create policy entregas_upd on public.entregas for update to authenticated
  using (from_user = auth.uid() or to_user = auth.uid())
  with check (from_user = auth.uid() or to_user = auth.uid());

grant select, insert, update on public.entregas to authenticated;

do $$
begin
  begin
    alter publication supabase_realtime add table public.entregas;
  exception when duplicate_object then null;
  end;
end $$;

-- >>>>>>>>>> mesa-rolagens.sql <<<<<<<<<<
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

-- >>>>>>>>>> vtt.sql <<<<<<<<<<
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

-- >>>>>>>>>> vtt-espectador.sql <<<<<<<<<<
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

-- >>>>>>>>>> vtt-aliados.sql <<<<<<<<<<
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

-- >>>>>>>>>> vinculos.sql <<<<<<<<<<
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

-- >>>>>>>>>> entregas.sql <<<<<<<<<<
-- =====================================================================
-- ENTREGA DE ITENS entre jogadores de uma campanha — tabela "entregas".
-- Cole no SQL Editor do Supabase e clique em RUN. Pode rodar mais de uma vez.
-- (Quem rodar o schema.sql completo de novo já recebe isto, pois está no final dele.)
--
-- Como funciona:
--   1. O remetente cria a entrega (status 'pendente'); o app já tira o item da ficha dele.
--   2. O destinatário recebe uma notificação e escolhe a ficha que fica com o item
--      → status 'aceita' (o app põe o item na ficha escolhida).
--      Ou recusa → status 'recusada'; o remetente vê o item para "receber de volta".
--   3. O remetente pode cancelar enquanto estiver pendente → 'cancelada' (também volta para ele).
--   4. Depois que o remetente reaceita o item devolvido, 'devolvida' vira true.
--
-- Quem vê o quê (aplicado pelo servidor): só remetente e destinatário.
-- Quem muda o quê: o item e os participantes nunca mudam; o destinatário só decide
-- (aceita/recusa) entregas pendentes; o remetente só cancela pendentes e marca a devolução.
-- =====================================================================
create table if not exists public.entregas (
  id            uuid primary key default gen_random_uuid(),
  campaign_id   uuid not null references public.campaigns(id) on delete cascade,
  from_user     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  to_user       uuid not null references auth.users(id) on delete cascade,
  de_nome       text not null default '' check (char_length(de_nome) <= 80),     -- nome do jogador que envia
  de_ficha      text not null default '' check (char_length(de_ficha) <= 120),   -- nome do personagem que envia
  de_ficha_id   text not null default '' check (char_length(de_ficha_id) <= 80), -- ficha de origem (para devolver)
  nota          text not null default '' check (char_length(nota) <= 200),
  item          jsonb not null check (jsonb_typeof(item) = 'object' and pg_column_size(item) <= 60000),
  status        text not null default 'pendente' check (status in ('pendente', 'aceita', 'recusada', 'cancelada')),
  destino       text not null default '' check (char_length(destino) <= 80),     -- ficha que recebeu
  devolvida     boolean not null default false,
  created_at    timestamptz not null default now(),
  resolved_at   timestamptz,
  check (from_user <> to_user)
);
create index if not exists entregas_to_idx   on public.entregas (to_user, status);
create index if not exists entregas_from_idx on public.entregas (from_user, status);

-- validações de inserção e de mudança de estado
create or replace function public.entregas_antes() returns trigger
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if tg_op = 'INSERT' then
    if not public.is_member(new.campaign_id) then raise exception 'Você não participa desta campanha.'; end if;
    -- o destinatário precisa ser o mestre ou um membro da campanha
    if not (exists (select 1 from public.campaigns c where c.id = new.campaign_id and c.gm_id = new.to_user)
         or exists (select 1 from public.members m where m.campaign_id = new.campaign_id and m.user_id = new.to_user)) then
      raise exception 'O destinatário não participa desta campanha.';
    end if;
    if (select count(*) from public.entregas e where e.from_user = uid and e.status = 'pendente') >= 50 then
      raise exception 'Muitas entregas pendentes (limite de 50).';
    end if;
    new.from_user := uid; new.status := 'pendente'; new.destino := ''; new.devolvida := false; new.resolved_at := null;
    return new;
  end if;

  -- UPDATE: nada muda além de status / destino / devolvida
  new.campaign_id := old.campaign_id; new.from_user := old.from_user; new.to_user := old.to_user;
  new.item := old.item; new.de_nome := old.de_nome; new.de_ficha := old.de_ficha;
  new.de_ficha_id := old.de_ficha_id; new.nota := old.nota; new.created_at := old.created_at;

  if old.status = 'pendente' then
    if new.status = old.status then
      new.destino := old.destino; new.devolvida := old.devolvida; new.resolved_at := old.resolved_at;
    elsif new.status in ('aceita', 'recusada') and uid = old.to_user then
      if new.status = 'recusada' then new.destino := ''; end if;
      new.devolvida := false; new.resolved_at := now();
    elsif new.status = 'cancelada' and uid = old.from_user then
      new.destino := ''; new.devolvida := false; new.resolved_at := now();
    else
      raise exception 'Mudança de estado não permitida.';
    end if;
  elsif old.status in ('recusada', 'cancelada') and uid = old.from_user and new.devolvida and not old.devolvida then
    new.status := old.status; new.destino := old.destino; new.resolved_at := old.resolved_at;   -- só marca a devolução
  else
    -- entrega já resolvida: congelada
    new.status := old.status; new.destino := old.destino; new.devolvida := old.devolvida; new.resolved_at := old.resolved_at;
  end if;
  return new;
end $$;
drop trigger if exists entregas_antes_trg on public.entregas;
create trigger entregas_antes_trg before insert or update on public.entregas
  for each row execute function public.entregas_antes();

alter table public.entregas enable row level security;

drop policy if exists entregas_sel on public.entregas;
create policy entregas_sel on public.entregas for select to authenticated
  using (from_user = auth.uid() or to_user = auth.uid());

drop policy if exists entregas_ins on public.entregas;
create policy entregas_ins on public.entregas for insert to authenticated
  with check (from_user = auth.uid() and public.is_member(campaign_id));

drop policy if exists entregas_upd on public.entregas;
create policy entregas_upd on public.entregas for update to authenticated
  using (from_user = auth.uid() or to_user = auth.uid())
  with check (from_user = auth.uid() or to_user = auth.uid());

grant select, insert, update on public.entregas to authenticated;

do $$
begin
  begin
    alter publication supabase_realtime add table public.entregas;
  exception when duplicate_object then null;
  end;
end $$;

-- >>>>>>>>>> missoes.sql <<<<<<<<<<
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

-- >>>>>>>>>> mapa-locais.sql <<<<<<<<<<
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

-- >>>>>>>>>> calendario.sql <<<<<<<<<<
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

-- >>>>>>>>>> scriptorium.sql <<<<<<<<<<
-- =====================================================================
-- SCRIPTORIUM — livros, cadernos e pergaminhos da mesa.
-- Cole no SQL Editor do Supabase e clique em RUN. Pode rodar mais de uma vez.
--
-- hl_livros : os livros da campanha (só o mestre cria, apaga e entrega).
-- hl_acesso : quem pode ler ('read') ou editar ('edit') cada livro.
-- Quem vê o quê (aplicado pelo servidor): o mestre vê tudo; cada jogador só os livros
-- que o mestre entregou a ele. Quem edita: o mestre e jogadores com 'edit'.
-- =====================================================================
create or replace function public.hl_e_mestre(cid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.campaigns c where c.id = cid and c.gm_id = auth.uid())
$$;

create table if not exists public.hl_livros (
  id          uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  owner_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nome        text not null default '' check (char_length(nome) <= 160),
  meta        jsonb not null default '{}'::jsonb check (jsonb_typeof(meta) = 'object' and pg_column_size(meta) <= 400000), -- capa, papel… (sem as páginas)
  npag        int  not null default 0,
  data        jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) <= 8000000),               -- o livro inteiro
  rev         int  not null default 1,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists hl_livros_camp_idx on public.hl_livros (campaign_id, created_at);

create table if not exists public.hl_acesso (
  livro_id    uuid not null references public.hl_livros(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  nivel       text not null default 'read' check (nivel in ('read', 'edit')),
  primary key (livro_id, user_id)
);
create index if not exists hl_acesso_user_idx on public.hl_acesso (user_id);
create index if not exists hl_acesso_camp_idx on public.hl_acesso (campaign_id);

create or replace function public.hl_livros_antes() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    new.owner_id := auth.uid();
    new.rev := 1;
  else
    if new.campaign_id <> old.campaign_id or new.owner_id <> old.owner_id then
      raise exception 'campanha e dono não mudam';
    end if;
    new.rev := old.rev + 1;
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists hl_livros_antes_t on public.hl_livros;
create trigger hl_livros_antes_t before insert or update on public.hl_livros
  for each row execute function public.hl_livros_antes();

create or replace function public.hl_acesso_antes() returns trigger
language plpgsql security definer set search_path = public as $$
declare cid uuid;
begin
  select campaign_id into cid from public.hl_livros where id = new.livro_id;
  if cid is null then raise exception 'livro não encontrado'; end if;
  new.campaign_id := cid;
  if not exists (select 1 from public.members m where m.campaign_id = cid and m.user_id = new.user_id) then
    raise exception 'só quem está na campanha recebe livros';
  end if;
  return new;
end $$;
drop trigger if exists hl_acesso_antes_t on public.hl_acesso;
create trigger hl_acesso_antes_t before insert or update on public.hl_acesso
  for each row execute function public.hl_acesso_antes();

alter table public.hl_livros enable row level security;
alter table public.hl_acesso enable row level security;

drop policy if exists hl_livros_sel on public.hl_livros;
create policy hl_livros_sel on public.hl_livros for select to authenticated
  using (public.hl_e_mestre(campaign_id)
         or exists (select 1 from public.hl_acesso a where a.livro_id = id and a.user_id = auth.uid()));
drop policy if exists hl_livros_ins on public.hl_livros;
create policy hl_livros_ins on public.hl_livros for insert to authenticated
  with check (public.hl_e_mestre(campaign_id));
drop policy if exists hl_livros_upd on public.hl_livros;
create policy hl_livros_upd on public.hl_livros for update to authenticated
  using (public.hl_e_mestre(campaign_id)
         or exists (select 1 from public.hl_acesso a where a.livro_id = id and a.user_id = auth.uid() and a.nivel = 'edit'))
  with check (public.hl_e_mestre(campaign_id)
         or exists (select 1 from public.hl_acesso a where a.livro_id = id and a.user_id = auth.uid() and a.nivel = 'edit'));
drop policy if exists hl_livros_del on public.hl_livros;
create policy hl_livros_del on public.hl_livros for delete to authenticated
  using (public.hl_e_mestre(campaign_id));

drop policy if exists hl_acesso_sel on public.hl_acesso;
create policy hl_acesso_sel on public.hl_acesso for select to authenticated
  using (user_id = auth.uid() or public.hl_e_mestre(campaign_id));
drop policy if exists hl_acesso_ins on public.hl_acesso;
create policy hl_acesso_ins on public.hl_acesso for insert to authenticated
  with check (exists (select 1 from public.hl_livros l where l.id = livro_id and public.hl_e_mestre(l.campaign_id)));
drop policy if exists hl_acesso_upd on public.hl_acesso;
create policy hl_acesso_upd on public.hl_acesso for update to authenticated
  using (public.hl_e_mestre(campaign_id))
  with check (exists (select 1 from public.hl_livros l where l.id = livro_id and public.hl_e_mestre(l.campaign_id)));
drop policy if exists hl_acesso_del on public.hl_acesso;
create policy hl_acesso_del on public.hl_acesso for delete to authenticated
  using (public.hl_e_mestre(campaign_id));

grant select, insert, update, delete on public.hl_livros to authenticated;
grant select, insert, update, delete on public.hl_acesso to authenticated;

do $$
begin
  begin alter publication supabase_realtime add table public.hl_livros; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.hl_acesso; exception when duplicate_object then null; end;
end $$;

-- >>>>>>>>>> fichas-conta.sql <<<<<<<<<<
-- ☁️ Fichas da conta: sincroniza a aba "Fichas" entre aparelhos (celular, computador…) de uma mesma conta.
-- Rode UMA vez no SQL Editor do Supabase (pode rodar de novo sem problema — é idempotente).
-- Cada pessoa só enxerga e altera as próprias linhas (RLS por dono). Nada aqui é compartilhado com campanhas.

create table if not exists public.fichas_conta (
  owner      uuid        not null default auth.uid() references auth.users(id) on delete cascade,
  id         text        not null,                 -- id da ficha no app (ou '__pastas' para a lista de pastas)
  rev        integer     not null default 1,       -- versão: cada gravação sobe 1 (evita sobrescrever edição de outro aparelho)
  del        boolean     not null default false,   -- true = ficha apagada (fica o registro para os outros aparelhos apagarem também)
  data       jsonb,                                -- a ficha inteira (null quando apagada)
  updated_at timestamptz not null default now(),
  primary key (owner, id)
);

alter table public.fichas_conta enable row level security;

drop policy if exists fichas_conta_sel on public.fichas_conta;
drop policy if exists fichas_conta_ins on public.fichas_conta;
drop policy if exists fichas_conta_upd on public.fichas_conta;
drop policy if exists fichas_conta_del on public.fichas_conta;
create policy fichas_conta_sel on public.fichas_conta for select using (owner = auth.uid());
create policy fichas_conta_ins on public.fichas_conta for insert with check (owner = auth.uid());
create policy fichas_conta_upd on public.fichas_conta for update using (owner = auth.uid()) with check (owner = auth.uid());
create policy fichas_conta_del on public.fichas_conta for delete using (owner = auth.uid());

create or replace function public.fichas_conta_antes() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();          -- relógio do servidor (não depende da hora do celular)
  if tg_op = 'UPDATE' then
    new.owner := old.owner;         -- o dono nunca muda
  end if;
  return new;
end $$;

drop trigger if exists fichas_conta_antes on public.fichas_conta;
create trigger fichas_conta_antes before insert or update on public.fichas_conta
  for each row execute function public.fichas_conta_antes();

grant select, insert, update, delete on public.fichas_conta to authenticated;

-- >>>>>>>>>> ficha-codigo.sql <<<<<<<<<<
-- 🔢 Importar ficha por CÓDIGO (estilo Pathbuilder): quem tem a ficha gera um código de 6 letras/números
-- que vale 15 minutos; outra pessoa digita o código e recebe uma CÓPIA da ficha.
-- Rode UMA vez no SQL Editor do Supabase (idempotente — pode rodar de novo).
-- Gerar exige estar logado; resgatar não exige (quem recebe pode nem ter conta).
-- A tabela é fechada (RLS sem políticas): só as duas funções abaixo mexem nela.

create table if not exists public.fichas_codigos (
  codigo     text        primary key,
  owner      uuid        not null default auth.uid() references auth.users(id) on delete cascade,
  data       jsonb       not null,
  expira_em  timestamptz not null
);
create index if not exists fichas_codigos_expira on public.fichas_codigos (expira_em);
create index if not exists fichas_codigos_owner  on public.fichas_codigos (owner);
alter table public.fichas_codigos enable row level security;   -- sem políticas = ninguém acessa direto

create or replace function public.ficha_codigo_gerar(p_data jsonb)
returns table(codigo text, expira_em timestamptz)
language plpgsql security definer set search_path = public as $$
declare
  alf constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   -- sem I, O, 0, 1 (não confundem)
  c text; i int; tent int := 0; ativos int; exp timestamptz := now() + interval '15 minutes';
begin
  if auth.uid() is null then raise exception 'login_necessario'; end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' then raise exception 'ficha_invalida'; end if;
  if pg_column_size(p_data) > 2500000 then raise exception 'ficha_grande'; end if;
  delete from public.fichas_codigos where fichas_codigos.expira_em < now();
  select count(*) into ativos from public.fichas_codigos where owner = auth.uid();
  if ativos >= 30 then raise exception 'muitos_codigos'; end if;
  loop
    c := '';
    for i in 1..6 loop c := c || substr(alf, 1 + floor(random() * 32)::int, 1); end loop;
    begin
      insert into public.fichas_codigos (codigo, owner, data, expira_em) values (c, auth.uid(), p_data, exp);
      exit;
    exception when unique_violation then
      tent := tent + 1; if tent > 20 then raise exception 'sem_codigo'; end if;
    end;
  end loop;
  return query select c, exp;
end $$;

create or replace function public.ficha_codigo_resgatar(p_codigo text)
returns jsonb
language sql security definer set search_path = public stable as $$
  select data from public.fichas_codigos
  where codigo = upper(regexp_replace(coalesce(p_codigo,''), '[^A-Za-z0-9]', '', 'g')) and expira_em > now()
$$;

revoke all on function public.ficha_codigo_gerar(jsonb)    from public, anon;
revoke all on function public.ficha_codigo_resgatar(text)  from public;
grant execute on function public.ficha_codigo_gerar(jsonb)   to authenticated;
grant execute on function public.ficha_codigo_resgatar(text) to anon, authenticated;

-- >>>>>>>>>> camp-pastas.sql <<<<<<<<<<
-- 📁 Pastas das fichas de campanha, salvas na conta. Rode UMA vez no SQL Editor do Supabase (pode repetir).
-- Cada pessoa só enxerga e altera a própria organização.
create table if not exists public.camp_pastas (
  owner       uuid        not null default auth.uid() references auth.users(id) on delete cascade,
  campaign_id text        not null,
  data        jsonb       not null,
  updated_at  timestamptz not null default now(),
  primary key (owner, campaign_id)
);
alter table public.camp_pastas enable row level security;
drop policy if exists camp_pastas_dono on public.camp_pastas;
create policy camp_pastas_dono on public.camp_pastas for all using (owner = auth.uid()) with check (owner = auth.uid());

create or replace function public.camp_pastas_antes() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;
drop trigger if exists camp_pastas_antes on public.camp_pastas;
create trigger camp_pastas_antes before insert or update on public.camp_pastas
  for each row execute function public.camp_pastas_antes();

grant select, insert, update, delete on public.camp_pastas to authenticated;

-- >>>>>>>>>> papeis.sql <<<<<<<<<<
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

-- >>>>>>>>>> regras-campanha.sql <<<<<<<<<<
-- ⚖️ Regras opcionais por campanha. Rodar no SQL Editor do Supabase (depois de schema.sql). Pode repetir.
alter table public.campaigns add column if not exists regras jsonb not null default '{}'::jsonb;
