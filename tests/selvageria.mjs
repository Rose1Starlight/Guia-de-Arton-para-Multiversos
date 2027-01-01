/* Uso: SMOKE_EXTRA=tests/selvageria.mjs node tests/smoke.mjs */
export default async (page, ok) => {
  await page.evaluate(() => {
    const f = FX.fichas[0]; FX.ativa = f.id; f.classes = [{ n: 'Paladino', niv: 10, pv: 20, pm: 3 }];
    f.attr.for.b = 1; f.attr.sab.b = 4; f.pm.v = 20; f.pm.t = 0; f.tabp = {};
    f.pod = ['Armas da Selvageria', 'Abençoar Arma', 'Arma Sagrada', 'Golpe Divino'].map((n, i) => ({ ...(CATALOGO.pod.find(p => p.n === n) || { n, d: '' }), id: 'p' + i }));
    f.natural = ['Mordida', 'Garras'].map((n, i) => ({ id: 'n' + i, n, dano: '1d6', atq: 'luta', datr: 'for', nat: true }));
    renderFichas();
  });
  const ler = () => page.evaluate(() => { const f = cur(), D = derive(f); return { pm: f.pm.v + f.pm.t, a: D.atq.map(w => ({ nat: w.nat, atq: w.bAtq, dano: w.danoF })) } });
  const antes = await ler();
  await page.evaluate(() => document.querySelector('#v-fichas [data-selv]').click());
  const on = await ler();
  ok(on.pm === antes.pm - 3, 'Abençoar cobra 3 PM uma vez');
  ok(on.a.filter(w => w.nat).every(w => w.dano === '1d8+4'), 'todas as naturais: 1d8 + Sabedoria');
  ok(on.a.filter(w => w.nat).every((w, i) => w.atq === antes.a.filter(x => x.nat)[i].atq + 3), 'ataque usa Sabedoria');
  ok(on.a.find(w => !w.nat).dano === antes.a.find(w => !w.nat).dano, 'desarmado não muda');
  const d = await page.evaluate(() => { const f = cur(), w = derive(f).atq.find(x => x.nat), l = TABP.linhas(f, { tipo: 'dano', w, chave: 'x' }).find(l => l.n === 'Golpe Divino'); return l.ops.every(o => String(o.v).endsWith('d12')) });
  ok(d, 'Golpe Divino em arma natural usa d12');
  await page.evaluate(() => document.dispatchEvent(new CustomEvent('arton:cena')));
  const fim = await ler();
  ok(fim.a.filter(w => w.nat).every(w => w.dano === '1d6+1'), 'fim da cena encerra a bênção');
};
