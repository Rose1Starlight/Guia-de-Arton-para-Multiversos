# Campanhas online — como configurar (≈ 15 minutos, grátis)

O site continua funcionando offline como sempre. Estes passos só ligam a aba **🏰 Campanhas**.

## 1. Criar o projeto no Supabase
1. Crie uma conta em <https://supabase.com> e clique em **New project** (plano Free).
2. Anote a senha do banco (você não vai precisar dela no site) e espere o projeto ficar pronto.

## 2. Criar as tabelas e as regras de permissão
1. No painel: **SQL Editor → New query**.
2. Abra `supabase/schema.sql`, copie **tudo**, cole e clique em **Run**.
3. Deve aparecer "Success". Pode rodar de novo sem problema (é idempotente).

## 3. Ligar o site ao projeto
1. No painel: **Project Settings → API** (ou *Connect*).
2. Copie a **Project URL** e a chave **anon / publishable**.
3. Cole em `js/config-nuvem.js`:
   ```js
   window.NUVEM_CFG={ url:'https://SEU-PROJETO.supabase.co', key:'sua-chave-anon' };
   ```
   A chave *anon* é pública por natureza; quem protege os dados são as regras do `schema.sql`.
   **Nunca** use a `service_role` no site.

## 4. Formas de entrar: login, e-mail e Discord
Cada pessoa pode entrar com **login (nome de usuário)**, com **e-mail** ou com o **Discord**, e pode juntar as formas depois em **Campanhas → 👤 Conta** (criar/trocar login, adicionar e-mail, definir senha, vincular Discord). O login é único: o site confere se já está em uso ao criar a conta e ao trocar.

**Passos no Supabase (Authentication):**
1. **Providers → Email** já vem ativo. Para contas criadas **só com login**, desligue **Confirm email** (elas usam um e-mail interno fictício que não recebe mensagens). Quem cria conta com e-mail real continua podendo confirmar normalmente se você preferir manter ligado — mas então contas só com login não conseguem entrar; escolha uma das duas.
2. Em **Providers → Email**, desligue **Secure email change**: sem isso, quem criou conta só com login não consegue adicionar um e-mail depois (o Supabase pediria confirmação no e-mail antigo, que é fictício).
3. Em **Sign In / Providers**, ligue **Allow manual linking** (necessário para o botão “Vincular Discord” na conta). Entrar com Discord não precisa disso.
4. Se o Supabase recusar o e-mail interno (“email address is invalid”), troque `dominioLogin` em `js/config-nuvem.js` por um domínio seu.
5. **Atualização:** rode o `supabase/schema.sql` de novo no SQL Editor (é idempotente). Ele cria a coluna de login e as funções `login_disponivel` e `email_do_login`.
6. Esqueceu a senha? Quem tem e-mail: Authentication → Users → ⋯ → *Send password recovery*. Quem entra só com login e não tem e-mail precisa pedir ajuda a você (Reset password no painel).

**Discord:**
1. Em <https://discord.com/developers/applications> crie um **New Application** → aba **OAuth2**. Copie o **Client ID** e gere o **Client Secret**.
2. Em **OAuth2 → Redirects**, adicione a URL de callback do Supabase: `https://SEU-PROJETO.supabase.co/auth/v1/callback`.
3. No Supabase: **Authentication → Providers → Discord** → ligue, cole Client ID e Secret e salve.
4. Em **Authentication → URL Configuration**, ponha o endereço do site em *Site URL* e em *Redirect URLs* (o login com Discord só funciona no site publicado, não abrindo o `index.html` do computador).
- Se o e-mail do Discord for o mesmo de uma conta existente, o Supabase costuma unir as duas automaticamente.

**Nota de privacidade:** para entrar por login, o site pergunta ao banco qual e-mail pertence àquele login (função `email_do_login`, que qualquer visitante pode chamar). Isso permite descobrir o e-mail de quem tem login definido, se alguém souber o login. Para um grupo de amigos costuma ser aceitável; se quiser fechar isso, o caminho é mover essa etapa para uma Edge Function.

## 5. Publicar o site (para os jogadores acessarem)
Qualquer hospedagem estática serve: **GitHub Pages**, **Netlify** (arraste a pasta), **Cloudflare Pages**, **Vercel**.
Depois, em **Authentication → URL Configuration**, ponha o endereço do site em *Site URL*.
Abrir o `index.html` direto do computador também funciona para você testar sozinho.

## Como usar
**Mestre:** aba Campanhas → criar conta → *Criar campanha* → passe o código de convite aos jogadores.
**Jogador:** criar conta → *Entrar com código* → *Nova ficha* (ou *Enviar ficha local*, que copia uma ficha da aba Fichas).

### Quem vê e edita o quê
| Quem | Ficha própria | Fichas de outros PCs | NPCs |
|---|---|---|---|
| Mestre | tudo | tudo | tudo |
| Jogador | vê e edita | só se a regra geral ou uma exceção liberar | só se a regra geral ou uma exceção liberar |

- **Permissões gerais** (mestre, na tela da campanha): ver/editar PCs de outros jogadores; ver/editar NPCs.
- **Exceções individuais** (botão 🔑 da ficha): por jogador, *Padrão / Pode ver / Pode ver e editar / Bloqueado*. A exceção **vence** a regra geral — dá para liberar só um jogador, ou esconder uma ficha de um jogador específico mesmo com a regra geral ligada.
- No 🔑 o mestre também troca o **dono** da ficha e converte PC ↔ NPC.
- Ficha somente leitura: campos travados, botões que alteram bloqueados e o servidor recusa qualquer gravação.

## Como funciona por dentro (resumo)
- Cada ficha é uma linha em `characters` (JSON inteiro em `data`), ligada a uma campanha.
- As permissões são **RLS** no Postgres (`char_perm` em `schema.sql`) — o servidor decide, não o navegador.
- Salva sozinho ~1 s depois da última alteração. Se duas pessoas editarem a mesma ficha ao mesmo tempo, o app detecta (coluna `rev`), recarrega a versão mais nova e avisa.
- Mudanças chegam em tempo real (Supabase Realtime); há também uma atualização a cada 30 s como reserva.
- Fichas de campanha **não** ficam no `localStorage` nem entram no "Exportar todas". Para ter uma cópia sua: abra a ficha e use **⬇ Copiar para minhas fichas**.

## Limites e cuidados
- Plano Free: projetos sem uso por ~1 semana são pausados (um clique no painel reativa). Faça backup exportando fichas importantes.
- Qualquer membro consegue ver o código de convite; o mestre pode **Gerar outro** ou desmarcar *aceitando jogadores novos*.
- O mestre enxerga todas as fichas, incluindo biografia e notas. Não há (ainda) campo secreto "só do mestre" dentro da ficha de um jogador.
- Imagens de retrato enviadas do computador (até 720 px) vão dentro da ficha; prefira link de imagem se a ficha ficar pesada.
