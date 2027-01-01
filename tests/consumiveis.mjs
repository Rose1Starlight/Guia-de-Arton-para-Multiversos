export default async (page)=>{
 const r=await page.evaluate(()=>{const f=FX.fichas[0];f.consumo=[];f.pm.t=0;const a=derive(f).sk.fort.tot;
  f.inv=[{id:'c1',n:'Cozido de pimenta',q:1},{id:'c2',n:'Gorad quente',q:2}];
  CONS.usar(f,'c1');CONS.usar(f,'c2');
  const faltam=Object.keys(CONS.L).filter(n=>!ITEMS.some(i=>i.n===n));
  return [derive(f).sk.fort.tot-a,f.pm.t,f.inv.length,f.inv[0].q,faltam.join()]});
 if(String(r)!=='1,2,1,1,')throw new Error('consumiveis: '+JSON.stringify(r));
};
