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
