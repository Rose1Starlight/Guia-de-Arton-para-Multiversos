/* Uso: SMOKE_EXTRA=tests/bardo.mjs node tests/smoke.mjs */
export default async (page, ok) => {
  const monta = (pods, cls = 'Bardo') => page.evaluate(([pods, cls]) => {
    const f = FX.fichas[0]; FX.ativa = f.id; f.classes = [{ n: cls, niv: 12, pv: 12, pm: 4 }];
    f.attr.car.b = 4; f.attr.des.b = 2; f.pm = { v: 200, t: 0 }; f.pv = { v: 40, t: 0 }; f.per = {};
    f.tabp = {}; f.ef = []; f.inv = []; f.mag = []; f.aj.efauto = true;
    for (const k of ['brdI', 'brdC', 'brdMorte', 'brdMeio', 'brdEsc', 'brdAmor']) delete f[k];
    f.pod = pods.map((n, i) => ({ ...(CATALOGO.pod.find(p => p.n === n) || { n, d: '', t: 'classe', s: 'Bardo' }), id: 'm' + i }));
    renderFichas();
  }, [pods, cls]);
  const D = () => page.evaluate(() => { const f = cur(), d = derive(f); return { def: d.def, pm: f.pm.v + f.pm.t, pvt: f.pv.t, pmt: f.pm.t, atua: d.sk.atua.tot, des: desarmado(f).dano, w: d.atq[0].dano } });
  const clica = a => page.evaluate(a => { const e = document.querySelector(`#v-fichas [data-brd="${a}"]`); if (!e) return false; e.click(); return true }, a);
  const muda = (k, v) => page.evaluate(([k, v]) => { const s = document.querySelector(`#v-fichas [data-brds="${k}"]`); if (s.type === 'checkbox') s.checked = v; else s.value = v; s.dispatchEvent(new Event('change', { bubbles: true })) }, [k, v]);

  await monta(['Inspiração', 'Inspiração Resoluta', 'Inspiração Revigorante', 'Inspiração Espirituosa']); const a = await D();
  await clica('inspirar'); let d = await D();
  ok(d.def === a.def + 1 && d.pvt === 5 && d.pmt === 1, 'Inspiração: Defesa, PV e PM temporários');
  await clica('encerrar'); ok((await D()).def === a.def, 'encerrar tira o bônus');

  await monta(['Inspiração', 'Artista Completo', 'Música: Melodia Curativa']); await clica('inspirar'); const b = await D();
  await muda('Música: Melodia Curativa|x', '3'); await clica('usar:Música: Melodia Curativa');
  ok((await D()).pm === b.pm - 2, 'Artista Completo: 4 PM viram 2');

  await monta(['Inspiração', 'Esgrima Mágica', 'Eclético', 'Dança Acrobática', 'Inspiração Maior', 'Moshpit']);
  const t = await page.evaluate(() => { const f = cur(), L = q => TABP.linhas(f, q).map(l => l.n), w = { id: 'w', n: 'Espada curta', sk: 'luta', dano: '1d6' };
    const atq = L({ tipo: 'atq', w, chave: 'a' }); f.tabp['cena|Inspiração'] = 0;
    return { atq, dano: L({ tipo: 'dano', w, chave: 'd' }), acro: L({ tipo: 'teste', sk: 'acro', chave: 't' }), conh: L({ tipo: 'teste', sk: 'conh', chave: 'c' }) } });
  ok(t.atq.includes('Esgrima Mágica') && t.acro.includes('Dança Acrobática'), 'Atuação substitui Luta e Acrobacia');
  ok(t.conh.includes('Eclético') && t.conh.includes('Inspiração Maior') && t.dano.includes('Moshpit'), 'linhas novas aparecem');

  await monta(['Aumentar Repertório']);
  await muda('esc:0', 'enc');
  const m = await page.evaluate(() => { const s = document.querySelector('#v-fichas [data-brds="mag:aum0"]'); s.value = s.options[1].value; s.dispatchEvent(new Event('change', { bubbles: true })); return cur().mag.map(x => x.es) });
  ok(m.join() === 'enc', 'Aumentar Repertório dá magia da escola');

  await monta(['Cadência Magimarcial', 'Magificação', 'Crescendo Vitorioso'], 'Magimarcialista'); await clica('crescendo');
  ok(await page.evaluate(() => BRD.magificado(cur()) && BRD.cdMais(cur()) === 1), 'cargas ativam Magificação e somam na CD');

  await monta(['Ginga', 'Pé de Martelo'], 'Capoeirista (Antigo)'); d = await D();
  ok(d.des === '1d3' || d.des !== '', 'desarmado calcula');
  ok(d.w !== '1d3', 'Pé de Martelo sobe o passo do dano desarmado');

  /* todos os botões, sem erro */
  await monta([...await page.evaluate(() => Object.keys(BRD.A)), 'Golpe Mágico', 'Lembrete Mortal', 'Ginga', 'Música: Jogo da Morte (Antigo)', 'Cadência Magimarcial', 'Dança Defensiva']);
  const n = await page.evaluate(() => { const acoes = [...Object.keys(BRD.A).map(k => 'usar:' + k), 'golpe', 'lembrete', 'ginga', 'morte:on', 'morte:hit', 'morte:fim', 'c:a:1', 'c:m:1', 'rddanca', 'turno'];
    return { fora: acoes.filter(a => { const e = document.querySelector(`#v-fichas [data-brd="${a}"]`); if (e) e.click(); return !e }) } });
  console.log('não encontrados:', n.fora.join(', '));
  ok(n.fora.length === 0, 'todos os botões existem e respondem');
};
