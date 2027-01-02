export default async (page)=>{
 const r=await page.evaluate(()=>{
  const f=FX.fichas[0];f.pm.v=10;f.pm.t=0;
  const m=CAT().mag.find(x=>(x.ap||[]).length&&x.c>0)||CAT().mag[0];
  f.inv=[{id:'p1',n:'Poção de '+m.n,k:'fab|pocao|'+m.n,q:2,apl:m.ap&&m.ap[0]?[{t:String(m.ap[0]).trim(),n:1}]:[]},
         {id:'p2',n:'Pergaminho de '+m.n,q:1},{id:'p3',n:'Pergaminho de Nada Existe',q:1}];
  const A=PP.acha(f.inv[0]),B=PP.acha(f.inv[1]),C=PP.acha(f.inv[2]);
  PP.usar(f,f.inv[0]);
  const d=document.getElementById('magjan'),aberta=!!(d&&d.open),txt=d?d.textContent:'';
  document.getElementById('mj-ok').click();
  const pmDepois=f.pm.v,q=f.inv.find(x=>x.id=='p1').q;
  PP.usar(f,f.inv.find(x=>x.id=='p2'));
  const d2=document.getElementById('magjan');if(d2.open)d2.close();     /* cancelar não gasta */
  return {a:!!A&&A.tipo,b:!!B&&B.tipo,c:C,ap:A&&Object.keys(A.ap).length,aberta,livre:/não gasta PM/.test(txt),pmDepois,q,p2:f.inv.some(x=>x.id=='p2')}});
 if(!r.a||r.a!='pocao'||r.b!='perg'||r.c)throw new Error('pergpoc reconhecimento: '+JSON.stringify(r));
 if(!r.aberta||!r.livre)throw new Error('pergpoc janela: '+JSON.stringify(r));
 if(r.pmDepois!==10||r.q!==1||!r.p2)throw new Error('pergpoc consumo/PM: '+JSON.stringify(r));
};
