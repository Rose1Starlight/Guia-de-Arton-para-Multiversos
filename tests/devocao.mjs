/* SMOKE_EXTRA=tests/devocao.mjs node tests/smoke.mjs */
export default async (page, ok) => {
  await page.evaluate(() => { vtFechar(); go('fichas'); const f = cur(); f.raca = ''; f.div = ''; f.classes = [{ n: '', niv: 1, pv: 0, pm: 0 }]; save(); renderFichas() });
  const lista = (i = 0) => page.$$eval(`#fx select[data-a2="cls"][data-id="${i}"] option`, o => o.map(x => x.value).filter(v => v && v != '__outra'));
  const poe = async (raca, div, classes = ['']) => { await page.evaluate(([raca, div, cl]) => { const f = cur(); Object.assign(f, { raca, div, classes: cl.map(n => ({ n, niv: 1, pv: 0, pm: 0 })) }); save(); renderFichas() }, [raca, div, classes]) };
  const todas = (await lista()).length;
  await poe('Anão', 'Wynna');
  let l = await lista();
  ok(['Arcanista', 'Bardo', 'Treinador', 'Clérigo'].every(c => l.includes(c)) && !l.includes('Guerreiro') && !l.includes('Paladino'), 'anão + Wynna: só as classes de Wynna e clérigo');
  ok(await page.evaluate(() => !DV.motivo(cur(), 'Wynna') && !!document.querySelector('#fx .dv-filtro')), 'sem classe a devoção não trava e há aviso');
  await poe('Humano', 'Khalmyr');
  l = await lista();
  ok(l.includes('Arcanista') && l.includes('Paladino') && !l.includes('Druida'), 'raça livre: só druida sai');
  await poe('Anão', 'Khalmyr');
  ok((await lista()).includes('Arcanista'), 'raça da lista libera qualquer classe');
  await poe('Anão', 'Wynna', ['Arcanista', '']);
  ok((await lista(1)).includes('Guerreiro'), 'multiclasse: uma classe que permite libera a segunda');
  await poe('Anão', '');
  ok((await lista()).length == todas && !(await page.$('#fx .dv-filtro')), 'sem divindade, todas as classes');
  await poe('Envar', '', ['Inventor']);
  const deuses = await page.$$eval('#fx select[data-a2="divsel"] option', o => o.map(x => x.value));
  ok(['Azgher', 'Khalmyr', 'Hyninn'].every(d => deuses.includes(d)) && !deuses.includes('Allihanna') && !!(await page.$('#fx .dv-lista')), 'Envar inventor: divindades não permitidas somem (mesmo sem o Mitos)');
  ok(['Keenn', 'Ragnar', 'Tauron', 'Glórienn'].every(d => !deuses.includes(d)), 'Envar inventor: deuses da Libertação também são filtrados');
  await poe('Elfo', '', ['Guerreiro']);
  ok(await page.evaluate(() => !DV.motivo(cur(), 'Glórienn') && !DV.motivo(cur(), 'Tauron') && !DV.motivo(cur(), 'Keenn')), 'elfo guerreiro: Glórienn, Tauron e Keenn');
  if (process.env.FOTOS) { await poe('Anão', 'Wynna'); await page.screenshot({ path: process.env.FOTOS + '/devocao.png' }) }
};
