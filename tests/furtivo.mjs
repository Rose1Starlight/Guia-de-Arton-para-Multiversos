export default async function (page, ok) {
  const r = await page.evaluate(async () => {
    const o = {}, w = ms => new Promise(r => setTimeout(r, ms)); const f = FX.fichas[0];
    f.classes = [{ n: 'Ladino', niv: 5, pv: 12, pm: 4 }]; f.attr.des.b = 4; f.attr.int.b = 2; f.per.furt = { tr: true };
    f.pm = { v: 20, max: 20 }; f.inv = [{ id: 'ad', tipo: 'arma', eq: true, n: 'Adaga', atq: 'luta', dano: '1d4', critA: 19, critM: 2 }]; f.pod = [{ id: 's', n: 'Sombra', t: 'classe' }, { id: 'a', n: 'Assassinar', t: 'classe' }, { id: 'e', n: 'Emboscar', t: 'classe' }];
    if (!VT.open) document.getElementById('vttb').click(); await w(500); RMOD.on = false;
    let pubs = []; window.chPublicaGrupo = ps => pubs.push(ps);
    const A = vtNovo({ nome: 'Ladina', char: f.id, x: 2, y: 2, pm: 20, pv: 10, pvm: 10 });
    const T = vtNovo({ nome: 'Guarda', x: 3, y: 2, pv: 50, pvm: 50, def: 1 });
    VT.sel = A.id;
    const ataca = () => { pubs = []; window.vtmAtaque(A, T, 1); return pubs.at(-1) };
    const txt = ps => ps.map(p => p.titulo + ' | ' + p.formula + ' | ' + p.detalhe).join(' // ');
    let s = txt(ataca()); o.semFurto = !/Ataque Furtivo/.test(s);
    A.cond = [{ id: 'furtivo', r: null, viu: [] }]; let ps = ataca(); while (!ps.some(p => /Ataque Furtivo/.test(p.titulo))) { A.cond = [{ id: 'furtivo', r: null, viu: [] }]; ps = ataca() }
    s = txt(ps); o.furto = /3d6/.test(s) && /desprevenido/.test(s); o.revelou = !(A.cond || []).some(c => c.id == 'furtivo');
    o.soma = ps.at(-1).ac && ps.at(-1).ac.v === ps.slice(1).reduce((a, p) => a + +p.total, 0);
    A.cond = [{ id: 'furtivo', r: null, viu: [T.id] }]; o.viu = !/Ataque Furtivo:/.test(txt(ataca()));
    /* flanqueio */
    const B = vtNovo({ nome: 'Aliado', x: 4, y: 2, owner: 'u', pv: 5, pvm: 5 }); delete A.cond; VT.sel = A.id;
    let n = 0; do { ps = ataca() } while (!ps.some(p => /Ataque Furtivo/.test(p.titulo)) && ++n < 40); o.flanco = /flanqueando com Aliado/.test(txt(ps));
    vtIniAdd([A.id, T.id]); do { ps = ataca() } while (ps.length < 2); o.rod1 = /Ataque Furtivo/.test(txt(ps)); do { ps = ataca() } while (ps.length < 2); o.umaVez = /já usado/.test(txt(ps));
    VT.tokens.splice(VT.tokens.indexOf(B), 1); delete A.sfRod;
    const pm0 = A.pm = A.pm, it = VX.furt.itens(T, A).map(x => x.tx); o.menu = it.some(x => /Assassinar/.test(x));
    VX.furt.itens(T, A).find(x => /Assassinar/.test(x.tx)).fn(); o.pm = A.pm === pm0 - 3;
    T.cond = [{ id: 'desprevenido', r: null }]; do { ps = ataca() } while (ps.length < 2); o.dobro = /6d6/.test(txt(ps)) && !A.assas; delete T.cond;
    VT.sel = A.id; VX.furt.abre(A); await w(1500);
    const j = document.getElementById('vxw-furt'); o.janela = !!j && /Sombra/.test(j.textContent);
    pubs = []; j.querySelector('[data-fu]').click(); o.escondeu = (A.cond || []).some(c => c.id == 'furtivo' && Array.isArray(c.viu)); o.chat = txt(pubs.at(-1));
    /* alvo furtivo: camuflagem */
    delete A.cond; T.cond = [{ id: 'furtivo', r: null, viu: [] }]; let er = 0; for (let i = 0; i < 200; i++) if (/ERROU/.test(txt(ataca()))) er++; o.camu = er;
    return o;
  });
  for (const k of ['semFurto','furto','revelou','soma','viu','flanco','rod1','umaVez','menu','pm','dobro','janela','escondeu']) ok(r[k], k);
  ok(r.camu > 70 && r.camu < 140, 'camuflagem ~50%: ' + r.camu);
}
