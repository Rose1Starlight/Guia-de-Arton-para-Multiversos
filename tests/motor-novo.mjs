/* Motor novo: dados extras de dano (XD), RD/mundano, resistência condicional (resc:*) e Aumento de Atributo (AUA) */
export default async (page,ok)=>{
 const r=await page.evaluate(()=>{
  const f=FX.fichas[0],P=(n,s='Cosmólogo',t='ability')=>({id:uid(),s,n,t,on:true,d:'',c:0,e:''}),o={};
  const dados=(...v)=>{window.__d=[...v]};window.dR=n=>window.__d.length?window.__d.shift():1;
  const clica=t=>{renderFichas();const b=[...document.querySelectorAll('#v-fichas [data-cos]')].find(b=>b.textContent.includes(t));if(b)b.click();return !!b};
  f.classes=[{n:'Cosmólogo',niv:5,pv:3,pm:4}];f.ef=[];f.cosm=null;f.prof=f.prof||{arm:[],armas:[]};
  /* --- Aumento de Atributo --- */
  f.pod=[];const a0=derive(f).atr;
  const A=()=>P('Aumento de Atributo','Cosmólogo','classe');
  const a1=A(),a2=A(),a3=A();f.pod=[a1,a2,a3];
  o.semEscolha=derive(f).atr.for-a0.for;
  a1.atr='for';a1.pat='1';o.um=derive(f).atr.for-a0.for;
  a2.atr='for';a2.pat='1';o.dupMesmoPat=derive(f).atr.for-a0.for;          /* mesmo atributo e patamar: não soma de novo */
  a2.pat='2';o.outroPat=derive(f).atr.for-a0.for;                        /* outro patamar: soma */
  a3.atr='des';a3.pat='2';o.des=derive(f).atr.des-a0.des;
    a3.on=false;o.desOff=derive(f).atr.des-a0.des;a3.on=true;window.__ids=[a1.id];
  /* --- Kallyadranoch (4): RD/mundano e resistência contra magia/medo; Azgher (2): +1d8 luz em todo ataque --- */
  f.pod=['Oráculo Divino'].map(n=>P(n));f.cosm=null;dados(4,2,1);renderFichas();clica('Rolar as cartas');
  const D=derive(f);o.mundano=D.rdt.mundano;o.magia=D.resc.magia;o.medo=D.resc.medo;
  const w=D.atq[0];o.xd=(w.xd||[]).map(x=>x.d+' '+x.t).join(',');o.xdT=w.xdT;o.danoF=w.danoF;
  /* a rolagem de dano inclui o dado extra */
  window.__log=[];const lr=window.logRoll;window.logRoll=(...a)=>{window.__log.push(a);return lr&&lr.apply(null,a)};
  dados(2,6);try{dano(f,D,w.id,false)}catch(e){o.err=String(e)}
  o.logDano=JSON.stringify(window.__log[window.__log.length-1]||[]);window.logRoll=lr;
  o.rescTxt=rescTxt(D);
  /* efeito manual: RD contra mundano e resc:magia pela aba Efeitos (alvos gerados das listas) */
  o.alvos=EFALVO.some(x=>x[0]=='rd:mundano')&&EFALVO.some(x=>x[0]=='resc:magia');
  f.pod=[a1,a2,a3];const tb=document.querySelector('[data-a="tab"][data-id="pod"]');if(tb)tb.click();renderFichas();o.ui=document.body.innerHTML.includes('data-auaf="atr|'+a1.id);
  return o});
 ok(r.semEscolha===0&&r.um===1,'Aumento de Atributo: sem escolha não soma; com escolha soma +1 '+JSON.stringify(r));
 ok(r.dupMesmoPat===1&&r.outroPat===2,'Aumento de Atributo: uma vez por patamar para o mesmo atributo '+JSON.stringify(r));
 ok(r.des===1&&r.desOff===0&&r.ui,'Aumento de Atributo: outro atributo soma, desligar tira e o cartão mostra os seletores '+JSON.stringify(r));
 ok(r.mundano===5&&r.magia===2&&r.medo===2,'Kallyadranoch: RD 5/mundano e +2 contra magia e medo '+JSON.stringify(r));
 ok(r.xd=='1d8 luz'&&/\+1d8/.test(r.xdT)&&!/1d8/.test(r.danoF),'Azgher: +1d8 de luz nos ataques, fora do dano base '+JSON.stringify(r));
 ok(!r.err&&/1d8/.test(r.logDano),'a rolagem de dano inclui o dado extra '+JSON.stringify(r));
 ok(/magia \+2/.test(r.rescTxt)&&r.alvos,'resistência condicional e RD/mundano aparecem na ficha e na aba Efeitos '+JSON.stringify(r));
};
