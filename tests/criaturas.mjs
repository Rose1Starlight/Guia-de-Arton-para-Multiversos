/* verificações da aba Criaturas — roda junto do smoke: SMOKE_EXTRA=tests/criaturas.mjs node tests/smoke.mjs */
export default async (page, ok) => {
  await page.evaluate(() => { vtFechar(); window.confirm = () => true });
  await page.click('[data-nav="fichas"]');
  const id = await page.evaluate(() => {
    const f = cur(); f.nome = 'Teste Piloto'; f.classes = [{ n: 'Piloto', niv: 5, pv: 2, pm: 4 }]; f.attr.int.b = 3; f.attr.des.b = 2; f.pm.v = derive(f).pmMax; UI.tab = 'cri'; save(); renderFichas(); return f.id });
  await page.click('[data-cra="novo-corin"]');
  await page.click('[data-cra="novo-monstro"]');
  const R = await page.evaluate(() => { const f = cur(); return { c: criTeste.corinCalc(f, f.cri[0]), m: criTeste.monstroCalc(f, f.cri[1]) } });
  ok(R.c.pvMax == 20 + 3 + 4 * 8, 'corin: PV no 5º nível com Int 3 = 55 (deu ' + R.c.pvMax + ')');
  ok(R.c.def == 10 && R.c.rd == 10 && R.c.desl == 6, 'corin: Defesa 10, RD 10, 6m');
  ok(R.c.atqs[0].danoF == '1d8', 'corin: punho 1d8 (Gigante de Aço)');
  ok(R.m.pm == 1 && R.m.pvMax == 20 && R.m.dano == '2d4+2', 'monstro básico: 1 PM, 20 PV, 2d4+2');
  await page.selectOption('[data-cr="1.tam"]', 'g');
  await page.check('[data-cr="1.sopro"]');
  const g = await page.evaluate(() => criTeste.monstroCalc(cur(), cur().cri[1]));
  ok(g.pm == 10 && g.pvMax == 75 && g.dano == '4d6+10', 'monstro Grande + sopro: 10 PM, 75 PV');
  await page.selectOption('[data-cr="1.tam"]', 'p');
  await page.uncheck('[data-cr="1.sopro"]');
  await page.screenshot({ path: '/tmp/shot-aba.png', fullPage: true });

  /* corin no mapa: PV do token ↔ ficha */
  const ids = await page.evaluate(() => cur().cri.map(c => c.id));
  await page.evaluate(([f, c]) => criTeste.invocar(f, c), [id, ids[0]]);
  await page.waitForTimeout(500);
  ok(await page.evaluate(() => VT.open && VT.tokens.filter(t => t.cri && t.cri.tipo == 'corin').length == 1), 'corin entra no mapa');
  await page.evaluate(() => { const t = VT.tokens.find(t => t.cri); vtAplica('pv', 30, t.id) });
  ok(await page.evaluate(() => cur().cri[0].pv == 30), 'dano no token do corin grava na ficha');
  await page.evaluate(() => { cur().classes[0].niv = 6; save(); vtSync() });
  ok(await page.evaluate(() => { const t = VT.tokens.find(t => t.cri); return t.pvm == 63 && t.pv == 30 }), 'subir de nível atualiza o token e mantém o PV atual');

  /* monstro: gasta PM, sustenta, só um por vez, dissipa */
  await page.evaluate(f => vtSolta(f), id);
  const pm0 = await page.evaluate(() => cur().pm.v);
  await page.evaluate(([f, c]) => criTeste.invocar(f, c), [id, ids[1]]);
  await page.evaluate(([f, c]) => criTeste.invocar(f, c), [id, ids[1]]);
  await page.waitForTimeout(2000);
  ok(await page.evaluate(p => cur().pm.v == p - 2, pm0), 'cada conjuração gasta o PM');
  ok(await page.evaluate(() => VT.tokens.filter(t => t.cri && t.cri.tipo == 'monstro').length == 1), 'só um monstro por vez');
  ok(await page.evaluate(f => (VT.tokens.find(t => t.char == f).sus || []).length == 1, id), 'magia sustentada marcada no token do conjurador');
  ok(await page.evaluate(() => cur().pv.v !== 20), 'PV do monstro não mexe no PV do personagem');

  /* menu do botão direito e ataque */
  const centro = t => page.evaluate(t => { const k = VT.tokens.find(x => t == 'm' ? x.cri && x.cri.tipo == 'monstro' : t == 'c' ? x.cri && x.cri.tipo == 'corin' : x.char); const r = document.getElementById('vtcv').getBoundingClientRect(), S = vtS(); return { x: r.left + VT.px + (k.x + k.tam / 2) * S, y: r.top + VT.py + (k.y + k.tam / 2) * S, id: k.id } }, t);
  await page.evaluate(() => { const c = VT.tokens.find(x => x.cri && x.cri.tipo == 'corin'), m = VT.tokens.find(x => x.cri && x.cri.tipo == 'monstro'), p = VT.tokens.find(x => x.char); p.x = 3; p.y = 3; c.x = 6; c.y = 3; m.x = 10; m.y = 3; VT.sel = null; vtDraw() });
  const P = await centro('p'), M = await centro('m'), C = await centro('c');
  await page.mouse.click(P.x, P.y, { button: 'right' });
  ok(await page.getByText('Invocar criatura…').count() > 0, 'menu do personagem tem "Invocar criatura"');
  await page.getByText('Invocar criatura…').click();
  await page.screenshot({ path: '/tmp/shot-menu.png' });
  await page.keyboard.press('Escape'); await page.mouse.click(5, 300);
  for (const [nome, A, T] of [['monstro', M, C], ['corin', C, M]]) {
    await page.evaluate(id => { VT.sel = id; vtPainel(); vtDraw() }, A.id);
    await page.mouse.click(T.x, T.y, { button: 'right' });
    await page.screenshot({ path: '/tmp/shot-ctx.png' });
    await page.getByText(/^com (Corin|Monstro conjurado)$/).click();
    const n0 = await page.evaluate(() => { window.__p = window.__p || []; if (!window.__h) { window.__h = 1; const o = chPublicaGrupo; chPublicaGrupo = function (ps) { __p.push(ps); return o.apply(this, arguments) } } return __p.length });
    await page.screenshot({ path: '/tmp/shot-sub.png' });
    await page.locator('button:visible', { hasText: nome == 'monstro' ? 'sem teste de ataque' : 'Punho do corin' }).last().click();
    await page.waitForTimeout(400);
    const conf = page.getByRole('button', { name: /^(🎲 )?Rolar/ }); if (nome == 'corin' && await conf.count()) await conf.first().click();
    await page.waitForTimeout(300);
    ok(await page.evaluate(n => __p.length > n, n0), 'ataque do ' + nome + ' vai para o chat');
  }
  await page.screenshot({ path: '/tmp/shot-mapa.png' });
  await page.evaluate(([f, c]) => criTeste.dispensar(f, c), [id, ids[1]]);
  ok(await page.evaluate(f => !VT.tokens.some(t => t.cri && t.cri.tipo == 'monstro') && !(VT.tokens.find(t => t.char == f).sus || []).length, id), 'dissipar tira o token e a sustentação');

  /* criatura livre: quantidade por dado, custo, sustentação e ataques */
  const lv = await page.evaluate(() => { const f = cur(); f.pm.v = 10; f.cri.push({ id: 'lv1', tipo: 'livre', nome: 'Kobold', poder: 'Servos do Dragão', tam: 1, pv: 7, def: 12, desl: 9, refl: 2, qtd: '2d4+1', pm: 2, sus: 1, atqs: [{ n: 'Lança', b: '4', d: '1d6', t: 'perfuração' }, { n: 'Sopro', b: '', d: '1d4', t: 'fogo' }] }); save(); return f.id });
  await page.evaluate(f => criTeste.invocar(f, 'lv1'), lv);
  const k = await page.evaluate(() => VT.tokens.filter(t => t.cri && t.cri.c == 'lv1').map(t => ({ n: t.nome, pv: t.pv, x: t.x, y: t.y, a: vtCriAtqs(t) })));
  ok(k.length >= 3 && k.length <= 9, 'livre: 2d4+1 criaturas (vieram ' + k.length + ')');
  ok(new Set(k.map(t => t.x + ',' + t.y)).size == k.length && k[0].pv == 7, 'livre: cada uma no seu espaço, com o PV definido');
  ok(k[0].a[0].bAtq == 4 && !k[0].a[0].direto && k[0].a[1].direto == 1, 'livre: ataque com bônus e dano direto');
  ok(await page.evaluate(f => cur().pm.v == 8 && VT.tokens.find(t => t.char == f).sus.some(s => s.n == 'Servos do Dragão' && s.pm == 1), lv), 'livre: gasta PM e marca a sustentação');
  await page.evaluate(f => criTeste.dispensar(f, 'lv1'), lv);
  ok(await page.evaluate(f => !VT.tokens.some(t => t.cri && t.cri.c == 'lv1') && !(VT.tokens.find(t => t.char == f).sus || []).length, lv), 'livre: dispensar tira todas');
  await page.evaluate(() => { vtFechar(); UI.tab = 'cri'; UI.criOpen = new Set(); renderFichas() });
  await page.click('[data-cra="novo-livre"]');
  await page.fill('[data-cr$=".atqs.0.d"]:visible', '1d8');
  await page.locator('[data-cr$=".atqs.0.d"]:visible').blur();
  ok(await page.evaluate(() => cur().cri.at(-1).atqs[0].d == '1d8'), 'livre: editor grava o ataque');
  await page.locator('.crit[open]').screenshot({ path: '/tmp/shot-livre.png' });
};
