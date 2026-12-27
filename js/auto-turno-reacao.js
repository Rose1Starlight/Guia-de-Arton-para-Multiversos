/* ⏱️ Efeitos no início do turno (Cura Acelerada, Aura de Cura, Aura Ardente) e
   🛡️ reações ao sofrer dano (Bloqueio com Escudo, Bloqueio Brutal, Evasão).
   Nada é aplicado sozinho: o site sempre pergunta antes. */
(()=>{
const ficha=t=>t?vtFicha(t):null;
const tem=(f,n)=>podAuto(f,n);
const pmTem=t=>vtN(t.pm,0)+vtN(t.pmt,0);
function gastaPM(t,n){const tp=Math.min(vtN(t.pmt,0),n);if(tp)vtAplica('pmt',vtN(t.pmt,0)-tp,t.id);if(n-tp)vtAplica('pm',Math.max(0,vtN(t.pm,0)-(n-tp)),t.id)}

/* ---------- reações (chamada por vtt-menu.js antes de tirar os PV) ---------- */
window.vtmReage=function(t,qtd,extra){
 const fora={qtd,nota:extra};
 try{
  const f=ficha(t);if(!f||qtd<=0||!vtPode(t))return fora;
  const d=derive(f),nm=t.nome||f.nome,notas=extra?[extra]:[];let q=qtd;
  if(String(extra||'').includes('metade')&&['',' (Ladino)',' (Bucaneiro)'].some(s=>tem(f,'Evasão'+s)||tem(f,'Evasão Aprimorada'+s))
     &&confirm(`${nm} tem Evasão. Foi um teste de Reflexos e PASSOU?\n(OK = nenhum dano. Não vale com armadura pesada ou imóvel.)`)){return {qtd:0,nota:'Evasão'}}
  const esc=f.inv.find(i=>i.eq&&i.tipo=='escudo'),rd=esc?vtN(esc.def,0):0;
  if(rd>0&&tem(f,'Bloqueio com Escudo')&&pmTem(t)>=1&&confirm(`${nm}: usar Bloqueio com Escudo?\n1 PM para RD ${rd} contra ${q} de dano.`)){gastaPM(t,1);q=Math.max(0,q-rd);notas.push('Bloqueio com Escudo −'+rd)}
  const I=vtIni(),rodada=I&&I.on?I.r:null,w=Object.values(d.atq||{}).find(x=>x.sk!='pont'&&x.danoF);
  if(q>0&&w&&tem(f,'Bloqueio Brutal')&&pmTem(t)>=2&&(rodada==null||t.brutal!==rodada)&&confirm(`${nm}: usar Bloqueio Brutal? (só se foi um ATAQUE)\n2 PM para rolar ${w.danoF} (${w.n}) e descontar de ${q} de dano.`)){
   gastaPM(t,2);const r=Math.max(0,rolar(w.danoF).tot);q=Math.max(0,q-r);notas.push('Bloqueio Brutal −'+r);if(rodada!=null){t.brutal=rodada}}
  return {qtd:q,nota:notas.join(', ')}
 }catch(e){console.warn('reação',e);return fora}};

/* ---------- início do turno ---------- */
function caixa(){let c=$('atr');if(!c){c=document.createElement('div');c.id='atr';c.setAttribute('role','dialog');c.style.cssText='position:fixed;right:12px;top:70px;z-index:10050;max-width:min(320px,92vw);max-height:70vh;overflow:auto;padding:12px;border-radius:10px;border:1px solid #8886;background:#1d1d22;color:#eee;box-shadow:0 8px 24px #0008';document.body.append(c)}return c}
const fecha=()=>{const c=$('atr');if(c)c.remove()};
function inicio(id){
 fecha();if(VT.cid&&!VT.gm)return;
 const t=vtToks().find(x=>x.id==id),f=ficha(t);if(!f)return;
 let d;try{d=derive(f)}catch(e){return}
 const acel=tem(f,'Cura Acelerada')&&pmTem(t)>=1&&t.pv<t.pvm,cura=tem(f,'Aura de Cura'),arde=tem(f,'Aura Ardente');
 if(!acel&&!cura&&!arde)return;
 const c=caixa(),v=5+vtN(d.atr.car,0),pc=d.nivel>=11?10:5;
 const alvos=(k,eu)=>vtToks().filter(x=>eu||x.id!=t.id).map(x=>`<label style="display:block"><input type="checkbox" data-al="${k}" value="${esc(x.id)}"${(t[k]||[]).includes(x.id)?' checked':''}> ${esc(x.nome||'token')}</label>`).join('');
 c.innerHTML=`<b>⏱️ Turno de ${esc(t.nome||f.nome)}</b>`+
  (acel?`<p><button type="button" class="mini" data-atr="acel">Cura Acelerada: 1 PM → ${pc} PV</button></p>`:'')+
  (cura?`<details open><summary>Aura de Cura (${v} PV) — se a aura estiver ativa</summary>${alvos('auraC',true)}<button type="button" class="mini" data-atr="auraC">Curar marcados</button></details>`:'')+
  (arde?`<details open><summary>Aura Ardente (${v} de luz) — espíritos e mortos-vivos</summary>${alvos('auraD',false)}<button type="button" class="mini" data-atr="auraD">Ferir marcados</button></details>`:'')+
  '<p><button type="button" class="mini" data-atr="x">Fechar</button></p>';
 c.onclick=e=>{const b=e.target.closest('[data-atr]');if(!b)return;const a=b.dataset.atr;
  if(a=='x')return fecha();
  if(a=='acel'){if(pmTem(t)<1)return toast('Sem PM.');if(vtmPvMuda(t.id,pc,'cura','Cura Acelerada'))gastaPM(t,1)}
  else{const ids=[...c.querySelectorAll(`[data-al="${a}"]:checked`)].map(i=>i.value);if(!ids.length)return toast('Marque os alvos.');t[a]=vtToks().filter(x=>ids.includes(String(x.id))).map(x=>x.id);
   ids.forEach(i=>{const x=vtToks().find(y=>String(y.id)==i);if(!x)return;if(a=='auraC')return vtmPvMuda(x.id,v,'cura','Aura de Cura');
    const R=window.vtmRD?vtmRD(x.id,{tp:'luz',mg:true}):null;vtmPvMuda(x.id,Math.max(0,v-(R&&R.tot||0)),'dano','Aura Ardente')})}
  b.disabled=true}}
['vtIniTurno','vtIniRodada'].forEach(nm=>{const o=window[nm];if(typeof o!='function')return;
 window[nm]=function(){const r=o.apply(this,arguments);try{if(arguments[0]>0)inicio(vtIni().t)}catch(e){console.warn('turno',e)}return r}});
window.vtmTurno=inicio;
})();

/* ✨ PV/PM temporários, gatilhos de crítico/queda e “rolar de novo” */
(()=>{
const temf=(f,n)=>podAuto(f,n),LISTA=['Égide da Fé','Discurso de Batalha','Sede Sanguinária','Necropotência','Brado Vitorioso'];
document.addEventListener('arton:cena',()=>vtToks().forEach(t=>{delete t.necro}));
function painel(id,queda){
 const t=vtToks().find(x=>x.id==id),f=t&&vtFicha(t);if(!f||!vtPode(t))return queda?0:toast('Este token não tem ficha que você possa usar.');
 const L=LISTA.filter(n=>temf(f,n)&&(!queda||LISTA.indexOf(n)>1));if(!L.length)return queda?0:toast('Nenhum desses poderes na ficha.');
 let d;try{d=derive(f)}catch(e){return}
 $('atp')?.remove();const c=document.createElement('div');c.id='atp';c.setAttribute('role','dialog');c.style.cssText='position:fixed;left:12px;top:70px;z-index:10050;max-width:min(320px,92vw);max-height:70vh;overflow:auto;padding:12px;border-radius:10px;border:1px solid #8886;background:#1d1d22;color:#eee';
 const b=n=>`<button type="button" class="mini" data-p="${n}">${n}</button>`;
 c.innerHTML=`<b>✨ ${esc(t.nome||f.nome)}</b>${queda?'<p>Alvo caiu. Foi este personagem?</p>':''}${L.map(n=>`<p>${b(n)}</p>`).join('')}`+
  (L.includes('Discurso de Batalha')?'<p>Resultado do teste: <input id="atpr" type="number" style="width:64px"></p>':'')+
  (L.includes('Égide da Fé')?'<p>Defesa do Escudo da Fé: +<input id="atpd" type="number" value="2" style="width:52px"></p>':'')+
  (L.some(n=>n=='Égide da Fé'||n=='Discurso de Batalha')?'<details open><summary>Alvos</summary>'+vtToks().map(x=>`<label style="display:block"><input type="checkbox" value="${esc(x.id)}"> ${esc(x.nome||'token')}</label>`).join('')+'</details>':'')+'<p><button type="button" class="mini" data-p="x">Fechar</button></p>';
 document.body.append(c);
 const diz=x=>VX.chat&&VX.chat(`✨ ${t.nome||f.nome}: ${x}`);
 c.onclick=e=>{const el=e.target.closest('[data-p]');if(!el)return;const p=el.dataset.p;if(p=='x')return c.remove();
  const alvos=()=>{const ids=[...c.querySelectorAll('input:checked')].map(i=>i.value);return vtToks().filter(x=>ids.includes(String(x.id))&&vtPode(x))};
  if(p=='Sede Sanguinária'){vtmPvMuda(t.id,10,'cura',p);vtAplica('pm',Math.min(d.pmMax,vtN(t.pm,0)+2),t.id)}
  else if(p=='Necropotência'){const n=Math.min(2,d.nivel-(t.necro||0));if(n<=0)return toast('Limite da cena atingido.');t.necro=(t.necro||0)+n;vtAplica('pmt',vtN(t.pmt,0)+n,t.id);diz(`Necropotência, +${n} PM temporários`)}
  else if(p=='Brado Vitorioso')diz('Brado Vitorioso: use um poder de brado como ação livre');
  else{const A=alvos(),eg=p=='Égide da Fé',n=eg?5*vtN($('atpd').value,0):2*Math.floor(vtN($('atpr').value,0)/10),k=eg?'pvt':'pmt';
   if(!A.length||n<=0)return toast('Marque os alvos e preencha o valor.');A.forEach(x=>vtAplica(k,Math.max(vtN(x[k],0),n),x.id));diz(`${p}: ${n} ${eg?'PV':'PM'} temporários para ${A.length} alvo(s)`)}
  el.disabled=true}}
window.vtmPoderes=id=>painel(id,false);
window.vtmQueda=alvo=>{const I=vtIni();if(I&&I.on&&I.t&&I.t!=alvo.id)painel(I.t,true)};

/* 🔁 rolar de novo (só nas suas rolagens simples de dados) */
if(typeof chMsgHTML=='function'){const base=chMsgHTML;
 chMsgHTML=function(m){const h=base(m),p=m.partes&&m.partes[0],mine=m.local||(NV.user&&m.user_id==NV.user.id),x=p&&String(p.formula||'').replace(/\s/g,'');
  return mine&&!p?.resp&&/^\d*d\d+([+-]\d+)*$/.test(x||'')?h.replace(/<\/div>$/,`<button type="button" class="mini" data-rr="${x}" title="Para Premonição e poderes de rerrolagem">🔁 Rolar de novo</button></div>`):h};
 document.addEventListener('click',e=>{const b=e.target.closest('[data-rr]');if(b)chRodar(b.dataset.rr+' # rolado de novo')})}
})();
