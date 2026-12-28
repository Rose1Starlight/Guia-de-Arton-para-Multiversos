/* 🐾 Invocações e companheiros guardados na ficha (f.invoc): Conjurar Monstro, Corin, melhor amigo e outros. */
(function(){
'use strict';
const h=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const TAM={1:'Pequeno/Médio',2:'Grande',3:'Enorme'};
const der=f=>{try{return derive(f)}catch(e){return {atr:{}}}};
const nvClasse=(f,n)=>(f.classes||[]).filter(c=>norm(c.n||'').includes(n)).reduce((a,c)=>a+(+c.niv||0),0);
function coloca(f,t,c){
 if(c.k=='corin')corin(f,c);if(c.k=='amigo'&&c.am)amigo(f,c);
 vtNovo({nome:c.n,img:c.img||'',invk:f.id+':'+c.k,...(c.pv?{pv:c.pv,pvm:c.pv}:{}),def:c.def||0,desl:c.desl??9,tam:c.tam||1,x:t.x+(t.tam||1),y:t.y,owner:t.owner});
 if(c.nota&&window.VX&&VX.chat)VX.chat('🐾 '+c.n,c.nota)}
/* mantém o nome e a imagem escolhidos quando a criatura é recalculada ou conjurada de novo */
function guarda(f,c){f.invoc=f.invoc||[];c.k=c.k||'x'+Date.now().toString(36);const i=f.invoc.findIndex(x=>x.k==c.k);
 if(i<0)f.invoc.push(c);else{const v=f.invoc[i];if(v.nm)Object.assign(c,{n:v.n,nm:1});c.img=c.img||v.img;f.invoc[i]=c}save();return c}
function atualizaTokens(f,c){VT.tokens.filter(t=>t.invk==f.id+':'+c.k).forEach(t=>{t.nome=c.n;t.img=c.img||'';vtSalvaT(t,true)});vtDraw()}
function corin(f,c){const A=der(f).atr,int=+A.int||0,des=+A.des||0,nv=c.nv,rd=5+(nv>=17?15:nv>=11?10:nv>=5?5:0);
 c.pv=20+int+(nv-1)*(5+int);c.def=5+des+int;c.desl=6;c.nota=`Corin nível ${nv}: PV ${c.pv} · Def ${c.def} (5 + Des ${des} + Int ${int}) · RD ${rd} · 6m · cobertura total ao piloto`}
const achaMonstro=f=>Object.values(f).filter(Array.isArray).flat().find(x=>x&&x.n=='Conjurar Monstro'&&Array.isArray(x.ap));
/* abre a janela da magia (desconta os PM de quem conjurou) e depois cria o monstro */
function conjura(f,t,p){
 if(typeof MJ!='undefined')MJ.M=null;
 const r=typeof RMOD!='undefined'?RMOD:null,on=r&&r.on;if(r)r.on=true;
 mjLancar(f,p,()=>{
  const usados=p.ap.map((a,i)=>({a,q:Math.round(+((typeof MJ!='undefined'&&MJ.M&&MJ.M.ap||{})[i])||0)})).filter(x=>x.q>0);
  const c={k:'conj',n:'Monstro Conjurado',pv:20,desl:9,tam:1,atq:'2d4+2'};let D;try{D=derive(f)}catch(e){}
  c.def=+(D&&(D.def&&D.def.tot!=null?D.def.tot:D.def))||0;
  usados.forEach(({a})=>{const m=a.match(/tamanho do monstro para (\S+?)\./i);if(!m)return;
   const pv=a.match(/(\d+) PV/),d=a.match(/deslocamento (\d+)m/),atq=a.match(/(\d+d\d+\+\d+)/);
   const tam=/Enorme/.test(m[1])?3:/Grande/.test(m[1])?2:1;
   if(pv&&+pv[1]>c.pv){c.pv=+pv[1];c.tam=tam;if(d)c.desl=+d[1];if(atq)c.atq=atq[1]}});
  usados.forEach(({a,q})=>{if(/aumenta o deslocamento do monstro em \+3m/i.test(a))c.desl+=3*q;
   if(/aumenta os PV do monstro em \+10/i.test(a))c.pv+=10*(c.tam+(c.atq=='2d4+2'?0:1))*q});
  c.nota=`PV ${c.pv} · Def ${c.def} · ${c.desl}m · ataque ${c.atq}`+usados.map(x=>` | ${x.q>1?x.q+'× ':''}${x.a}`).join('');
  coloca(f,t,guarda(f,c));VX.fecha('vxw-inv')});
 if(r)r.on=on}
/* Melhor amigo do Treinador (Heróis de Arton p. 20-21) */
const TIPOS={animal:{for:1,des:1,sab:1},construto:{con:2},'espírito':{sab:1,car:1},monstro:{for:1,des:1},'morto-vivo':{con:2}};
const PER={Acrobacia:'des',Atletismo:'for',Fortitude:'con',Furtividade:'des',Luta:'for','Percepção':'sab',Pontaria:'des',Reflexos:'des','Sobrevivência':'sab',Vontade:'sab'};
const TRQ=['Alado','Amigão','Amigo Feroz','Amigo Protetor','Amigo Veterano','Amigo Mestre','Anatomia Humanoide','Arma Natural Adicional','Asas','Bote','Condicionamento Especial','Deslocamento Especial','Magia Inata','Manobra Ensaiada','Reanimação Sombria','Redução de Dano','Sopro','Táticas de Matilha','Treinamento de Companhia','Treinamento Defensivo','Treinamento Marcial','Veloz'];
function amigo(f,c){const m=c.am,nv=nvClasse(f,m.eclet?'':'treinador')||1,car=+der(f).atr.car||0,T=new Set(m.tr),meio=Math.floor(nv/2),pat=nv>=17?3:nv>=11?2:nv>=5?1:0;
 const A={for:1,des:1,con:1,int:T.has('Anatomia Humanoide')?-2:-4,sab:1,car:0};
 Object.entries(TIPOS[m.tipo]).forEach(([k,v])=>A[k]+=v);Object.keys(A).forEach(k=>A[k]+=+(m.aj||{})[k]||0);if(T.has('Amigão'))A.for++;
 const vel=T.has('Veloz'),trein=new Set(m.per);if(m.tipo=='animal'){trein.add('Percepção');trein.add('Sobrevivência')}if(vel)trein.add('Atletismo');
 const bt=nv>=15?6:nv>=7?4:2,per=Object.entries(PER).map(([p,a])=>`${p}${trein.has(p)?'*':''} +${meio+A[a]+(trein.has(p)?bt:0)}`.replace('+-','−'));
 const feroz=T.has('Amigo Feroz'),marc=T.has('Treinamento Marcial')?2+pat:0,passos=['1d8','1d10','1d12','3d6'],dado=passos[(feroz?1:0)+(T.has('Amigão')?1:0)];
 const atq=meio+A.for+(trein.has('Luta')?bt:0)+(feroz?2:0)+marc,am=20-(feroz?2:0)-(m.tipo=='animal'?1:0);
 const intens=m.treino=='Treino Intensivo',rd=Math.max(T.has('Redução de Dano')?5:0,intens?(nv>=17?15:nv>=11?10:5):0);
 c.pv=16+A.con+(nv-1)*(4+A.con)+(intens?4*nv:0);c.def=10+A.des+car+(T.has('Treinamento Defensivo')?nv:meio)+(vel?2:0);
 c.desl=12+(vel?3:0);c.tam=T.has('Amigão')?3:m.tam=='Grande'?2:1;
 const armas=(T.has('Anatomia Humanoide')?0:1)+(m.tipo=='monstro'?1:0)+(T.has('Arma Natural Adicional')?1:0);
 c.nota=`${m.tipo} ${T.has('Amigão')?'Enorme':m.tam} · nível ${nv} · PV ${c.pv} · Def ${c.def} · ${c.desl}m${rd?' · RD '+rd:''}
For ${A.for}, Des ${A.des}, Con ${A.con}, Int ${A.int}, Sab ${A.sab}, Car ${A.car}
${armas?`${armas} arma(s) natural(is): +${atq}, ${dado}+${A.for+marc} ${m.dano} (${am<20?am+'/':''}x2)`:'Sem arma natural'}
Perícias: ${per.join(', ')}
Truques: ${m.tr.join(', ')||'nenhum'}${m.obs?'\n'+m.obs:''}`}
function formAmigo(f,w){const c=(f.invoc||[]).find(x=>x.k=='amigo')||{},m=c.am||{tipo:'animal',tam:'Médio',dano:'corte',per:[],tr:[],aj:{}},nv=nvClasse(f,'treinador')||1;
 const op=(L,s)=>L.map(x=>`<option${x==s?' selected':''}>${x}</option>`).join(''),ck=(n,L,S)=>L.map(x=>`<label class="vxck" style="display:inline-block;margin-right:8px"><input type="checkbox" name="${n}" value="${x}"${S.includes(x)?' checked':''}> ${x}</label>`).join('');
 w.querySelector('.vxb').innerHTML=`<div class="vxrow"><input id="amn" placeholder="Nome" value="${h(c.n)}" style="flex:1"></div>
 <div class="vxrow"><select id="amt">${op(Object.keys(TIPOS),m.tipo)}</select><select id="ams">${op(['Pequeno','Médio','Grande'],m.tam)}</select><select id="amd">${op(['corte','impacto','perfuração'],m.dano)}</select></div>
 <div class="vxrow"><select id="ame">${op(['Sem treino especializado','Conquistar pelos Números','Treino Intensivo'],m.treino)}</select><label class="vxck"><input type="checkbox" id="amc"${m.eclet?' checked':''}> Treinador Eclético</label></div>
 <b>Perícias (escolha 3)</b><div>${ck('per',Object.keys(PER),m.per)}</div>
 <b>Truques (base no nível ${nv}: ${2+Math.floor((nv-1)/3)}; confira os pré-requisitos)</b><div>${ck('tr',TRQ,m.tr)}</div>
 <div class="vxrow">Ajuste de atributos (Condicionamento etc.): ${['for','des','con','sab','car'].map(k=>`<label>${k} <input data-aj="${k}" type="number" value="${(m.aj||{})[k]||0}" style="width:44px"></label>`).join('')}</div>
 <textarea id="amo" rows="3" style="width:100%" placeholder="Magia Inata, manobra, sopro, equipamento, aparência…">${h(m.obs)}</textarea>
 <div class="vxrow"><button type="button" class="pri" data-iv="salvaam">Guardar melhor amigo</button></div>`}
/* outros poderes e magias (tabela em invocacoes-poderes.js) */
const meus=f=>(window.INV_EXTRA||[]).flatMap(e=>{const p=((e.magia?f.mag:f.pod)||[]).find(p=>e.re.test(p.n||''));return p?[{e,p}]:[]});
function dados(f){const D=der(f),A=D.atr||{};return {def:+(D.def&&D.def.tot!=null?D.def.tot:D.def)||0,car:+A.car||0,sab:+A.sab||0}}
const campos=(f,{e,p})=>e.campos?e.campos(f,p,dados(f)):[];
function criarExtra(f,t,{e,p},op,pronto){
 const x={f,p,op,ap:[],der:dados(f)};
 const fim=()=>{const n=Math.max(1,t.tam||1);
  e.criar(x).forEach((c,i)=>{c.k=p.n+':'+(c.k||i);c.tam=c.tam||1;c.src=p.n;c.op=op;guarda(f,c);coloca(f,{...t,x:t.x+(i%4)*c.tam,y:t.y+Math.floor(i/4)*c.tam},c)});pronto()};
 if(!e.magia){const pm=e.pm?e.pm(x):0;if(pm&&gastarPM(f,pm)===false)return;if(pm&&typeof renderFichas=='function')renderFichas();return fim()}
 if(typeof MJ!='undefined')MJ.M=null;
 const r=typeof RMOD!='undefined'?RMOD:null,on=r&&r.on;if(r)r.on=true;
 mjLancar(f,p,()=>{x.ap=(p.ap||[]).map((a,i)=>({a,q:Math.round(+((MJ.M&&MJ.M.ap||{})[i])||0)})).filter(u=>u.q>0);fim()});
 if(r)r.on=on}
function htmlExtra(f){return meus(f).map((m,j)=>{const {e,p}=m;
 return `<details class="vxdet" data-ex="${j}"><summary>${e.magia?'✨':'💠'} ${h(p.n)}</summary>${campos(f,m).map(([k,r,L])=>`<div class="vxrow"><label style="flex:1">${h(r)} ${L?`<select data-op="${k}">${L.map(o=>`<option>${h(o)}</option>`).join('')}</select>`:`<input data-op="${k}">`}</label></div>`).join('')}<div class="vxrow"><button type="button" class="pri" data-iv="extra" data-i="${j}">${e.magia?'Conjurar (PM e aprimoramentos)':e.pm?'Invocar (gasta PM)':'Colocar na cena'}</button></div></details>`}).join('')}
function abre(){
 const t=VT.tokens.find(x=>x.id==VT.sel),f=t&&vtFicha(t);
 if(!f||!vtFichaEd(f)){toast('Selecione um token ligado a uma ficha sua (o do invocador).');return}
 const w=VX.janela('vxw-inv','🐾 Invocações — '+h(f.nome||t.nome),'',360),mag=achaMonstro(f);
 const desenha=()=>{w.querySelector('.vxb').innerHTML=
  (mag?'<div class="vxrow"><button type="button" class="pri" data-iv="conj">✨ Conjurar Monstro (escolher aprimoramentos e gastar PM)</button></div>':'<small class="mut">A magia Conjurar Monstro não está nesta ficha.</small>')+
  htmlExtra(f)+
  ((f.invoc||[]).map((c,i)=>`<div class="vxrow" title="${h(c.nota)}">${c.img?`<img src="${h(c.img)}" alt="" style="width:32px;height:32px;border-radius:50%;object-fit:cover">`:'🐾'}<input data-nm="${i}" value="${h(c.n)}" aria-label="Nome" style="flex:1;min-width:0"><label title="Trocar imagem" style="cursor:pointer">🖼️<input type="file" accept="image/*" data-img="${i}" hidden></label><button type="button" data-iv="pôr" data-i="${i}">➕</button><button type="button" data-iv="del" data-i="${i}">✕</button></div>`).join('')||'<small class="mut">Nada guardado ainda.</small>')+
  `<details class="vxdet"><summary>🤖 Corin (usa Des e Int da ficha)</summary><div class="vxrow"><label>Nível <input id="ivn" type="number" min="1" max="20" value="${nvClasse(f,'piloto')||1}" style="width:54px"></label><select id="ivt"><option value="2">Grande</option><option value="3">Enorme</option></select><button type="button" data-iv="corin">Guardar</button></div></details>
  <div class="vxrow"><button type="button" data-iv="amigo">🐕 Montar / editar melhor amigo</button></div>
  <details class="vxdet"><summary>✨ Outra criatura</summary><div class="vxrow"><input id="ivx" placeholder="Nome" style="flex:1"><label>PV <input id="ivp" type="number" style="width:60px"></label><label>Def <input id="ivf" type="number" style="width:54px"></label></div><div class="vxrow"><input id="ivo" placeholder="Ataques, truques, anotações" style="flex:1"><button type="button" data-iv="outro">Guardar</button></div></details>`};
 (f.invoc||[]).forEach((c,i)=>c.k=c.k||(c.n=='Corin'?'corin':'old'+i));
 desenha();
 w.onchange=async e=>{const el=e.target,d=el.dataset;
  if(d.nm!==undefined){const c=f.invoc[+d.nm];c.n=el.value.trim()||c.n;c.nm=1;save();atualizaTokens(f,c)}
  if(d.img!==undefined&&el.files[0]){const c=f.invoc[+d.img],u=URL.createObjectURL(el.files[0]),r=await vtReduG(u,256);URL.revokeObjectURL(u);
   if(!r)return toast('Não consegui ler essa imagem.');c.img=r.d;save();atualizaTokens(f,c);desenha()}};
 w.onclick=e=>{const b=e.target.closest('[data-iv]');if(!b)return;const a=b.dataset.iv,i=+b.dataset.i,v=id=>w.querySelector(id).value,n=id=>Math.round(+v(id)||0);
  if(a=='conj')return conjura(f,t,mag);
  if(a=='extra'){const op={};b.closest('[data-ex]').querySelectorAll('[data-op]').forEach(el=>op[el.dataset.op]=el.value.trim());return criarExtra(f,t,meus(f)[i],op,desenha)}
  if(a=='pôr'){const c=f.invoc[i];
   /* criatura já guardada: repete o poder com as mesmas escolhas, recriando o grupo todo (cobra o custo de novo) */
   if(c.src){const m=meus(f).find(m=>m.p.n==c.src);if(!m)return toast(c.src+' não está mais nesta ficha.');
    if(!m.e.magia&&!m.e.pm)return coloca(f,t,c);return criarExtra(f,t,m,c.op,desenha)}if(c.k!='conj')return coloca(f,t,c);
   return mag?conjura(f,t,mag):toast('A magia Conjurar Monstro não está mais nesta ficha.')}
  if(a=='del'){f.invoc.splice(i,1);save()}
  if(a=='corin'){const c={k:'corin',n:'Corin',nv:Math.min(20,Math.max(1,n('#ivn'))),tam:n('#ivt')};corin(f,c);guarda(f,c)}
  if(a=='amigo')return formAmigo(f,w);
  if(a=='salvaam'){const marc=x=>[...w.querySelectorAll(`[name=${x}]:checked`)].map(e=>e.value),aj={};w.querySelectorAll('[data-aj]').forEach(e=>aj[e.dataset.aj]=+e.value||0);
   const per=marc('per');if(per.length>3)return toast('Escolha no máximo 3 perícias.');
   const c={k:'amigo',n:v('#amn').trim()||'Melhor Amigo',nm:1,am:{tipo:v('#amt'),tam:v('#ams'),dano:v('#amd'),treino:v('#ame'),eclet:w.querySelector('#amc').checked,per,tr:marc('tr'),aj,obs:v('#amo')}};
   amigo(f,c);atualizaTokens(f,guarda(f,c))}
  if(a=='outro'){const nm=v('#ivx').trim();if(!nm)return toast('Dê um nome.');guarda(f,{n:nm,pv:n('#ivp'),def:n('#ivf'),nota:v('#ivo')})}
  desenha()}}
window.invAbrir=abre;
})();
