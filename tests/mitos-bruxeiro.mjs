export default async (page,ok)=>{
 const r=await page.evaluate(()=>{
  const f=FX.fichas[0],o={},P=n=>({id:uid(),s:'Bruxeiro',n,t:'classe',on:true,d:'',c:0,e:''});
  const clica=t=>{renderFichas();const b=[...document.querySelectorAll('#v-fichas [data-mr]')].find(b=>b.textContent.includes(t));if(b)b.click();return !!b};
  f.classes=[{n:'Bruxeiro',niv:9,pv:4,pm:3}];f.pod=[];f.ef=[];const pm0=derive(f).pmMax;
  f.pod=['Sinais','Arma Letal','Sinal Igni','Escola da Serpente'].map(P);o.int=derive(f).pmMax-pm0===num(derive(f).atr.int);
  f.inv.push({id:'esp1',n:'Espada longa',dano:'1d8',q:1});f.bxArma='esp1';f.pm.v=30;
  o.b1=clica('ativar / encerrar');o.xd=XD.txt(XD.lista(f,{id:'esp1'},'luta'));o.outra=XD.lista(f,{id:'zz'},'luta').length;o.pm1=f.pm.v;
  o.b2=clica('lançar Igni');o.pm2=f.pm.v;
  f.pod=['Sinais','Sinal Igni','Escola do Lince','Piromância','Exegeta de Glifos','Alma Íntegra','Escola do Urso'].map(P);f.pm.v=40;f.ef=[];
  f.attr.int.b=3;f.pod[4].bxG='Raio Arcano';f.pod[4].bxC=2;f.prof={armas:[],arm:[]};
  renderFichas();o.prof=f.prof.arm.includes('pes');
  o.igni=clica('Igni: dano');o.pmI=f.pm.v;
  o.ai=clica('mesma perícia')&&f.bxAI===1;
  o.gl=clica('lançar glifo');o.pmG=f.pm.v;return o});
 ok(r.int&&r.b1&&r.b2&&r.xd==='+3d4'&&r.outra===0&&r.pm1===27&&r.pm2===26,'Bruxeiro '+JSON.stringify(r));
 ok(r.prof&&r.igni&&r.ai&&r.gl&&r.pmI===38&&r.pmG===34,'Bruxeiro 2: sinais, glifo e proficiência '+JSON.stringify(r));
};
