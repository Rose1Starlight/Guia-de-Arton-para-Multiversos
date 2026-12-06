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
create policy camp_sel on public.campaigns for select to authenticated using (public.is_member(id));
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
