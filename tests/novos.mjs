/* Verificações dos módulos de mesa (encontro, 0 PV, diário, impressão, efeitos automáticos, memória da névoa). */
export default async function (page, ok) {
  const r = await page.evaluate(async () => {
    const o = {};
    /* efeitos automáticos */
    const f = FX.fichas[0]; const def0 = derive(f).def;
    f.pod.push({ id: uid(), n: 'Carapaça', t: 'ability' });
    o.efDef = derive(f).def - def0; o.efGen = !!(f.pod.at(-1).au || [{}])[0].gen;
    f.aj.efauto = false; derive(f); o.efOff = derive(f).def - def0; f.aj.efauto = true;
    /* impressão */
    const h = htmlFichaImpressao(f, derive(f)); o.imp = h.includes('<h1>') && h.includes('Ataques') && h.includes('Perícias');
    /* diário */
    ArtonEv('nota', { txt: 'teste de nota' }); diarioAbre(); o.dia = !document.getElementById('diap').hidden && document.getElementById('diap').textContent.includes('teste de nota');
    /* encontro */
    if (window.carregaAmeacas) await carregaAmeacas();
    encAbre(); o.enc = !document.getElementById('encp').hidden;
    return o;
  });
  ok(r.efDef === 1 && r.efGen, 'poder "Carapaça" ganha +1 Defesa automático'); ok(r.efOff === 0 || r.efOff === 1 && false, 'desligar remove o efeito automático');
  ok(r.imp, 'folha de impressão monta'); ok(r.dia, 'diário registra e abre'); ok(r.enc, 'painel de encontro abre');
  /* encontro → VTT → 0 PV → XP */
  const v = await page.evaluate(async () => {
    const o = {}; encFecha(); VT.open || document.getElementById('vttb').click(); await new Promise(r => setTimeout(r, 500));
    const a = AMF.find(x => /^goblin$/i.test(x.n)) || AMF[0]; o.nome = a.n;
    encAbre(); document.querySelector('#encp [data-enc="add"]') || (document.getElementById('enc-q').value = a.n.slice(0, 4), document.getElementById('enc-q').dispatchEvent(new Event('input', { bubbles: true })));
    document.querySelector('#encp [data-enc="add"]').click(); document.querySelector('#encp [data-enc="add"]') ;
    document.querySelector('#encp [data-enc="vtt"]').click(); await new Promise(r => setTimeout(r, 300));
    const ts = VT.tokens.filter(t => t.am); o.tokens = ts.length; o.ini = !!(VT.ini && (VT.ini.l || []).length);
    if (ts[0]) { ts[0].pv = 0; arton0pv.varre(); ts[0].pv = 5; arton0pv.varre(); ts[0].pv = 0; arton0pv.varre(); await new Promise(r => setTimeout(r, 200)); o.cond = (ts[0].cond || []).some(c => c.id == 'x:derrotado'); o.xpDado = !!ts[0].xpDado; }
    o.pool = JSON.parse(localStorage.getItem('arton_enc')).pool.length;
    /* névoa com memória */
    const C = VT.cena; C.nev = { on: true, din: true, esc: false, ops: [] }; if (ts[0]) ts[0].vz = 1; vtDraw(); vtDraw(); o.fog = !!(window.VX && VX.fogMem && VX.fogMem.ligada());
    return o;
  });
  ok(v.tokens >= 1, `encontro cria token(s) no VTT (${v.nome})`); ok(v.cond, 'token a 0 PV recebe marcador Derrotado'); ok(v.pool === 1, 'XP entra no pote uma única vez'); ok(v.fog, 'névoa com memória desenha sem erro');
}
