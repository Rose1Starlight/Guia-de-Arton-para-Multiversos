/* Sincroniza as pastas de campanha (CPD) com a conta: tabela camp_pastas (supabase/camp-pastas.sql). */
(function(){
 if(typeof CPD=='undefined')return;
 let ocupado=false,puxou=0,parado=0,avisou=false,remoto={},dono='';
 const K=()=>'arton_camp_pastas_sync:'+dono;
 let base={};
 const norma=d=>JSON.stringify({p:((d&&d.p)||[]).map(p=>[p.id,p.n,p.p||'',p.s]),m:Object.keys((d&&d.m)||{}).sort().map(k=>[k,d.m[k]])});
 const vazio=d=>!d||(!(d.p||[]).length&&!Object.keys(d.m||{}).length);
 const junta=(r,l)=>({p:[...(r.p||[]),...(l.p||[]).filter(p=>!(r.p||[]).some(q=>q.id==p.id))],m:Object.assign({},r.m,l.m)});
 function aplica(cid,d){
  const abertas={};((CPD[cid]||{}).p||[]).forEach(p=>abertas[p.id]=p.o);
  CPD[cid]={p:(d.p||[]).map(p=>Object.assign({},p,{o:abertas[p.id]!==false})),m:Object.assign({},d.m)};
  cpSalvar();
  if(typeof cpRedesenha=='function'&&NV.camp&&NV.camp.id==cid)cpRedesenha();
  if(typeof fbarRender=='function')fbarRender();
  if(typeof VT!='undefined'&&VT.open&&typeof vtBand=='function'){VT.bandH='';vtBand()}}
 async function sincroniza(){
  if(ocupado||Date.now()<parado||typeof NV=='undefined'||!NV.sb||!NV.user)return;
  ocupado=true;
  try{
   const tabela=()=>NV.sb.from('camp_pastas');
   if(dono!=NV.user.id){dono=NV.user.id;puxou=0;remoto={};try{base=JSON.parse(localStorage.getItem(K())||'{}')}catch(e){base={}}}
   const sujo=Object.keys(CPD).some(c=>base[c]===undefined?!vazio(CPD[c]):norma(CPD[c])!=base[c]);
   if(sujo||Date.now()-puxou>20000){
    const r=await tabela().select('campaign_id,data').eq('owner',dono);if(r.error)throw r.error;
    remoto=Object.fromEntries((r.data||[]).filter(x=>!x.campaign_id.startsWith('hot:')).map(x=>[x.campaign_id,x.data]));puxou=Date.now();
    for(const cid of new Set([...Object.keys(CPD),...Object.keys(remoto)])){
     const l=CPD[cid]||{p:[],m:{}},s=remoto[cid],b=base[cid],ln=norma(l);
     const mudouL=b===undefined?!vazio(l):ln!=b,mudouR=!!s&&norma(s)!=b;
     let envia=null;
     if(mudouL&&mudouR){envia=junta(s,l);aplica(cid,envia)}
     else if(mudouR)aplica(cid,s);
     else if(mudouL||(!s&&!vazio(l)))envia=l;
     if(envia){const g=await tabela().upsert({owner:dono,campaign_id:cid,data:{p:envia.p,m:envia.m}},{onConflict:'owner,campaign_id'});if(g.error)throw g.error}
     base[cid]=norma(envia||(mudouR?s:l))}
    localStorage.setItem(K(),JSON.stringify(base))}
  }catch(e){console.warn('pastas na nuvem:',e);parado=Date.now()+60000;
   if(!avisou){avisou=true;toast('📁 As pastas ainda não estão indo para a nuvem. Confira se o arquivo supabase/camp-pastas.sql foi executado.')}}
  ocupado=false}
 setInterval(sincroniza,3000);
})();
