export default async (page, ok) => {
  const r = await page.evaluate(() => {
    const f = FX.fichas[0]; FX.ativa = f.id; f.classes = [{ n: 'Clérigo', niv: 12, pv: 16, pm: 5 }]; f.pm = { v: 300, t: 0 }; f.tabp = {}; f.ef = [];
    f.pod = Object.values(CLG.A).map(a => a[0]).concat('Erudição', 'Estudante Diligente', 'Acelerar Sacrário').filter((n, i, L) => L.indexOf(n) === i).map((n, i) => ({ ...(CATALOGO.pod.find(p => p.n === n) || { n }), n, id: 'c' + i })); renderFichas();
    const nomes = [...document.querySelectorAll('#v-fichas [data-clg]')].map(b => b.dataset.clg);
    for (const n of nomes) document.querySelector(`#v-fichas [data-clg="${n}"]`)?.click();
    const e = document.querySelector('#v-fichas [data-clge]'); let pm = null;
    if (e && e.options.length > 1) { const a = derive(f).pmMax; e.value = e.options[1].value; e.dispatchEvent(new Event('change', { bubbles: true })); pm = derive(f).pmMax - a; }
    return { nomes, pm };
  });
  ok(r.nomes.length === 34, 'botões: ' + r.nomes.length);
  ok(r.pm === -2, 'Estudante Diligente: -2 PM (' + r.pm + ')');
};
