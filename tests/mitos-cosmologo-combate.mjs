/* Cosmólogo no combate do VTT: Lin-Wu, Thyatis, Lena, Sszzaas, Guerreiro Estelar e fim da cena.
   Roda junto do smoke: SMOKE_EXTRA=tests/mitos-cosmologo-combate.mjs node tests/smoke.mjs */
export default async (page, ok) => {
  const r = await page.evaluate(async () => {
    const o = {}, esp = ms => new Promise(r => setTimeout(r, ms)); window.confirm = () => true;
    const f = FX.fichas[0], P = n => ({ id: uid(), s: 'Cosmólogo', n, t: 'ability', on: true, d: '', c: 0, e: '' });
    window.dR = () => window.__d.length ? window.__d.shift() : 1; window.__d = [];
    f.attr.int.b = 3; f.attr.for.b = 1; f.attr.des.b = 2; f.attr.sab.b = 2; f.attr.con.b = 2;
    f.classes = [{ n: 'Cosmólogo', niv: 5, pv: 3, pm: 4 }]; f.pod = ['Oráculo Divino', 'Guerreiro Estelar', 'Afortunado'].map(P);
    f.pm.v = 30; f.pv.v = derive(f).pvMax; renderFichas(); window.__d = [7, 8, 14];
    const clica = t => { renderFichas(); const x = [...document.querySelectorAll('#v-fichas [data-cos],#v-fichas [data-mr]')].find(b => b.textContent.includes(t)); if (x) x.click(); return !!x };
    clica('Rolar as cartas'); f.cosm.mao = [7, 8, 14, 18]; save(); renderFichas();
    if (!VT.open) document.getElementById('vttb').click(); await esp(300);
    const a = vtNovo({ nome: 'Cosmo', char: f.id, x: 2, y: 2, pv: 10, pvm: 40, pm: 10, pmm: 30 });
    const al = vtNovo({ nome: 'Alvo', x: 4, y: 2, pv: 30, pvm: 40 }), am = vtNovo({ nome: 'Aliado', x: 6, y: 2, pv: 5, pvm: 40 });
    window.__d = [6, 4]; vtIniAdd([a.id, al.id, am.id]); await esp(200);   // o ＋ liga a iniciativa: Lin-Wu vale já aqui
    const I = VT.cena.ini; o.pvt = a.pvt; o.pmt = a.pmt; o.lwV = a.lwV; o.lwM = a.lwM; o.pv0 = a.pv;
    I.on = false; I.t = a.id; vtAcao('ini-abrir'); await esp(200); o.pvt1 = a.pvt;
    window.__d = [9, 6]; vtIniTurno(1); vtIniTurno(1); vtIniTurno(1); await esp(200); o.pvt2 = a.pvt; o.pv = a.pv;
    VT.sel = am.id; window.__d = [15, 5, 3, 2, 2]; const p0 = am.pv; clica('curar (2 PM)'); await esp(200); o.lena = am.pv - p0;
    VT.sel = al.id; window.__d = [7]; const q0 = al.pv; clica('rolar veneno'); await esp(200); o.ssz = q0 - al.pv;
    const b0 = derive(f).atq[0].bAtq; clica('Int no ataque (movimento)'); o.est = derive(f).atq[0].bAtq - b0;
    a.pvt = 2; a.pmt = 3; o.pvtAntes = a.pvt;   // Lin-Wu já gastou parte dos temporários na cena
    f.cosm.um = { glo: 1, rag: 1 }; I.on = true; vtAcao('ini-abrir'); await esp(200); o.lwC = a.lwC || 0; o.um = Object.keys(f.cosm.um).length;
    o.pvtFim = a.pvt; o.pmtFim = a.pmt; o.lwVfim = a.lwV || 0;
    /* quem entra com a iniciativa já ligada: começa o combate (Lin-Wu) e, se fica com a vez, cura com Thyatis já */
    I.on = false; I.l = []; I.t = null; delete a.lwC; a.pvt = 0; a.pmt = 0; a.pv = 10;
    vtIniAdd([al.id]); await esp(100); window.__d = [5, 2]; const pvA = a.pv; vtIniAdd([a.id]); await esp(200);
    o.tarde = { pvt: a.pvt, pmt: a.pmt, pv: a.pv - pvA, vez: I.t == al.id };
    /* Lena aprimorada: PM extras viram mais 1d8+1 cada */
    f.cosm.mao = [7, 8, 14, 18]; f.cosm.dados = [{ v: 7, x: false }, { v: 7, x: false }, { v: 14, x: false }]; f.pm.v = 30; f.pm.t = 0; save(); renderFichas();
    o.lenaUp = await (async () => { VT.sel = am.id; am.pv = 5; window.prompt = () => '2';
      window.__d = [20, 5, 3, 1, 8, 6, 4]; const p0 = f.pm.v, v0 = am.pv; clica('curar (2 PM)'); await esp(250);
      return { pm: p0 - f.pm.v, pv: am.pv - v0 } })();
    return o });
  ok(r.pvt == 6 && r.pmt == 4, `Lin-Wu: PV e PM temporários ao ligar a iniciativa pelo ＋ (${r.pvt}/${r.pmt})`);
  ok(r.lwV == 6 && r.lwM == 4, 'Lin-Wu guarda no token o que deu');
  ok(r.pvt1 == 6, 'ligar de novo pelo ⚔️ não repete o Lin-Wu');
  ok(r.pvt2 == 6, 'Lin-Wu não repete na mesma cena');
  ok(r.pv == 20, `Thyatis cura 5 PV em cada turno do portador (PV ${r.pv})`);
  ok(r.lena == 6, `Lena cura o token selecionado (+${r.lena})`);
  ok(r.ssz == 7, `Sszzaas tira os PV do alvo (−${r.ssz})`);
  ok(r.est == 2, `Guerreiro Estelar soma Int − For na arma que usa For (+${r.est})`);
  ok(r.lwC == 0 && r.um == 0, 'fim da cena limpa Lin-Wu e os botões de próximo ataque');
  ok(r.pvtAntes == 2 && r.pvtFim == 0 && r.pmtFim == 0 && r.lwVfim == 0, `fim da cena tira o que sobrou dos PV e PM temporários do Lin-Wu (${r.pvtFim}/${r.pmtFim})`);
  ok(r.tarde.pvt == 5 && r.tarde.pmt == 2, `quem entra depois da iniciativa ligada recebe o Lin-Wu (${r.tarde.pvt}/${r.tarde.pmt})`);
  ok(r.tarde.pv == 0 && r.tarde.vez === true, 'quem entra sem ficar com a vez espera o próprio turno (Thyatis)');
  ok(r.lenaUp.pm == 4 && r.lenaUp.pv > 0, `Lena aprimorada: 2 PM + 2 extras (${r.lenaUp.pm} PM, +${r.lenaUp.pv} PV)`);
};
