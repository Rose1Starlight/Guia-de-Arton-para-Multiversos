/* SMOKE_EXTRA=tests/calendario.mjs node tests/smoke.mjs */
export default async (page, ok) => {
  await page.evaluate(() => { vtFechar(); localStorage.removeItem('arton_calendario') });
  await page.click('[data-nav="calendario"]'); await page.waitForTimeout(400);
  ok(await page.locator('#calx .cal-grade button:not(.nimb)').count() >= 30, 'calendário desenha o mês');
  ok(await page.evaluate(() => { const C = CAL; let bom = true;
    for (let y = 1418; y < 1423; y++) { const a = C.ano(y), q = a.dias.length - 360; bom = bom && q >= 2 && q <= 8;
      const fim = C.soma(y, 1, 1, a.dias.length); bom = bom && fim.ano == y + 1 && fim.m == 1 && fim.d == 1;
      const volta = C.soma(fim.ano, 1, 1, -a.dias.length); bom = bom && volta.ano == y && volta.d == 1 }
    return bom && C.bate({ ano: 1420, m: 3, d: 20, rep: 'ano', dur: 7 }, 1421, 3, 26) && !C.bate({ ano: 1420, m: 3, d: 20, rep: 'nao', dur: 1 }, 1421, 3, 20) }), 'datas, Dias de Nimb e repetição');
  ok(await page.evaluate(() => CAL.diaSem(1420, 1, 10) == 'Valk' && CAL.diaSem(1420, 1, 1) == 'Haya'), '10 de Caravana de 1420 é Valk (Livro Básico)');
  ok(await page.evaluate(() => { for (let y = 1400; y < 1460; y++) if (CAL.ano(y).nimb.filter(Boolean).length != 1) return false; return true }), 'Dias de Nimb juntos num só mês');
  const antes = await page.evaluate(() => ({ ...CAL.estado }));
  await page.click('[data-cal="passa"][data-n="1440"]');
  ok(await page.evaluate(d => CAL.estado.d == d + 1, antes.d), '+1 dia avança a data');
  await page.click('[data-cal="nova"]'); await page.fill('.cal-form [name=t]', 'Festa <b>x</b>'); await page.click('.cal-form .pri');
  ok(await page.evaluate(() => [...document.querySelectorAll('.cal-ev b')].some(b => b.textContent == 'Festa <b>x</b>')), 'evento salvo e escapado');
  const d0 = await page.evaluate(() => CAL.estado.d);
  await page.evaluate(() => pcPassa('dia')); await page.waitForTimeout(300);
  ok(await page.evaluate(d => CAL.estado.d == d + 1 && CAL.estado.min == 360, d0), '"Novo dia" avança o calendário');
  await page.reload(); await page.waitForTimeout(800);
  ok(await page.evaluate(() => CAL.estado.d > 1 && document.querySelector('#calx .cal-ceu')) !== null, 'calendário persiste');
  await page.click('#vttb'); await page.waitForTimeout(900);
  ok(await page.locator('#calvt').count() == 1, 'botão no VTT'); await page.click('#calvt'); await page.waitForTimeout(400);
  ok(await page.locator('#caldlg[open] .cal-ceu').count() == 1, 'janela abre no VTT');
  await page.click('#caldlg .cal-x'); await page.evaluate(() => { vtFechar(); go('calendario') }); await page.waitForTimeout(400);
  await page.click('.cal-aj > summary'); await page.click('.cal-custom-box > summary'); await page.click('[data-cal="modelo"][data-n="vazio"]');
  await page.fill('.cal-custom [name=meses]', 'Gelo <img src=x onerror=alert(1)>, 45\nFogo, 20\nVento');
  await page.fill('.cal-custom [name=semana]', 'Um\nDois\nTrês\nQuatro\nCinco');
  await page.fill('.cal-custom [name=luas]', 'Alfa, 20\nBeta, 33');
  await page.click('.cal-custom .pri'); await page.waitForTimeout(300);
  ok(await page.evaluate(() => CAL.estado.cal.meses.length == 3 && CAL.estado.cal.meses[2][1] == 30 && CAL.estado.cal.luas.length == 2 && !document.querySelector('#calx img') && document.querySelectorAll('.cal-grade>b').length == 5), 'calendário personalizado');
  ok(await page.evaluate(() => { const fim = CAL.soma(1420, 1, 1, 95); return fim.ano == 1421 && fim.m == 1 && fim.d == 1 && CAL.bate({ ano: 1420, m: 1, d: 44, rep: 'mes', dur: 3 }, 1420, 2, 1) && !CAL.bate({ ano: 1420, m: 1, d: 44, rep: 'mes', dur: 3 }, 1420, 2, 2) && CAL.bate({ ano: 1420, m: 2, d: 5, rep: 'ano', dur: 1 }, 1421, 2, 5) }), 'contas com meses diferentes');
  if (process.env.FOTOS) await page.screenshot({ path: process.env.FOTOS + '/custom.png', fullPage: true });
  await page.reload(); await page.waitForTimeout(800);
  ok(await page.evaluate(() => CAL.estado.cal.meses.length == 3), 'personalizado persiste');
  page.once('dialog', d => d.accept()); await page.click('.cal-aj > summary'); await page.click('.cal-custom-box > summary'); await page.click('[data-cal="padrao"]'); await page.waitForTimeout(300);
  ok(await page.evaluate(() => CAL.estado.cal === null && document.querySelectorAll('.cal-grade>b').length == 7), 'volta ao de Arton');
};
