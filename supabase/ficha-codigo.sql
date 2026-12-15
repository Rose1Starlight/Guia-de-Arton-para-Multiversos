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
