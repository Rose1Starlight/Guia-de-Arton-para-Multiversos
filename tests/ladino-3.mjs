export default async (page, ok) => {
  const r = await page.evaluate(() => {
    const f = FX.fichas[0]; FX.ativa = f.id; f.classes = [{ n: 'Ladino', niv: 9, pv: 12, pm: 4 }]; f.mag = []; f.ef = []; f.tabp = {};
    f.pod = ['Ataque Furtivo', 'Ataque Furtivo Letal', 'Delinquente'].map((n, i) => ({ n, id: 'w' + i })); renderFichas();
    const w = derive(f).atq[0], L = TABP.linhas(f, { tipo: 'dano', w, chave: 'dano:' + w.id });
    return L.filter(l => /Furtivo|Delinquente/.test(l.n)).map(l => [l.n, l.bonus, l.passo]);
  });
  ok(r.some(l => /af$/.test(l[1])), 'Furtivo com dado extra: ' + JSON.stringify(r)); ok(r.some(l => l[0] === 'Delinquente' && l[2] === 1), 'Delinquente sobe um passo');
};
