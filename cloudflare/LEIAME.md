# Jukebox na nuvem (música do PC que os jogadores também ouvem)

Quando você adiciona uma música com **📁 Do PC** (estando logado), o site envia o arquivo para a sua nuvem e já coloca o link na biblioteca. Os jogadores ouvem direto de lá — nada fica no Supabase.

O envio passa por um **Worker do Cloudflare** (`worker.js`, nesta pasta). Ele só aceita quem está logado no seu projeto Supabase, só aceita formatos de áudio e guarda a chave do seu armazenamento em segredo (ela nunca vai para o navegador). Um Worker no plano grátis do Cloudflare não exige cartão (confira no painel os limites atuais, hoje 100 mil requisições por dia).

O Worker funciona com **um** destes destinos:
- **A) Backblaze B2** — 10 GB grátis, cadastro sem cartão. *(recomendado se você não tem cartão)*
- **B) Cloudflare R2** — 10 GB grátis, mas o Cloudflare exige uma forma de pagamento para ativar.

---

## A) Backblaze B2 (sem cartão)

**1. Bucket público no Backblaze**
- Em backblaze.com/b2 crie a conta (confirme o e-mail) → menu **B2 Cloud Storage → Buckets → Create a Bucket**.
- Nome único (ex.: `jukebox-arton-seunome`), privacidade **Public**. Na primeira vez o Backblaze pode pedir verificações extras para liberar bucket público; siga a tela.
- Anote o **Bucket Name** e o **Bucket ID** (aparece nos detalhes do bucket).

**2. Chave de aplicativo (só para o Worker)**
- **B2 Cloud Storage → Application Keys → Add a New Application Key** (ou *Create New Key*).
- Nome `jukebox`, acesso **só ao seu bucket**, tipo **Read and Write**. Crie e copie na hora o **keyID** e a **applicationKey** — a applicationKey só aparece uma vez.

**3. Worker no Cloudflare**
- Painel → **Compute** (ou *Workers & Pages*) → **Create** → **Create Worker** → nome `jukebox-arton` → **Deploy** → **Edit code** → apague o exemplo, cole o conteúdo de `cloudflare/worker.js` → **Deploy**.

**4. Variáveis do Worker** (**Settings → Variables and Secrets → Add**)
| Nome | Valor | Tipo |
|---|---|---|
| `SUPABASE_URL` | o mesmo endereço de `js/config-nuvem.js` | Text |
| `SUPABASE_ANON_KEY` | a mesma chave `anon / publishable` de `js/config-nuvem.js` | Text |
| `B2_KEY_ID` | o keyID | Text |
| `B2_APP_KEY` | a applicationKey | **Secret** |
| `B2_BUCKET_ID` | o Bucket ID | Text |
| `B2_BUCKET_NAME` | o nome do bucket | Text |
| `ALLOWED_USERS` | (opcional) seu id de usuário do Supabase; só ele envia. Vazio = qualquer conta logada | Text |
| `MAX_MB` | (opcional) limite por arquivo, padrão 50 | Text |

**5. Ligar o site ao Worker**
- Copie o endereço do Worker (`https://jukebox-arton.SEU-USUARIO.workers.dev`) e cole em **`js/config-nuvem.js`**, no campo `r2Url` (o nome é histórico: vale para B2 e R2). Publique o site de novo.

**6. Testar**
- Entre na conta, abra o Jukebox → **📁 Do PC** → escolha um mp3 pequeno. Deve aparecer “☁️ 1 na nuvem — os jogadores ouvem”. Abrir o endereço `…/` do Worker no navegador mostra `"destino":"backblaze-b2"`.

Limites do Backblaze: 10 GB de espaço e download grátis até 3× o espaço guardado por mês.

---

## B) Cloudflare R2
1. **Bucket:** painel → **Storage & databases → R2 object storage → Create bucket** (`jukebox-arton`, Standard). Exige forma de pagamento cadastrada.
2. **Worker:** igual ao passo 3 acima.
3. **Ligar o bucket:** no Worker, **Settings → Bindings → Add → R2 bucket** → variável **`BUCKET`**.
4. **Variáveis:** só `SUPABASE_URL` e `SUPABASE_ANON_KEY` (+ opcionais). **Não** preencha as `B2_*`.
5. `r2Url` e teste, como acima (a raiz do Worker mostra `"destino":"r2"`).

Publicar pelo terminal em vez do painel: ajuste o `wrangler.toml` e rode `npx wrangler deploy` nesta pasta.

---

## Como funciona
- `POST /upload` — recebe o arquivo, confere a sessão no Supabase, guarda em `<id do usuário>/<código>.mp3` e devolve um link do Worker.
- `GET /f/<id>/<arquivo>` — público. No B2 o Worker só redireciona para o arquivo no Backblaze (o áudio não passa pelo Worker); no R2 ele mesmo serve o áudio.
- `DELETE /f/<id>/<arquivo>` — só o dono. Acontece quando você remove a faixa da biblioteca (e nenhum outro item usa o mesmo arquivo).

## Se der erro
- **“não consegui falar com o Worker”** → `r2Url` errado/vazio em `js/config-nuvem.js`, ou o Worker não foi publicado.
- **“o Worker não aceitou sua sessão”** → confira `SUPABASE_URL` e `SUPABASE_ANON_KEY` no Worker (do mesmo projeto do site) e entre na conta de novo.
- **“esta conta não está autorizada”** → seu id não está em `ALLOWED_USERS`.
- **“B2 recusou a chave” / “não deu o endereço de envio”** → confira `B2_KEY_ID`, `B2_APP_KEY`, `B2_BUCKET_ID` e se a chave tem permissão de leitura e escrita nesse bucket.
- **Envia mas não toca** → o bucket do Backblaze precisa estar **Public** (a mudança pode levar alguns minutos para valer).
- **“Worker sem destino”** → faltam as variáveis `B2_*` (ou o binding `BUCKET` no R2).
- Sem login, ou com a nuvem fora do ar, o arquivo continua sendo guardado só no seu aparelho (toca só para você) e o site avisa o motivo.
