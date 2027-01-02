/* Voo, nado e camuflagem no VTT + Oceano e Divinauta do Cosmólogo.
   SMOKE_EXTRA=tests/vtt-movimento-camuflagem.mjs node tests/smoke.mjs */
export default async (page, ok) => {
  const r = await page.evaluate(async () => {
    const o = {}, esp = ms => new Promise(r => setTimeout(r, ms)); window.confirm = () => true;
    const f = FX.fichas[0], P = n => ({ id: uid(), s: 'Cosmólogo', n, t: 'ability', on: true, d: '', c: 0, e: '' });
    window.dR = () => window.__d.length ? window.__d.shift() : 1; window.__d = [];
    f.classes = [{ n: 'Cosmólogo', niv: 13, pv: 3, pm: 4 }]; f.pod = ['Oráculo Divino', 'Divinauta'].map(P); f.desl = 9;
    renderFichas();
    const clica = t => { renderFichas(); const x = [...document.querySelectorAll('#v-fichas [data-cos],#v-fichas [data-mr]')].find(b => b.textContent.includes(t)); if (x) x.click(); return !!x };
    /* Oceano comum: nado = deslocamento, camuflagem leve */
    window.__d = [12, 3, 9, 5]; clica('Rolar as cartas'); renderFichas();
    let E = derive(f).E; o.oc = { nat: E.natdesl, cl: E.camufl, cs: E.camufs || 0 };
    /* Oceano aprimorada (duas vezes o 12): camuflagem total submerso */
    f.cosm.dados = [{ v: 12, x: false }, { v: 12, x: false }, { v: 3, x: false }, { v: 9, x: false }]; f.cosm.mao = [12, 3, 9]; save();
    E = derive(f).E; o.ap = { cs: E.camufs || 0 };
    /* Divinauta: voo só com o botão ligado */
    o.voo0 = derive(f).E.deslv || 0; clica('fora de Arton'); o.voo1 = derive(f).E.deslv || 0; o.frio = derive(f).E['rd:frio'];
    if (!VT.open) document.getElementById('vttb').click(); await esp(300);
    const a = vtNovo({ nome: 'Cosmo', char: f.id, x: 2, y: 2, pv: 10, pvm: 40 }), al = vtNovo({ nome: 'Alvo', x: 4, y: 2, pv: 30, pvm: 40, desl: 9 });
    vtSync(); await esp(200);
    o.tok = { v: a.deslV, n: a.deslN, d: a.desl };
    o.mAnda = VX.deslModo(a);
    VX.poeCond(a, 'voando'); o.mVoo = VX.deslModo(a);
    VX.tiraCond(a, 'voando'); VX.poeCond(a, 'nadando'); o.mNado = VX.deslModo(a);
    VX.poeCond(al, 'nadando'); o.mNado2 = VX.deslModo(al);
    VX.tiraCond(al, 'nadando'); VX.poeCond(al, 'voando'); o.mSemVoo = VX.deslModo(al);
    VX.tiraCond(al, 'voando');
    /* lento corta voo e nado pela metade */
    VX.poeCond(a, 'lento'); vtSync(); await esp(100); o.lento = { v: a.deslV, n: a.deslN }; VX.tiraCond(a, 'lento'); VX.tiraCond(a, 'nadando');
    /* camuflagem: marcadores e ficha */
    const atacante = vtNovo({ nome: 'Atq', x: 1, y: 5 }), w = { id: 'x', sk: 'luta' };
    VX.poeCond(al, 'camufleve'); o.cLeve = VX.camuf(al); VX.tiraCond(al, 'camufleve');
    VX.poeCond(al, 'camuftotal'); o.cTot = VX.camuf(al); VX.tiraCond(al, 'camuftotal');
    o.cOc = VX.camuf(a); VX.poeCond(a, 'nadando'); o.cOcSub = VX.camuf(a); VX.tiraCond(a, 'nadando');
    const r0 = Math.random;
    VX.poeCond(al, 'camufleve'); Math.random = () => 0.05; o.errou = VX.furt.antes(atacante, al, w).falha;
    Math.random = () => 0.95; o.passou = VX.furt.antes(atacante, al, w).falha;
    Math.random = () => 0.25; o.leve3 = VX.furt.antes(atacante, al, w).falha;   // d10 = 3: leve passa
    const fa = FX.fichas[1] || null;
    Math.random = r0; VX.tiraCond(al, 'camufleve');
    VX.poeCond(al, 'camuftotal'); Math.random = () => 0.45; o.tot5 = VX.furt.antes(atacante, al, w).falha; Math.random = r0; VX.tiraCond(al, 'camuftotal');
    /* token de ameaça lê voo e natação do bestiário */
    o.ds = [/voo\s*(\d+)/i.exec('9m (6q), voo 15m (10q)')[1]];
    return o });
  ok(r.oc.nat == 1 && r.oc.cl == 1 && r.oc.cs == 0, 'Oceano: natação = deslocamento e camuflagem leve');
  ok(r.ap.cs == 1, 'Oceano aprimorada: camuflagem total submerso');
  ok(r.voo0 == 0 && r.voo1 == 18 && r.frio == 999, 'Divinauta: voo 18 m e imunidade a frio só com o botão ligado');
  ok(r.tok.v == 18 && r.tok.n == 9, `token lê voo e nado da ficha (${r.tok.v}/${r.tok.n})`);
  ok(r.mAnda.v == 9 && r.mVoo.v == 18 && r.mVoo.r == 'em voo', 'régua: andar 9 m, voar 18 m');
  ok(r.mNado.v == 9 && r.mNado2.v == 4.5, 'régua: nado do Oceano 9 m; sem natação própria, metade (4,5 m)');
  ok(r.mSemVoo.v == 9, 'Voando sem deslocamento de voo não muda a régua');
  ok(r.lento.v == 9 && r.lento.n == 4.5, `lento corta voo e nado (${r.lento.v}/${r.lento.n})`);
  ok(r.cLeve.ch == 2 && r.cTot.ch == 5, 'camuflagem por marcador: leve 20%, total 50%');
  ok(r.cOc.ch == 2 && r.cOcSub.ch == 5, 'Oceano aprimorada no token: leve, e total com o marcador Nadando');
  ok(r.errou === true && r.passou === false && r.leve3 === false, 'camuflagem leve: 1d10 de 1–2 erra, 3+ passa');
  ok(r.tot5 === true, 'camuflagem total: 1d10 = 5 erra');
};
