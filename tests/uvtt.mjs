/* Importação UVTT. Uso: SMOKE_EXTRA=tests/uvtt.mjs node tests/smoke.mjs */
export default async (page, ok) => {
  const r = await page.evaluate(async () => {
    await vtAbrir(''); const c = document.createElement('canvas'); c.width = c.height = 140;
    const caverna = Array.from({ length: 3001 }, (_, i) => ({ x: i / 300, y: Math.sin(i / 100) }));
    const j = { resolution: { pixels_per_grid: 70, map_origin: { x: 0, y: 0 } }, line_of_sight: [caverna],
      portals: [{ bounds: [{ x: 0, y: 0 }, { x: 1, y: 0 }], closed: true }, { bounds: [{ x: 1, y: 0 }, { x: 2, y: 0 }], closed: false }],
      image: c.toDataURL().split(',')[1] };
    document.querySelector('#vxmesa').click();
    await new Promise(r => setTimeout(r, 100));
    [...document.querySelectorAll('#vxmenu button')].find(b => b.textContent.includes('UVTT')).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    for (let i = 0; i < 50 && !document.getElementById('vxfile'); i++) await new Promise(r => setTimeout(r, 100));
    const dt = new DataTransfer(); dt.items.add(new File([JSON.stringify(j)], 'teste.dd2vtt'));
    const f = document.getElementById('vxfile'); f.files = dt.files; await f.onchange();
    return { tipos: VT.cena.par.filter(w => w.t != 'p').map(w => w.t).join(''), n: VT.cena.par.length, mapas: VT.cena.cam.length };
  });
  ok(r.tipos === 'dj', 'porta e janela (' + r.tipos + ')');
  ok(r.n > 2 && r.n <= 1600, 'caverna simplificada (' + r.n + ')');
  ok(r.mapas === 1, 'imagem adicionada (' + r.mapas + ')');
};
