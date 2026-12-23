/* =====================================================================
   JUKEBOX NA NUVEM — Worker do Cloudflare (guarda os áudios que o mestre envia pelo site)
   Dois destinos possíveis (o Worker escolhe pelo que estiver configurado):
     • Backblaze B2 (sem cartão): variáveis B2_KEY_ID, B2_APP_KEY, B2_BUCKET_ID, B2_BUCKET_NAME. O bucket deve ser PÚBLICO.
     • Cloudflare R2: binding BUCKET.
   Rotas:
     POST   /upload?ext=mp3    corpo = o arquivo · Authorization: Bearer <token da sessão do site>  → {url}
     GET    /f/<id>/<arquivo>  (público) B2: redireciona para o arquivo no Backblaze · R2: serve o áudio (com Range)
     DELETE /f/<id>/<arquivo>  (só o dono) apaga o arquivo
   Só envia/apaga quem está logado no SEU projeto Supabase (o Worker confere o token). O tipo do arquivo é decidido aqui
   pela extensão (mp3, ogg…), nunca pelo que o navegador diz — não dá para hospedar páginas ou scripts.
   Variáveis comuns (veja cloudflare/LEIAME.md):
     SUPABASE_URL        ex.: https://abcdxyz.supabase.co
     SUPABASE_ANON_KEY   a mesma “anon / publishable key” de js/config-nuvem.js
     MAX_MB (opc)        limite por arquivo (padrão 50)
     ALLOWED_USERS (opc) ids de usuário (separados por vírgula) que podem enviar; vazio = qualquer conta logada
   ===================================================================== */
const MIME = { mp3: 'audio/mpeg', ogg: 'audio/ogg', oga: 'audio/ogg', wav: 'audio/wav', m4a: 'audio/mp4', aac: 'audio/aac', flac: 'audio/flac', opus: 'audio/opus', webm: 'audio/webm' };
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, HEAD, POST, DELETE, OPTIONS', 'access-control-allow-headers': 'authorization, content-type, range', 'access-control-expose-headers': 'content-range, accept-ranges, content-length, etag', 'access-control-max-age': '86400' };
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, 'content-type': 'application/json; charset=utf-8' } });
const KEY_RE = /^[\w-]{8,64}\/[\w-]{8,64}\.[a-z0-9]{2,5}$/;

/* confere o token no Supabase e devolve o id do usuário (ou null) */
async function usuario(request, env) {
  const t = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!t || !env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) return null;
  try {
    const r = await fetch(env.SUPABASE_URL.replace(/\/+$/, '') + '/auth/v1/user', { headers: { apikey: env.SUPABASE_ANON_KEY, authorization: 'Bearer ' + t } });
    if (!r.ok) return null;
    const u = await r.json();
    return u && /^[\w-]{8,64}$/.test(u.id || '') ? u.id : null;
  } catch (e) { return null; }
}
const permitido = (env, id) => { const L = String(env.ALLOWED_USERS || '').split(',').map(s => s.trim()).filter(Boolean); return !L.length || L.includes(id); };

/* ---------- Backblaze B2 (API nativa) ---------- */
const usaB2 = env => !!(env.B2_KEY_ID && env.B2_APP_KEY && env.B2_BUCKET_ID && env.B2_BUCKET_NAME);
let B2A = null;   /* autorização guardada por ~20 min (vale 24 h) para não pedir a cada envio */
async function b2Auth(env, forcar) {
  if (!forcar && B2A && Date.now() - B2A.t < 20 * 60000) return B2A;
  const r = await fetch('https://api.backblazeb2.com/b2api/v3/b2_authorize_account', { headers: { authorization: 'Basic ' + btoa(env.B2_KEY_ID + ':' + env.B2_APP_KEY) } });
  if (!r.ok) throw new Error('B2 recusou a chave (' + r.status + '): confira B2_KEY_ID e B2_APP_KEY');
  const j = await r.json(), sa = (j.apiInfo && j.apiInfo.storageApi) || j;
  if (!j.authorizationToken || !sa.apiUrl || !sa.downloadUrl) throw new Error('resposta inesperada do B2');
  B2A = { t: Date.now(), token: j.authorizationToken, apiUrl: sa.apiUrl.replace(/\/+$/, ''), downloadUrl: sa.downloadUrl.replace(/\/+$/, '') };
  return B2A;
}
async function b2Api(env, op, corpo) {
  const chamar = a => fetch(a.apiUrl + '/b2api/v3/' + op, { method: 'POST', headers: { authorization: a.token, 'content-type': 'application/json' }, body: JSON.stringify(corpo) });
  let r = await chamar(await b2Auth(env));
  if (r.status === 401) r = await chamar(await b2Auth(env, true));
  return r;
}
async function b2Enviar(env, key, body, len, ct) {
  const ur = await b2Api(env, 'b2_get_upload_url', { bucketId: env.B2_BUCKET_ID });
  if (!ur.ok) throw new Error('B2 não deu o endereço de envio (' + ur.status + '): confira B2_BUCKET_ID e as permissões da chave');
  const u = await ur.json();
  const { readable, writable } = new FixedLengthStream(len);   /* manda com Content-Length exato, sem guardar o arquivo na memória */
  body.pipeTo(writable);
  const r = await fetch(u.uploadUrl, { method: 'POST', body: readable, headers: { authorization: u.authorizationToken, 'x-bz-file-name': key, 'content-type': ct, 'x-bz-content-sha1': 'do_not_verify' } });
  if (!r.ok) throw new Error('B2 recusou o arquivo (' + r.status + ')');
}
async function b2Apagar(env, key) {
  const lr = await b2Api(env, 'b2_list_file_names', { bucketId: env.B2_BUCKET_ID, prefix: key, maxFileCount: 1 });
  if (!lr.ok) throw new Error('B2 não listou o arquivo (' + lr.status + ')');
  const f = ((await lr.json()).files || [])[0];
  if (!f || f.fileName !== key) return;
  const dr = await b2Api(env, 'b2_delete_file_version', { fileName: key, fileId: f.fileId });
  if (!dr.ok) throw new Error('B2 não apagou o arquivo (' + dr.status + ')');
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url), m = request.method;
    if (m === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    const b2 = usaB2(env);
    if (!b2 && !env.BUCKET) return json({ error: 'Worker sem destino: configure as variáveis do Backblaze B2 ou o binding BUCKET do R2' }, 500);

    /* ---------- envio ---------- */
    if (url.pathname === '/upload' && m === 'POST') {
      const id = await usuario(request, env);
      if (!id) return json({ error: 'não autorizado: entre na sua conta do site' }, 401);
      if (!permitido(env, id)) return json({ error: 'esta conta não pode enviar arquivos' }, 403);
      const ext = (url.searchParams.get('ext') || '').toLowerCase();
      if (!MIME[ext]) return json({ error: 'formato não aceito' }, 415);
      const max = (+env.MAX_MB || 50) * 1048576, len = +request.headers.get('content-length');
      if (!len) return json({ error: 'tamanho do arquivo não informado' }, 411);
      if (len > max) return json({ error: 'arquivo maior que ' + (+env.MAX_MB || 50) + ' MB' }, 413);
      if (!request.body) return json({ error: 'arquivo vazio' }, 400);
      const key = id + '/' + crypto.randomUUID().replace(/-/g, '') + '.' + ext;
      try {
        if (b2) await b2Enviar(env, key, request.body, len, MIME[ext]);
        else await env.BUCKET.put(key, request.body, { httpMetadata: { contentType: MIME[ext], cacheControl: 'public, max-age=31536000, immutable' } });
      } catch (e) { return json({ error: String((e && e.message) || e).slice(0, 200) }, 502); }
      return json({ url: url.origin + '/f/' + key, key });
    }

    /* ---------- leitura (pública) e remoção (dono) ---------- */
    if (url.pathname.startsWith('/f/')) {
      const key = decodeURIComponent(url.pathname.slice(3));
      if (!KEY_RE.test(key)) return json({ error: 'caminho inválido' }, 400);

      if (m === 'DELETE') {
        const id = await usuario(request, env);
        if (!id) return json({ error: 'não autorizado' }, 401);
        if (key.split('/')[0] !== id) return json({ error: 'este arquivo não é seu' }, 403);
        try { if (b2) await b2Apagar(env, key); else await env.BUCKET.delete(key); }
        catch (e) { return json({ error: String((e && e.message) || e).slice(0, 200) }, 502); }
        return json({ ok: true });
      }

      if (m === 'GET' || m === 'HEAD') {
        if (b2) {   /* o áudio sai direto do Backblaze (bucket público); o Worker só aponta o caminho */
          try {
            const a = await b2Auth(env);
            return new Response(null, { status: 302, headers: { ...CORS, location: a.downloadUrl + '/file/' + env.B2_BUCKET_NAME + '/' + key, 'cache-control': 'public, max-age=86400' } });
          } catch (e) { return json({ error: String((e && e.message) || e).slice(0, 200) }, 502); }
        }
        const o = await env.BUCKET.get(key, { range: request.headers, onlyIf: request.headers });
        if (o === null) return json({ error: 'não encontrado' }, 404);
        const h = new Headers(CORS);
        o.writeHttpMetadata(h);
        h.set('etag', o.httpEtag);
        h.set('accept-ranges', 'bytes');
        h.set('x-content-type-options', 'nosniff');
        if (!h.get('cache-control')) h.set('cache-control', 'public, max-age=31536000, immutable');
        if (o.range) h.set('content-range', `bytes ${o.range.offset}-${o.range.end ?? o.size - 1}/${o.size}`);
        const status = o.body ? (request.headers.get('range') !== null ? 206 : 200) : 304;
        return new Response(o.body ?? null, { status, headers: h });
      }
    }

    return json({ ok: true, servico: 'jukebox-arton', destino: b2 ? 'backblaze-b2' : 'r2' });
  }
};
