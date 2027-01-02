/* Ataque Furtivo do Ninja no VTT: 1d a cada dois níveis; Ninjutsu baixa o dado para d4.
   Uso: SMOKE_EXTRA=tests/furtivo-ninja.mjs node tests/smoke.mjs */
export default async function (page, ok) {
  const r = await page.evaluate(async () => {
    const o = {}, w = ms => new Promise(r => setTimeout(r, ms)), f = FX.fichas[0];
    f.classes = [{ n: 'Ninja', niv: 7, pv: 12, pm: 4 }]; f.attr.des.b = 4; f.pm = { v: 20, max: 20 };
    f.inv = [{ id: 'ad', tipo: 'arma', eq: true, n: 'Adaga', atq: 'luta', dano: '1d4', critA: 19, critM: 2 }];
    f.pod = [{ id: 'a', s: 'Ninja', n: 'Ataque Furtivo', t: 'ability', on: true }];
    if (!VT.open) document.getElementById('vttb').click(); await w(500); RMOD.on = false;
    let pubs = []; window.chPublicaGrupo = ps => pubs.push(ps);
    const A = vtNovo({ nome: 'Ninja', char: f.id, x: 2, y: 2, pm: 20, pv: 10, pvm: 10 });
    const T = vtNovo({ nome: 'Guarda', x: 3, y: 2, pv: 50, pvm: 50, def: 1 });
    VT.sel = A.id;
    const txt = ps => ps.map(p => p.titulo + ' | ' + p.formula + ' | ' + p.detalhe).join(' // ');
    const rola = () => { let ps; let n = 0; do { A.cond = [{ id: 'furtivo', r: null, viu: [] }]; pubs = []; window.vtmAtaque(A, T, 1); ps = pubs.at(-1) } while (!ps.some(p => /Ataque Furtivo/.test(p.titulo)) && ++n < 60); return txt(ps) };
    o.base = /4d6/.test(rola());
    f.pod.push({ id: 'n', s: 'Ninja', n: 'Shunin: Ninjutsu', t: 'escolha', on: true });
    delete A.sfRod; o.ninjutsu = /4d4/.test(rola());
    return o });
  console.log(JSON.stringify(r));
  ok(r.base, 'Ninja 7º nível: Ataque Furtivo 4d6 no VTT');
  ok(r.ninjutsu, 'Ninja com Ninjutsu: dado d4 (4d4)');
}
