/* Uso: SMOKE_EXTRA=tests/barbaro-2.mjs node tests/smoke.mjs */
export default async (page, ok) => {
  const monta = (pods, cls = 'Bárbaro') => page.evaluate(([pods, cls]) => {
    const f = FX.fichas[0]; FX.ativa = f.id; f.classes = [{ n: cls, niv: 12, pv: 24, pm: 3 }];
    f.attr.for.b = 4; f.attr.con.b = 3; f.attr.sab.b = 2; f.aj.efauto = true; f.pm = { v: 20, t: 0 }; f.pv = { v: 10, t: 0 };
    f.tabp = {}; f.tabn = {}; f.ef = []; f.mag = []; f.invoc = []; delete f.brbF; delete f.brbBeb; delete f.brbElem; f.brbTat = 0;
    f.inv = [{ id: 'alq', n: 'Ácido', q: 2, c: 'Alquímicos' }];
    f.pod = pods.map((n, i) => ({ ...(CATALOGO.pod.find(p => p.n === n) || { n, d: '', t: 'classe', s: 'Bárbaro' }), id: 'b' + i }));
    renderFichas();
  }, [pods, cls]);
  const linhas = q => page.evaluate(q => TABP.linhas(cur(), { tipo: q.tipo, w: q.w, chave: 'x' }).map(l => ({ n: l.n, b: l.bonus, nota: l.nota, pm: l.pm })), q);
  const machado = { id: 'm', n: 'Machado de batalha', sk: 'luta', dano: '1d12' }, arco = { id: 'a', n: 'Arco longo', sk: 'pont', dano: '1d8' };
  const muda = (k, v) => page.evaluate(([k, v]) => { const s = document.querySelector(`#v-fichas [data-brbs="${k}"]`); s.value = v; s.dispatchEvent(new Event('change', { bubbles: true })) }, [k, v]);
  const clica = a => page.evaluate(a => document.querySelector(`#v-fichas [data-brb="${a}"]`).click(), a);
  const faz = (n, q) => page.evaluate(([n, q]) => { const f = cur(); TABP.linhas(f, q).find(l => l.n === n).faz(f) }, [n, q]);
  const gatilhos = ['Sede Sanguinária', 'Brado Vitorioso', 'Impulso Morticida'];

  await monta(['Crítico Brutal', 'Golpe Poderoso']);
  ok((await linhas({ tipo: 'dano', w: arco })).every(l => !/Brutal|Poderoso/.test(l.n)), 'Crítico Brutal e Golpe Poderoso não aparecem no arco');
  ok((await linhas({ tipo: 'dano', w: machado })).some(l => l.n === 'Golpe Poderoso'), 'Golpe Poderoso no machado');

  await monta(['Fúria', 'Kar En Tuk', ...gatilhos]);
  ok((await linhas({ tipo: 'dano', w: machado })).every(l => !gatilhos.includes(l.n)), 'gatilhos escondidos fora da Fúria');
  await page.evaluate(() => BRB.entrar(cur()));
  let L = await linhas({ tipo: 'dano', w: machado });
  ok(gatilhos.every(n => L.some(l => l.n === n)) && L.some(l => l.n === 'Kar En Tuk' && l.nota), 'gatilhos e Kar En Tuk na janela de dano');
  const a = await page.evaluate(() => ({ pv: cur().pv.v, pm: cur().pm.v }));
  await faz('Sede Sanguinária', { tipo: 'dano', w: machado, chave: 'x' });
  ok(await page.evaluate(a => cur().pv.v === a.pv + 10 && cur().pm.v === a.pm + 2, a), 'Sede Sanguinária dá 10 PV e 2 PM');

  await monta(['Beberrão Selvagem']); await muda('beb', 'acido'); await clica('ingerir');
  ok(await page.evaluate(() => cur().inv[0].q === 1 && cur().brbBeb.c === 3), 'Beberrão gasta 1 item e guarda 3 cargas');
  ok((await linhas({ tipo: 'dano', w: machado })).some(l => l.n === 'Beberrão Selvagem' && l.b === '+2d4'), 'linha com o dado do preparado');
  for (let i = 0; i < 3; i++) await faz('Beberrão Selvagem', { tipo: 'dano', w: machado, chave: 'x' });
  ok((await linhas({ tipo: 'dano', w: machado })).every(l => l.n !== 'Beberrão Selvagem'), 'sem cargas, a linha some');

  await monta(['Fúria', 'Fúria Elemental', 'Tatuagens de Sangue']); await muda('elem', 'frio');
  await page.evaluate(() => BRB.entrar(cur()));
  ok(await page.evaluate(() => derive(cur()).rdt.frio >= 999), 'imunidade ao elemento em Fúria');
  ok((await linhas({ tipo: 'dano', w: machado })).some(l => l.n === 'Fúria Elemental' && /frio/.test(l.nota)), 'tipo do dano na linha');
  await page.evaluate(() => document.dispatchEvent(new CustomEvent('arton:magia', { detail: { f: cur() } })));
  ok(await page.evaluate(() => cur().brbTat === 1), 'magia lançada soma Tatuagens de Sangue');

  await monta(['Invocar os Ancestrais']);
  ok((await linhas({ tipo: 'atq', w: machado })).some(l => l.n === 'Invocar os Ancestrais'), 'ataque com ancestral aparece');
  await page.evaluate(() => { cur().invoc = [1, 2].map(i => ({ k: 'z' + i, n: 'A' + i, src: 'Invocar os Ancestrais' })) });
  await faz('Invocar os Ancestrais', { tipo: 'atq', w: machado, chave: 'x' });
  ok(await page.evaluate(() => cur().invoc.length === 1), 'gasta 1 ancestral');

  await monta(['Fúria', 'Investida Imprudente', 'Frenesi', 'Revide']); await page.evaluate(() => BRB.entrar(cur()));
  ok((await linhas({ tipo: 'atq', w: machado })).filter(l => /Frenesi|Revide/.test(l.n)).length === 2, 'Frenesi e Revide no ataque');
  const d0 = await page.evaluate(() => derive(cur()).def);
  await faz('Investida Imprudente', { tipo: 'dano', w: machado, chave: 'x' });
  ok(await page.evaluate(d0 => derive(cur()).def === d0 - 5, d0), 'Investida Imprudente aplica −5 na Defesa');

  await monta(['Fúria', 'Regeneração Sobrenatural', 'Fúria Rústica']); await page.evaluate(() => { BRB.entrar(cur()); cur().brbRust = 1 });
  ok(await page.evaluate(() => BRB.curas(cur(), { pv: 5, pvm: 100 }).length === 2), 'curas de início de turno');

  /* a janela de verdade: marcar o gatilho e rolar executa o efeito */
  await monta(['Fúria', 'Sede Sanguinária']); await page.evaluate(() => BRB.entrar(cur()));
  const ant = await page.evaluate(() => cur().pv.v);
  const achou = await page.evaluate(() => { const f = cur(); rmPedir({ titulo: 't', base: '1d12', dano: true, f, tab: { tipo: 'dano', w: { id: 'm', n: 'Machado', sk: 'luta', dano: '1d12' }, chave: 'w' }, run: () => {} });
    const i = RMS.tl.findIndex(l => l.n === 'Sede Sanguinária'); const c = document.querySelector(`#rolmod [data-tabp="${i}"]`); if (!c) return false; c.checked = true; rmOk(); return true });
  ok(achou && await page.evaluate(ant => cur().pv.v === ant + 10, ant), 'marcar na janela e rolar aplica o gatilho');
  await page.evaluate(() => { const d = document.getElementById('rolmod'); if (d && d.open) d.close() });

  await monta([]); await page.evaluate(() => { cur().classes = [{ n: 'Machado de Pedra', niv: 6 }, { n: 'Guerreiro', niv: 10 }]; cur().pod = [{ ...CATALOGO.pod.find(p => p.n === 'Fúria'), id: 'f' }] });
  ok(await page.evaluate(() => TABP.linhas(cur(), { tipo: 'dano', w: { id: 'm', n: 'Clava', sk: 'luta', dano: '1d6' }, chave: 'y' }).find(l => l.n === 'Fúria').ops.length === 2), 'Fúria usa o nível da variante');
};
