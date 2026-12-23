export default async function (page, ok) {
  const r = await page.evaluate(async () => {
    const o = {}; const f = FX.fichas[0]; for (const k of ['des']) { try { f.atr[k] = 16 } catch (e) {} } f.per = f.per || {}; f.per.inic = Object.assign(f.per.inic || {}, { tr: true, o: 2 }); 
    const mod = derive(f).sk.inic.tot; o.mod = mod;
    if (!VT.open) document.getElementById('vttb').click(); await new Promise(r => setTimeout(r, 400));
    const a = vtNovo({ nome: 'Com ficha', char: f.id, x: 2, y: 2, pv: 10, pvm: 10 });
    const b = vtNovo({ nome: 'So imod', x: 4, y: 2, pv: 5, pvm: 5, imod: 7 });
    const c = vtNovo({ nome: 'Sem nada', x: 6, y: 2, pv: 5, pvm: 5 });
    vtIniAdd([a.id, b.id, c.id]);
    const ini0 = VT.cena.ini; ini0.on = true;
    const rs = []; for (let i = 0; i < 40; i++) { vtIniRola(); rs.push([a.ini, b.ini, c.ini]) }
    o.okA = rs.every(([x]) => x >= 1 + mod && x <= 20 + mod); o.vistoA = new Set(rs.map(x => x[0])).size > 5;
    o.okB = rs.every(([, y]) => y >= 8 && y <= 27); o.okC = rs.every(([, , z]) => z >= 1 && z <= 20);
    vtIniRolaUm(b.id); o.um = b.ini >= 8 && b.ini <= 27;
    await new Promise(r => setTimeout(r, 5200)); o.imodSync = a.imod === mod;
    vtPainel(); await new Promise(r => setTimeout(r, 400)); o.btn = document.querySelectorAll('#vtini .vtini-r').length;
    return o;
  });
  ok(r.okA && r.vistoA, `token com ficha rola d20 + Iniciativa da ficha (${r.mod >= 0 ? '+' : ''}${r.mod})`);
  ok(r.okB, 'token sem ficha usa o imod guardado (+7)'); ok(r.okC, 'token sem nada rola d20 +0'); ok(r.um, 'rolagem individual funciona');
  ok(r.imodSync, 'imod do token se atualiza com a ficha'); ok(r.btn >= 1, `botão 🎲 por cartão (${r.btn})`);
}
