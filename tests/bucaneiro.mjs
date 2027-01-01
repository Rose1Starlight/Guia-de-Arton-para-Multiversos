/* Uso: SMOKE_EXTRA=tests/bucaneiro.mjs node tests/smoke.mjs */
export default async (page, ok) => {
  const r = await page.evaluate(() => {
    const f = FX.fichas[0]; FX.ativa = f.id; f.classes = [{ n: 'Bucaneiro', niv: 12, pv: 16, pm: 3 }];
    f.attr.car.b = 4; f.pm = { v: 200, t: 0 }; f.tabp = {}; f.ef = []; f.inv = []; f.mag = []; f.aj.efauto = true;
    const poe = L => { f.pod = L.map((n, i) => ({ ...CATALOGO.pod.find(p => p.n === n), id: 'm' + i })); renderFichas(); };
    poe([]); const d0 = derive(f).def;
    poe(['Insolência', 'Esquiva Sagaz']); const d1 = derive(f).def - d0;
    const todos = CATALOGO.pod.filter(p => p.s === 'Bucaneiro' || p.s === 'Duelista').map(p => p.n); poe([...new Set(todos)]);
    const w = { id: 'w', n: 'Espada curta', sk: 'luta', dano: '1d6' }, linhas = TABP.linhas(f, { tipo: 'atqdano', w, chave: 'a', chaveD: 'd' }).map(l => l.n);
    let botoes = 0; const p0 = window.prompt, c0 = window.confirm; window.prompt = () => '100'; window.confirm = () => true;
    for (const b of [...document.querySelectorAll('#v-fichas [data-buc]')].map(x => x.dataset.buc)) { const e = document.querySelector(`#v-fichas [data-buc="${b}"]`); if (e) { e.click(); botoes++; } }
    window.prompt = p0; window.confirm = c0;
    return { d1, linhas, botoes, mag: f.mag.map(m => m.n), re: (() => { logRoll('Teste', '1d20+5', '', 10); f.pm.v = 200; BUC.ACOES.find(a => a[0] === 'Sorte do Louco')[2](f); return ROLLS[0].titulo; })() };
  });
  ok(r.d1 === 7, 'Insolência +4 e Esquiva Sagaz +3 na Defesa: ' + r.d1);
  ok(['Panache', 'Remise', 'Passo das Ondas', 'Golpe Humilhante'].every(n => r.linhas.includes(n)), 'linhas novas na tabela');
  ok(r.botoes > 15, 'botões respondem: ' + r.botoes);
  ok(r.mag.includes('Amedrontar') && r.mag.includes('Enfeitiçar'), 'magias ensinadas: ' + r.mag);
  ok(r.re.includes('Sorte do Louco'), 'rerrolagem');
};
