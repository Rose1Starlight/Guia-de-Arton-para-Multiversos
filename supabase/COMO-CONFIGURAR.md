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

## Mesa (chat e rolagens compartilhadas)
O botão **💬 Mesa** (canto inferior esquerdo) funciona mesmo sem campanha, como rolador local.
Para compartilhar rolagens com a mesa, rode **`supabase/mesa-rolagens.sql`** no SQL Editor (ou rode o `schema.sql` de novo — ele já inclui o mesmo bloco). É idempotente.
- **👥 Todos veem**: rolagens (do chat e das fichas de campanha) aparecem para todos os membros, em tempo real.
- **🔒 Só o mestre**: só quem rolou e o mestre veem (o servidor filtra, via RLS).
- **🙈 Só eu**: nada é enviado.
- O mestre pode apagar o histórico com `/limparmesa`.

## 6. Entrega de itens entre jogadores
No **SQL Editor**, rode `supabase/entregas.sql` (ou o `schema.sql` inteiro de novo — ele já inclui isto). Cria a tabela `entregas` com as regras de acesso: só quem entrega e quem recebe veem a entrega; o item nunca muda; só o destinatário aceita ou recusa. O tempo real é ligado pelo próprio script (se a notificação instantânea não chegar, o site confere a cada 30 s).


## VTT (mesa tática)
Rode também `supabase/vtt.sql` no SQL Editor (pode repetir sem problema). Ele cria `vtt_cenas` e `vtt_tokens` com as permissões e liga o tempo real. Sem esse passo o mapa só funciona local.
Depois rode `supabase/vtt-aliados.sql` (uma vez): permite que jogadores apliquem dano/cura nos tokens de aliados (e nos tokens do mestre que ele liberar).

## Jukebox (música do PC para os jogadores ouvirem)
**Mais espaço: Backblaze B2 (sem cartão) ou Cloudflare R2** (10 GB grátis cada) — siga `cloudflare/LEIAME.md` e preencha `r2Url` em `js/config-nuvem.js`. Com `r2Url` preenchido, o Supabase Storage **não** é usado e o passo abaixo é desnecessário.

**Alternativa: Supabase Storage** (deixe `r2Url` vazio). Rode `supabase/jukebox.sql` no SQL Editor (pode repetir sem problema). Ele cria o bucket público **jukebox** (só áudio, até 50 MB por arquivo) com permissão de envio apenas para usuários logados, na própria pasta.

### Limpeza automática: apagar músicas com mais de 7 dias

Roda **no servidor do Supabase, de hora em hora**, mesmo que ninguém abra o site. Vale só para o Supabase Storage (com Backblaze, use a regra de ciclo de vida do bucket). Apagar por SQL deixaria os arquivos órfãos ocupando espaço, então a limpeza chama a API do Storage com a **chave secreta** do projeto, guardada no Vault (cofre criptografado do Supabase).

**1. Pegue a chave secreta.** *Project Settings → API Keys → aba "Publishable and secret API keys" → Secret keys →* copie a `default` (começa com `sb_secret_`). Se aparecer o botão **Create new API keys**, clique nele antes (as chaves antigas continuam funcionando). Essa chave dá acesso total ao projeto: **nunca** coloque em `config-nuvem.js`, no GitHub ou em conversa.

**2. Guarde no Vault** (uma vez só). Procure **Vault** no painel (em *Integrations*; se estiver desativado, ative) → **Add new secret** → *Name:* `jukebox_secret_key`, *Secret:* a chave. Alternativa por SQL (depois apague essa consulta do histórico do SQL Editor):
```sql
select vault.create_secret('sb_secret_COLE_A_SUA_CHAVE_AQUI', 'jukebox_secret_key');
```

**3. Rode `supabase/jukebox-limpeza.sql`** no SQL Editor. Ele ativa `pg_cron` e `pg_net`, cria a função `private.jukebox_limpar_velhos` e agenda o job `jukebox-limpeza`. No fim mostra um número: quantos arquivos foram mandados apagar (**0 é normal** se nada tem 7+ dias). Pode repetir sem problema.

**4. Conferir** (opcional):
```sql
select jobname, schedule from cron.job where jobname = 'jukebox-limpeza';
select start_time, status, return_message from cron.job_run_details order by start_time desc limit 5;
select id, status_code, content from net._http_response order by id desc limit 10;   -- 200 = apagou
```
`status_code` **401/403** = chave errada ou sem o prefixo `sb_secret_`; **402** = projeto grátis estourou a cota de armazenamento (o Supabase bloqueia até apagar pela API; libere espaço pelo painel de Storage).

**Teste sem esperar 7 dias** (opcional): envie uma música de teste pelo site; descubra o nome com `select name from storage.objects where bucket_id='jukebox' order by created_at desc limit 3;`; faça ela parecer antiga com `update storage.objects set created_at = now() - interval '8 days' where bucket_id='jukebox' and name='ID/ARQUIVO.mp3';` (só muda a data); rode `select private.jukebox_limpar_velhos();` e olhe `net._http_response`. Cuidado: essa função apaga **toda** música com mais de 7 dias, não só a de teste.

**O site e a biblioteca.** Quando você entra na conta (no máximo a cada 6 h), o site tira da biblioteca e das playlists as faixas cujo arquivo já expirou e avisa com "🧹 Jukebox…". Links do YouTube e arquivos só do aparelho não são afetados. Depois de enviada, a música **não fica mais no aparelho**: passados 7 dias, é preciso adicionar de novo.

**Mudar o prazo:** troque o `7` em `private.jukebox_limpar_velhos(p_dias integer default 7)` (no `jukebox-limpeza.sql`, rode de novo) e o `JB_DIAS` em `js/jukebox.js` (só o aviso na tela). **Desligar:** `select cron.unschedule('jukebox-limpeza');`. **Chave vazou?** Crie uma nova em *API Keys*, atualize o segredo no Vault e apague a antiga.
- **Logado:** ao usar “📁 Do PC” (Músicas, Ambiências ou Efeitos), o arquivo é enviado ao Supabase e vira um link — **todos na mesa ouvem**.
- **Arquivo que já estava só no aparelho:** edite a faixa (✏️) e use **☁️ Enviar para a nuvem**.
- **Sem login ou sem rodar o SQL:** o arquivo fica só no navegador do mestre e toca apenas para ele (o site avisa o motivo).
- Apagar a faixa da biblioteca também apaga o arquivo da nuvem. O plano grátis tem 1 GB no total.


## ☁️ (Opcional) Fichas sincronizadas entre aparelhos
Para ter as fichas da aba **Fichas** iguais no celular e no computador (mesma conta): no **SQL Editor** rode `supabase/fichas-conta.sql` (uma vez; pode repetir sem problema). Pronto — nada mais a configurar. Detalhes e o que acontece em conflito: veja o `LEIAME.md`.

## Importar ficha por código (opcional)
Rode `supabase/ficha-codigo.sql` no SQL Editor (uma vez; é idempotente). Depois, na aba **Fichas**: **🔢 Gerar código** (precisa estar logado) mostra um código de 6 letras/números válido por 15 min — passou o tempo, é gerado outro automaticamente. Quem recebe usa **🔢 Importar por código** (não precisa de conta) e ganha uma cópia da ficha.

## Espectadores da mesa (opcional)
Rode `supabase/vtt-espectador.sql` (uma vez; idempotente). Depois, na mesa tática de uma campanha, o mestre abre **Mesa ▸ 👁 Link de espectador…**, liga e copia o link (`…/?assistir=TOKEN`). Quem abrir o link (sem conta) assiste: vê mapa e tokens visíveis, arrasta/zoom, ouve a jukebox e analisa criaturas (só nome e tipo). **Gerar novo link** invalida o anterior na hora; **Desligar** bloqueia todos. PV/PM/Defesa e fichas vinculadas dos tokens nunca saem do servidor para espectadores.
