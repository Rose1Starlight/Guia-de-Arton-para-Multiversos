/* Teste de fumaça: abre o site num Chromium de verdade, visita cada aba, cria uma ficha, abre o VTT e falha
   se houver erro de JavaScript. Uso: node tests/smoke.mjs   (precisa de `playwright` instalado)
   Variável SMOKE_EXTRA=arquivo.mjs roda verificações adicionais (export default async (page, ok) => …). */
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(raiz, p); if (!f.startsWith(raiz) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() }
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0);
const porta = srv.address().port, base = `http://localhost:${porta}/`;
const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const falhas = [], erros = []; let n = 0;
const ok = (c, msg) => { n++; if (!c) falhas.push(msg); else console.log('  ✓ ' + msg) };
page.on('pageerror', e => erros.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() == 'error' && !/Failed to load resource|net::ERR|fonts\.g|cdn\.jsdelivr|supabase/i.test(m.text())) erros.push('console: ' + m.text()) });
await page.route(/fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net|supabase\.co/, r => r.abort());
await page.goto(base, { waitUntil: 'load' }); await page.waitForTimeout(800);
ok(await page.title() == 'Guia de Arton para Multiversos', 'página carrega');
for (const aba of ['inicio', 'mercado', 'compendio', 'ameacas', 'regras', 'deuses', 'fichas', 'campanhas']) {
  await page.evaluate(a => document.querySelector(`[data-nav="${a}"]`).click(), aba); await page.waitForTimeout(aba == 'ameacas' ? 1500 : 300);
  ok(await page.evaluate(a => document.body.dataset.view == a && !document.getElementById('v-' + a).hidden, aba), `aba ${aba} abre`);
}
await page.click('[data-nav="fichas"]');
await page.evaluate(() => { const b = document.querySelector('[data-a="nova"]'); if (b) b.click() }); await page.waitForTimeout(400);
ok(await page.evaluate(() => typeof derive == 'function' && FX.fichas.length > 0 && derive(FX.fichas[0]).pvMax >= 0), 'ficha nova calcula (derive)');
await page.evaluate(() => document.getElementById('vttb').click()); await page.waitForTimeout(800);
ok(await page.evaluate(() => typeof VT != 'undefined' && !!document.getElementById('vtt') && !document.getElementById('vtt').hidden), 'VTT abre');
if (process.env.SMOKE_EXTRA) await (await import(path.resolve(process.env.SMOKE_EXTRA))).default(page, ok);
await browser.close(); srv.close();
if (erros.length) { console.error('\nErros de JavaScript:\n  ' + [...new Set(erros)].join('\n  ')); process.exit(1) }
if (falhas.length) { console.error('\nFalhou:\n  ' + falhas.join('\n  ')); process.exit(1) }
console.log(`\n${n} verificações OK, sem erros de JS.`);
