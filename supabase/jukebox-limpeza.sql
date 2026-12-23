-- =====================================================================
-- JUKEBOX — LIMPEZA AUTOMÁTICA: apaga do Supabase Storage as músicas com mais de 7 dias
-- Roda NO SERVIDOR do Supabase, de hora em hora, mesmo que ninguém abra o site.
--
-- ANTES de rodar este arquivo (uma vez só), guarde a chave secreta no Vault — veja
-- supabase/COMO-CONFIGURAR.md, seção "Limpeza automática". Este arquivo NÃO contém segredo nenhum.
-- Depois cole tudo no SQL Editor e clique em Run. Pode repetir sem problema.
--
-- Por que passa pela API e não por "delete from storage.objects"? Porque apagar a linha por SQL
-- deixa o arquivo órfão, ocupando espaço. Só a Storage API apaga o arquivo de verdade.
-- Por isso a limpeza chama a API (pg_net) usando a chave secreta guardada no Vault.
-- =====================================================================

create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net  with schema extensions;

-- Schema "private": não é exposto pela API do Supabase, então ninguém de fora consegue chamar a função.
create schema if not exists private;

-- p_dias = idade mínima (em dias) para apagar. O site (js/jukebox.js) só mostra o aviso "apagado após 7 dias".
create or replace function private.jukebox_limpar_velhos(p_dias integer default 7)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_url  constant text := 'https://eefxipeyrljerbfrxcez.supabase.co';   -- seu projeto (o mesmo de js/config-nuvem.js)
  v_key  text;
  v_n    integer := 0;
  r      record;
begin
  select decrypted_secret into v_key
    from vault.decrypted_secrets where name = 'jukebox_secret_key' limit 1;

  if v_key is null or v_key not like 'sb\_secret\_%' then
    raise warning 'Jukebox: falta o segredo "jukebox_secret_key" no Vault (a chave sb_secret_...). Veja supabase/COMO-CONFIGURAR.md.';
    return 0;
  end if;

  -- no máximo 500 por rodada; o que sobrar é apagado na rodada seguinte.
  -- Só nomes simples "<id do usuário>/<arquivo>" (é como o site envia); qualquer outro nome é ignorado.
  for r in
    select o.name
      from storage.objects o
     where o.bucket_id = 'jukebox'
       and o.created_at < now() - make_interval(days => p_dias)
       and o.name ~ '^[A-Za-z0-9_-]+/[A-Za-z0-9._-]+$'
     order by o.created_at
     limit 500
  loop
    -- A chave secreta nova vai no cabeçalho "apikey" (nunca em Authorization: Bearer, que só aceita JWT).
    perform net.http_delete(
      url := v_url || '/storage/v1/object/jukebox/' || r.name,
      headers := jsonb_build_object('apikey', v_key),
      timeout_milliseconds := 10000
    );
    v_n := v_n + 1;
  end loop;

  return v_n;   -- quantos pedidos de apagar foram enviados
end;
$$;

-- só o próprio Postgres (cron) executa; ninguém mais
revoke all on function private.jukebox_limpar_velhos(integer) from public, anon, authenticated;

-- agenda: toda hora, no minuto 0 (se já existir, troca pelo novo)
select cron.unschedule('jukebox-limpeza')
 where exists (select 1 from cron.job where jobname = 'jukebox-limpeza');
select cron.schedule('jukebox-limpeza', '0 * * * *', $$select private.jukebox_limpar_velhos()$$);

-- roda uma vez agora (devolve quantos arquivos antigos foram mandados apagar; 0 é normal se não há nenhum com 7+ dias)
select private.jukebox_limpar_velhos() as pedidos_de_apagar_enviados;
