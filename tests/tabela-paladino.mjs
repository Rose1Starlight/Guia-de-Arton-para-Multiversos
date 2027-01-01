/* Uso: SMOKE_EXTRA=tests/tabela-paladino.mjs node tests/smoke.mjs */
export default async (page, ok) => {
  const r = await page.evaluate(() => {
    const f = FX.fichas[0]; f.classes = [{ n: 'Paladino', niv: 10, pv: 20, pm: 3 }]; f.aj.efauto = true; f.tabp = {};
    const pega = n => ({ ...CATALOGO.pod.find(p => p.n === n) });
    const V = 'Julgamento Divino: Vindicação';
    f.pod = [pega(V), pega('Armas da Selvageria')];
    f.natural = ['Mordida', 'Pinça', 'Ferrão'].map((n, i) => ({ id: 'n' + i, n, dano: '1d6', atq: 'luta', datr: 'for', nat: true }));
    const linhas = w => TABP.linhas(f, { tipo: 'atqdano', w, chave: 'a', chaveD: 'd' });
    const D = derive(f), nat = D.atq.filter(w => w.nat), des = D.atq.find(w => w.id === 'des');
    const vind = linhas(des).find(l => l.n === V);
    /* ficha antiga: efeito lido do texto já gravado e desligado */
    const velha = { ...pega(V), ap: 1, on: false, au: [{ alvo: 'atk', v: 1, gen: 2 }] };
    f.pod = [velha]; derive(f); const antiga = linhas(des).some(l => l.n === V) && !velha.au;
    /* poder sem linha própria com bônus lido do texto */
    f.pod = [{ n: 'Teste lido', d: 'x', ap: 1, on: false, au: [{ alvo: 'atk', v: 2, gen: 2 }] }];
    const lido = linhas(des).find(l => l.n === 'Teste lido');
    /* ligado à mão: continua somado pela ficha, sem linha repetida */
    f.pod[0].on = true; const ligado = linhas(des).some(l => l.n === 'Teste lido');
    f.pod = [pega('Armas da Selvageria')];
    return {
      vind: !!vind && vind.ops.length === 3 && !vind.on, dano: !!(vind && vind.opsD && vind.opsD[2].v === '3d8'), antiga,
      lido: !!lido && !lido.on, ligado, nat: nat.every(w => linhas(w).some(l => l.n === 'Armas da Selvageria' && l.on)),
      des: linhas(des).some(l => l.n === 'Armas da Selvageria'),
    };
  });
  ok(r.vind, 'Vindicação aparece no ataque'); ok(r.dano, 'Vindicação leva o dado ao dano'); ok(r.antiga, 'ficha antiga é corrigida');
  ok(r.lido, 'bônus lido do texto vira linha desmarcada'); ok(!r.ligado, 'efeito ligado não duplica');
  ok(r.nat, 'Armas da Selvageria em toda arma natural'); ok(!r.des, 'Armas da Selvageria fora do desarmado');
  const c = await page.evaluate(() => {
    const f = FX.fichas[0]; const pega = n => ({ ...CATALOGO.pod.find(p => p.n === n) }), V = 'Julgamento Divino: Vindicação';
    f.classes = [{ n: 'Paladino', niv: 10, pv: 20, pm: 5 }]; f.ef = []; delete f.efpod; f.pod = [pega(V), pega('Pilar de Heredrimm')];
    f.tabp = { ['cena|' + V]: 1 }; f.tabn = { 'Aurora da Dor': { n: 3 } };
    const w = derive(f).atq[0];
    const A = TABP.linhas(f, { tipo: 'atq', w, chave: 'a' }).find(l => l.n === V), B = TABP.linhas(f, { tipo: 'dano', w, chave: 'd' }).find(l => l.n === V);
    const outro = A.ops[1].v === -5 && A.ops[1].pm === 0 && A.ops[1].k === 1 && B.ops[1].v === 0 && B.ops[1].k === 1;
    const d0 = derive(f).def; f.ef.forEach(e => e.on = true); const pilar = derive(f).def - d0 === 2 && f.ef.length === 2;
    document.dispatchEvent(new CustomEvent('arton:cena'));
    const fim = !Object.keys(f.tabp).length && !Object.keys(f.tabn).length && f.ef.every(e => !e.on);
    f.tabp = { ['cena|' + V]: 1 }; pcPassa('cena'); const nova = !Object.keys(f.tabp).length;
    f.pod = []; derive(f); const limpa = !f.ef.length;
    /* toda linha nova calcula sem erro */
    const ruins = [];
    f.classes = [{ n: 'Guerreiro', niv: 20, pv: 20, pm: 5 }];
    for (const n of TABP.nomes) {
      f.pod = [{ n, d: '' }]; f.tabp = {};
      for (const arma of ['Espada longa', 'Arco longo', 'Pistola', 'Clava', 'Desarmado'])
        for (const q of [{ tipo: 'atq' }, { tipo: 'dano' }, { tipo: 'teste', sk: 'inti' }])
          try { TABP.linhas(f, { ...q, chave: 'x', w: q.sk ? undefined : { id: 'x', n: arma, sk: /Arco|Pistola/.test(arma) ? 'pont' : 'luta', dano: '1d8' } }) } catch (e) { ruins.push(n + ': ' + e.message) }
    }
    return { outro, pilar, fim, nova, limpa, ruins: [...new Set(ruins)].slice(0, 5) };
  });
  ok(c.outro, 'Vindicação: outro alvo não encerra o julgamento'); ok(c.pilar, 'Pilar de Heredrimm liga e soma Defesa');
  ok(c.fim, 'Fim da cena desliga tudo'); ok(c.nova, 'Nova cena desliga tudo'); ok(c.limpa, 'sem o poder, o efeito sai');
  ok(!c.ruins.length, 'linhas calculam sem erro ' + c.ruins.join(' | '));
};
