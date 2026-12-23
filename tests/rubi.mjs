/* Escudo de Coração de Rubi no VTT: abre a janela, busca, contador, rolagem, salto e ficha de criatura. */
export default async function (page, ok) {
  const r = await page.evaluate(async () => {
    const o = {}; const w = ms => new Promise(r => setTimeout(r, ms));
    VT.open || document.getElementById('vttb').click(); await w(600);
    const b = document.getElementById('vtrubb'); o.btn = !!b;
    if (!b) return o;
    b.hidden = false; b.click(); await w(400);
    const win = document.getElementById('vtrub'); o.aberta = !!win && !win.hidden;
    o.grupos = win.querySelectorAll('#vtrubc > details.vxg').length;
    win.querySelector('[data-vtrub="abre"]').click(); await w(100);
    o.cenas = win.querySelectorAll('details[data-vk^="rb:cena:"]').length;
    /* contador */
    const trk = win.querySelector('[data-rb="s+"]'); trk.click(); trk.click(); await w(50);
    o.cont = !!document.querySelector('#vtrub .rbtrk b') ;
    /* rolagem */
    win.querySelector('[data-rb="rola"][data-v="tormenta"]').click(); await w(50);
    o.rola = /2d6 = /.test(win.textContent);
    /* salto */
    document.getElementById('rb-salto').value = 33; win.querySelector('[data-rb="salto"]').click();
    o.salto = /cena 6/.test(document.getElementById('rb-sout').textContent);
    /* fichas */
    if (window.carregaAmeacas) await carregaAmeacas(); await w(100);
    o.fich = !!AMF.find(a => /Coração de Rubi/.test(a.lv || ''));
    /* busca */
    const q = document.getElementById('rb-q'); q.value = 'papa-dim'; q.dispatchEvent(new Event('input', { bubbles: true })); await w(100);
    o.busca = /resultado/.test(document.getElementById('vtrubc').textContent);
    /* texto completo */
    q.value = ''; q.dispatchEvent(new Event('input', { bubbles: true })); await w(100);
    win.querySelector('details[data-vk="rb:avs"]').open = true; await w(2500);
    o.txtSec = win.querySelectorAll('details[data-tx]').length;
    const d1 = win.querySelector('details[data-tx="a1-2"]'); if (d1) { const g = d1.closest('details[data-vk^="rb:txt:"]'); if (g) g.open = true; await w(100); d1.open = true; await w(200); o.txtCorpo = d1.textContent.length; }
    const pt = win.querySelector('details[data-pgt]'); if (pt) { pt.open = true; await w(300); o.pgTxt = pt.textContent.length; }
    q.value = 'Mestre Himmerzan'; q.dispatchEvent(new Event('input', { bubbles: true })); await w(300);
    o.txtBusca = /No texto do livro/.test(document.getElementById('vtrubc').textContent);
    return o;
  });
  ok(r.btn, 'botão ❤️‍🔥 aparece na barra do VTT'); ok(r.aberta, 'janela de Coração de Rubi abre');
  ok(r.grupos === 8, 'oito grupos na janela');
  ok(r.cont, 'contadores de sucessos'); ok(r.rola, 'tabela rola'); ok(r.salto, 'salto sobre Yuvalin: 33 = cena 6');
  ok(r.txtSec > 20, 'texto das aventuras carrega (' + r.txtSec + ' seções)'); ok(r.pgTxt > 500, 'texto original da página abre'); ok(r.txtCorpo > 3000, 'seção abre com o texto'); ok(r.txtBusca, 'busca acha no texto do livro');
  ok(r.fich, 'fichas de Coração de Rubi carregam'); ok(r.busca, 'busca responde');
}
