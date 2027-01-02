/* =====================================================================
   🥷 FURTIVIDADE e LADINO no VTT (Tormenta20 — confira detalhes no livro)
   • Condição “Furtivo” no token. 🥷 Esconder-se rola Furtividade × Percepção e guarda no token quem percebeu.
   • Ataque pelo VTT: alvo que não percebeu fica desprevenido (−5 Defesa); quem ataca se revela.
   • Atacar um alvo furtivo que você não percebeu: camuflagem total (50% de falha).
   • Ladino: Ataque Furtivo (desprevenido ou flanqueado, até alcance curto, 1×/rodada, não multiplica no crítico),
     Sombra, Mente Criminosa, Especialista, A Pessoa Certa, Assassinar e Emboscar.
   ===================================================================== */
(()=>{'use strict';
const VX=window.VX=window.VX||{};
const e$=s=>VX.esc?VX.esc(s):String(s);
const nome=t=>(typeof vtNm=='function'?vtNm(t):t.nome)||'Token';
/* nome que pode ir para o chat da mesa (respeita nome oculto) */
const pub=t=>t.hNome?'???':nome(t);
const fold=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const rodada=()=>{const I=VT.cena&&VT.cena.ini;return I&&I.on&&I.l&&I.l.length?I.r:null};
const cond=t=>(t&&t.cond||[]).find(c=>c.id=='furtivo');
const ficha=t=>typeof vtFicha=='function'?vtFicha(t):null;
const deriva=f=>{try{return f?derive(f):null}catch(e){return null}};
const nivLadino=f=>((f&&f.classes)||[]).reduce((a,c)=>a+(fold(c.n).includes('ladino')?+c.niv||0:0),0);
/* Ninja (Mitos de Arton): Ataque Furtivo como o ladino; Ninjutsu baixa o dado uma categoria (d6→d4) */
const nivNinja=f=>((f&&f.classes)||[]).reduce((a,c)=>a+(fold(c.n).trim()=='ninja'?+c.niv||0:0),0);
const poder=(f,n)=>((f&&f.pod)||[]).find(p=>fold(p.n)==fold(n)&&p.on!==false);
const lado=t=>t.am!=null?'m':(t.char||t.owner)?'p':'m';
const salva=t=>{if(VX.salvaT)VX.salvaT(t);else vtSalvaT(t,true)};
const redesenha=()=>{try{vtSync()}catch(e){}try{vtPainel(true)}catch(e){}try{vtDraw()}catch(e){}};
const chat=(titulo,formula,total,cls)=>VX.chat&&VX.chat(titulo,formula,total,cls);
const temCond=(t,...ids)=>(t.cond||[]).some(c=>ids.includes(c.id));
const DESPREV=['desprevenido','indefeso','agarrado','atordoado','cego','surpreendido','paralisado','inconsciente','petrificado'];
/* distância em metros entre as bordas (adjacente = 1 quadrado) */
function quad(a,b){const dx=Math.max(0,a.x-(b.x+b.tam),b.x-(a.x+a.tam)),dy=Math.max(0,a.y-(b.y+b.tam),b.y-(a.y+a.tam));return Math.max(dx,dy)+1}
const metros=(a,b)=>quad(a,b)*(+(VT.cena&&VT.cena.m)||1.5);
/* flanqueio: um aliado de pé, adjacente ao alvo e do lado oposto ao atacante */
function flanqueia(A,T){
 const fT=ficha(T);if(nivLadino(fT)>=8)return null;   // Olhos nas Costas
 const c=t=>({x:t.x+t.tam/2,y:t.y+t.tam/2}),o=c(T),a=c(A),ax=a.x-o.x,ay=a.y-o.y;
 return (VT.tokens||[]).find(b=>{if(b.id==A.id||b.id==T.id||lado(b)!=lado(A)||(b.oculto&&!A.oculto)||quad(b,T)>1)return false;
  if(temCond(b,'inconsciente','paralisado','atordoado','indefeso','petrificado','caido')||(+b.pvm>0&&+b.pv<=0))return false;
  const p=c(b),bx=p.x-o.x,by=p.y-o.y,L=Math.hypot(ax,ay)*Math.hypot(bx,by);return L>0&&(ax*bx+ay*by)/L<=-0.9})||null}
function gastaPM(t,n){const tmp=Math.max(0,+t.pmt||0),pm=+t.pm||0;if(tmp+pm<n){toast(`PM insuficiente (precisa de ${n}).`);return false}
 const u=Math.min(tmp,n);if(u)vtAplica('pmt',tmp-u,t.id);if(n-u)vtAplica('pm',pm-(n-u),t.id);return true}
const imune=T=>{if(temCond(T,'imunecrit'))return true;
 if(T.am!=null&&window.AMF){const a=AMF.find(x=>x.id==T.am);if(a&&/imun[^.;]*(cr[ií]tico|furtivo)/i.test([a.dx,a.im,JSON.stringify(a.hb||'')].join(' ')))return true}return false};

/* ---------- CAMUFLAGEM (leve 20%, total 50%) ----------
   Fontes: marcador no token (Camuflagem leve / total), efeitos da ficha (alvos camufl, camuft e camufs = total só submerso,
   valendo com o marcador Nadando) e condições da regra. Devolve {ch: limite no 1d10 (0, 2 ou 5), n: 'leve'|'total', de: origem}. */
function camuf(T){
 const f=deriva(ficha(T)),E=(f&&f.E)||{},sub=temCond(T,'nadando');
 const tot=temCond(T,'camuftotal')?'marcador':E.camuft>0?'ficha':E.camufs>0&&sub?'ficha (submerso)':'';
 if(tot)return{ch:5,n:'total',de:tot};
 if(temCond(T,'camufleve'))return{ch:2,n:'leve',de:'marcador'};
 if(E.camufl>0)return{ch:2,n:'leve',de:'ficha'};
 return{ch:0,n:'',de:''}}
/* quem ignora camuflagem leve: Instintos Aguçados; Sedento por Sangue contra alvo sangrando */
const ignoraLeve=(A,T)=>{const f=ficha(A);return !!f&&(!!poder(f,'Instintos Aguçados')||(!!poder(f,'Sedento por Sangue')&&temCond(T,'sangrando')))};
VX.camuf=camuf;

/* ---------- ATAQUE: antes da rolagem ---------- */
function antes(A,T,w){
 const R={def:0,atk:0,falha:false,notas:[],A,T,w,dados:0};
 const f=ficha(A),h=cond(A),oculto=!!h&&!(h.viu||[]).includes(T.id);
 /* token sem ficha não recebe as penalidades de Defesa em t.def: soma aqui */
 if(!ficha(T)&&VX.condDef)R.def+=VX.condDef(T).v;
 const ja=temCond(T,...DESPREV);
 if(oculto){if(!ja){R.def-=5}R.notas.push('🥷 atacando escondido: alvo desprevenido')}
 else if(h)R.notas.push('👁️ o alvo já tinha percebido o atacante');
 const hT=cond(T);
 if(hT&&!(hT.viu||[]).includes(A.id)){const d=1+Math.floor(Math.random()*10);R.falha=d<=5;R.notas.push(`🌫️ alvo furtivo (camuflagem total, 1d10=${d}: ${R.falha?'errou':'passou'})`)}
 else{const cm=camuf(T);
  if(cm.ch&&cm.n=='leve'&&ignoraLeve(A,T))R.notas.push('👁️ ignora camuflagem leve');
  else if(cm.ch){const d=1+Math.floor(Math.random()*10);R.falha=d<=cm.ch;R.notas.push(`🌫️ alvo com camuflagem ${cm.n} (${cm.ch==5?'50':'20'}%, 1d10=${d}: ${R.falha?'errou':'passou'})`)}}
 const fl=w&&w.sk!='pont'&&w.id!='des'&&quad(A,T)<=1?flanqueia(A,T):null;
 if(fl){R.atk+=2;R.notas.push(`⚔️ flanqueando com ${pub(fl)} (+2)`)}
 const nl=nivLadino(f)+nivNinja(f);
 if(nl&&w&&(oculto||ja||fl)){
  const r=rodada();
  if(metros(A,T)>9)R.notas.push('🗡️ sem Ataque Furtivo: alvo além do alcance curto');
  else if(imune(T))R.notas.push('🗡️ alvo imune a Ataque Furtivo');
  else if(r!=null&&A.sfRod===r)R.notas.push('🗡️ Ataque Furtivo já usado nesta rodada');
  else{
   R.dados=Math.ceil(nl/2);
   const as=A.assas;if(as&&as.t==T.id&&(as.r==null||r==null||(r>=as.r&&r<=as.r+1))){R.dados*=2;R.assas=true}
   const it=(f.inv||[]).find(i=>i.id==w.id);R.face=(it&&(it.enc||[]).some(n=>/^Assassina/.test(n))?8:6)-(!nivLadino(f)&&poder(f,'Shunin: Ninjutsu')?2:0)}}
 return R}

/* ---------- ATAQUE: depois de saber se acertou (acrescenta o dano furtivo às partes) ---------- */
function depois(R,ps,acerto,max){
 const {A,T}=R,atq=ps[0],f=ficha(A);
 if(R.dados&&acerto!==false){
  let tx=`${pub(A).slice(0,18)} — Ataque Furtivo${R.assas?' (Assassinar)':''}: ${R.dados}d${R.face}`;
  if(max&&typeof rmMaxTxt=='function')tx=rmMaxTxt(tx);
  try{const x=dxLinha(tx,{modo:'n'});if(x&&x[0]){x[0].cls='';ps.push(x[0])}}catch(e){toast('⚠️ '+e.message)}
  const r=rodada();if(r!=null&&acerto===true)A.sfRod=r;
  if(R.assas&&acerto===true)delete A.assas;
  const l=[];
  if(poder(f,'Roubo de Mana'))l.push(`Roubo de Mana: +${R.dados} PM temp. e o alvo perde 1 PM (1×/cena)`);
  if(poder(f,'Mão na Boca'))l.push('Mão na Boca: teste de agarrar como ação livre');
  if(poder(f,'Ladrão Arcano'))l.push('Ladrão Arcano: pode roubar uma magia já vista');
  if(l.length)R.notas.push(l.join(' · '))}
 if(cond(A)){A.cond=A.cond.filter(c=>c.id!='furtivo');if(!A.cond.length)delete A.cond;A.atacouRod=rodada();A.atacou=Date.now();
  R.notas.push(`revelado; esconder-se de novo só no fim do turno (${poder(f,'Sombra')?'−10':'−20'})`)}
 salva(A);
 if(R.notas.length)atq.detalhe=(atq.detalhe?atq.detalhe+' · ':'')+R.notas.join(' · ');
 redesenha()}

/* ---------- ESCONDER-SE ---------- */
function percep(o){
 const f=ficha(o),d=deriva(f);
 if(d&&d.sk.perc){let v=d.sk.perc.tot;if(VX.condMod)v+=VX.condMod(o,'per','perc',d).v;if(VX.efxMod)v+=VX.efxMod(o,f,'per','perc',d).v;return v}
 if(o.am!=null&&window.AMF){const a=AMF.find(x=>x.id==o.am),m=a&&String(a.pc==null?'':a.pc).replace(/[–−]/g,'-').match(/-?\d+/);
  if(m){let v=+m[0];if(VX.condMod)v+=VX.condMod(o,'per','perc',null).v;return v}}
 return null}
const d20=()=>1+Math.floor(Math.random()*20);
function abre(A){
 if(!vtPode(A))return;
 if(window.carregaAmeacas&&!window.AMF_OK&&(VT.tokens||[]).some(t=>t.am!=null)){carregaAmeacas().then(()=>abre(A)).catch(()=>toast('Não consegui carregar as fichas de ameaças.'));return}
 const f=ficha(A),d=deriva(f),nl=nivLadino(f),sombra=poder(f,'Sombra'),mente=poder(f,'Mente Criminosa');
 let base=d&&d.sk.furt?d.sk.furt.tot:0;
 if(d&&VX.condMod)base+=VX.condMod(A,'per','furt',d).v;if(d&&VX.efxMod)base+=VX.efxMod(A,f,'per','furt',d).v;
 const atacou=rodada()!=null?A.atacouRod===rodada():Date.now()-(A.atacou||0)<60000;
 const obs=(VT.tokens||[]).filter(t=>t.id!=A.id&&(VT.gm||!VT.cid||!t.oculto)&&!temCond(t,'inconsciente')&&!(+t.pvm>0&&+t.pv<=0));
 const ck=(id,tx,on)=>`<label class="chk"><input type="checkbox" id="${id}"${on?' checked':''}> ${tx}</label>`;
 const semAuto=p=>!(p.au&&p.au.length);
 const w=VX.janela('vxw-furt',`🥷 Esconder-se — ${e$(nome(A))}`,`
  <div class="vxrow"><label>Furtividade <input id="fub" type="number" value="${base}" style="width:70px"></label><label>Outro bônus <input id="fuo" type="number" value="0" style="width:60px"></label></div>
  ${ck('fum',`Moveu-se mais da metade (${sombra?'sem penalidade: Sombra':'−5'})`,false)}
  ${ck('fua',`Atacou ou fez algo chamativo (${sombra?'−10':'−20'})`,atacou)}
  ${sombra&&semAuto(sombra)?ck('fus','Sombra: +2 (desmarque se já está na ficha)',true):''}
  ${mente&&semAuto(mente)&&d?ck('fui',`Mente Criminosa: +Int (${d.atr.int}) (desmarque se já está na ficha)`,true):''}
  ${nl&&d&&d.sk.furt&&d.sk.furt.tr?ck('fue',`Especialista: +${d.treino} (1 PM)`,false):''}
  ${nl>=20?ck('fup','A Pessoa Certa para o Trabalho: +10 (5 PM)',false):''}
  <p class="mut" style="margin:8px 0 4px">Quem pode notar (rola Percepção):</p>
  <div style="max-height:180px;overflow:auto">${obs.map(o=>{const p=percep(o);return `<div class="vxrow"><label class="chk" style="flex:1"><input type="checkbox" data-obs="${e$(o.id)}"${lado(o)!=lado(A)?' checked':''}> ${e$(nome(o))}</label><input type="number" data-per="${e$(o.id)}" value="${p==null?0:p}" title="Percepção" style="width:60px"${p!=null&&!VT.gm&&VT.cid&&lado(o)=='m'?' hidden':''}></div>`}).join('')||'<p class="mut">Ninguém no mapa.</p>'}</div>
  <div class="vxrow"><button type="button" data-fu="1">🎲 Rolar e esconder</button></div>`,380);
 const q=s=>w.querySelector(s),on=id=>!!(q('#'+id)&&q('#'+id).checked);
 w.onclick=ev=>{if(!ev.target.closest('[data-fu]'))return;
  const pm=(on('fue')?1:0)+(on('fup')?5:0);if(pm&&!gastaPM(A,pm))return;
  let mod=(+q('#fub').value||0)+(+q('#fuo').value||0);
  if(on('fum')&&!sombra)mod-=5;if(on('fua'))mod-=sombra?10:20;
  if(on('fus'))mod+=2;if(on('fui'))mod+=d.atr.int;if(on('fue'))mod+=d.treino;if(on('fup'))mod+=10;
  const dado=d20(),tot=dado+mod,viu=[],vistos=[];
  w.querySelectorAll('[data-obs]').forEach(c=>{if(!c.checked)return;const o=VT.tokens.find(x=>x.id==c.dataset.obs);if(!o)return;
   const bp=+q(`[data-per="${CSS.escape(o.id)}"]`).value||0,tp=d20()+bp;
   if(tp>tot||(tp==tot&&bp>mod)){viu.push(o.id);if(!o.oculto)vistos.push(pub(o))}});
  A.cond=(A.cond||[]).filter(c=>c.id!='furtivo');A.cond.push({id:'furtivo',r:null,viu,tot});salva(A);
  chat(`🥷 ${pub(A)} se esconde`,`d20=${dado} ${mod>=0?'+':'−'} ${Math.abs(mod)} · ${vistos.length?'percebido por: '+vistos.join(', '):'ninguém à vista percebeu'}`,String(tot));
  w.hidden=true;redesenha()}}
function revela(A){A.cond=(A.cond||[]).filter(c=>c.id!='furtivo');if(!A.cond.length)delete A.cond;salva(A);chat(`👁️ ${pub(A)} não está mais furtivo`);redesenha()}

/* ---------- itens do menu do token (botão direito) ---------- */
function itens(T,A){
 const L=[];if(!vtPode(T)&&!(A&&A.id!=T.id))return L;
 if(vtPode(T)){
  L.push({ic:'🥷',tx:'Esconder-se…',sub:'Furtividade × Percepção',fn:()=>abre(T)});
  if(cond(T))L.push({ic:'👁️',tx:'Revelar',sub:'tirar Furtivo',fn:()=>revela(T)});
  const f=ficha(T);
  if(nivLadino(f)&&poder(f,'Emboscar')&&rodada()===1)L.push({ic:'⚡',tx:'Emboscar (2 PM)',sub:'ação padrão adicional',fn:()=>{if(gastaPM(T,2))chat(`⚡ ${pub(T)} usa Emboscar`,'Ação padrão adicional neste turno (2 PM)')}})}
 if(A&&A.id!=T.id&&vtPode(A)){const f=ficha(A);
  if(nivLadino(f)>=5&&poder(f,'Assassinar'))L.push({ic:'☠️',tx:'Assassinar (3 PM)',sub:`${nome(A)} analisa este alvo`,fn:()=>{
   if(metros(A,T)>9)return toast('O alvo precisa estar em alcance curto.');if(!gastaPM(A,3))return;
   A.assas={t:T.id,r:rodada()};salva(A);chat(`☠️ ${pub(A)} analisa ${pub(T)}`,'Próximo Ataque Furtivo com dados dobrados, até o fim do próximo turno (3 PM)')}})}
 return L}

/* ataque pela mini-ficha com exatamente um alvo marcado (tecla T) passa pelo mesmo caminho do “Atacar” */
function miniAtaque(t,k){
 const A=VX.alvos;if(!A||A.size!=1||!window.vtmAtaque)return false;
 const T=VT.tokens.find(x=>x.id==[...A][0]);if(!T||T.id==t.id)return false;
 if(!cond(t)&&!cond(T)&&!nivLadino(ficha(t)))return false;
 window.vtmAtaque(t,T,k);return true}

VX.furt={quad,flanqueia,antes,depois,itens,abre,revela,miniAtaque};
})();
