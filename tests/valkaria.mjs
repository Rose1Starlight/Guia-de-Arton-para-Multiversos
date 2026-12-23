/* Escudo de A Libertação de Valkaria no VTT: botão LdV, janela, grupos, texto completo sob demanda, busca e ficha. */
export default async function (page, ok) {
  const r = await page.evaluate(async () => {
    const o = {}; const w = ms => new Promise(r => setTimeout(r, ms));
    VT.open || document.getElementById('vttb').click(); await w(600);
    const b = document.getElementById('vtldvb'); o.btn = !!b;
    if (!b) return o;
    o.rotulos = ['vtrubb', 'vtguerb', 'vtldvb'].map(i => (document.querySelector('#' + i + ' .vtl') || {}).textContent.trim()).join(',');
    b.hidden = false; b.click(); await w(400);
    const win = document.getElementById('vtldv'); o.aberta = !!win && !win.hidden;
    o.grupos = win.querySelectorAll('#vtldvc > details.vxg').length;
    o.semTexto = typeof LDVTXT == 'undefined';
    win.querySelector('details[data-vk="ld:des1"]').open = true; await w(2500);
    o.carregou = typeof LDVTXT != 'undefined';
    o.topos = win.querySelectorAll('details[data-vk^="ld:txt:"]').length;
    const t1 = win.querySelector('details[data-vk="ld:txt:dRagnar"]'); if (t1) { t1.open = true; await w(100); }
    const d1 = win.querySelector('details[data-tx="dRagnar-2"]'); if (d1) { d1.open = true; await w(200); o.corpo = d1.textContent.length; }
    const q = document.getElementById('ld-q'); q.value = 'Graordek'; q.dispatchEvent(new Event('input', { bubbles: true })); await w(300);
    o.busca = /No texto do livro/.test(document.getElementById('vtldvc').textContent);
    const ir = win.querySelector('[data-ld="txt-ir"]'); if (ir) { ir.click(); await w(300); o.ir = !!win.querySelector('details[data-tx][open]'); }
    win.querySelector('details[data-vk="ld:fich"]').open = true; await w(300);
    o.fichas = win.querySelectorAll('details.rbsb').length;
    return o;
  });
  ok(r.btn, 'botão 🗿 aparece na barra do VTT'); ok(r.rotulos === 'CdR,GA,LdV', 'rótulos curtos CdR, GA e LdV');
  ok(r.aberta, 'janela de A Libertação de Valkaria abre');
  ok(r.grupos === 10, 'dez grupos na janela'); ok(r.semTexto, 'texto só é baixado sob demanda');
  ok(r.carregou, 'texto carrega ao abrir um grupo'); ok(r.topos >= 5, 'desafios 1 a 5 listados');
  ok(r.corpo > 500, 'área abre com o texto do livro'); ok(r.busca, 'busca no texto do livro'); ok(r.ir, '“Abrir a seção” funciona');
  ok(r.fichas > 20, 'índice de fichas de criatura');
}
