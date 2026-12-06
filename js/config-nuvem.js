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
  dominioLogin:'login.guiadearton.app'
};
