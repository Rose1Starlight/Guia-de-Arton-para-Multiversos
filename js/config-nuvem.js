/* =====================================================================
   CONFIGURAÇÃO DAS CAMPANHAS ONLINE (opcional)
   Preencha com os dados do SEU projeto Supabase
   (Project Settings → API). Veja supabase/COMO-CONFIGURAR.md.
   A "anon / publishable key" é pública por natureza: quem protege os dados
   são as regras (RLS) do supabase/schema.sql — NUNCA coloque aqui a
   "service_role key".
   Deixe em branco para usar o site só offline, como antes.
   ===================================================================== */
window.NUVEM_CFG={
  url:'https://eefxipeyrljerbfrxcez.supabase.co',   // ex.: 'https://abcdxyz.supabase.co'
  key:'sb_publishable_QX2Q7qNnTTpHlq8LDEgQmw_ak-bx0a0',    // ex.: 'eyJhbGciOi...' (anon / publishable)
  // Contas criadas só com LOGIN (sem e-mail) recebem um e-mail interno fictício neste domínio (nunca recebe mensagens).
  // Se o Supabase recusar ("email address is invalid"), troque por um domínio seu.
  // Jukebox: endereço do Worker do Cloudflare que guarda as músicas enviadas do PC no Backblaze B2 ou no R2
  // (veja cloudflare/LEIAME.md). Vazio = usa o Supabase Storage (supabase/jukebox.sql).
  // Ex.: 'https://jukebox-arton.SEU-USUARIO.workers.dev'
  r2Url:'',
  // Mapas do VTT na Cloudinary (grátis, sem cartão). Preencha os dois para o "📁 Do aparelho" enviar os mapas para a nuvem.
  // Os dois são públicos. NUNCA coloque aqui a "API secret". Vazio = o mapa fica no navegador do mestre, como antes.
  cloudName:'dhzivqze7',     // o "Cloud name" da sua conta
  cloudPreset:'mapas do site',   // o nome do upload preset com Signing mode = Unsigned
  dominioLogin:'login.guiadearton.app'
};
