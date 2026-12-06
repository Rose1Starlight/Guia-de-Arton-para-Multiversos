/* =====================================================================
   ESCOLHAS DE CLASSE — clã, escola, sinais, ordem, caminho, técnica, devoção…
   · Cada classe pode ter  ch:[{g,n,a,q:[[nível,total]],fx?,rq?,mn?,nota?,op:[…]}]
       g = id do grupo · n = nome da escolha · a = habilidade que pede a escolha
       q = quantas opções a classe já pode ter em cada nível (ex.: [[1,2],[7,5]])
       fx = opções já marcadas ao abrir (ex.: Axii e Igni)
       rq = a escolha só aparece depois de a ficha ter UM destes poderes (ex.: a linhagem
            só depois do caminho “Feiticeiro”)
       mn = {opção: nível mínimo} para opções que só aparecem a partir de certo nível
       op = nomes dos poderes t:'escolha' (catálogo) com g = id do grupo
     (as opções também podem ser adicionadas direto pelo 📚 Compêndio).
   · Quando a classe/nível libera uma escolha, aparece um aviso com o botão “Escolher”
     (acima das abas e na aba 💠 Poderes). A opção entra na ficha como poder.
   · Escolhas feitas pelo botão pertencem à classe: se a classe sai da ficha (ou o poder
     de que dependem é removido), elas saem junto e o aviso volta quando a classe retornar.
     Para trocar, apague o poder da ficha (🗑 Remover da ficha): o botão volta.
   ===================================================================== */
const CHVISTO={};
/* situação de cada escolha das classes da ficha */
function chInfo(f){
 const C=CAT(),out=[],niveis={};
 (f.classes||[]).forEach(c=>{if(c.n)niveis[c.n]=(niveis[c.n]||0)+(+c.niv||0)});
 Object.entries(niveis).forEach(([nome,niv])=>{
  const cl=C.cls.find(k=>k.n==nome);if(!cl||!cl.ch)return;
  cl.ch.forEach(g=>{
   const ops=C.pod.filter(p=>p.t=='escolha'&&p.s==nome&&p.g==g.g);if(!ops.length)return;
   const bloq=!!(g.rq&&!g.rq.some(n=>f.pod.some(p=>p.n==n)));
   let perm=0,prox=null;
   g.q.forEach(([nv,tot])=>{if(niv>=nv)perm=tot;else if(!prox)prox=[nv,tot]});
   if(bloq)perm=0;
   const nomes=new Set(g.op),tem=f.pod.filter(p=>(p.t=='escolha'&&p.g==g.g)||(p.s==nome&&nomes.has(p.n)));
   out.push({cl:nome,niv,g,ops,perm,prox,tem,bloq,falta:Math.max(0,perm-tem.length)})})});
 return out}
const chPend=f=>{try{return chInfo(f).filter(x=>x.falta>0)}catch(e){return[]}};
const chMarca=f=>chPend(f).length?' ●':'';
/* tira da ficha as escolhas (feitas pelo botão) cuja classe saiu ou cujo pré-requisito sumiu */
function chLimpa(f){
 const C=CAT(),cls=new Set((f.classes||[]).map(c=>c.n).filter(Boolean));let tot=0,mudou=true;
 while(mudou){mudou=false;
  f.pod=f.pod.filter(p=>{
   if(p.t!='escolha'||!p.cx)return true;
   const cl=C.cls.find(k=>k.n==p.s),g=cl&&(cl.ch||[]).find(k=>k.g==p.g);
   const fora=!cls.has(p.s)||!!(g&&g.rq&&!g.rq.some(n=>f.pod.some(q=>q!==p&&q.n==n)));
   if(fora){mudou=true;tot++;return false}return true})}
 return tot}
/* esconde do catálogo de poderes da ficha o que não faz sentido adicionar agora:
   · heranças soltas (na:true) de escolhas já tratadas pelo botão “Escolher”;
   · opções de uma escolha de classe que já está completa (ex.: já tem uma linhagem → somem as outras);
   · opções cuja escolha ainda está bloqueada por um pré-requisito (ex.: linhagem sem ser feiticeiro) */
function chOculta(f,p){
 try{
  if(p.na)return true;
  if(p.t!='escolha'||!p.g)return false;
  if(f.pod.some(q=>q.t=='escolha'&&q.g==p.g&&q.n==p.n))return false;
  const x=chInfo(f).find(i=>i.g.g==p.g&&i.cl==p.s);
  if(!x)return false;
  return x.bloq||x.falta<=0
 }catch(e){return false}}
/* avisa quando uma escolha nova é liberada (uma vez por classe/nível) */
function chAviso(f){
 try{
  const P=chInfo(f),pre=f.id+'|',ok=new Set(P.map(x=>pre+x.g.g)),novas=[];
  Object.keys(CHVISTO).forEach(k=>{if(k.startsWith(pre)&&!ok.has(k))delete CHVISTO[k]});
  P.forEach(x=>{const k=pre+x.g.g,v=CHVISTO[k]||0;if(x.perm>v&&x.falta>0)novas.push(x.g.n);CHVISTO[k]=x.perm});
  if(novas.length)setTimeout(()=>toast('✨ Nova escolha disponível: '+novas.join(', ')),700)}catch(e){}}
/* aviso fixo (acima do conteúdo, em qualquer aba) */
function chBanner(f){
 const P=chPend(f);if(!P.length)return'';
 return `<div class="chb" role="status">✨ <span>Escolha disponível: ${P.map(x=>`<b>${esc(x.g.n)}</b>`).join(', ')}</span>${P.slice(0,3).map(x=>`<button class="pri mini" data-a="chabrir" data-id="${esc(x.g.g)}">Escolher ${esc(x.g.n)}${x.falta>1?' ('+x.falta+')':''}</button>`).join('')}</div>`}
/* cartão dentro da aba Poderes */
function chHTML(f){
 let L;try{L=chInfo(f).filter(x=>!x.bloq||x.tem.length)}catch(e){L=[]}
 if(!L.length)return'';
 return `<div class="chc"><div class="gh">Escolhas de classe</div>${L.map(x=>{
  const g=x.g,n=x.tem.length,estado=x.falta>0?`<button class="pri mini" data-a="chabrir" data-id="${esc(g.g)}">Escolher${x.falta>1?' ('+x.falta+')':''}</button>`
   :x.perm==0?`<small class="mut2">libera no ${x.prox[0]}º nível</small>`
   :x.prox?`<small class="mut2">próxima no ${x.prox[0]}º nível</small>`:'<small class="mut2">✓ completo</small>';
  return `<div class="chl"><div><b>${esc(g.n)}</b> <small class="mut2">${esc(x.cl)}${g.a?' · '+esc(g.a):''}</small>${n?`<div class="chs">${x.tem.map(p=>esc(p.n)).join(' · ')}</div>`:''}</div><span class="chn${n>x.perm?' ex':''}" title="${n>x.perm?'Além do permitido pelo nível atual':'Escolhidos / permitidos'}">${n}/${x.perm}</span>${estado}</div>`}).join('')}</div>`}
/* janela de escolha */
function chModal(gid){
 const f=cur();if(!f)return'';const x=chInfo(f).find(i=>i.g.g==gid);if(!x)return'';
 const tem=new Set(x.tem.map(p=>p.n)),fx=new Set(x.g.fx||[]),mn=x.g.mn||{},multi=x.falta>1;
 const ops=x.ops.filter(p=>!tem.has(p.n)&&(mn[p.n]||0)<=x.niv);
 return `<h2>${esc(x.g.n)} <span class="badge">${esc(x.cl)} · nível ${x.niv}</span></h2>
 <p class="dica">${x.g.nota?esc(x.g.nota)+' ':''}${multi?`Marque até <b>${x.falta}</b> opções.`:'Escolha <b>uma</b> opção.'} Toque no nome para ler o texto.</p>
 <div class="mlist">${ops.map(p=>`<div class="chop"><input type="${multi?'checkbox':'radio'}" name="chop" value="${esc(p.n)}" aria-label="${esc(p.n)}"${multi&&fx.has(p.n)?' checked':''}><details class="pw"><summary><b>${esc(p.n)}</b>${multi&&fx.has(p.n)?'<small>inicial</small>':''}</summary><div class="corpo"><p>${esc(p.d)}</p>${p.f?`<small class="mut2">${esc(p.f)}</small>`:''}</div></details></div>`).join('')||'<p class="dica">Não há mais opções disponíveis.</p>'}</div>
 <div class="row" style="margin-top:12px;gap:8px"><button class="pri" data-a="chok" data-id="${esc(gid)}">Confirmar</button><button type="button" onclick="closeModal()">Cancelar</button></div>`}
function chConfirmar(f,gid){
 const x=chInfo(f).find(i=>i.g.g==gid);if(!x)return;
 const sel=[...document.querySelectorAll('#modal input[name=chop]:checked')].map(i=>i.value);
 if(!sel.length)return toast('Marque uma opção');
 if(sel.length>x.falta)return toast(`Você pode escolher só ${x.falta} agora`);
 let n=0;
 sel.forEach(nome=>{const o=x.ops.find(p=>p.n==nome);if(o&&!f.pod.some(p=>p.t=='escolha'&&p.g==x.g.g&&p.n==nome)){f.pod.push({...JSON.parse(JSON.stringify(o)),id:uid(),cx:1});n++}});
 closeModal();save();renderFichas();toast(n?`Escolhido: ${sel.join(', ')}`:'Nada novo para adicionar');
 chAviso(f)}
/* rótulo no Compêndio (quando abre um poder t:'escolha') */
function chRotulo(o){
 if(o.t!='escolha')return'';
 const cl=CAT().cls.find(k=>k.n==o.s),g=cl&&(cl.ch||[]).find(k=>k.g==o.g);
 return g?`${g.n}: ${g.q.map(([nv,t])=>`${t} no ${nv}º nível`).join(', ')}${g.rq?' (depois de: '+g.rq.join(' ou ')+')':''}`:''}
/* texto curto das regras de escolha de uma classe (cartão do Compêndio) */
function chResumo(cl){
 return (cl.ch||[]).map(g=>`<p class="mut2"><b>${esc(g.n)}</b> (${esc(g.a||'')}) — ${g.q.map(([nv,t])=>`${t} no ${nv}º nível`).join(', ')}${g.rq?`, depois de escolher ${esc(g.rq.join(' ou '))}`:''}.${g.nota?' '+esc(g.nota):''}</p>`).join('')}
/* ao mudar classe/nível/raça: limpa escolhas órfãs e avisa as novas */
{const _hb=hbAuto;
 hbAuto=function(f){_hb(f);try{if(!f)return;if(chLimpa(f))save();chAviso(f)}catch(e){}}}
