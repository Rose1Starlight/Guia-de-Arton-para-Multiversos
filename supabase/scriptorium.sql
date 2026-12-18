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
