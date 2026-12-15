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
