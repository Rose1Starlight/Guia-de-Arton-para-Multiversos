/* Uso: SMOKE_EXTRA=tests/atleta.mjs node tests/smoke.mjs */
export default async (page, ok) => {
  const r = await page.evaluate(() => {
    const f = FX.fichas[0]; FX.ativa = f.id; f.classes = [{ n: 'Atleta', niv: 10, pv: 20, pm: 3 }];
    f.attr.for.b = 4; f.attr.con.b = 3; f.pm.v = 60; f.tabp = {}; f.ef = []; f.mag = []; f.natural = []; f.desarm = undefined; f.tam = 'med';
    f.inv = [{ id: 'z', tipo: 'arma', n: 'Azagaia', dano: '1d6', atq: 'pont', datr: 'for', alc: 'Médio', eq: true, q: 1, critA: 20, critM: 2 }];
    f.pod = CATALOGO.pod.filter(p => p.s === 'Atleta' && p.n !== 'Corpo Ideal').map((p, i) => ({ ...p, id: 'a' + i }));
    f.pod.push({ ...CATALOGO.pod.find(p => p.n === 'Golpe Cruel'), id: 'gc' });
    const o = {}, D = derive(f), z = D.atq.find(w => w.id === 'z');
    o.arremesso = z.dano === '1d10'; o.desarmado = D.atq.find(w => w.id === 'des').dano === '1d10';
    o.cruel = TABP.linhas(f, { tipo: 'atq', w: z, chave: 'atq:z' }).some(l => l.n === 'Golpe Cruel');
    o.magia = f.mag.some(m => m.n === 'Primor Atlético');
    f.classes.push({ n: 'Guerreiro', niv: 5, pv: 20, pm: 3 }); o.multiclasse = LUT.nv(f) === 10;
    f.pod = []; derive(f); o.saiMagia = !f.mag.length;
    return o;
  });
  for (const [k, v] of Object.entries(r)) ok(v, 'atleta: ' + k);
};
