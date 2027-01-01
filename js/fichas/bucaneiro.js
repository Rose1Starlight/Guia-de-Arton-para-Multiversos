/* BUCANEIRO e Duelista: passivos (PA), ações da ficha (PEXT) e gatilhos. Linhas de rolagem: tabela-poderes.js. */
const BUC=(()=>{
const tem=(f,n)=>(f.pod||[]).some(p=>p.n==n&&p.on!==false);
const nv=f=>(f.classes||[]).filter(c=>/^(Bucaneiro|Duelista)/.test(c.n||'')).reduce((a,c)=>a+(+c.niv||0),0)||(f.classes||[]).reduce((a,c)=>a+(+c.niv||0),0)||1;
const ativo=(f,n)=>!!(f.tabp&&f.tabp['cena|'+n]!=null&&f.tabp['cena|'+n]!==false);
/* escola escolhida (lê a escolha salva no poder, sem a descrição); sem escolha, vale qualquer uma */
const escola=(f,q)=>{const p=(f.pod||[]).find(x=>x.n=='Escola de Duelo');if(!p)return true;
 const m=JSON.stringify({...p,d:'',desc:''}).match(/Escola (Ambidestra|Clássica|de Tiro)/);return !m||m[1]==q};
const duas=f=>(f.inv||[]).filter(i=>i.eq&&i.tipo=='arma').length>1;
if(typeof PA!='undefined')Object.assign(PA,{
 'Insolência':(f,atr)=>paPes(f)?{}:{def:Math.max(0,Math.min(atr.car,nv(f)))},
 'Esquiva Sagaz':f=>paPes(f)||nv(f)<3?{}:{def:1+Math.floor((nv(f)-3)/4)},
 'En Garde':f=>ativo(f,'En Garde')?{def:2}:{},
 'Escola de Duelo':f=>duas(f)&&escola(f,'Ambidestra')?{def:2}:{},
 'Bravata Audaz':f=>f.bucBravata==2?{pm:2*nv(f)}:{}});

const log=(a,b,c,d)=>logRoll(a,b,c,d==null?'usado':d);
const fim=f=>{save();renderFichas()};
const paga=(f,n,pm)=>!pm||mcCusto(f,{n,cpm:pm})!==false;
const efeito=(f,n,alvo,v,rod)=>{f.ef=(f.ef||[]).filter(e=>!(e.n==n&&e.alvo==alvo));f.ef.push({n,alvo,v,on:true,cena:true,pex:'buc',...(rod?{rod}:{})})};
const cd=f=>{const D=derive(f);return 10+D.meio+D.atr.car+(typeof PEXT=='object'?PEXT.cdExtra(f,D):0)};
/* condições nos alvos marcados no mapa */
function conds(ids,dur){if(!ids||typeof VT=='undefined'||!VT.open||!window.VX||!VX.poeCond)return;
 const S=new Set([...(VX.alvos||[])].map(String));vtToks().filter(t=>S.has(String(t.id))).forEach(t=>ids.forEach(i=>VX.poeCond(t,i,dur)));if(S.size)vtDraw()}
const teste1=(f,nome,sk,alvo)=>{const r=rolar('1d20+'+(sk?derive(f).sk[sk].tot:derive(f).atr.car),1),ok=r.tot>=alvo;log(nome,'CD '+alvo,r.det+(ok?' · passou':' · falhou'),r.tot);return ok};
/* nome: [PM, texto, resistência, condições, duração] */
const USOS={
 'Cobrir de Pólvora':[1,'gaste 1 bala: cego por 1 rodada; próximo ataque contra ele +1d6 de fogo e em chamas','Reflexos',['cego'],1],
 'Golpe Humilhante':[2,'alvo humilhado: −1 na Defesa a cada acerto seu (limite Car) até o fim da cena'],
 'Estampido Ensurdecedor':[1,'adjacentes abalados e surdos (passou: 1 rodada)','Fortitude',['abalado','surdo']],
 'Bloqueio Desconcertante':[1,'alvo desprevenido contra o seu próximo ataque',0,['desprevenido'],1],
 'Passo das Ondas':[2,'mova metade do deslocamento sem terreno difícil nem reações'],
 'Aventureiro Ávido':[5,'uma ação padrão ou de movimento adicional (1/rodada)'],
 'Bom de Trago':[0,'bebida, preparado ou poção empunhada como ação livre (1/rodada)']};
function usar(f,n){const u=USOS[n];if(!u||!tem(f,n))return;const pm=n=='Aventureiro Ávido'&&tem(f,'Surto Heroico')?3:u[0];
 if(!paga(f,n,pm))return;log(n,pm+' PM'+(u[2]?` · ${u[2]} CD ${cd(f)}`:''),u[1]);conds(u[3],u[4]);fim(f)}
/* ações próprias: [poder, rótulo, função] */
const ACOES=[
 ['En Garde','En Garde (1 PM)',f=>{if(ativo(f,'En Garde'))delete f.tabp['cena|En Garde'];else if(paga(f,'En Garde',1))(f.tabp=f.tabp||{})['cena|En Garde']=true}],
 ['Pirouette','Pirouette (+5 Defesa)',f=>{if(!ativo(f,'En Garde'))return toast('Precisa estar em En Garde');efeito(f,'Pirouette','def',5,1)}],
 ['Cortejo de Espadas','Passei pelo inimigo (+2 Defesa)',f=>efeito(f,'Cortejo de Espadas','def',2,1)],
 ['Truques de Capa','Capa: Impulso (2 PM)',f=>{if(!paga(f,'Impulso',2))return;[['desl',9],['sk:acro',5],['sk:atle',5]].forEach(([a,v])=>efeito(f,'Capa: Impulso',a,v,1))}],
 ['Truques de Capa','Capa: outro truque (2 PM)',f=>{if(paga(f,'Truques de Capa',2))log('Truques de Capa','2 PM','Inoportuna (fintar um passo mais rápido), Paraquedas (queda −6d6) ou Rasgar a Capa (dano à metade)')}],
 ['Entrada Triunfal','Entrada Triunfal (1º na iniciativa)',f=>{const n=Math.floor(derive(f).pvMax/2);f.pv.t=Math.max(num(f.pv.t),n);log('Entrada Triunfal','PV temporários','primeiro na iniciativa',n)}],
 ['Sorte do Louco','Sorte do Louco: rolar de novo (5 PM)',f=>denovo(f,'Sorte do Louco',5,true)],
 ['Duelista Lendário','Duelista Lendário: rolar de novo (1 PM)',f=>denovo(f,'Duelista Lendário',1)],
 ['Panache','Panache (+1 PM)',f=>panache(f)],
 ['Introdução Calorosa','Saudação educada (1 PM temp.)',f=>{f.pm.t=Math.max(num(f.pm.t),1)}],
 ['Gole da Coragem','Gole da Coragem (1/cena)',f=>{const m=f.tabp||(f.tabp={});if(m['cena|bucGole'])return toast('Já usado nesta cena');m['cena|bucGole']=true;log('Gole da Coragem','1/cena','ação padrão adicional neste turno')}],
 ['Amigos no Porto','Procurar amigo no porto',f=>teste1(f,'Amigos no Porto',null,10)],
 ['Lorotas da Terra e do Mar','Contar lorota',f=>{const k=f.bucLorota||0;if(teste1(f,'Lorotas da Terra e do Mar','enga',15+5*k))f.bucLorota=k+1}],
 ['Apostador','Apostar (1 dia)',f=>{const v=+prompt('Aposta em T$ (100, 200, 400, 800…)',100);if(!(v>=100))return;
   const ok=teste1(f,'Apostador (T$ '+v+')','joga',15+5*Math.round(Math.log2(v/100)));toast(ok?`Ganhou T$ ${v}`:`Perdeu T$ ${v}`)}],
 ['Bravata Audaz','Bravata: jurar',f=>{f.bucBravata=1}],['Bravata Audaz','Bravata: cumpri',f=>{f.bucBravata=2}],
 ['Bravata Audaz','Bravata: falhei',f=>{if(!confirm('Perder todos os PM?'))return;delete f.bucBravata;f.pm.v=0;f.pm.t=0}],
 ['Coragem Líquida','Coragem Líquida (1d4)',f=>{const r=dR(4);log('Coragem Líquida','1d4',r==1?'gaste o movimento para beber ou fique pasmo':'nada acontece',r)}]];
/* rola de novo o último d20 do histórico; com Sorte do Louco, 11+ vale 20 natural */
function denovo(f,n,pm,sorte){const u=ROLLS.find(x=>/^1d20/.test(x.formula||''));if(!u)return toast('Nenhum teste de d20 no histórico');
 if(!tem(f,n)||!paga(f,n,pm))return;const m=+((u.formula.replace(/−/g,'-').replace(/\s/g,'').match(/^1d20([+-]\d+)/)||[])[1]||0),d=dR(20),v=sorte&&d>=11?20:d;
 logRoll(u.titulo+' ('+n+')',u.formula,`d20=${d}${v!=d?' · conta como 20 natural':''}`,v+m,v==20?'crit':v==1?'fail':'')}
function panache(f){if(nv(f)<5)return toast('Panache começa no 5º nível');f.pm.v=Math.min(derive(f).pmMax,num(f.pm.v)+1);log('Panache','crítico ou inimigo a 0 PV','recupera PM','+1');fim(f)}
const bt=(a,rot)=>`<button type="button" class="mini" data-buc="${esc(a)}">${esc(rot)}</button>`;
function html(f){if(!f||!Array.isArray(f.pod))return '';
 const L=[...Object.keys(USOS).filter(n=>tem(f,n)).map(n=>bt('u:'+n,n+(USOS[n][0]?` (${USOS[n][0]} PM)`:''))),
  ...ACOES.map((a,i)=>tem(f,a[0])?bt('a:'+i,a[1]):'').filter(Boolean)];
 if((f.ef||[]).some(e=>e.pex=='buc'&&e.rod))L.push(bt('turno','Novo turno'));
 const b=f.bucBravata;return L.length?`<p class="dica">${L.join(' ')}${b?` <b>Bravata ${b==2?'cumprida':'em andamento'}</b>`:''}</p>`:''}
if(typeof PEXT=='object'){const h0=PEXT.html;PEXT.html=f=>h0(f)+html(f)}
document.addEventListener('click',e=>{const b=e.target.closest('#v-fichas [data-buc]'),f=b&&cur();if(!f)return;const [a,...r]=b.dataset.buc.split(':'),x=r.join(':');
 if(a=='u')return usar(f,x);if(a=='turno')BRB.novoTurno(f);else ACOES[+x][2](f);fim(f)});
return {nv,escola,panache,usar,html,USOS,ACOES};
})();
