/* Escudo de Guerra Artoniana no VTT: botão, janela, grupos, texto completo sob demanda, busca e ficha. */
export default async function (page, ok) {
  const r = await page.evaluate(async () => {
    const o = {}; const w = ms => new Promise(r => setTimeout(r, ms));
    VT.open || document.getElementById('vttb').click(); await w(600);
    const b = document.getElementById('vtguerb'); o.btn = !!b;
    if (!b) return o;
    b.hidden = false; b.click(); await w(400);
    const win = document.getElementById('vtgue'); o.aberta = !!win && !win.hidden;
    o.grupos = win.querySelectorAll('#vtguec > details.vxg').length;
    o.semTexto = typeof GUETXT == 'undefined';
    win.querySelector('details[data-vk="gu:arco1"]').open = true; await w(2500);
    o.carregou = typeof GUETXT != 'undefined';
    o.topos = win.querySelectorAll('details[data-vk^="gu:txt:"]').length;
    const t1 = win.querySelector('details[data-vk="gu:txt:a1"]'); if (t1) { t1.open = true; await w(100); }
    const d1 = win.querySelector('details[data-tx="a1-2"]'); if (d1) { d1.open = true; await w(200); o.corpo = d1.textContent.length; }
    const q = document.getElementById('gu-q'); q.value = 'Ayleth'; q.dispatchEvent(new Event('input', { bubbles: true })); await w(300);
    o.busca = /No texto do livro/.test(document.getElementById('vtguec').textContent);
    const ir = win.querySelector('[data-gu="txt-ir"]'); if (ir) { ir.click(); await w(300); o.ir = !!win.querySelector('details[data-tx][open]'); }
    win.querySelector('details[data-vk="gu:fich"]').open = true; await w(300);
    o.fichas = win.querySelectorAll('details.rbsb').length;
    return o;
  });
  ok(r.btn, 'botão ⚔️ aparece na barra do VTT'); ok(r.aberta, 'janela de Guerra Artoniana abre');
  ok(r.grupos === 7, 'sete grupos na janela'); ok(r.semTexto, 'texto só é baixado sob demanda');
  ok(r.carregou, 'texto carrega ao abrir um arco'); ok(r.topos >= 8, 'aventuras do arco 1 listadas');
  ok(r.corpo > 1500, 'cena abre com o texto do livro'); ok(r.busca, 'busca no texto do livro'); ok(r.ir, '“Abrir a seção” funciona');
  ok(r.fichas > 20, 'índice de fichas de criatura');
}
