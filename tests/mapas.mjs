/* Seleção de vários mapas (ferramenta 🧩). Uso: SMOKE_EXTRA=tests/mapas.mjs node tests/smoke.mjs */
export default async (page, ok) => {
  await page.evaluate(async () => {
    await vtAbrir(''); const c = document.createElement('canvas'); c.width = c.height = 100; const src = c.toDataURL();
    VT.cena.cam = [['a', 2, 2], ['b', 6, 2], ['c', 10, 2]].map(([id, x, y]) => ({ id, src, nome: id, x, y, w: 2 }));
    VT.tokens = []; VT.zoom = 1; VT.px = 200; VT.py = 220; vtFerr('mapa'); vtPainel(); vtDraw();
  });
  await page.waitForTimeout(300);
  const pt = (x, y) => page.evaluate(([x, y]) => { const r = document.getElementById('vtcv').getBoundingClientRect(), S = vtS(); return [r.left + VT.px + x * S, r.top + VT.py + y * S] }, [x, y]);
  const clica = async (x, y, tecla) => { const p = await pt(x, y); if (tecla) await page.keyboard.down(tecla); await page.mouse.click(...p); if (tecla) await page.keyboard.up(tecla) };
  const arrasta = async (de, para, tecla) => { const a = await pt(...de), b = await pt(...para); if (tecla) await page.keyboard.down(tecla); await page.mouse.move(...a); await page.mouse.down(); await page.mouse.move(...b, { steps: 6 }); await page.mouse.up(); if (tecla) await page.keyboard.up(tecla) };
  const marc = () => page.evaluate(() => vtCamSel().map(L => L.id).join(''));
  const pos = () => page.evaluate(() => VT.cena.cam.map(L => `${L.id}${L.x},${L.y}`).join(' '));
  const eq = async (f, v, msg) => { const r = await f(); ok(r === v, `${msg} (${r})`) };

  await clica(3, 3); await eq(marc, 'a', 'clique marca um mapa');
  await clica(7, 3, 'Shift'); await eq(marc, 'ab', 'Shift + clique soma');
  await clica(11, 3, 'Control'); await eq(marc, 'abc', 'Ctrl + clique soma');
  await clica(7, 3, 'Control'); await eq(marc, 'ac', 'Ctrl + clique desmarca');
  await clica(7, 3, 'Shift'); await clica(7, 3, 'Shift'); await eq(marc, 'ac', 'Shift + clique marca e desmarca');
  await arrasta([3, 3], [4, 5]); await eq(pos, 'a3,4 b6,2 c11,4', 'arrastar move só os marcados, juntos');
  await eq(marc, 'ac', 'arrastar mantém a marcação');
  await clica(4, 5); await eq(marc, 'a', 'clique simples num marcado deixa só ele');
  await clica(4, 7); await eq(marc, '', 'clique no vazio desmarca');
  await arrasta([1, 1], [14, 7], 'Shift'); await eq(marc, 'abc', 'Shift + arrastar faz o laço');
  await page.evaluate(() => { VT.cena.cam[1].trav = true });
  await arrasta([4, 5], [5, 5]); await eq(pos, 'a4,4 b6,2 c12,4', 'mapa travado não sai do lugar');
  await page.keyboard.press('Escape'); await eq(marc, '', 'Esc desmarca');
  await clica(5, 5); await clica(13, 5, 'Control');
  await page.keyboard.press('Delete'); await eq(pos, 'b6,2', 'Delete tira todos os marcados');
  await page.evaluate(() => vtFechar());
};
