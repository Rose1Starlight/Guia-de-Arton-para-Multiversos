#!/usr/bin/env node
/* Carimba ?v=<hash do conteúdo> em todos os <script src> e <link href> locais do index.html
   (e nas listas de arquivos de js/data/ameacas-loader.js), para o navegador nunca usar cópia velha.
   Uso:  node tools/stamp-versions.mjs [--check]
   Sem --check, reescreve os arquivos. Com --check, só falha (exit 1) se algum carimbo estiver desatualizado. */
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const check = process.argv.includes('--check');
const hash = f => crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0, 8);
let mudou = 0, faltando = [];
function carimba(arq, regex, baseDir) {
  const txt = fs.readFileSync(arq, 'utf8');
  const novo = txt.replace(regex, (m, pre, rel, _v, pos) => {
    const f = path.join(baseDir, rel);
    if (!fs.existsSync(f)) { faltando.push(`${path.relative(raiz, arq)} → ${rel}`); return m; }
    return `${pre}${rel}?v=${hash(f)}${pos}`;
  });
  if (novo !== txt) { mudou++; if (!check) fs.writeFileSync(arq, novo); }
}
/* index.html: src="js/…" e href="css/…" */
carimba(path.join(raiz, 'index.html'), /((?:src|href)=")((?:js|css)\/[^"?]+\.(?:js|css))(\?v=[^"]*)?(")/g, raiz);
/* loader de ameaças: 'rubi-fichas.js?v=1' */
carimba(path.join(raiz, 'js/rubi.js'), /(')(rubi-texto\.js)(\?v=[^']*)?(')/g, path.join(raiz, 'js/data'));
carimba(path.join(raiz, 'js/guerra.js'), /(')(guerra-texto\.js)(\?v=[^']*)?(')/g, path.join(raiz, 'js/data'));
carimba(path.join(raiz, 'js/data/ameacas-loader.js'), /(')([a-z0-9-]+-fichas\.js)(\?v=[^']*)?(')/g, path.join(raiz, 'js/data'));
if (faltando.length) { console.error('Arquivos citados e não encontrados:\n  ' + faltando.join('\n  ')); process.exit(2); }
if (check && mudou) { console.error('Carimbos desatualizados. Rode: node tools/stamp-versions.mjs'); process.exit(1); }
console.log(check ? 'Carimbos em dia.' : `Carimbos atualizados em ${mudou} arquivo(s).`);
