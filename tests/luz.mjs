/* Luz livre, intensidade e Ctrl+Z. Uso: SMOKE_EXTRA=tests/luz.mjs node tests/smoke.mjs */
export default async (page, ok) => {
  await page.evaluate(async () => { await vtAbrir(''); VT.tokens = []; VT.cena.cam = []; VT.cena.luz = []; VT.cena.nev = { on: true, esc: true, eo: 50, ops: [] }; VT.zoom = 1; VT.px = 200; VT.py = 220; VX.undo.length = 0; vtFerr('luz') });
  await page.waitForTimeout(300);
  const pt = (x, y) => page.evaluate(([x, y]) => { const r = document.getElementById('vtcv').getBoundingClientRect(), S = vtS(); return [r.left + VT.px + x * S, r.top + VT.py + y * S] }, [x, y]);
  const luz = () => page.evaluate(() => (VT.cena.luz || []).map(l => ({ ...l })));
  const z = () => page.keyboard.press('Control+z');
  await page.mouse.click(...await pt(3.3, 4.7)); let L = await luz();
  ok(L.length == 1 && Math.abs(L[0].x - 3.3) < .05 && Math.abs(L[0].y - 4.7) < .05, `luz fica no ponto clicado (${L[0]?.x},${L[0]?.y})`);
  await page.locator('[data-li]').fill('160'); L = await luz(); ok(L[0].i === 160, 'barra muda a intensidade da luz');
  await z(); L = await luz(); ok(L[0].i == null || L[0].i === 100, 'Ctrl+Z com o foco na barra desfaz a intensidade');
  await page.mouse.click(...await pt(3.3, 4.7)); ok((await luz())[0].on === false, 'clique desliga');
  await z(); ok((await luz())[0].on !== false, 'Ctrl+Z religa');
  await page.mouse.move(...await pt(6, 4)); await page.mouse.down(); await z(); await page.mouse.up(); ok((await luz()).length == 1, 'Ctrl+Z com o botão apertado desfaz a luz recém-criada');
  await page.evaluate(() => { VT.tokens = [{ id: 't1', x: 2, y: 2, tam: 1, nome: 'T', cena: vtVerId() }]; VT.cena.nev.on = false; vtFerr('sel'); vtDraw() });
  await page.mouse.move(...await pt(2.5, 2.5)); await page.mouse.down(); await page.mouse.move(...await pt(5.5, 2.5), { steps: 5 }); await z(); await page.mouse.up();
  ok(await page.evaluate(() => VT.tokens[0].x === 2), 'Ctrl+Z no meio do arraste devolve o token');
  await page.evaluate(() => { const c = document.createElement('canvas'); c.width = c.height = 100; VT.tokens = []; VT.cena.cam = [{ id: 'a', src: c.toDataURL(), nome: 'a', x: 2, y: 2, w: 2 }]; vtFerr('mapa'); vtDraw() });
  await page.waitForTimeout(300);
  const arrasta = async soltaAntes => { await page.mouse.move(...await pt(3, 3)); await page.mouse.down(); await page.mouse.move(...await pt(6, 3), { steps: 5 }); if (soltaAntes) await page.mouse.up(); await z(); if (!soltaAntes) await page.mouse.up() };
  const mx = () => page.evaluate(() => VT.cena.cam[0].x);
  await arrasta(false); ok(await mx() === 2, 'Ctrl+Z no meio do arraste devolve o mapa');
  await arrasta(true); ok(await mx() === 2, 'Ctrl+Z depois de soltar desfaz o movimento do mapa');
  await page.keyboard.press('Delete').catch(() => {});
  await page.mouse.click(...await pt(3, 3)); await page.keyboard.press('Delete'); await z(); ok(await page.evaluate(() => VT.cena.cam.length === 1), 'Ctrl+Z traz de volta o mapa tirado');
  await page.evaluate(() => vtFechar());
};
