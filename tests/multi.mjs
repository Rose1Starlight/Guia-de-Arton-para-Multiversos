/* SMOKE_EXTRA=tests/multi.mjs node tests/smoke.mjs */
export default async (page, ok) => {
  await page.evaluate(() => { vtFechar(); go('fichas'); RX.on.comp = RX.on.super = true; rxSave();
    const f = cur(); delete f.oris; f.aj.origem2 = true; f.origem = 'Acólito'; f.origem2 = 'Soldado'; delete f.rx.comps; f.rx.comp = 'Chato'; f.rx.super = false; save(); renderFichas() });
  ok(await page.evaluate(() => { const f = cur(); return f.oris.join() == 'Soldado' && !f.aj.origem2 && f.rx.comps.join() == 'Chato' || (rxComps(f.rx).join() == 'Chato' && origensDe(f).join() == 'Acólito,Soldado') }), 'ficha antiga é convertida');
  await page.click('#fx [data-a="oadd"]'); await page.fill('#fx [data-p="oris.1"]', 'Criação dos Deuses'); await page.press('#fx [data-p="oris.1"]', 'Tab'); await page.waitForTimeout(500);
  ok(await page.evaluate(() => origensDe(cur()).length == 3 && cur().pod.some(p => p.n == 'Escolhido dos Deuses' && p.auto)), 'três origens, automação da extra');
  await page.click('#fx [data-a="odel"][data-id="1"]'); await page.waitForTimeout(400);
  ok(await page.evaluate(() => origensDe(cur()).length == 2 && !cur().pod.some(p => p.n == 'Escolhido dos Deuses')), 'remover origem desfaz a automação');
  await page.evaluate(() => { const b = [...document.querySelectorAll('#fx [data-abas], #fx button')].find(x => /Regras/.test(x.textContent)); if (b) b.click() }); await page.waitForTimeout(400);
  await page.click('[data-cc="mais"]'); await page.selectOption('select[data-rx="comp"][data-id="1"]', 'Combalido'); await page.waitForTimeout(300);
  ok(await page.evaluate(() => rxAtivos(cur()).filter(x => /^Complicação/.test(x.n)).length == 2 && derive(cur()).sk.dipl.tot <= -5), 'duas complicações com efeito');
  await page.check('input[data-rx="sup"][data-id="0"]'); await page.waitForTimeout(300);
  ok(await page.evaluate(() => rxAtivos(cur()).filter(x => /^Complicação/.test(x.n)).map(x => x.n).join() == 'Complicação: Combalido'), 'superar só uma');
  await page.click('[data-cc="novo"]'); await page.fill('[data-ccf="n"]', 'Medo <b>'); await page.click('[data-cc="save"]'); await page.waitForTimeout(300);
  ok(await page.evaluate(() => cur().rx.comps.length == 3 && !!rxCompAcha(cur().rx, cur().rx.comps[2])), 'personalizada entra como mais uma');
  if (process.env.FOTOS) await page.screenshot({ path: process.env.FOTOS + '/comp.png', fullPage: true });
  await page.click('[data-cc="tira"][data-i="1"]'); await page.waitForTimeout(300);
  ok(await page.evaluate(() => cur().rx.comps.length == 2 && !cur().rx.comps.includes('Combalido')), 'remover uma complicação');
  await page.reload(); await page.waitForTimeout(800);
  ok(await page.evaluate(() => origensDe(cur()).length == 2 && cur().rx.comps.length == 2), 'persiste ao recarregar');
};
