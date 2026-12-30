/* =====================================================================
   ESCOLHAS DE CLASSE E DE RAÇA — clã, escola, sinais, ordem, caminho, técnica, devoção,
   origem/tamanho/dons das raças modulares (Amálgamo, Soberano, Vanir, Volün)…
   · Cada classe — ou raça — pode ter  ch:[{g,n,a,q:[[nível,total]],fx?,rq?,ro?,mn?,nota?,op:[…]}]
       g = id do grupo · n = nome da escolha · a = habilidade que pede a escolha
       q = quantas opções a classe já pode ter em cada nível (ex.: [[1,2],[7,5]])
       fx = opções já marcadas ao abrir (ex.: Axii e Igni)
       rq = a escolha só aparece depois de a ficha ter UM destes poderes (ex.: a linhagem
            só depois do caminho “Feiticeiro”)
       ro = {opção: [poderes]} — a opção só aparece depois de a ficha ter UM dos poderes (ex.: os
            dons esotéricos do Volün só para quem escolheu o formato Esotérico)
       Raças: o campo Raça da ficha precisa bater com o nome da raça no catálogo; a raça conta como
            “nível 1” (q:[[1,total]]) e a escolha é liberada assim que a raça é definida.
       mn = {opção: nível mínimo} para opções que só aparecem a partir de certo nível
       op = nomes dos poderes t:'escolha' (catálogo) com g = id do grupo
     (as opções também podem ser adicionadas direto pelo 📚 Compêndio).
   · Quando a classe/nível libera uma escolha, aparece um aviso com o botão “Escolher”
     (acima das abas e na aba 💠 Poderes). A opção entra na ficha como poder.
   · Escolhas feitas pelo botão pertencem à classe: se a classe sai da ficha (ou o poder
     de que dependem é removido), elas saem junto e o aviso volta quando a classe retornar.
     Para trocar, clique no ✕ ao lado da escolha (cartão “Escolhas de classe e raça”, aba 💠 Poderes) ou apague
     o poder (🗑 Remover da ficha): o botão “Escolher” volta. Dá para desfazer pelo aviso que aparece.
     Remover uma escolha da qual outras dependem (ex.: o caminho “Feiticeiro” e sua linhagem) leva os dependentes junto.
   ===================================================================== */
const CHVISTO={};
/* fontes extras (ex.: origem Criação dos Deuses), registradas pelos arquivos de dados em CH_EXTRA */
const chExtra=f=>(window.CH_EXTRA||[]).filter(x=>x.quando(f)).map(x=>({nome:x.nome,ch:x.ch(f)}));
/* fontes de escolha da ficha: cada classe (com o nível somado) e a raça (se tiver ch) */
function chFontes(f){
 const C=CAT(),out=[],niveis={};let tot=0;
 (f.classes||[]).forEach(c=>{const n=+c.niv||0;tot+=n;if(c.n)niveis[c.n]=(niveis[c.n]||0)+n});
 Object.entries(niveis).forEach(([nome,niv])=>{const cl=C.cls.find(k=>k.n==nome);if(cl&&cl.ch)out.push({nome,niv,src:cl,raca:false})});
 const r=f.raca?(C.rac||[]).find(k=>norm(k.n)==norm(racaBase(f.raca))):null;
 if(r&&r.ch)out.push({nome:r.n,niv:Math.max(1,tot),src:r,raca:true});
 chExtra(f).forEach(x=>out.push({nome:x.nome,niv:1,src:x,raca:false,extra:true}));
 return out}
/* a opção p (de um grupo g) já pode ser escolhida? (ro = poderes exigidos por opção) */
const chRo=(f,g,nome,eu)=>{const r=g.ro&&g.ro[nome];return !r||r.some(n=>f.pod.some(q=>q!==eu&&q.n==n))};
/* texto da quantidade: classes por nível, raças “N à escolha” */
const chQtd=(g,raca)=>g.obr?`${g.obr} à escolha (+1 opcional por patamar)`:g.q.map(([nv,t])=>raca?`${t} à escolha`:`${t} no ${nv}º nível`).join(', ');
/* situação de cada escolha das classes e da raça da ficha */
function chInfo(f){
 const C=CAT(),out=[];
 chFontes(f).forEach(({nome,niv,src,raca,extra})=>{
  src.ch.forEach(g=>{
   const ops=C.pod.filter(p=>p.t=='escolha'&&p.g==g.g&&(g.sg?g.op.includes(p.n):p.s==nome));if(!ops.length)return;/* sg: opções compartilhadas entre raças, filtradas pela lista op */
   const bloq=!!(g.rq&&!g.rq.some(n=>f.pod.some(p=>p.n==n)));
   let perm=0,prox=null;
   g.q.forEach(([nv,tot])=>{if(niv>=nv)perm=tot;else if(!prox)prox=[nv,tot]});
   if(bloq)perm=0;
   const nomes=new Set(g.op),tem=f.pod.filter(p=>(p.t=='escolha'&&p.g==g.g&&(!g.sg||nomes.has(p.n)))||((p.s==nome||g.sg)&&nomes.has(p.n)&&!(raca&&p.auto&&p.t=='racial')));/* poder racial automático antigo (de quando chassi/fonte eram fixos) não conta como escolha feita */
   out.push({cl:nome,niv,g,ops,perm,prox,tem,bloq,raca,extra,falta:Math.max(0,perm-tem.length)})})});
 return out}
const chPend=f=>{try{return chInfo(f).filter(x=>x.falta>0&&(x.g.obr==null||x.tem.length<x.g.obr))}/* g.obr: só as primeiras cobram aviso; o resto é opcional */catch(e){return[]}};
const chMarca=f=>chPend(f).length?' ●':'';
/* tira da ficha as escolhas (feitas pelo botão) cuja classe/raça saiu ou cujo pré-requisito sumiu */
function chLimpa(f){
 const C=CAT(),cls=new Set((f.classes||[]).map(c=>c.n).filter(Boolean)),rc=norm(racaBase(f.raca)||'#');let tot=0,mudou=true;
 while(mudou){mudou=false;
  f.pod=f.pod.filter(p=>{
   if(p.t!='escolha'||!p.cx)return true;
   const src=[...C.cls.filter(k=>cls.has(k.n)),...(C.rac||[]).filter(k=>norm(k.n)==rc),...chExtra(f)].find(k=>(k.ch||[]).some(z=>z.g==p.g)),g=src&&src.ch.find(k=>k.g==p.g);
   const fora=!src||!!(g&&g.sg&&!g.op.includes(p.n))||!!(g&&g.rq&&!g.rq.some(n=>f.pod.some(q=>q!==p&&q.n==n)))||!!(g&&!chRo(f,g,p.n,p));
   if(fora){mudou=true;tot++;return false}return true})}
 return tot}
/* esconde do catálogo de poderes da ficha o que não faz sentido adicionar agora:
   · heranças soltas (na:true) de escolhas já tratadas pelo botão “Escolher”;
   · opções de uma escolha de classe que já está completa (ex.: já tem uma linhagem → somem as outras);
   · opções cuja escolha ainda está bloqueada por um pré-requisito (ex.: linhagem sem ser feiticeiro,
     dom esotérico sem ser volün esotérico) */
function chOculta(f,p){
 try{
  if(p.na)return true;
  if(p.t!='escolha'||!p.g)return false;
  if(f.pod.some(q=>q.t=='escolha'&&q.g==p.g&&q.n==p.n))return false;
  const x=chInfo(f).find(i=>i.g.g==p.g&&(i.cl==p.s||i.g.sg));
  if(!x)return false;
  return x.bloq||x.falta<=0||!chRo(f,x.g,p.n)
 }catch(e){return false}}
/* avisa quando uma escolha nova é liberada (uma vez por classe/nível) */
function chAviso(f){
 try{
  const P=chInfo(f),pre=f.id+'|',ok=new Set(P.map(x=>pre+x.g.g)),novas=[];
  Object.keys(CHVISTO).forEach(k=>{if(k.startsWith(pre)&&!ok.has(k))delete CHVISTO[k]});
  P.forEach(x=>{const k=pre+x.g.g,v=CHVISTO[k]||0,obrig=x.g.obr==null||x.tem.length<x.g.obr;if(x.perm>v&&x.falta>0&&obrig)novas.push(x.g.n);CHVISTO[k]=x.perm});
  if(novas.length)setTimeout(()=>toast('✨ Nova escolha disponível: '+novas.join(', ')),700)}catch(e){}}
/* aviso fixo (acima do conteúdo, em qualquer aba) */
function chBanner(f){
 const P=chPend(f);if(!P.length)return'';
 return `<div class="chb" role="status">✨ <span>Escolha disponível: ${P.map(x=>`<b>${esc(x.g.n)}</b>`).join(', ')}</span>${P.slice(0,3).map(x=>`<button class="pri mini" data-a="chabrir" data-id="${esc(x.g.g)}">Escolher ${esc(x.g.n)}${x.falta>1?' ('+x.falta+')':''}</button>`).join('')}</div>`}
/* cartão dentro da aba Poderes */
function chHTML(f){
 let L;try{L=chInfo(f).filter(x=>!x.bloq||x.tem.length)}catch(e){L=[]}
 if(!L.length)return'';
 return `<div class="chc"><div class="gh">Escolhas de classe e raça</div>${L.map(x=>{
  const g=x.g,n=x.tem.length,estado=x.falta>0?`<button class="pri mini" data-a="chabrir" data-id="${esc(g.g)}">Escolher${x.falta>1?' ('+x.falta+')':''}</button>`
   :x.perm==0?`<small class="mut2">libera no ${x.prox[0]}º nível</small>`
   :x.prox?`<small class="mut2">próxima no ${x.prox[0]}º nível</small>`:'<small class="mut2">✓ completo</small>';
  return `<div class="chl"><div><b>${esc(g.n)}</b> <small class="mut2">${x.raca?'Raça ':''}${esc(x.cl)}${g.a?' · '+esc(g.a):''}</small>${n?`<div class="chs">${x.tem.map(p=>`<span class="chip">${esc(p.n)}<button class="mini" data-a="chrem" data-id="${p.id}" title="Remover esta escolha da ficha (dá para desfazer)" aria-label="Remover ${esc(p.n)}">✕</button></span>`).join('')}</div>`:''}</div><span class="chn${n>x.perm?' ex':''}" title="${n>x.perm?'Além do permitido pelo nível atual':'Escolhidos / permitidos'}">${n}/${x.perm}</span>${estado}</div>`}).join('')}</div>`}
/* janela de escolha */
function chModal(gid){
 const f=cur();if(!f)return'';const x=chInfo(f).find(i=>i.g.g==gid);if(!x)return'';
 const tem=new Set(x.tem.map(p=>p.n)),fx=new Set(x.g.fx||[]),mn=x.g.mn||{},multi=x.falta>1;
 const ops=x.ops.filter(p=>!tem.has(p.n)&&(mn[p.n]||0)<=x.niv&&chRo(f,x.g,p.n));
 return `<h2>${esc(x.g.n)} <span class="badge">${x.extra?esc(x.cl):x.raca?'Raça '+esc(x.cl):esc(x.cl)+' · nível '+x.niv}</span></h2>
 <p class="dica">${x.g.nota?esc(x.g.nota)+' ':''}${multi?`Marque até <b>${x.falta}</b> opções.`:'Escolha <b>uma</b> opção.'} Toque no nome para ler o texto.</p>
 <div class="mlist">${ops.map(p=>`<div class="chop"><input type="${multi?'checkbox':'radio'}" name="chop" value="${esc(p.n)}" aria-label="${esc(p.n)}"${multi&&fx.has(p.n)?' checked':''}><details class="pw"><summary><b>${esc(p.n)}</b>${multi&&fx.has(p.n)?'<small>inicial</small>':''}</summary><div class="corpo"><p>${esc(p.d)}</p>${p.f?`<small class="mut2">${esc(p.f)}</small>`:''}</div></details></div>`).join('')||'<p class="dica">Não há mais opções disponíveis.</p>'}</div>
 <div class="row" style="margin-top:12px;gap:8px"><button class="pri" data-a="chok" data-id="${esc(gid)}">Confirmar</button><button type="button" onclick="closeModal()">Cancelar</button></div>`}
function chConfirmar(f,gid){
 const x=chInfo(f).find(i=>i.g.g==gid);if(!x)return;
 const sel=[...document.querySelectorAll('#modal input[name=chop]:checked')].map(i=>i.value);
 if(!sel.length)return toast('Marque uma opção');
 if(sel.length>x.falta)return toast(`Você pode escolher só ${x.falta} agora`);
 let n=0;
 if(x.raca)f.pod=f.pod.filter(p=>!(p.auto&&p.t=='racial'&&p.s==x.cl&&x.g.op.includes(p.n)));/* tira o automático antigo que a escolha substitui */
 sel.forEach(nome=>{const o=x.ops.find(p=>p.n==nome);if(o&&!f.pod.some(p=>p.t=='escolha'&&p.g==x.g.g&&p.n==nome)){f.pod.push({...JSON.parse(JSON.stringify(o)),id:uid(),cx:1});n++}});
 closeModal();save();renderFichas();toast(n?`Escolhido: ${sel.join(', ')}`:'Nada novo para adicionar');
 chAviso(f)}
/* rótulo no Compêndio (quando abre um poder t:'escolha') */
function chRotulo(o){
 if(o.t!='escolha')return'';
 const C=CAT(),tem=k=>(k.ch||[]).some(z=>z.g==o.g),cl=C.cls.find(k=>k.n==o.s&&tem(k))||C.cls.find(tem),rc=cl?null:((C.rac||[]).find(k=>k.n==o.s&&tem(k))||(C.rac||[]).find(tem)),src=cl||rc,g=src&&(src.ch||[]).find(k=>k.g==o.g);
 return g?`${g.n}: ${chQtd(g,!!rc)}${g.rq?' (depois de: '+g.rq.join(' ou ')+')':''}${g.ro&&g.ro[o.n]?' (só depois de: '+g.ro[o.n].join(' ou ')+')':''}`:''}
/* texto curto das regras de escolha de uma classe ou raça (cartão do Compêndio) */
function chResumo(cl,raca){
 return (cl.ch||[]).map(g=>`<p class="mut2"><b>${esc(g.n)}</b> (${esc(g.a||'')}) — ${chQtd(g,raca)}${g.rq?`, depois de escolher ${esc(g.rq.join(' ou '))}`:''}.${g.nota?' '+esc(g.nota):''}</p>`).join('')}
/* ao mudar classe/nível/raça: limpa escolhas órfãs e avisa as novas */
{const _hb=hbAuto;
 hbAuto=function(f){_hb(f);try{if(!f)return;if(chLimpa(f))save();chAviso(f)}catch(e){}}}

/* O Mashin deixou de ser raça: virou o Chassi Mashin do Golem (js/data/escolhas-raca.js).
   Fichas antigas com a raça “Mashin” são convertidas sem perder poderes: a raça passa a Golem,
   as maravilhas mecânicas viram escolhas do Golem e entra o Chassi Mashin. (Falta só a fonte de energia: o aviso ✨ pede.) */
function hbMigraMashin(f){
 /* fichas antigas com "Aggelus"/"Sulfure" passam a mostrar a raça completa */
 let sur=false;if(f&&/^(aggelus|sulfure)$/i.test(String(f.raca||'').trim())){const d=String(f.raca).trim().toLowerCase();f.raca=racaNome(d[0].toUpperCase()+d.slice(1));sur=true}
 if(!f||norm(f.raca||'')!='mashin')return sur;
 const C=CAT(),cp=o=>JSON.parse(JSON.stringify(o)),chassi=C.pod.find(p=>p.t=='escolha'&&p.s=='Golem'&&p.n=='Chassi Mashin');
 f.raca='Golem';
 f.pod=(f.pod||[]).filter(p=>!(p.s=='Mashin'&&(p.n=='Mashin (Chassi)'||p.n=='Maravilha Mecânica (Mashin)'))).map(p=>{
  if(p.s!='Mashin')return p;
  const c=C.pod.find(x=>x.t=='escolha'&&x.s=='Golem'&&x.n==p.n);
  return c?Object.assign(cp(c),{id:p.id}):p});
 if(chassi&&!f.pod.some(p=>p.t=='escolha'&&p.g=='golem-chassi'))f.pod.push(Object.assign(cp(chassi),{id:uid(),cx:1}));
 return true}
{const _sync=hbSync;hbSync=function(f,limpar){hbMigraMashin(f);return _sync(f,limpar)}}
try{if(typeof FX!='undefined'&&FX&&Array.isArray(FX.fichas)&&FX.fichas.filter(f=>hbMigraMashin(f)).length)saveNow()}catch(e){}
