/* Requisitos que o VTT consegue conferir sozinho. REQ(cond,f,q) devolve:
   true  = cumprido (a linha aparece já marcada) · false = não cumprido (a linha some)
   null  = não dá para saber (sem token ou sem alvo marcado): vale a regra do efeito ✨ arrastado. */
window.REQ=(()=>{
 const ARR=/azagaia|adaga|machadinha|arpão|shuriken|rede|boleadeira|dardo|lança(?! montada| de justa)|tridente|funda|chakram/i;
 const DUAS=/montante|machado de guerra|alabarda|gadanho|marreta|lança longa|pique|tacape|arco|besta pesada|mosquete|arcabuz|bacamarte/i;
 const DESPREV=['desprevenido','indefeso','agarrado','atordoado','cego','surpreendido','paralisado','inconsciente','petrificado'];
 const tem=(t,...ids)=>(t.cond||[]).some(c=>ids.includes(c.id));
 const toks=()=>typeof VT!='undefined'&&VT.tokens||[];
 const ficha=t=>{try{return vtFicha(t)}catch(e){return null}};
 const meu=(f,q)=>{if(q.de)return q.de;const L=toks().filter(t=>{const x=ficha(t);return x&&f&&x.id==f.id});return L.find(t=>t.id==VT.mf)||L[0]||null};
 const alvo=(A,q)=>{if(q.alvo)return q.alvo;const S=window.VX&&VX.alvos;if(!S||S.size!=1)return null;const t=toks().find(x=>x.id==[...S][0]);return t&&t!=A?t:null};
 const flanco=(A,T,w)=>!!(w&&w.sk!='pont'&&w.id!='des'&&window.VX&&VX.furt&&VX.furt.quad(A,T)<=1&&VX.furt.flanqueia(A,T));
 /* [PV atual, PV máximo] do token; null se não houver */
 const pv=t=>{const f=ficha(t);let v=+t.pv,m=+t.pvm;if(f&&f.pv){try{v=+f.pv.v;m=derive(f).pvMax}catch(e){}}return m>0?[v,m]:null};
 const furia=f=>Object.entries(f.tabp||{}).some(([k,v])=>/^cena\|Fúria/.test(k)&&v!==false&&v!=null);
 const eq=(f,tipo)=>(f.inv||[]).filter(i=>i.eq&&i.tipo==tipo);
 function arma(c,f,w){
  if(!w)return null;
  const nArmas=eq(f,'arma').length,escudo=eq(f,'escudo').length,duas=DUAS.test(w.n),corpo=w.sk!='pont';
  switch(c){
   case 'ataque desarmado':return /desarmado/i.test(w.n);
   case 'arma de impacto':return w.tdano&&w.tdano!='—'?/impacto/i.test(w.tdano):null;
   case 'corpo a corpo ou arremesso':return corpo||ARR.test(w.n);
   case 'arma de arremesso':case 'For no lugar de Des: arma de arremesso':return ARR.test(w.n);
   case 'com as duas mãos':return corpo&&duas?true:null;   /* arma de uma mão também pode ser usada com as duas */
   case 'arma corpo a corpo de duas mãos':return corpo&&duas;
   case 'uma mão livre':case 'uma mão livre (margem +2 no total)':return duas||escudo||nArmas>1?false:nArmas?true:null;
   case 'atacando com duas armas':case 'com duas armas':return nArmas==1?false:null;
   case 'com espada e escudo':return escudo?true:nArmas?false:null;
  }
  return null}
 function REQ(c,f,q){
  if(!c||!f||!q)return null;
  const a=arma(c,f,q.w);if(a!==null)return a;
  if(c=='arma de duas mãos')return eq(f,'arma').length?eq(f,'arma').some(i=>DUAS.test(i.n)):null;
  const A=meu(f,q);if(!A)return null;   /* daqui em diante só com token no mapa */
  if(c=='em fúria')return furia(f);
  if(c=='em fúria, com arma de arremesso')return furia(f)&&!!q.w&&ARR.test(q.w.n);
  if(c=='você está caído')return false;   /* com token no mapa, a condição Caído já desconta o −5 */
  if(c=='com metade dos PV ou menos'){const p=pv(A);return p?p[0]<=p[1]/2:null}
  const I=VT.cena&&VT.cena.ini,luta=I&&I.on&&I.l&&I.l.includes(A.id);
  if(c=='1ª rodada do combate')return luta?I.r==1:null;
  if(c=='último na iniciativa, contra quem já agiu')return luta?I.l[I.l.length-1]==A.id:null;
  const T=alvo(A,q);if(!T)return null;
  const fl=flanco(A,T,q.w),desp=tem(T,...DESPREV),medo=tem(T,'abalado','apavorado'),p=pv(T),maior=(+T.tam||1)>(+A.tam||1);
  switch(c){
   case 'flanqueando':case 'flanqueando (soma aos +2 do flanqueio)':return fl;
   case 'flanqueando com o melhor amigo':return fl?null:false;
   case 'alvo caído, desprevenido, flanqueado ou indefeso':return fl||desp||tem(T,'caido');
   case 'contra vulneráveis':return tem(T,'vulneravel','enredado','exausto','fatigado');
   case 'contra desprevenidos':case 'alvo desprevenido':return desp;
   case 'alvo desprevenido ou flanqueado':return desp||fl;
   case 'alvo desprevenido ou sob medo':return desp||medo;
   case 'alvo sob efeito de medo':return medo;
   case 'contra criatura sangrando':return tem(T,'sangrando');
   case 'contra criatura maior':return maior;
   case 'criatura Grande ou maior':return (+T.tam||1)>=2;
   case 'contra criatura maior no mesmo espaço':return maior?null:false;
   case 'contra criaturas muito menores':return (+T.tam||1)<(+A.tam||1)?null:false;
   case 'alvo com menos da metade dos PV':return p?p[0]<p[1]/2:null;
   case 'alvo ferido':return p?p[0]<p[1]:null;
   case 'alvo ferido por outro':case 'alvo já ferido na rodada':return p&&p[0]>=p[1]?false:null;
   case 'atirando em quem está engajado':return !!(window.VX&&VX.furt)&&toks().some(b=>b!=A&&b!=T&&(b.am!=null)==(A.am!=null)&&VX.furt.quad(b,T)<=1&&!tem(b,'inconsciente','paralisado'));
  }
  return null}
 /* flanqueio no ataque pela mini-ficha: o “Atacar” do mapa (q.alvo) já soma sozinho */
 REQ.flanco=(f,q)=>{if(q.alvo)return false;const A=meu(f,q),T=A&&alvo(A,q);return !!T&&flanco(A,T,q.w)};
 return REQ})();
