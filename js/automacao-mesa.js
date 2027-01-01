/* =====================================================================
   AUTOMAÇÃO DA MESA (js/automacao-mesa.js)
   1) Barramento de eventos da mesa:  ArtonEv(nome, detalhe)  → document 'arton:<nome>'
      Eventos: pv0 (token chegou a 0 PV), pvup (voltou a ter PV), descanso, xp, tesouro, nota.
      Quem quiser reagir (diário, encontro…) escuta com  document.addEventListener('arton:pv0', e => e.detail).
   2) Estado automático a 0 PV (só o mestre/dono da mesa local):
      • personagem (token com ficha ou dono) → condição Inconsciente;
      • ameaça / token sem dono → marcador 💀 Derrotado.
      A condição some sozinha quando o token volta a ter PV (só a que este módulo pôs: campo auto).
      Liga/desliga em localStorage arton_auto0pv ('0' = desligado).
   3) Descanso completo da ficha: depois de “Descanso 1×” ou “Total” (aba Principal → Recursos), pergunta se quer
      também encher os contadores e encerrar condições/efeitos temporários dos tokens da ficha.
   Não muda nada no Supabase: tudo vale pelos dados que o VTT já sincroniza.
   ===================================================================== */
(function(){
 'use strict';
 window.ArtonEv=function(nome,det){try{document.dispatchEvent(new CustomEvent('arton:'+nome,{detail:det||{}}))}catch(e){}};
 const on=()=>{try{return localStorage.getItem('arton_auto0pv')!='0'}catch(e){return true}};
 const num=v=>{v=+v;return isFinite(v)?v:0};

 /* ---------- 2) 0 PV ---------- */
 const prev=new Map();      /* id do token → tinha PV > 0 na última leitura */
 let iniciado=false;
 const marca=t=>t.am||!(t.char||t.owner)?{id:'x:derrotado',ic:'💀',n:'Derrotado',r:null,auto:1}:{id:'inconsciente',r:null,auto:1};
 const ehMarca=c=>c&&c.auto&&['x:derrotado','inconsciente','sangrando','x:morto'].includes(c.id);
 function varre(){
  if(typeof VT=='undefined'||!VT.tokens||typeof vtGmI!='function'||!vtGmI())return;
  let mudou=false;
  VT.tokens.forEach(t=>{
   const max=num(t.pvm);if(!(max>0)){prev.delete(t.id);return}
   const pv=num(t.pv),tem=pv>0,pv0=prev.get(t.id),antes=pv0==null?undefined:pv0>0;prev.set(t.id,pv);
   /* qualquer cura estabiliza */
   if(pv0!=null&&pv>pv0&&(t.cond||[]).some(c=>c.id=='sangrando')){t.cond=t.cond.filter(c=>c.id!='sangrando');if(!t.cond.length)delete t.cond;mudou=true;try{vtSalvaT(t)}catch(e){}}
   if(!tem){
    if(!on())return;
    const pc=!t.am&&!!(t.char||t.owner),tem_=id=>(t.cond||[]).some(c=>c.id==id);
    if(pc){const morre=-Math.max(10,Math.floor(max/2));   /* −10 ou −½ PV totais, o que for menor */
     if(pv<=morre&&!tem_('x:morto')){t.cond=(t.cond||[]).filter(c=>c.id!='sangrando');t.cond.push({id:'x:morto',ic:'⚰️',n:'Morto',r:null,auto:1});mudou=true;try{vtSalvaT(t)}catch(e){}
      if(iniciado&&window.VX&&VX.chat)VX.chat(`⚰️ ${t.nome||'Personagem'} chegou ao limite de morte (${morre} PV)`,'','','fail')}
     else if(antes===true&&pv>morre&&!tem_('sangrando')){(t.cond||(t.cond=[])).push({id:'sangrando',r:null,auto:1});mudou=true;try{vtSalvaT(t)}catch(e){}}}
    const ja=(t.cond||[]).some(c=>c.id=='x:derrotado'||c.id=='inconsciente');
    if(!ja&&!(typeof BRB=='object'&&BRB.inquebravel(t))){(t.cond||(t.cond=[])).push(marca(t));mudou=true;try{vtSalvaT(t)}catch(e){}}
    if(iniciado&&antes===true)ArtonEv('pv0',{t,id:t.id,nome:(typeof vtNm=='function'?vtNm(t):t.nome)||'Token',am:t.am||null,pc:!!(t.char||t.owner)});
   }else if(antes===false&&(t.cond||[]).some(ehMarca)){
    t.cond=t.cond.filter(c=>!ehMarca(c));if(!t.cond.length)delete t.cond;mudou=true;try{vtSalvaT(t)}catch(e){}
    if(iniciado)ArtonEv('pvup',{t,id:t.id,nome:(typeof vtNm=='function'?vtNm(t):t.nome)||'Token'});
   }});
  iniciado=true;
  if(mudou){try{vtDraw()}catch(e){}}}
 setInterval(()=>{try{if(typeof VT!='undefined'&&VT.open)varre()}catch(e){}},1500);
 /* reação imediata a dano/cura aplicados aqui */
 {const o=window.vtAplica;if(typeof o=='function')window.vtAplica=function(k){const r=o.apply(this,arguments);if(k=='pv')try{varre()}catch(e){}return r}}
 window.arton0pv={varre,liga:v=>{try{localStorage.setItem('arton_auto0pv',v?'1':'0')}catch(e){}}};

 /* ---------- 3) descanso completo ---------- */
 document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-a="descanso"]');if(!b)return;
  const mult=num(b.dataset.id);if(mult<1)return;           /* ½ não conta como noite inteira */
  const f=typeof cur=='function'?cur():null;if(!f)return;
  setTimeout(()=>{
   const cs=(Array.isArray(f.cont)?f.cont:[]).filter(c=>num(c.max)>0&&num(c.v)<num(c.max));
   const toks=(typeof VT!='undefined'&&VT.tokens?VT.tokens:[]).filter(t=>t.char==f.id&&((t.cond&&t.cond.length)||(t.efx&&t.efx.length)));
   if(!cs.length&&!toks.length){ArtonEv('descanso',{ficha:f.nome,mult,extra:''});return}
   const partes=[];if(cs.length)partes.push('encher os contadores ('+cs.map(c=>(c.n||'Contador')).join(', ')+')');
   if(toks.length)partes.push('encerrar condições e efeitos temporários do token');
   const ok=confirm(`Descanso de ${f.nome||'personagem'}: PV e PM já foram recuperados.\nTambém ${partes.join(' e ')}?`);
   const feito=[];
   if(ok){
    cs.forEach(c=>{c.v=num(c.max)});if(cs.length)feito.push('contadores cheios');
    toks.forEach(t=>{
     delete t.cond;delete t.efx;try{vtSalvaT(t)}catch(err){}});
    if(toks.length){feito.push('condições encerradas');try{vtDraw();vtPainel(true)}catch(err){}}
    try{save();renderFichas()}catch(err){}
    if(typeof toast=='function')toast('Descanso completo: '+feito.join(' e '))}
   ArtonEv('descanso',{ficha:f.nome,mult,extra:feito.join(', ')})},60)},true);
})();
