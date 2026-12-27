/* =====================================================================
   🩸 AUTOMAÇÃO DE COMBATE (js/auto-combate.js)
   Sangrando (Con CD 15), estabilizar, apagar o fogo, condições das manobras e munição.
   Carrega depois de vtt-menu.js e vtt-combate.js.
   ===================================================================== */
(function(){
 'use strict';
 const d20=()=>1+Math.floor(Math.random()*20),sg=n=>(n>=0?'+':'')+n;
 const deriva=f=>{try{return derive(f)}catch(e){return null}};
 const nome=t=>t.hNome&&!vtVe(t)?'???':(t.nome||'Token');
 const diz=(titulo,formula,total,cls)=>{if(window.VX&&VX.chat)VX.chat(titulo,formula||'',total||'',cls||'')};

 /* Constituição para o teste de sangramento: ficha do token ou atributos da ameaça (“Con 3” no texto) */
 function conDe(t){const f=vtFicha(t),d=f&&deriva(f);if(d&&d.atr)return d.atr.con||0;
  const a=t.am!=null&&window.AMF&&AMF.find(x=>x.id==t.am),at=a&&a.at;if(!at)return null;
  if(typeof at=='object'&&!Array.isArray(at))return parseInt(at.con!=null?at.con:at.Con,10)||0;
  const m=String(Array.isArray(at)?at.join(' '):at).match(/Con\s*([+\-−–]?\s*\d+)/i);
  if(m)return parseInt(m[1].replace(/[−–]/g,'-').replace(/\s/g,''),10);
  if(Array.isArray(at)&&at.length==6)return parseInt(String(at[2]).replace(/[−–]/g,'-'),10)||0;
  return null}

 /* início do turno de quem está sangrando: passou = estabiliza; falhou = perde 1d6 PV */
 function sangra(t){
  if((t.cond||[]).some(c=>c.id=='x:morto'))return;
  const con=conDe(t),mod=con||0,r=d20(),tot=r+mod,ok=tot>=15;
  const conta=`Constituição 1d20 (${r})${sg(mod)} = ${tot} vs CD 15`+(con==null?' · sem Constituição na ficha, usado +0':'');
  if(ok){VX.tiraCond(t,'sangrando');diz(`🩸 ${nome(t)} estabilizou (não está mais sangrando)`,conta,String(tot),'crit');return}
  const p=1+Math.floor(Math.random()*6);
  if(!(+t.pvm>0&&window.vtmPvMuda&&vtmPvMuda(t.id,p,'dano','Sangrando · '+conta+' · perde 1d6 = '+p)))diz(`🩸 ${nome(t)} continua sangrando: perde ${p} PV`,conta,'−'+p,'fail')}

 const pegaFogo=t=>(t.cond||[]).filter(c=>c.id=='chamas'||/em chamas/i.test(c.n||''));
 function apagar(T){pegaFogo(T).forEach(c=>VX.tiraCond(T,c.id));diz(`🧯 ${nome(T)} apagou o fogo`,'gasta uma ação padrão')}
 function estabiliza(T,Q){
  const f=Q&&vtFicha(Q),d=f&&deriva(f);
  if(!d||!d.sk.cura){toast('Selecione um token com ficha para fazer o teste de Cura.');return}
  const mod=d.sk.cura.tot+((VX.condMod&&VX.condMod(Q,'per','cura',d).v)||0),r=d20(),tot=r+mod,ok=tot>=15;
  const aplica=ok&&(vtGmI()||vtPode(T));if(aplica)VX.tiraCond(T,'sangrando');
  diz(`⛑️ ${nome(Q)} → ${nome(T)}: ${ok?'estabilizou':'não conseguiu estabilizar'}`,`Cura 1d20 (${r})${sg(mod)} = ${tot} vs CD 15`+(ok&&!aplica?' · o mestre remove a condição':''),String(tot),ok?'crit':'fail')}
 /* itens do menu do botão direito */
 function itens(T,A){const its=[],pode=vtGmI()||vtPode(T);
  if(pode&&pegaFogo(T).length)its.push({ic:'🧯',tx:'Apagar o fogo',sub:'ação padrão',fn:()=>apagar(T)});
  if((T.cond||[]).some(c=>c.id=='sangrando')){
   if(A)its.push({ic:'⛑️',tx:'Estabilizar',sub:`Cura CD 15 com ${esc(nome(A))}`,fn:()=>estabiliza(T,A)});
   if(vtGmI())its.push({ic:'🩹',tx:'Estabilizar sem teste',fn:()=>{VX.tiraCond(T,'sangrando');diz(`🩹 ${nome(T)} estabilizou`)}})}
  return its}

 /* manobra vencida: aplica a condição no alvo, se este aparelho puder editá-lo */
 const DA_MANOBRA={agarrar:'agarrado',derrubar:'caido',fintar:'desprevenido'};
 function manobra(T,k){const id=DA_MANOBRA[k];if(!id||!(vtGmI()||vtPode(T))||!(window.VX&&VX.poeCond))return'';
  if(!(T.cond||[]).some(c=>c.id==id))VX.poeCond(T,id,k=='fintar'?1:null);
  return'condição aplicada: '+id.replace('caido','caído')+(k=='fintar'?' (1 rodada)':'')}

 /* ---------- munição ---------- */
 const TIPOS=[[/\barco\b/i,/^flechas?/i,'flechas'],[/besta|balestra/i,/^virotes?/i,'virotes'],[/pistola|mosquete|garrucha|arcabuz|bacamarte/i,/^balas?/i,'balas'],[/\bfunda\b/i,/^pedras?/i,'pedras']];
 const ligado=()=>{try{return localStorage.getItem('arton_municao')!='0'}catch(e){return true}};
 /* gasta 1 da aljava/bolsa e devolve o texto para o chat ('' se a arma não usa munição) */
 function gasta(f,w){
  if(!ligado()||!f||!w||!Array.isArray(f.inv))return'';
  if(typeof vtFichaEd=='function'&&!vtFichaEd(f))return'';
  const arma=f.inv.find(i=>i.id==w.id),t=arma&&TIPOS.find(x=>x[0].test(arma.n||''));if(!t)return'';
  const L=f.inv.filter(i=>i.id!=arma.id&&t[1].test(i.n||'')&&(+i.q||0)>0),it=L.find(i=>i.eq)||L[0];
  if(!it){toast('🏹 Sem '+t[2]+' no inventário.');return'sem '+t[2]+' no inventário'}
  const pct=+((String(it.n).match(/\((\d+)\)/)||[])[1]||1),q=+it.q;
  let resta=it.mun==null?q*pct:it.mun+(q-it.munQ)*pct;   /* q mudou à mão: soma ou tira pacotes */
  resta=Math.max(0,resta-1);
  if(resta){it.mun=resta;it.q=Math.ceil(resta/pct);it.munQ=it.q}else f.inv.splice(f.inv.indexOf(it),1);
  if(typeof save=='function')save();
  if(!resta)toast('🏹 Acabou: '+it.n);
  return(resta?'restam '+resta+' ':'última munição de ')+t[2]}

 window.acSangra=sangra;window.acItens=itens;window.acManobra=manobra;
 window.armMunicao={gasta,liga:v=>{try{localStorage.setItem('arton_municao',v?'1':'0')}catch(e){}}};
})();
