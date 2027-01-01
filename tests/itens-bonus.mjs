export default async (page)=>{
 const r=await page.evaluate(()=>{const f=FX.fichas[0];f.inv=[];const a=derive(f).sk.atua.tot;
  f.inv=[{id:'i1',n:'Camisa bufante',q:1,veste:true},{id:'i2',n:'Ocarina da melodia distante',q:1,veste:true}];
  return [derive(f).sk.atua.tot-a,Object.keys(ITB.B).filter(n=>!ITEMS.some(i=>i.n===n)).join()]});
 if(String(r)!=='2,')throw new Error('itens-bonus: '+JSON.stringify(r));
};
