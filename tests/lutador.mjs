/* Uso: SMOKE_EXTRA=tests/lutador.mjs node tests/smoke.mjs */
export default async (page, ok) => {
  const r = await page.evaluate(() => {
    const f = FX.fichas[0]; FX.ativa = f.id; f.classes = [{ n: 'Lutador', niv: 13, pv: 20, pm: 3 }];
    f.attr.for.b = 4; f.attr.con.b = 3; f.attr.sab.b = 2; f.pm.v = 60; f.tabp = {}; f.ef = []; f.mag = []; f.natural = []; f.inv = []; f.desarm = undefined; f.tam = 'med';
    const P = n => n.map((x, i) => ({ ...CATALOGO.pod.find(p => p.n === x && (p.s === 'Lutador' || p.s === 'Atleta')), id: 'l' + i }));
    const o = {}, des = () => derive(f).atq.find(w => w.id === 'des');
    f.pod = []; const b = derive(f);
    f.pod = P(['Briga']); o.briga = des().dano === '2d6'; f.tam = 'gra'; o.tamanho = des().dano !== '2d6'; f.tam = 'med';
    f.pod = P(['Briga', 'Sarado', 'Braços Calejados']); const D = derive(f); o.sarado = D.pvMax - b.pvMax === D.atr.for; o.bracos = D.def - b.def === D.atr.for;
    const nomes = CATALOGO.pod.filter(p => p.s === 'Lutador').map(p => p.n);
    f.pod = P(nomes); renderFichas();
    const L = tipo => TABP.linhas(f, { tipo, w: des(), chave: tipo + ':des' }).map(l => l.n);
    o.ataque = ['Cabeçada', 'Golpe Baixo', 'Rasteira', 'Combinação: Quebra-guarda', 'Caminho Suave'].every(n => L('atq').includes(n));
    o.dano = ['Trincado', 'Combinação: Boca do Estômago'].every(n => L('dano').includes(n));
    o.botoes = document.querySelectorAll('#v-fichas [data-lut]').length >= 10;
    LUT.acertou(f, 'Um-Dois'); LUT.acertou(f, 'Um-Dois'); LUT.acertou(f, 'Quebra-guarda'); o.combo = LUT.combo(f) === 4;
    const d0 = derive(f).def; LUT.usar(f, 'Dança Marcial'); o.danca = derive(f).def === d0 + 4;
    nomes.forEach(n => LUT.usar(f, n));
    TABP.fimCena(f); o.fim = LUT.combo(f) === 0;
    return o;
  });
  for (const [k, v] of Object.entries(r)) ok(v, 'lutador: ' + k);
};
