/* 1) Na lateral de Fichas do site: uma pasta por campanha, espelhando as pastas e subpastas do VTT (CPD).
   2) Na aba Fichas do VTT: criar NPC e ameaça. Carregar por último. */
(function(){
 let lista=[],hora=0,busca=false,abertas={};
 try{abertas=JSON.parse(localStorage.getItem('arton_fcamp')||'{}')||{}}catch(e){}
 const logado=()=>typeof NV!='undefined'&&NV.sb&&NV.user;
 async function carrega(){
  if(busca||!logado()||Date.now()-hora<20000)return;busca=true;
  try{if(!(NV.camps||[]).length)await nvCarregarCamps();
   const ids=NV.camps.map(c=>c.id);
   if(ids.length){const r=await NV.sb.from('characters').select('id,campaign_id,kind,owner_id,nome:data->>nome').in('campaign_id',ids).order('created_at');if(!r.error)lista=r.data||[]}}
  catch(e){console.warn('fichas-campanha',e)}
  hora=Date.now();busca=false;if(typeof fbarRender=='function')fbarRender()}
 const no=(k,nome,n,filhos)=>`<div><button type="button" class="fcp" data-fcp="${esc(k)}" aria-expanded="${!!abertas[k]}">${abertas[k]?'▾ 📂':'▸ 📁'} ${esc(nome)} <small>${n}</small></button>${abertas[k]?`<div class="fck">${filhos()}</div>`:''}</div>`;
 function arvore(c){
  const todas=lista.filter(r=>r.campaign_id==c.id),d=(typeof CPD!='undefined'&&CPD[c.id])||{},P=d.p||[],M=d.m||{};
  const sec=r=>r.kind=='npc'?'npc':r.owner_id==NV.user.id?'meus':'pcs';
  const ficha=r=>`<button type="button" class="fcf" data-fcf="${esc(r.id)}" data-fcc="${esc(c.id)}">${r.kind=='npc'?'👹':'🧙'} ${esc(r.nome||'Sem nome')}</button>`;
  return no(c.id,c.name||'Campanha',todas.length,()=>Object.keys(CP_SEC).map(s=>{
   const F=todas.filter(r=>sec(r)==s),ps=P.filter(p=>p.s==s);if(!F.length&&!ps.length)return '';
   const ids=new Set(ps.map(p=>p.id)),onde=r=>ids.has(M[r.id])?M[r.id]:'',vistos=new Set();
   const conta=id=>F.filter(r=>onde(r)==id).length+ps.filter(p=>p.p==id).reduce((a,p)=>a+conta(p.id),0);
   const nivel=pai=>ps.filter(p=>(p.p||'')==pai&&!vistos.has(p.id)).map(p=>{vistos.add(p.id);return no(c.id+':'+p.id,p.n,conta(p.id),()=>nivel(p.id))}).join('')+F.filter(r=>onde(r)==pai).map(ficha).join('');
   return no(c.id+':'+s,CP_SEC[s],F.length,()=>nivel(''))}).join('')||'<small class="mut">Sem fichas ainda.</small>')}
 if(typeof fbarHTML=='function'){const _h=fbarHTML;
  fbarHTML=function(){const h=_h.apply(this,arguments);if(!logado())return h;setTimeout(carrega,0);
   const C=NV.camps||[];if(!C.length)return h;
   return h.replace('<div class="sfoot">',()=>`<div class="fcamp"><b>🏰 Campanhas</b>${C.map(arvore).join('')}</div><div class="sfoot">`)}}
 document.addEventListener('click',async e=>{
  const p=e.target.closest&&e.target.closest('#fbar [data-fcp]'),f=e.target.closest&&e.target.closest('#fbar [data-fcf]');
  if(p){const k=p.dataset.fcp;abertas[k]=!abertas[k];try{localStorage.setItem('arton_fcamp',JSON.stringify(abertas))}catch(_){}fbarRender()}
  else if(f){if(!NV.camp||NV.camp.id!=f.dataset.fcc)await nvAbrirCamp(f.dataset.fcc);if(NV.camp)await nvAbrirFicha(f.dataset.fcf)}});

 /* ---------- VTT: ＋ NPC e ＋ Ameaça ---------- */
 function npc(){
  if(VT.cid&&!vtNvOk()){toast('A campanha ainda está carregando. Tente de novo em instantes.');return}
  modal(`<div class="topo"><h2>👹 Novo NPC</h2><button data-fechar aria-label="Fechar">✕</button></div>
  <label class="fld">Nome<input id="fc-n" maxlength="60" value="Novo NPC"></label>
  <label class="fld">Pasta<select id="fc-p">${vtPaiOpts(VT.cid?'C':'L',VT.cid?'npc':'')}</select></label>
  <div class="acoes"><button class="pri" id="fc-ok">Criar NPC</button><button data-fechar>Cancelar</button></div>`);
  $('fc-ok').onclick=async function(){this.disabled=true;
   const c=blank();c.id=uid();c.nome=$('fc-n').value.trim()||'Novo NPC';const pasta=$('fc-p').value;
   try{if(VT.cid){const id=await nvCriar(c,'npc');if(pasta)cpMover('f:'+id,{pasta})}
    else{c.pasta=pasta;FX.fichas.push(c);save();if(typeof fbarRender=='function')fbarRender()}
    hora=0;$('modal').close();VT.bandH='';vtBand();toast('👹 NPC criado: '+c.nome)}
   catch(e){this.disabled=false;toast(typeof nvMsg=='function'?nvMsg(e):String(e.message||e))}}}
 if(typeof vtBand=='function'){const _b=vtBand;
  vtBand=function(){const r=_b.apply(this,arguments),h=document.querySelector('#vtband .vtbh');
   if(h&&!h.querySelector('.fc-novo')&&(!VT.cid||VT.gm)){
    [['👹＋ NPC',npc],['🐉＋ Ameaça',()=>{if(window.ACR)ACR.abre('novo')}]].forEach(([t,fn])=>{const b=document.createElement('button');b.type='button';b.className='fc-novo';b.textContent=t;b.onclick=e=>{e.stopPropagation();fn()};h.insertBefore(b,h.querySelector('input'))})}
   return r}}
 /* VTT de campanha: carrega a campanha e as fichas dela, mesmo sem ter passado pela aba Campanhas */
 let puxando=false,espera=0;
 async function prepara(){
  if(puxando||Date.now()<espera||typeof VT=='undefined'||!VT.open||!VT.cid||!logado())return;
  const cid=VT.cid,aberta=NV.camp&&NV.camp.id==cid;
  const faltam=()=>(NV.lista||[]).filter(r=>!FX.fichas.some(f=>f.id==r.id)).map(r=>r.id);
  if(aberta&&!faltam().length)return;
  puxando=true;
  try{
   if(!aberta){if(!(NV.camps||[]).some(c=>c.id==cid))await nvCarregarCamps();await nvAbrirCamp(cid)}
   if(NV.camp&&NV.camp.id==cid){const ids=faltam();
    if(ids.length){const r=await NV.sb.from('characters').select('id,campaign_id,owner_id,kind,rev,data').in('id',ids);if(r.error)throw r.error;
     (r.data||[]).forEach(row=>{if(!FX.fichas.some(f=>f.id==row.id))nvAplicar(row,!!NV.perm[row.id])})}
    VT.bandH='';vtBand();if(typeof vtPainel=='function')vtPainel(true)}
  }catch(e){console.warn('fichas-campanha',e);toast('Não consegui carregar as fichas da campanha. Vou tentar de novo.')}
  espera=Date.now()+8000;puxando=false}
 setInterval(prepara,1000);
})();
