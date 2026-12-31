/* Importar imagens nas pastas de mapas. Uso: SMOKE_EXTRA=tests/importar-pasta.mjs node tests/smoke.mjs */
export default async (page, ok) => {
  await page.evaluate(async () => {
    await vtAbrir(''); window.NUVEM_CFG && (NUVEM_CFG.cloudName = '');
    VT.mesa.bib = []; VT.mesa.bpastas = [{ id: 'p1', nome: 'Masmorras' }]; VT.ui.mapb = true; VT.ui.mapMin = false; vtPainel();
  });
  const estado = () => page.evaluate(() => VT.mesa.bib.map(b => `${b.nome}:${b.pasta || '-'}`).sort().join(' ') + ' cena=' + VT.cena.cam.length);
  const cena = await page.evaluate(() => VT.cena.cam.length);
  const solta = (sel, nomes) => page.evaluate(async ([sel, nomes]) => {
    const dt = new DataTransfer();
    for (const [i, n] of nomes.entries()) {
      const c = document.createElement('canvas'); c.width = 40 + i + n.length; c.height = 30;
      const b = await new Promise(r => c.toBlob(r)); dt.items.add(new File([b], n + '.png', { type: 'image/png' }));
    }
    const el = document.querySelector(sel);
    for (const t of ['dragover', 'drop']) el.dispatchEvent(new DragEvent(t, { bubbles: true, cancelable: true, dataTransfer: dt }));
  }, [sel, nomes]);
  const espera = async n => { await page.waitForFunction(n => VT.mesa.bib.length == n, n); await page.waitForTimeout(200) };
  await solta('#vtmapb [data-bp="p1"] .vtbgn', ['a']); await espera(1);
  ok(await estado() == `a:p1 cena=${cena}`, 'arquivo solto na pasta entra nela: ' + await estado());
  await solta('#vtmapb .vtbh', ['b', 'cc']); await espera(3);
  ok(await estado() == `a:p1 b:- cc:- cena=${cena}`, 'arquivos soltos na área de mapas entram sem pasta: ' + await estado());
  const [escolha] = await Promise.all([page.waitForEvent('filechooser'), page.click('#vtmapb [data-vtb="arq-pasta"]')]);
  ok(escolha.isMultiple(), 'botão 📥 aceita várias imagens');
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
  await escolha.setFiles([{ name: 'd.png', mimeType: 'image/png', buffer: png }]); await espera(4);
  ok((await estado()).includes('d:p1'), 'botão 📥 importa para a pasta: ' + await estado());

  /* pasta de verdade, solta pelo próprio navegador (CDP) */
  const fs = await import('node:fs'), os = await import('node:os'), path = await import('node:path');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vtt-')), dir = path.join(tmp, 'Cavernas');
  fs.mkdirSync(path.join(dir, 'Nivel 2'), { recursive: true }); fs.mkdirSync(path.join(dir, 'vazia'));
  fs.writeFileSync(path.join(dir, 'e.png'), png); fs.writeFileSync(path.join(dir, 'Nivel 2', 'f.png'), png); fs.writeFileSync(path.join(dir, 'notas.txt'), 'x');
  const cdp = await page.context().newCDPSession(page);
  const soltaPasta = async () => {
    const r = await page.locator('#vtmapb .vtbh').first().boundingBox(), data = { items: [], files: [dir], dragOperationsMask: 1 };
    for (const type of ['dragEnter', 'dragOver', 'drop']) await cdp.send('Input.dispatchDragEvent', { type, x: r.x + 20, y: r.y + 10, data });
  };
  const arvore = () => page.evaluate(() => {
    const P = VT.mesa.bpastas, cam = id => { const p = P.find(x => x.id == id); return p ? (p.pai ? cam(p.pai) + '/' : '') + p.nome : '' };
    return { pastas: P.map(p => cam(p.id)).sort().join(' '), imgs: VT.mesa.bib.filter(b => /^[ef]$/.test(b.nome)).map(b => cam(b.pasta) + '/' + b.nome).sort().join(' ') };
  });
  await soltaPasta(); await espera(6);
  let a = await arvore();
  ok(a.pastas == 'Cavernas Cavernas/Nivel 2 Masmorras', 'cria a pasta e a subpasta: ' + a.pastas);
  ok(a.imgs == 'Cavernas/Nivel 2/f Cavernas/e', 'cada imagem na sua pasta: ' + a.imgs);
  await soltaPasta(); await espera(8);
  a = await arvore();
  ok(a.pastas == 'Cavernas Cavernas/Nivel 2 Masmorras', 'soltar de novo reaproveita as pastas: ' + a.pastas);
  fs.rmSync(tmp, { recursive: true, force: true });
};
