/* =====================================================================
   CLASSE-COMUM — molde dos módulos de classe (guerreiro.js, arcanista.js, inventor.js).
   CLX.monta({id, nivel, usos, lembra, acoes}) cria, na ficha e na mini-ficha:
   · botões de USO com custo em PM (gasta pelas macros/contadores e registra no chat);
   · LEMBRETES de passivos que só pedem uma regra à mão;
   · AÇÕES com lógica própria: [poder, rótulo, (f)=>…] (devolver false = nada mudou).
   usos:   { poder: [PM, texto|(f)=>texto, (f)=>resultado?] }
   lembra: { poder: texto|(f)=>texto }
   Carregar DEPOIS de poderes-auto.js, macros.js e contadores.js.
   ===================================================================== */
const CLX=(()=>{
 const tem=(f,n)=>(f.pod||[]).some(p=>p.n==n&&p.on!==false);
 const nivelClasse=(f,rx)=>(f.classes||[]).filter(c=>rx.test(c.n||'')).reduce((a,c)=>a+(+c.niv||0),0);
 const cena=(f,k)=>(f.tabp||{})['cena|'+k];
 const poe=(f,k,v)=>{(f.tabp=f.tabp||{})['cena|'+k]=v};
 const paga=(f,n,pm)=>!pm||mcCusto(f,{n,cpm:pm})!==false;
 const log=(a,b,c,d)=>logRoll(a,b,c,d==null?'usado':d);
 const efeito=(f,n,alvo,v,tag)=>{f.ef=(f.ef||[]).filter(e=>!(e.n==n&&e.alvo==alvo));if(v)f.ef.push({n,alvo,v,on:true,cena:true,pex:tag||'clx'})};
 const teste=(f,n,sk,extra,txt)=>{const r=rolar('1d20+'+(derive(f).sk[sk].tot+(extra||0)),1);log(n,txt,r.det,r.tot);return r.tot};
 function monta(c){
  const U=c.usos||{},L=c.lembra||{},A=c.acoes||[],id=c.id;
  const nv=f=>c.nivel(f);
  function usar(f,n){const u=U[n];if(!u||!tem(f,n))return false;const [pm,t,r]=u;
   if(pm&&mcCusto(f,{n,cpm:pm})===false)return false;
   log(n,(pm?pm+' PM · ':'')+(typeof t=='function'?t(f):t),r?r(f):'usado','');return true}
  function html(f){
   const b=(k,v,t)=>`<button type="button" class="mini" data-clx="${id}|${k}|${esc(String(v))}">${esc(t)}</button>`;let h='';
   const us=Object.keys(U).filter(n=>tem(f,n)),ac=A.map((a,i)=>[a,i]).filter(([a])=>tem(f,a[0])),le=Object.keys(L).filter(n=>tem(f,n));
   if(!us.length&&!ac.length&&!le.length)return '';
   if(us.length||ac.length)h+=`<p class="dica">${[...us.map(n=>b('u',n,U[n][0]?`${n} (${U[n][0]} PM)`:n)),...ac.map(([a,i])=>b('a',i,a[1]))].join(' ')}</p>`;
   if(le.length)h+=`<p class="dica">Lembretes: ${le.map(n=>b('l',n,n)).join(' ')}</p>`;
   return h}
  if(typeof PEXT=='object'){const h0=PEXT.html;PEXT.html=f=>h0(f)+html(f)}
  document.addEventListener('click',e=>{const x=e.target.closest('#v-fichas [data-clx]');if(!x)return;
   const [i,k,v]=x.dataset.clx.split('|');if(i!=id)return;const f=cur();if(!f)return;
   if(k=='u'){if(!usar(f,v))return}
   else if(k=='a'){if(A[+v][2](f)===false)return}
   else{const t=L[v];log(v,typeof t=='function'?t(f):t,'lembrete','')}
   save();renderFichas()});
  return {usar,html,nv,USOS:U,LEMBRE:L,ACOES:A}}
 return {monta,tem,nivelClasse,cena,poe,paga,log,efeito,teste}
})();
