/* Uso: SMOKE_EXTRA=tests/arma-natural.mjs node tests/smoke.mjs */
export default async (page, ok) => {
  await page.evaluate(() => {
    const f = FX.fichas[0]; FX.ativa = f.id; f.attr.for.b = 1; f.attr.des.b = 3; f.attr.int.b = 5;
    f.natural = [{ id: 'n0', n: 'Mordida', dano: '1d6', atq: 'luta', datr: 'for', nat: true }];
    renderFichas();
  });
  const ler = () => page.evaluate(() => { const w = derive(cur()).atq.find(x => x.id === 'n0'); return { atq: w.bAtq, dano: w.danoF } });
  const editar = (a, d) => page.evaluate(([a, d]) => {
    document.querySelector('#v-fichas [data-an="editar"][data-id="n0"]').click();
    document.getElementById('an-aatr').value = a; document.getElementById('an-datr').value = d;
    document.querySelector('[data-an="salvar"]').click();
  }, [a, d]);
  const antes = await ler();
  ok(antes.dano === '1d6+1', 'ficha antiga continua com Força');
  await editar('des', 'int');
  const t = await ler();
  ok(t.atq === antes.atq + 2 && t.dano === '1d6+5', 'Destreza no ataque e Inteligência no dano');
  await editar('', '');
  const n = await ler();
  ok(n.atq === antes.atq && n.dano === '1d6', 'padrão no ataque e nenhum atributo no dano');
  await editar('des', 'int');
  ok(await page.evaluate(() => { document.querySelector('#v-fichas [data-an="editar"][data-id="n0"]').click(); const r = document.getElementById('an-aatr').value + document.getElementById('an-datr').value; document.getElementById('modal').close(); return r === 'desint' }), 'a janela reabre com a escolha salva');
};
