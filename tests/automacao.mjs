/* Uso: SMOKE_EXTRA=tests/automacao.mjs node tests/smoke.mjs */
export default async (page, ok) => {
  const casos = [['Clérigo', 'sab'], ['Druida', 'sab'], ['Bardo', 'car'], ['Paladino', 'car'], ['Arcanista', 'int'], ['Guerreiro', null]];
  for (const [n, atr] of casos) {
    const d = await page.evaluate(([n, atr]) => {
      const f = FX.fichas[0]; f.pod = []; f.classes = [{ n, niv: 3, pv: 16, pm: 4 }]; for (const k in f.attr) f.attr[k] = { b: 0, r: 0, t: 0 };
      const a = derive(f).pmMax; if (atr) f.attr[atr].b = 3; return derive(f).pmMax - a;
    }, [n, atr]);
    ok(d === (atr ? 3 : 0), `PM: ${n} ${atr ? 'soma ' + atr : 'não soma atributo'}`);
  }
  ok(await page.evaluate(() => {
    const f = FX.fichas[0]; f.aj.efauto = true; f.cont = []; f.pod = [{ n: 'T', d: 'Uma vez por cena, você pode gastar 2 PM.' }]; derive(f);
    const criou = f.cont.length === 1 && f.pod[0].c === 2; apDesfaz(f); derive(f);
    return criou && !f.cont.length && !f.pod[0].c && !f.pod[0].gc;
  }), 'automação cria e desfaz');
  const vt = await page.evaluate(() => {
    window.confirm = () => true; window.prompt = () => '';
    const a = vtNovo({ nome: 'A', x: 0, y: 0 }), b = vtNovo({ nome: 'B', x: 2, y: 0, pv: 20, pvm: 20 }); VT.sel = a.id;
    EMG.escolher([b], 'Rasteira'); const caido = (b.cond || []).some(c => c.id === 'caido');
    const r = ['6', '']; window.prompt = () => r.shift(); apArea();
    return { caido, area: VX.ms.has(b.id) };
  });
  ok(vt.caido, 'VTT: Rasteira deixa caído'); ok(vt.area, 'VTT: área marca o token');
  const g = await page.evaluate(() => {
    window.confirm = () => true; const f = FX.fichas[0]; f.nome = 'Teste'; f.xp = 0; f.classes = [{ n: 'Clérigo', niv: 1, pv: 16, pm: 5 }]; f.pod = [{ n: 'P', d: 'x', c: 0 }]; f.mag = [];
    apGrupo.abre(); const d = document.querySelector('dialog.apgrupo'); d.querySelector('[data-a=fav]').click(); const fav = f.favp.includes('P'); d.close();
    const txt = apGrupo.sobe(f, 0), niv = f.classes[0].niv; apGrupo.restaura(f, 0); const volta = f.classes[0].niv;
    const antes = JSON.stringify(f.din); apGrupo.divide([f], 100, 50);
    return { fav, niv, volta, xp: f.xp, din: antes !== JSON.stringify(f.din), txt };
  });
  ok(g.fav, 'favoritar'); ok(g.niv === 2 && g.volta === 1, 'subir de nível e restaurar'); ok(g.xp === 100 && g.din, 'dividir XP e T$');
};
