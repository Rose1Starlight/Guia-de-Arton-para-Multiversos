export default async function (page, ok) {
  const r = await page.evaluate(async () => {
    const o = {}, w = ms => new Promise(r => setTimeout(r, ms)); const f = FX.fichas[0];
    f.attr.con.b = 0; f.inv = [{ id: 'ar', tipo: 'arma', eq: true, n: 'Arco curto', atq: 'pont', dano: '1d6', critA: 20, critM: 3 }, { id: 'fl', tipo: 'item', n: 'Flechas (20)', c: 'Munições', q: 1, esp: 1 }];
    if (!VT.open) document.getElementById('vttb').click(); await w(600); RMOD.on = false;
    let pubs = []; window.chPublicaGrupo = ps => pubs.push(...ps);
    const chat = []; const c0 = VX.chat; VX.chat = (...a) => { chat.push(a.join(' | ')); return c0(...a) };
    const A = vtNovo({ nome: 'Arqueira', char: f.id, x: 2, y: 2, pv: 20, pvm: 30 });
    const T = vtNovo({ nome: 'Alvo', x: 3, y: 2, pv: 40, pvm: 40, def: 1 });
    await w(1800);
    f.classes = [{ n: 'Ladino', niv: 5, pv: 12, pm: 4 }]; vtSync(); vtAplica('pvt', 0, A.id); vtAplica('pv', A.pvm, A.id); delete A.cond; arton0pv.varre();
    o.pvFicha = A.pvm >= 20;
    /* munição */
    VT.sel = A.id; window.vtmAtaque(A, T, 1); const it = f.inv.find(i => i.id == 'fl'); o.mun = it && it.mun === 19;
    it.q = 2; armMunicao.gasta(f, { id: 'ar' }); o.munPacote = it.mun === 38 && it.q === 2;
    it.mun = 1; it.q = 1; it.munQ = 1; armMunicao.gasta(f, { id: 'ar' }); o.acabou = !f.inv.some(i => i.id == 'fl');
    o.semMun = /sem flechas/.test(armMunicao.gasta(f, { id: 'ar' }));
    /* 0 PV, cura e morte */
    vtmPvMuda(A.id, A.pv + 5, 'dano'); await w(300); const tem = id => (A.cond || []).some(c => c.id == id);
    o.caiu = tem('inconsciente') && tem('sangrando');
    vtmPvMuda(A.id, 1, 'cura'); await w(1800); o.curaEstabiliza = !tem('sangrando') && tem('inconsciente');
    vtmPvMuda(A.id, 200, 'dano'); await w(1800); o.morte = tem('x:morto');
    vtmPvMuda(A.id, 500, 'cura'); await w(1800); o.voltou = !tem('x:morto') && !tem('inconsciente');
    /* sangramento */
    let passou = 0, perdeu = 0;
    for (let i = 0; i < 80; i++) { delete T.cond; T.pv = 40; arton0pv.varre(); T.cond = [{ id: 'sangrando', r: null }]; acSangra(T); if (!(T.cond || []).length) { passou++; if (T.pv != 40) perdeu = -999 } else if (T.pv < 40) perdeu++ }
    o.sangra = passou > 5 && perdeu > 20 && passou + perdeu === 80;
    /* menu */
    T.cond = [{ id: 'sangrando', r: null }, { id: 'chamas', r: null }]; const M = acItens(T, A);
    o.menu = M.length === 3; M[0].fn(); o.apagou = !(T.cond || []).some(c => c.id == 'chamas');
    /* manobra */
    delete T.cond; acManobra(T, 'derrubar'); acManobra(T, 'fintar'); o.manobra = T.cond.map(c => c.id).join() === 'caido,desprevenido' && T.cond[1].r === 1;
    /* área com RD */
    f.rd = { v: 5 }; vtAplica('pvt', 0, A.id); vtAplica('pv', A.pvm, A.id); delete A.cond; delete A.efx;
    const rd = vtmRD(A.id, { tp: 'fogo' }).tot; VT.cena.tpl = [{ id: 'a', t: 'circ', a: { x: 2.5, y: 2.5 }, b: { x: 2.9, y: 2.5 }, cor: '#ff0000' }];
    VX.abreArea('a'); const j = document.getElementById('vxw-area'); j.querySelector('#vxdx').value = '12'; j.querySelector('#vxrs').value = ''; o.check = !!j.querySelector('#vxrd');
    const antes = A.pv; j.querySelector('[data-vxap]').click(); o.areaRD = rd >= 5 && antes - A.pv === 12 - rd;
    /* poderes */
    f.pod = [{ id: 'v', n: 'Vitalidade', t: 'geral' }]; f.aj = f.aj || {}; f.aj.efauto = false; const pv0 = derive(f).pvMax; f.aj.efauto = true; o.poder = derive(f).pvMax - pv0 === derive(f).nivel;
    return o;
  });
  for (const k in r) ok(r[k], k);
}
