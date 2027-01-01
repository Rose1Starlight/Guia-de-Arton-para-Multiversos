export default async (page, ok) => {
  const r = await page.evaluate(() => {
    const f = FX.fichas[0]; FX.ativa = f.id; f.classes = [{ n: 'Clérigo', niv: 12, pv: 16, pm: 5 }]; f.pm = { v: 300, t: 0 }; f.tabp = {}; f.ef = [];
    f.pod = Object.values(CLG.A).map(a => a[0]).concat('Erudição').map((n, i) => ({ ...(CATALOGO.pod.find(p => p.n === n) || { n }), n, id: 'c' + i })); renderFichas();
    const nomes = [...document.querySelectorAll('#v-fichas [data-clg]')].map(b => b.dataset.clg);
    for (const n of nomes) document.querySelector(`#v-fichas [data-clg="${n}"]`)?.click();
    return nomes;
  });
  ok(r.length === 13, "botões: " + r.length + " " + r.join("; "));
};
