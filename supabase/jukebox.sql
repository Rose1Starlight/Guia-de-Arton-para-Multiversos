-- =====================================================================
-- JUKEBOX — músicas do PC que os JOGADORES também ouvem
-- Rode UMA vez no SQL Editor do Supabase (pode repetir sem problema).
-- Cria o bucket PÚBLICO "jukebox" (só áudio, até 50 MB por arquivo) e as regras:
--   • qualquer pessoa com o link ouve (necessário para tocar na mesa);
--   • só quem está logado envia, e só para a própria pasta (<id do usuário>/arquivo);
--   • cada usuário só apaga/lista os próprios arquivos.
--   • (opcional) para apagar sozinho o que tiver mais de 7 dias, rode também supabase/jukebox-limpeza.sql
--     (passo a passo em supabase/COMO-CONFIGURAR.md → "Limpeza automática").
-- Obs.: o plano grátis do Supabase também tem um limite global por arquivo
--   (Project Settings → Storage → "Upload file size limit", padrão 50 MB) e 1 GB no total.
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('jukebox', 'jukebox', true, 52428800,
  array['audio/mpeg','audio/ogg','audio/wav','audio/mp4','audio/aac','audio/flac','audio/opus','audio/webm'])
on conflict (id) do update
  set public = true,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "jukebox_enviar" on storage.objects;
create policy "jukebox_enviar" on storage.objects for insert to authenticated
  with check (bucket_id = 'jukebox' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "jukebox_listar_meus" on storage.objects;
create policy "jukebox_listar_meus" on storage.objects for select to authenticated
  using (bucket_id = 'jukebox' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "jukebox_apagar_meus" on storage.objects;
create policy "jukebox_apagar_meus" on storage.objects for delete to authenticated
  using (bucket_id = 'jukebox' and (storage.foldername(name))[1] = auth.uid()::text);
