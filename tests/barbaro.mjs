/* Uso: SMOKE_EXTRA=tests/barbaro.mjs node tests/smoke.mjs */
export default async (page, ok) => {
  const monta = (pods, cls = 'Bárbaro') => page.evaluate(([pods, cls]) => {
    const f = FX.fichas[0]; FX.ativa = f.id; f.classes = [{ n: cls, niv: 12, pv: 24, pm: 3 }];
    f.attr.for.b = 4; f.attr.con.b = 3; f.attr.sab.b = 2; f.attr.car.b = 5; f.aj.efauto = true; f.pm = { v: 60, t: 0 }; f.pv = { v: 40, t: 0 };
    f.tabp = {}; f.ef = []; f.inv = []; f.mag = []; delete f.brbF;
    f.pod = pods.map((n, i) => ({ ...(CATALOGO.pod.find(p => p.n === n) || { n, d: '', t: 'classe', s: 'Bárbaro' }), id: 'b' + i }));
    renderFichas();
  }, [pods, cls]);
  const D = () => page.evaluate(() => { const f = cur(), d = derive(f); return { def: d.def, rd: d.rd, fort: d.sk.fort.tot, pm: f.pm.v + f.pm.t, pvt: f.pv.t, desl: num(d.E.desl) } });
  const clica = s => page.evaluate(s => document.querySelector('#v-fichas ' + s).click(), s);

  await monta([]); const base = await D();
  await monta(['Pele de Ferro', 'Pele de Aço', 'Fúria da Savana']); let d = await D();
  ok(d.def === base.def + 8 && d.desl === 3, 'Pele de Aço +8 na Defesa e Savana +3 m');

  await monta(['Fúria', 'Alma de Bronze', 'Rigidez Selvagem']); const antes = await D();
  await clica('[data-brb="entrar"]'); d = await D();
  ok(d.pm === antes.pm - 2 && d.pvt === 16, 'Fúria cobra 2 PM e Alma de Bronze dá 16 PV temp.');
  ok(d.def === antes.def + 2 && d.rd === antes.rd + 2 && d.fort === antes.fort + 2, 'Rigidez Selvagem soma o bônus da Fúria');
  await clica('[data-brb="sair"]'); d = await D();
  ok(d.def === antes.def && d.rd === antes.rd, 'encerrar a Fúria remove os bônus');

  await monta(['Fúria', 'Ímpeto (Bárbaro)']);
  await clica('[data-brb="uso:Ímpeto (Bárbaro)"]'); ok((await D()).desl === 6, 'Ímpeto soma 6 m');

  const escolhe = (k, v) => page.evaluate(([k, v]) => { const s = document.querySelector(`#v-fichas [data-brbs="${k}"]`); s.value = v; s.dispatchEvent(new Event('change', { bubbles: true })); return s.value }, [k, v]);
  await monta(['Totem Espiritual']); await escolhe('totem', 'Lobo');
  ok(await page.evaluate(() => cur().mag.map(m => m.n).join() === 'Concentração de Combate'), 'Totem Espiritual dá a magia do animal');
  await escolhe('totem', 'Coruja');
  ok(await page.evaluate(() => cur().mag.map(m => m.n).join() === 'Orientação'), 'trocar de animal troca a magia');

  await monta(['Totemista Tribal', 'Conexão Espiritual'], 'Presa de Sangue'); await escolhe('ps', 'Lobo');
  const ps = await page.evaluate(() => { const s = document.querySelector('#v-fichas [data-brbs="mag:c1"]'); const v = s.options[1].value; s.value = v; s.dispatchEvent(new Event('change', { bubbles: true }));
    const f = cur(), m = f.mag[0]; return { es: m.es, ci: +m.ci, cd: MJX.lista(f, m).some(x => x.cd === 2), vagas: document.querySelectorAll('#v-fichas [data-brbs^="mag:"]').length } });
  ok(ps.es === 'evo' && ps.ci === 1 && ps.vagas === 3, 'Totemista escolhe magia da escola, com 3 vagas no 12º nível');
  ok(ps.cd, 'Conexão Espiritual soma +2 na CD da magia');

  await monta(['Investida Imprudente']); const i0 = await D();
  await clica('[data-brb="imprudente"]'); const i1 = (await D()).def;
  await clica('[data-brb="turno"]'); ok(i1 === i0.def - 5 && (await D()).def === i0.def, '−5 na Defesa acaba no novo turno');

  await monta(['Pugilismo Tribal', 'Esquiva Sobrenatural', 'Aversão Mágica']);
  ok(await page.evaluate(() => desarmado(cur()).dano === '1d10'), 'Briga: 1d10 no 12º nível');

  await monta(['Brado: Assombroso', 'Ampliar Brado']); const a = await D();
  await page.evaluate(() => { const s = document.querySelector('#v-fichas [data-brbs="Brado: Assombroso"]'); s.value = '3'; s.dispatchEvent(new Event('change', { bubbles: true })) });
  await clica('[data-brb="brado:Brado: Assombroso"]'); d = await D();
  ok(d.pm === a.pm - 3, 'Brado Assombroso cobra o PM escolhido');

  await monta(['Fúria', 'Fúria da Savana', 'Força Indomável', 'Alma Inabalável', 'Campeão Espiritual', 'Conexão Espiritual']);
  const t = await page.evaluate(() => { const f = cur(), w = { id: 'z', n: 'Azagaia', sk: 'pont', dano: '1d6' }, m = { id: 'm', n: 'Machado', sk: 'luta', dano: '1d12' };
    const L = q => TABP.linhas(f, q).map(l => l.n);
    return { arr: L({ tipo: 'atq', w, chave: 'a' }), dano: L({ tipo: 'dano', w: m, chave: 'd' }), atle: L({ tipo: 'teste', sk: 'atle', chave: 't' }), von: L({ tipo: 'teste', sk: 'vont', chave: 'v' }) } });
  ok(t.arr.includes('Fúria'), 'Fúria aparece no arremesso (Savana)');
  ok(t.dano.includes('Campeão Espiritual') && t.dano.includes('Conexão Espiritual'), 'linhas novas no dano');
  ok(t.atle.includes('Força Indomável') && t.von.includes('Alma Inabalável'), 'linhas novas em testes');

  await monta(['Fúria', 'Fúria Primitiva'], 'Machado de Pedra'); const p = await D();
  await clica('[data-brb="entrar"]'); d = await D();
  ok(d.pm === p.pm - 1 && d.pvt === 15, 'Fúria Primitiva: −1 PM e PV temp.');

  await monta(['Resiliência Primal'], 'Machado de Pedra');
  await page.evaluate(() => { const f = cur(); f.pod[0] = { ...CATALOGO.pod.find(p => p.n === 'Resiliência Primal' && p.t === 'ability'), id: 'r' }; f.aj.efauto = true });
  ok((await D()).rd === 9, 'Resiliência Primal: RD 9 no 12º nível');
};
