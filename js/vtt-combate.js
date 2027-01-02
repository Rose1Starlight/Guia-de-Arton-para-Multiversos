/* =====================================================================
   ⚔️ VTT — COMBATE E TOKENS (js/vtt-combate.js · css/vtt-combate.css)
   Recursos inspirados no Foundry VTT e no Roll20, ligados ao VTT do site:
   • Condições de Tormenta20 como ícones no token, com duração em rodadas (expiram sozinhas ao passar a rodada)
     e lembrete de dano por rodada (em chamas / sangrando) e de magia sustentada (PM) no início do turno.
   • Seleção múltipla (Shift+clique ou laço Shift+arrastar no vazio), mover o grupo, dano/cura/condição em todos.
   • Alvo marcado (tecla T) — círculo vermelho; as ações em massa usam os alvos marcados, se houver.
   • Áreas persistentes: "📌 Fixar medida" (Enter) deixa o círculo/cone/linha/quadrado no mapa, com duração em rodadas;
     "🌀 Dano em área" acha os tokens dentro, rola o teste de resistência de cada um e aplica dano cheio ou metade.
   • Auras no token, elevação (m), direção (rotação), travar posição, desfazer (Ctrl+Z).
   • Animação suave dos tokens movidos por outros jogadores, efeito visual ao aplicar uma área.
   Nada muda no Supabase: os campos novos viajam dentro de `d` (token) e da cena (jsonb já existente).
   Carrega DEPOIS de vtt.js, vtt-menu.js e vtt-ameaca.js.
   ===================================================================== */
(()=>{
if(typeof VT=='undefined'||typeof vtLigaCanvas!='function')return;
const VX=window.VX=window.VX||{};
const esc2=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const gmI=()=>!!(typeof vtGmI=='function'&&vtGmI());
const num=(v,d)=>{v=+v;return isFinite(v)?v:d};
const nomeT=t=>(typeof vtNm=='function'?vtNm(t):t.nome)||'Token';

/* ---------- utilidades compartilhadas (usadas também por vtt-visao.js e vtt-extras.js) ---------- */
VX.esc=esc2;VX.gm=gmI;VX.num=num;
VX.lista=(C,k)=>C[k]||(C[k]=[]);
VX.uid=()=>typeof vtUid=='function'?vtUid():'x'+Date.now()+Math.random().toString(36).slice(2,8);
VX.salvaC=()=>{if(!gmI())return;try{const n=JSON.stringify(VT.mesa).length;if(n>285000)toast('⚠️ A cena está quase no limite do servidor ('+Math.round(n/1000)+' kB de 300). Apague desenhos/objetos antigos.')}catch(e){}vtSalvaC();vtDraw()};
VX.chat=(titulo,formula,total,cls)=>{try{if(typeof chPublicaGrupo=='function')return chPublicaGrupo([{titulo,formula:formula||'',detalhe:'',total:total||'',cls:cls||''}])}catch(e){}toast(titulo)};
VX.undo=[];
VX.emCurso=[];   /* quem tem um clique/arraste pela metade: cancela e devolve true */
VX.desfaz=fn=>{VX.undo.push(fn);if(VX.undo.length>60)VX.undo.shift()};
VX.poeCanvas=cv=>{};
/* janelinha flutuante e arrastável dentro do #vtt */
VX.janela=(id,titulo,html,w)=>{let el=$(id);const nova=!el;
 if(nova){el=document.createElement('div');el.id=id;el.className='vxw';$('vtt').appendChild(el);el.style.left=Math.max(8,Math.round(innerWidth/2-(w||320)/2))+'px';el.style.top='calc(var(--vt-t,76px) + 8px)'}
 el.style.width=Math.min(w||320,innerWidth-16)+'px';
 el.innerHTML=`<div class="vxh"><b>${titulo}</b><button type="button" data-vxc="1" aria-label="Fechar">✕</button></div><div class="vxb">${html}</div>`;el.hidden=false;
 const h=el.querySelector('.vxh');h.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;e.preventDefault();const r=el.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;
  const mv=ev=>{el.style.left=Math.max(0,Math.min(innerWidth-60,ev.clientX-dx))+'px';el.style.top=Math.max(0,Math.min(innerHeight-40,ev.clientY-dy))+'px'},fim=()=>{document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',fim)};
  document.addEventListener('pointermove',mv);document.addEventListener('pointerup',fim)});
 el.querySelector('[data-vxc]').onclick=()=>{el.hidden=true;if(el._fecha)el._fecha()};return el};
VX.fecha=id=>{const e=$(id);if(e){e.hidden=true;if(e._fecha)e._fecha()}};

/* ---------- estado ---------- */
const MS=VX.ms=new Set(),ALV=VX.alvos=new Set(),EF=[];   // seleção múltipla, alvos marcados, efeitos visuais
let laco=null,grp=null,raf=0,ultMed=null;
const tokPor=id=>VT.tokens.find(x=>x.id==id);
const sel1=()=>tokPor(VT.sel);
VX.selecionados=()=>{const s=new Set(MS);if(VT.sel)s.add(VT.sel);return [...s].map(tokPor).filter(t=>t&&(t.cena||'c0')==vtVerId())};
VX.alvoLista=()=>{const a=[...ALV].map(tokPor).filter(Boolean);return a.length?a:VX.selecionados()};
const salvaT=t=>{if(typeof vtPode=='function'&&!vtPode(t))return false;vtSalvaT(t,true);return true};
VX.salvaT=salvaT;
const redesenha=()=>{try{vtPainel(true)}catch(e){}vtDraw()};

/* =====================================================================
   CONDIÇÕES (resumos das regras de Tormenta20 — confira detalhes no livro)
   ===================================================================== */
const COND=[
 ['abalado','😨','Abalado','−2 em testes de perícia.'],
 ['agarrado','🤼','Agarrado','Desprevenido e imóvel; −2 em ataques.'],
 ['alquebrado','💔','Alquebrado','Custo em PM das habilidades aumenta em 1.'],
 ['apavorado','😱','Apavorado','−5 em testes de perícia e deve fugir da fonte do medo.'],
 ['atordoado','💫','Atordoado','Desprevenido e não pode fazer ações.'],
 ['caido','🛌','Caído','−5 em ataques corpo a corpo; deslocamento 1,5 m; −5 na Defesa contra corpo a corpo e +5 contra à distância.'],
 ['camufleve','🌿','Camuflagem leve','Ataques contra você têm 20% de chance de falha (1d10: 1–2). Vale para quem ataca pelo VTT; quem ignora camuflagem leve (Instintos Aguçados, Sedento por Sangue) não erra por isso.'],
 ['camuftotal','🌫️','Camuflagem total','Ataques contra você têm 50% de chance de falha (1d10: 1–5).'],
 ['cego','🕶️','Cego','Desprevenido e lento; −5 em testes de Força e Destreza e perícias baseadas; camuflagem total.'],
 ['confuso','🌀','Confuso','Comporta-se de modo aleatório (role 1d6 no início do turno).'],
 ['debilitado','🥀','Debilitado','−5 em testes de Força, Destreza e Constituição e perícias baseadas.'],
 ['desprevenido','😮','Desprevenido','−5 na Defesa e nos Reflexos.'],
 ['doente','🤢','Doente','Sofre os efeitos de uma doença.'],
 ['chamas','🔥','Em chamas','Sofre 1d6 de dano de fogo no início de cada turno até apagar o fogo.',1],
 ['enfeitiçado','💘','Enfeitiçado','Atitude mudou para prestativo (efeito de encanto).'],
 ['enjoado','🤮','Enjoado','Só pode realizar uma ação padrão ou de movimento por rodada.'],
 ['enredado','🕸️','Enredado','Lento, vulnerável e −2 em ataques.'],
 ['envenenado','☠️','Envenenado','Sofre os efeitos do veneno (veja a descrição do veneno).'],
 ['esmorecido','😶','Esmorecido','−5 em testes de Inteligência, Sabedoria e Carisma e perícias baseadas.'],
 ['exausto','😩','Exausto','Debilitado, lento e vulnerável.'],
 ['fascinado','😵','Fascinado','−5 em Percepção e não pode fazer ações (exceto defender-se).'],
 ['fatigado','🥱','Fatigado','Fraco e vulnerável.'],
 ['fraco','🫥','Fraco','−2 em testes de Força, Destreza e Constituição e perícias baseadas.'],
 ['furtivo','🥷','Furtivo','Escondido: quem não percebeu fica desprevenido contra seus ataques e tem 50% de chance de falha contra você. Atacar revela.'],
 ['imunecrit','🛡️','Imune a crítico','Não sofre acertos críticos nem Ataque Furtivo.'],
 ['frustrado','😤','Frustrado','−2 em testes de Inteligência, Sabedoria e Carisma e perícias baseadas.'],
 ['imovel','⛓️','Imóvel','Deslocamento 0.'],
 ['inconsciente','😴','Inconsciente','Indefeso e não pode fazer ações.'],
 ['indefeso','🎯','Indefeso','Desprevenido, −10 na Defesa e falha automática em Reflexos.'],
 ['lento','🐌','Lento','Deslocamento reduzido à metade.'],
 ['ofuscado','😎','Ofuscado','−2 em ataques e em Percepção.'],
 ['paralisado','🧊','Paralisado','Imóvel e indefeso.'],
 ['pasmo','😳','Pasmo','Não pode fazer ações.'],
 ['petrificado','🗿','Petrificado','Inconsciente e com resistência a dano.'],
 ['sangrando','🩸','Sangrando','No início do turno: Constituição CD 15. Passou, estabiliza; falhou, perde 1d6 PV.',1],
 ['sobrecarregado','🎒','Sobrecarregado','Penalidades de carga: −5 em perícias com penalidade e −3 m no deslocamento.'],
 ['surdo','🔇','Surdo','Não escuta; −5 em Iniciativa e Percepção.'],
 ['surpreendido','❗','Surpreendido','Desprevenido e sem ações até o fim da surpresa.'],
 ['voando','🪽','Voando','Usa o deslocamento de voo (a régua do token passa a medir por ele). Se perder o voo ou a capacidade de agir, cai 150 m por rodada; se sofrer derrubar, cai 1d6 × 1,5 m e recupera o voo.'],
 ['nadando','🏊','Nadando','Usa o deslocamento de natação. Sem ele, avança metade do deslocamento (teste de Atletismo). Quem tem deslocamento de natação não faz teste nem sofre penalidades por estar submerso, exceto as de armas.'],
 ['vulneravel','🪶','Vulnerável','−2 na Defesa.']
].map(a=>({id:a[0],ic:a[1],n:a[2],d:a[3],dot:!!a[4]}));
const CPOR=Object.fromEntries(COND.map(c=>[c.id,c]));
const defC=c=>CPOR[c.id]||{id:c.id,ic:c.ic||'🏷️',n:c.n||String(c.id).replace(/^x:/,''),d:'Marcador personalizado.'};
VX.COND=COND;
const temC=(t,id)=>(t.cond||[]).find(c=>c.id==id);
function poeC(t,id,r,extra){if(id=='surpreendido'&&typeof BRB=='object'&&BRB.semSurpresa(t)){toast('Esquiva Sobrenatural: nunca fica surpreendido.');return}if(!t.cond)t.cond=[];const c=temC(t,id);if(c){c.r=r;return}t.cond.push(Object.assign({id,r},extra||{}))}
function tiraC(t,id){t.cond=(t.cond||[]).filter(c=>c.id!=id);if(!t.cond.length)delete t.cond}
const sinc=()=>{try{vtSync()}catch(e){}};   // recalcula Defesa/deslocamento do token quando as condições mudam
VX.poeCond=(t,id,r)=>{poeC(t,id,r);salvaT(t);sinc()};
VX.tiraCond=(t,id)=>{tiraC(t,id);salvaT(t);sinc();vtDraw()};

/* ---------- efeitos numéricos das condições (automáticos: mini-ficha, iniciativa, Defesa e deslocamento do token) ----------
   Resumo das regras de Tormenta20 — confira detalhes no livro. Condições “compostas” (Exausto, Fatigado, Paralisado…) já valem pelas que contêm. */
const FIS=['for','des','con'],MEN=['int','sab','car'];
function efCond(t){const s=new Set((t.cond||[]).map(c=>c.id)),tem=(...a)=>a.some(x=>s.has(x));
 if(tem('exausto'))['debilitado','lento','vulneravel'].forEach(x=>s.add(x));
 if(tem('fatigado'))['fraco','vulneravel'].forEach(x=>s.add(x));
 if(tem('enredado'))['lento','vulneravel'].forEach(x=>s.add(x));
 if(tem('paralisado'))['imovel','indefeso'].forEach(x=>s.add(x));
 if(tem('inconsciente','petrificado'))s.add('indefeso');
 if(tem('agarrado'))s.add('imovel');
 if(tem('cego'))s.add('lento');
 if(tem('indefeso','agarrado','atordoado','cego','surpreendido'))s.add('desprevenido');
 return s}
/* penalidade em testes: tipo 'atr' (k = atributo), 'per' (k = perícia) ou 'atq' (w = arma de derive().atq). Devolve {v:total (≤0), n:[“Abalado −2”, …]} */
VX.condMod=(t,tipo,k,d,w)=>{const R={v:0,n:[]};if(!t||!t.cond||!t.cond.length)return R;const s=efCond(t);
 const sk=tipo=='per'?k:(tipo=='atq'&&w?(w.sk||'luta'):null),at=tipo=='atr'?k:(sk&&d&&d.sk&&d.sk[sk]?d.sk[sk].at:null);
 const pen=(x,n)=>{if(x){R.v-=x;R.n.push(n+' −'+x)}};
 if(at&&FIS.includes(at)){const a=s.has('debilitado')?['Debilitado',5]:s.has('fraco')?['Fraco',2]:null,b=s.has('cego')&&(at=='for'||at=='des')?['Cego',5]:null,m=[a,b].filter(Boolean).sort((x,y)=>y[1]-x[1])[0];if(m)pen(m[1],m[0])}
 else if(at&&MEN.includes(at)){const m=s.has('esmorecido')?['Esmorecido',5]:s.has('frustrado')?['Frustrado',2]:null;if(m)pen(m[1],m[0])}
 if(sk){const m=s.has('apavorado')?['Apavorado',5]:s.has('abalado')?['Abalado',2]:null;if(m)pen(m[1],m[0]);
  if(sk=='perc'){if(s.has('fascinado'))pen(5,'Fascinado');if(s.has('ofuscado'))pen(2,'Ofuscado');if(s.has('surdo'))pen(5,'Surdo')}
  if(sk=='inic'&&s.has('surdo'))pen(5,'Surdo');
  if(sk=='refl'){if(s.has('desprevenido'))pen(5,'Desprevenido');if(s.has('indefeso'))R.n.push('Indefeso: falha automática em Reflexos')}}
 if(tipo=='atq'){if(s.has('agarrado'))pen(2,'Agarrado');if(s.has('enredado'))pen(2,'Enredado');if(s.has('ofuscado'))pen(2,'Ofuscado');if(s.has('caido')&&sk=='luta')pen(5,'Caído')}
 return R};
VX.condDef=t=>{const R={v:0,n:[]};if(!t||!t.cond||!t.cond.length)return R;const s=efCond(t);
 if(s.has('indefeso')){R.v-=10;R.n.push('Indefeso −10')}else if(s.has('desprevenido')){R.v-=5;R.n.push('Desprevenido −5')}
 if(s.has('vulneravel')){R.v-=2;R.n.push('Vulnerável −2')}return R};
/* deslocamento que vale agora para a régua do token: voo (marcador Voando), natação (marcador Nadando) ou o terrestre.
   Sem deslocamento de natação próprio, nadar é metade do deslocamento. Sem voo, o marcador Voando não muda a régua. */
VX.deslModo=t=>{const c=new Set((t.cond||[]).map(x=>x.id)),n=+t.desl||0,v=+t.deslV||0,w=+t.deslN||0;
 if((c.has('voando')||c.has('x:Voando'))&&v>0)return{v,r:'em voo'};
 if(c.has('nadando'))return w>0?{v:w,r:'a nado'}:{v:Math.round(n/2*100)/100,r:'a nado (metade)'};
 return{v:n,r:''}};
VX.condDesl=(t,b)=>{if(!t||!t.cond||!t.cond.length)return b;const s=efCond(t);let d=+b||0;
 if(s.has('imovel'))return 0;if(s.has('lento'))d/=2;if(s.has('caido'))d=Math.min(d,1.5);if(s.has('sobrecarregado'))d=Math.max(0,d-3);return Math.round(d*100)/100};

function abreCond(L){const T=Array.isArray(L)&&L.length?L:VX.selecionados();if(!T.length){toast('Selecione um token primeiro.');return}
 const w=VX.janela('vxw-cond',`🩹 Condições — ${T.length>1?T.length+' tokens':esc2(nomeT(T[0]))}`,'',360);
 const corpo=()=>{if(window.EMG)T.forEach(EMG.faxina);const dur=w.querySelector('#vxdur')?w.querySelector('#vxdur').value:'';
  const chip=c=>{const n=T.filter(t=>temC(t,c.id)).length,on=n==T.length,par=n>0&&!on,x=T.length==1&&temC(T[0],c.id),rr=x&&x.r!=null?` <small>${x.r}r</small>`:'';
   return `<button type="button" class="vxchip${on?' on':par?' par':''}" data-vxcd="${c.id}" title="${esc2(c.d)}">${c.ic} ${esc2(c.n)}${rr}</button>`};
  const cust=new Map();T.forEach(t=>(t.cond||[]).forEach(c=>{if(!CPOR[c.id])cust.set(c.id,c)}));
  const t0=T[0],sus=(t0.sus||[]).map((s,i)=>`<div class="vxrow"><span>✨ ${esc2(s.n)} — ${s.pm} PM/rodada</span><button type="button" data-vxsx="${i}">✕</button></div>`).join('');
  w.querySelector('.vxb').innerHTML=`<div class="vxchips">${COND.map(chip).join('')}${[...cust.values()].map(c=>chip(defC(c))).join('')}</div>
   <div class="vxrow"><label>Duração (rodadas) <input id="vxdur" type="number" min="1" max="99" placeholder="até remover" value="${esc2(dur)}" style="width:96px"></label><small class="mut">vale para as próximas que ligar; expira ao passar a rodada na iniciativa</small></div>
   <div class="vxrow"><input id="vxcn" placeholder="Condição própria…" maxlength="24" style="flex:1"><input id="vxce" placeholder="😀" maxlength="4" style="width:46px"><button type="button" data-vxcc="1">＋</button></div>
   <details class="vxdet"><summary>✨ Magia sustentada (gasta PM no início do turno)</summary>${sus}
    <div class="vxrow"><input id="vxsn" placeholder="Nome da magia" maxlength="30" style="flex:1"><input id="vxsp" type="number" min="1" value="1" style="width:56px" title="PM por rodada"><button type="button" data-vxsa="1">＋</button></div></details>
   ${T.flatMap((t,i)=>(t.emg||[]).map(x=>`<div class="vxrow"><span class="emg">✨ ${esc2(x.n)}${T.length>1?' — '+esc2(nomeT(t)):''}</span><button type="button" data-emgx="${i}" data-n="${esc2(x.n)}">✕</button></div>`)).join('')}
   <div class="vxrow"><button type="button" data-vxlc="1">🧹 Limpar condições</button></div><small class="mut">Resumos das regras — confira o livro. Passe o mouse para ver a descrição.<br>⚙️ Automático: penalidades em testes e ataques (mini-ficha e iniciativa), Defesa e deslocamento do token, e dano de Em chamas/Sangrando no início do turno.</small>`};
 corpo();
 w.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.vxcd){const id=d.vxcd,dr=parseInt(w.querySelector('#vxdur').value,10),r=dr>0?dr:null,todos=T.every(t=>temC(t,id));
   T.forEach(t=>{if(!vtPode(t))return;if(todos)tiraC(t,id);else poeC(t,id,r);salvaT(t)});
   sinc();const c=defC({id});VX.chat(`${c.ic} ${T.length>1?T.length+' tokens':nomeT(T[0])} ${todos?'deixou de estar':'ficou'} ${c.n.toLowerCase()}${!todos&&r?' ('+r+' rodada'+(r>1?'s':'')+')':''}`);corpo();redesenha();return}
  if(d.vxcc){const n=w.querySelector('#vxcn').value.trim(),ic=w.querySelector('#vxce').value.trim()||'🏷️';if(!n)return;const id='x:'+n.slice(0,24),dr=parseInt(w.querySelector('#vxdur').value,10);
   T.forEach(t=>{if(!vtPode(t))return;poeC(t,id,dr>0?dr:null,{n,ic});salvaT(t)});sinc();corpo();redesenha();return}
  if(d.emgx!==undefined){EMG.tira(T[+d.emgx],d.n);sinc();corpo();redesenha();return}
  if(d.vxlc){T.forEach(t=>{if(!vtPode(t))return;if(window.EMG)EMG.limpa(t);delete t.cond;salvaT(t)});sinc();corpo();redesenha();return}
  if(d.vxsa){const n=w.querySelector('#vxsn').value.trim()||'Magia',pm=Math.max(1,parseInt(w.querySelector('#vxsp').value,10)||1);if(vtPode(T[0])){(T[0].sus=T[0].sus||[]).push({n,pm});salvaT(T[0])}corpo();return}
  if(d.vxsx!==undefined){const t=T[0];if(vtPode(t)){const [sx]=t.sus.splice(+d.vxsx,1);if(window.EMG&&sx)EMG.solta(sx.n);if(!t.sus.length)delete t.sus;salvaT(t)}corpo();return}}}

VX.abreCond=abreCond;   // usado pelo menu de botão direito do token (mestre e dono do token)
/* =====================================================================
   EFEITOS TEMPORÁRIOS — duram N rodadas e/ou até o fim da cena. Ficam no token (t.efx), então o mestre e o dono do token
   podem adicionar. Entram sozinhos em Defesa, deslocamento, testes/ataques/dano das rolagens da mini-ficha, iniciativa e RD.
   Cada efeito: {id, n:nome, alvo, v:número ou fórmula (@nivel…), r:rodadas restantes|null, c:1 = até o fim da cena, src:origem}
   ===================================================================== */
const efxAlvos=()=>[['def','🛡 Defesa'],['atk','⚔️ Testes de ataque'],['dano','💥 Dano das armas'],['crit','🎯 Margem de ameaça (+1: 19→18)'],['critm','✖️ Multiplicador de crítico'],['passo','🎲 Passos de dano (+1: 1d8→1d10)'],['pv','❤️ PV máximo'],['pm','🔷 PM máximo'],['cd','✨ CD de habilidades e magias'],['per','🎯 Todas as perícias (e ataques)'],['res','🧿 Resistências (Fort/Refl/Vont)'],['desl','👟 Deslocamento (m)'],['deslv','🪽 Deslocamento de voo (m)'],['desln','🏊 Deslocamento de natação (m)'],['rd','🧱 RD (geral)'],
 ...(typeof RDT!='undefined'?RDT.map(r=>['rd:'+r[0],'🧱 RD contra '+r[1].toLowerCase()]):[]),
 ...(typeof ATR!='undefined'?ATR.map(a=>['atr:'+a[0],'Atributo '+a[1]+' (testes)']):[]),
 ...(typeof ATR!='undefined'?ATR.map(a=>['satr:'+a[0],'Perícias de '+a[1]]):[]),
 ...(typeof PER!='undefined'?PER.map(p=>['sk:'+p[0],'Perícia: '+p[1]]):[])];
const efxOk=a=>efxAlvos().some(x=>x[0]==a);
const sgn=n=>(n>=0?'+':'−')+Math.abs(n);
const efxRot=e=>{const a=efxAlvos().find(x=>x[0]==e.alvo),nome=a?a[1].replace(/^[^\p{L}\d]+/u,''):e.alvo;return nome+' '+(typeof e.v=='number'?sgn(e.v):String(e.v))};
const efxDurTxt=e=>[e.r!=null?e.r+' rodada'+(e.r>1?'s':''):'',e.c?'até o fim da cena':''].filter(Boolean).join(' / ')||'até remover';
const efxV=(f,e)=>{try{if(f&&typeof efVal=='function')return efVal(f,e.v)}catch(err){}return parseFloat(String(e.v).replace(',','.'))||0};
/* arma com os efeitos temporários do token (margem de ameaça, multiplicador e passos de dano); sem efeitos devolve a própria arma */
VX.efxArma=(t,f,w)=>{if(!t||!t.efx||!t.efx.length||!w)return w;const m=VX.efxMod(t,f,'atq',null,null,w);if(!m.crit&&!m.critm&&!m.passo)return w;
 const w2=Object.assign({},w);w2.critA=Math.max(2,Math.min(20,(w.critA||20)-m.crit));w2.critM=Math.max(2,(w.critM||2)+m.critm);
 if(m.passo&&w.danoF&&typeof passoDano=='function')w2.danoF=passoDano(w.danoF,m.passo);return w2};
/* PV/PM máximos temporários que acabaram: o valor atual não pode passar do novo máximo */
const clampMx=t=>{['pv','pm'].forEach(k=>{const mx=num(t[k+'m'],0);if(mx>0&&num(t[k],0)>mx)vtAplica(k,mx,t.id)})};
VX.efxSoma=(t,f,alvo)=>!t||!t.efx||!t.efx.length?0:t.efx.reduce((s,e)=>e.alvo==alvo?s+efxV(f,e):s,0);
/* bônus em um teste: tipo 'atr' (k = atributo), 'per' (k = perícia) ou 'atq' (w = arma). Devolve {v, dano, n:[“Bênção +2”,…]} */
VX.efxMod=(t,f,tipo,k,d,w)=>{const R={v:0,dano:0,crit:0,critm:0,passo:0,n:[]};if(!t||!t.efx||!t.efx.length)return R;
 const sk=tipo=='per'?k:(tipo=='atq'&&w?(w.sk||'luta'):null),at=tipo=='atr'?k:(sk&&d&&d.sk&&d.sk[sk]?d.sk[sk].at:null);
 t.efx.forEach(e=>{const v=efxV(f,e);if(!v)return;const a=String(e.alvo);
  if(a=='dano'){if(tipo=='atq'){R.dano+=v;R.n.push(e.n+' dano '+sgn(v))}return}
  if(a=='crit'||a=='critm'||a=='passo'){if(tipo=='atq'){R[a]+=v;R.n.push(e.n+' '+({crit:'ameaça',critm:'mult. crítico',passo:'passos de dano'})[a]+' '+sgn(v))}return}
  if(a=='pv'||a=='pm'||a=='cd')return;
  const ok=a=='per'?tipo!='atr':a=='atk'?tipo=='atq':a=='res'?tipo=='per'&&['fort','refl','vont'].includes(k):a.startsWith('sk:')?!!sk&&a.slice(3)==sk:a.startsWith('atr:')?at==a.slice(4):a.startsWith('satr:')?!!sk&&at==a.slice(5):false;
  if(ok){R.v+=v;R.n.push(e.n+' '+sgn(v))}});return R};

function abreEfx(L){const T=Array.isArray(L)&&L.length?L:VX.selecionados();if(!T.length){toast('Selecione um token primeiro.');return}
 const w=VX.janela('vxw-efx',`⏳ Efeitos temporários — ${T.length>1?T.length+' tokens':esc2(nomeT(T[0]))}`,'',390),nomeAlvo=T.length>1?T.length+' tokens':nomeT(T[0]);
 const PRE=[['🛡 +2 Defesa','def','2'],['⚔️ +2 ataque','atk','2'],['💥 +2 dano','dano','2'],['🎯 +2 perícias','per','2'],['🧱 RD 5','rd','5'],['👟 +3 m','desl','3']];
 const fnt=()=>{const f=T.length==1?vtFicha(T[0]):null;if(!f||typeof fontes!='function')return[];try{return fontes(f).filter(x=>x.t!='pz'&&x.t!='dm'&&(x.o.au||[]).some(e=>efxOk(e.alvo)))}catch(err){return[]}};
 const corpo=()=>{const el=id=>w.querySelector('#'+id),val=id=>el(id)?el(id).value:'',ck=id=>!!(el(id)&&el(id).checked);
  const K={n:val('efn'),a:val('efa')||'def',v:val('efv'),r:val('efr'),c:ck('efc')},t0=T[0],fs=fnt();
  const lista=T.length==1?(t0.efx||[]).map((e,i)=>`<div class="vxrow"><span>⏳ <b>${esc2(e.n)}</b> — ${esc2(efxRot(e))} <small>(${esc2(efxDurTxt(e))})</small></span><button type="button" data-vxex="${i}" aria-label="Remover">✕</button></div>`).join(''):'';
  w.querySelector('.vxb').innerHTML=`${T.length==1?(lista||'<p class="mut" style="margin:0 0 6px">Nenhum efeito temporário ativo.</p>'):`<p class="mut" style="margin:0 0 6px">Os efeitos novos valem para os ${T.length} tokens selecionados.</p>`}
   <div class="vxchips">${PRE.map((p,i)=>`<button type="button" class="vxchip" data-vxep="${i}">${p[0]}</button>`).join('')}</div>
   <div class="vxrow"><input id="efn" placeholder="Nome (ex.: Bênção)" maxlength="30" style="flex:1" value="${esc2(K.n)}"></div>
   <div class="vxrow"><select id="efa" style="flex:1">${efxAlvos().map(a=>`<option value="${esc2(a[0])}"${a[0]==K.a?' selected':''}>${esc2(a[1])}</option>`).join('')}</select><input id="efv" placeholder="2 ou @nivel" style="width:96px" value="${esc2(K.v)}"></div>
   <div class="vxrow"><label>Rodadas <input id="efr" type="number" min="1" max="99" placeholder="—" style="width:64px" value="${esc2(K.r)}"></label><label class="vxck"><input type="checkbox" id="efc"${K.c?' checked':''}> até o fim da cena</label><button type="button" data-vxea="1">＋ Adicionar</button></div>
   ${fs.length?`<details class="vxdet"><summary>⚙️ Ativar uma automação da ficha por rodadas/cena</summary><div class="vxrow"><select id="eff" style="flex:1">${fs.map(x=>`<option value="${esc2(x.t+':'+x.o.id)}">${esc2((typeof AU_TIPO!='undefined'&&AU_TIPO[x.t])||x.t)} · ${esc2(fNome(x.o))}</option>`).join('')}</select><button type="button" data-vxef="1">Ativar</button></div><small class="mut">Usa a duração acima (rodadas e/ou fim da cena). Se a automação já estiver ligada na ficha, o bônus conta em dobro: desligue-a lá.</small></details>`:''}
   <small class="mut">Sem rodadas e sem “fim da cena”, o efeito dura até você remover. Expira ao passar a rodada na iniciativa, ou ao encerrar a cena (🏁 no menu ⚔️ ou ao desligar a iniciativa).</small>`};
 corpo();
 w.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,q=id=>w.querySelector('#'+id);
  const dur=()=>{const r=parseInt(q('efr').value,10);return{r:r>0?r:null,c:q('efc').checked?1:0}};
  const anuncia=e0=>VX.chat(`⏳ ${nomeAlvo} recebe ${e0.n}: ${efxRot(e0)} (${efxDurTxt(e0)})`);
  if(d.vxep!==undefined){const p=PRE[+d.vxep];q('efa').value=p[1];q('efv').value=p[2];if(!q('efn').value)q('efn').value=p[0].replace(/^[^\p{L}\d]+/u,'').replace(/^\+\d+\s*/,'');return}
  if(d.vxea){const n=q('efn').value.trim()||'Efeito',a=q('efa').value,v=q('efv').value.trim().replace(',','.');
   if(v===''){toast('Informe o valor do efeito (ex.: 2 ou @nivel).');return}
   const {r,c}=dur();let ok=0,ult=null;T.forEach(t=>{if(!vtPode(t))return;const e0={id:VX.uid(),n,alvo:a,v:isFinite(+v)?+v:v,r,c};(t.efx=t.efx||[]).push(e0);salvaT(t);ok++;ult=e0});
   if(!ok){toast('Só o mestre ou o dono do token adiciona efeitos nele.');return}
   sinc();anuncia(ult);q('efn').value='';corpo();redesenha();return}
  if(d.vxex!==undefined){const t=T[0];if(vtPode(t)&&t.efx){const e0=t.efx.splice(+d.vxex,1)[0];if(!t.efx.length)delete t.efx;salvaT(t);if(e0)VX.chat(`⏳ ${e0.n} (${efxRot(e0)}) removido de ${nomeT(t)}`)}sinc();clampMx(T[0]);corpo();redesenha();return}
  if(d.vxef){const t=T[0],f=vtFicha(t),[tp,id]=String(q('eff').value).split(':'),x=f&&fontes(f).find(y=>y.t==tp&&String(y.o.id)==id);if(!x||!vtPode(t))return;
   const es=(x.o.au||[]).filter(y=>efxOk(y.alvo)),fora=(x.o.au||[]).length-es.length,{r,c}=dur(),src=tp+':'+id,nome=fNome(x.o);
   t.efx=(t.efx||[]).filter(y=>y.src!=src);es.forEach(y=>t.efx.push({id:VX.uid(),n:nome,alvo:y.alvo,v:y.v,r,c,src}));if(!t.efx.length)delete t.efx;salvaT(t);sinc();
   VX.chat(`⏳ ${nomeT(t)} ativa ${nome}: ${es.map(efxRot).join(', ')} (${efxDurTxt({r,c})})`);
   if(fora)toast(`${fora} efeito${fora>1?'s':''} dessa automação (limite de carga) não vale${fora>1?'m':''} como temporário.`);
   corpo();redesenha();return}};
 w._fecha=()=>{w.onclick=null}}
VX.abreEfx=abreEfx;
/* fim da cena: encerra os efeitos “até o fim da cena” (auto = ao desligar a iniciativa) */
function fimCena(auto){if(!gmI())return;let n=0;
 document.dispatchEvent(new CustomEvent('arton:cena'));
 if(window.EMG)vtToks().forEach(t=>{if(t.emg){n+=t.emg.length;EMG.fim(t)}});
 vtToks().forEach(t=>{if(t.sfRod!=null||t.assas){delete t.sfRod;delete t.assas;salvaT(t)}});
 vtToks().forEach(t=>{if(!(t.efx&&t.efx.length))return;const k=t.efx.filter(e=>!e.c),x=t.efx.length-k.length;if(!x)return;n+=x;if(k.length)t.efx=k;else delete t.efx;salvaT(t)});
 if(n){VX.chat(`🏁 Fim da cena: ${n} efeito${n>1?'s':''} temporário${n>1?'s':''} encerrado${n>1?'s':''}`);sinc();vtToks().forEach(clampMx);redesenha()}else if(!auto)toast('Nenhum efeito “até o fim da cena” ativo.')}
VX.fimCena=fimCena;

/* ---------- tick de rodada e início de turno ---------- */
function tickRodada(n){if(!gmI())return;const C=VT.cena,exp=[];
 if(n>0&&typeof CATALOGO!='undefined'){const S=vtToks().flatMap(t=>(t.emg||[]).filter(x=>(CATALOGO.mag||[]).some(m=>m.n==x.n&&/^sust/i.test(m.du||''))).map(x=>x.n));
  [...new Set(S)].forEach(x=>{if(!confirm(`${x}: o conjurador paga o PM para sustentar?\nCancelar encerra o efeito.`))EMG.solta(x)})}
 /* lembrete de efeitos contínuos (não rola sozinho) */
 if(n>0){const L=vtToks().filter(t=>(t.cond||[]).some(c=>/sangr|chama|envenen/i.test(c.id))).map(t=>t.n||t.nome||'token');if(L.length)VX.chat('⏳ Efeitos contínuos para resolver: '+L.join(', '))}
 if(window.EMG&&n>0)vtToks().forEach(t=>EMG.tick(t,n));
 vtToks().forEach(t=>{if(!(t.cond&&t.cond.length))return;let mud=false;t.cond.forEach(c=>{if(c.r!=null){c.r-=n;mud=true;if(c.r<=0)exp.push([t,c])}});
  if(mud){t.cond=t.cond.filter(c=>c.r==null||c.r>0);if(!t.cond.length)delete t.cond;salvaT(t)}});
 const expE=[];vtToks().forEach(t=>{if(!(t.efx&&t.efx.length))return;let mud=false;t.efx.forEach(e=>{if(e.r!=null){e.r-=n;mud=true;if(e.r<=0)expE.push([t,e])}});
  if(mud){t.efx=t.efx.filter(e=>e.r==null||e.r>0);if(!t.efx.length)delete t.efx;salvaT(t)}});
 expE.forEach(([t,e])=>VX.chat(`⌛ ⏳ ${e.n} (${efxRot(e)}) acabou em ${nomeT(t)}`));if(expE.length){sinc();expE.forEach(([t])=>clampMx(t))}
 exp.forEach(([t,c])=>{const d=defC(c);VX.chat(`⌛ ${d.ic} ${nomeT(t)} não está mais ${d.n.toLowerCase()}`)});if(exp.length)sinc();
 const I=vtIni(),T=VX.lista(C,'tpl'),n0=T.length;C.tpl=T.filter(a=>!(a.dur>0&&(I.r-(a.r0||1))>=a.dur));
 if(C.tpl.length!=n0){toast('⌛ Uma área expirou.');VX.salvaC()}else if(exp.length)vtSalvaC()}
function inicioTurno(t){if(!t||!gmI())return;
 if(typeof BRB=='object')BRB.turno(t);
 if(window.COSMV)try{COSMV.turno(t)}catch(e){}
 const ids=new Set((t.cond||[]).map(c=>c.id)),nm=nomeT(t);
 /* dano por turno vindo de magia (c.dd = [dados, faces]; c.nv = turnos que faltam) */
  (t.cond||[]).filter(c=>c.dd).forEach(c=>{let r=0;for(let i=0;i<c.dd[0];i++)r+=dR(c.dd[1]);let tx=c.dd[0]+'d'+c.dd[1]+' = '+r;
   const R=window.vtmRD?vtmRD(t.id,{tp:/chamas|ígne/i.test(c.n)?'fogo':c.n,mg:true}):null;if(R&&R.tot){tx+=', RD '+R.tot;r=Math.max(0,r-R.tot)}
   if(!(+t.pvm>0&&typeof window.vtmPvMuda=='function'&&window.vtmPvMuda(t.id,r,'dano',c.n+' · '+tx)))VX.chat(`${c.ic} ${nm}: ${c.n}, perde ${r} PV`,tx,'−'+r,'fail');
   if(c.nv&&--c.nv<=0)tiraC(t,c.id);salvaT(t)});
  (t.cond||[]).slice().forEach(c=>{const d=defC(c);if(!d.dot)return;if(c.id=='sangrando'&&window.acSangra){acSangra(t);return}let r=dR(6),rdt='';
  const R=c.id=='chamas'&&window.vtmRD?vtmRD(t.id,{tp:'fogo'}):null;if(R&&R.tot){rdt=', RD '+R.tot;r=Math.max(0,r-R.tot)}
  /* dano automático (PV temporário primeiro); sem PV controlado no token, só avisa o resultado */
  if(!(+t.pvm>0&&typeof window.vtmPvMuda=='function'&&window.vtmPvMuda(t.id,r,'dano',d.n+' · 1d6'+rdt+' = '+r)))VX.chat(`${d.ic} ${nm} está ${d.n.toLowerCase()}: sofre 1d6 de dano agora`,'1d6 = '+r,'−'+r,'fail')});
 if(ids.has('confuso')){const r=dR(6),tx=r==1?'move-se em direção aleatória':r<=3?'não pode fazer ações':r<=5?'ataca o ser mais próximo':'age normalmente';VX.chat(`🌀 ${nm} está confuso: ${tx}`,'1d6 = '+r+' (confira a tabela no livro)',String(r))}
 const SEM=['atordoado','inconsciente','pasmo','paralisado','petrificado','surpreendido','fascinado'].filter(x=>ids.has(x));
 if(SEM.length)VX.chat(`⛔ ${nm} não pode fazer ações (${SEM.map(x=>CPOR[x].n.toLowerCase()).join(', ')})`,'','','fail');
 (t.sus||[]).slice().forEach(s=>{const pm=num(t.pm,0);if(window.EMG&&t.pmm>0&&pm<s.pm){t.sus=t.sus.filter(y=>y!=s);EMG.solta(s.n);salvaT(t);VX.chat(`✨ ${nomeT(t)} ficou sem PM: ${s.n} acabou`);return}if(t.pmm>0||pm>0){const n=Math.max(0,pm-s.pm);vtAplica('pm',n,t.id);VX.chat(`✨ ${nomeT(t)} sustenta ${s.n}: −${s.pm} PM`,`PM ${pm} → ${n}`,'−'+s.pm)}else VX.chat(`✨ ${nomeT(t)} deve gastar ${s.pm} PM para sustentar ${s.n}`)})}
{const o=window.vtAcao;if(typeof o=='function')window.vtAcao=function(a){const I=a=='ini-abrir'?vtIni():null,on0=!!(I&&I.on),r=o.apply(this,arguments);try{if(I&&on0&&!I.on)fimCena(true);if(I&&!on0&&I.on)document.dispatchEvent(new CustomEvent('arton:combate'))}catch(err){}return r}}
/* o botão ＋ (Sel./Todos) também liga a iniciativa e põe quem entra na ordem: avisa o início do combate (evento arton:combate) ou a entrada tardia.
   🎲 Rolar iniciativa define o 1º da ordem: o turno dele começa aqui (Lin-Wu e Thyatis). */
{const o=window.vtIniAdd;if(typeof o=='function')window.vtIniAdd=function(ids){const I=vtIni(),on0=!!I.on,t0=I.t,l0=new Set(I.l),r=o.apply(this,arguments);
 try{if(gmI()){if(!on0&&I.on)document.dispatchEvent(new CustomEvent('arton:combate',{detail:{cedo:true}}));   // cedo: a ordem ainda não foi rolada, ninguém começou o turno
  else if(on0&&window.COSMV)COSMV.entrou((ids||[]).filter(id=>!l0.has(id)),I.t!=t0?I.t:null)}}catch(e){}return r}}
{const o=window.vtIniRola;if(typeof o=='function')window.vtIniRola=function(){const I=vtIni(),r=o.apply(this,arguments);try{if(gmI()&&I.on&&window.COSMV&&I.t)COSMV.turno(tokPor(I.t))}catch(e){}return r}}
['vtIniTurno','vtIniRodada'].forEach(nm=>{const o=window[nm];if(typeof o!='function')return;
 window[nm]=function(){const I=vtIni(),r0=I.r,x=o.apply(this,arguments);try{if(I.r>r0)tickRodada(I.r-r0);if(arguments[0]>0)inicioTurno(tokPor(I.t))}catch(e){}return x}});

/* =====================================================================
   ÁREAS PERSISTENTES E DANO EM ÁREA
   ===================================================================== */
const CORES_T={circ:'#ff6b3d',cone:'#e0b000',linha:'#2bd0ff',quad:'#b46bff'};
function dentro(m,t){const C=VT.cena,cx=t.x+t.tam/2,cy=t.y+t.tam/2,dx=m.b.x-m.a.x,dy=m.b.y-m.a.y,L=Math.hypot(dx,dy),px=cx-m.a.x,py=cy-m.a.y,r=t.tam/2*.9;
 if(m.t=='circ')return Math.hypot(px,py)<=L+r*.5;
 if(m.t=='cone'){const d=Math.hypot(px,py);if(d>L+r)return false;if(d<.01)return true;let da=Math.abs(Math.atan2(py,px)-Math.atan2(dy,dx));if(da>Math.PI)da=2*Math.PI-da;return da<=C.cone*Math.PI/360+Math.asin(Math.min(1,r/d))}
 if(m.t=='linha'){const u=L?dx/L:1,v=L?dy/L:0,al=px*u+py*v,la=-px*v+py*u;return al>=-r&&al<=L+r&&Math.abs(la)<=C.lw/2+r}
 if(m.t=='quad'){const x0=Math.min(m.a.x,m.b.x),x1=Math.max(m.a.x,m.b.x),y0=Math.min(m.a.y,m.b.y),y1=Math.max(m.a.y,m.b.y);return cx>=x0-r&&cx<=x1+r&&cy>=y0-r&&cy<=y1+r}
 return false}
VX.dentro=dentro;
function desenhaForma(g,m,X,Y,S,cor,alfa){const C=VT.cena,a={x:X(m.a.x),y:Y(m.a.y)},dx=m.b.x-m.a.x,dy=m.b.y-m.a.y,L=Math.hypot(dx,dy),th=Math.atan2(dy,dx);
 g.save();g.globalAlpha=alfa==null?1:alfa;g.fillStyle=cor+'38';g.strokeStyle=cor;g.lineWidth=2;
 if(m.t=='circ'){g.beginPath();g.arc(a.x,a.y,L*S,0,7);g.fill();g.stroke()}
 else if(m.t=='cone'){const h=C.cone*Math.PI/360;g.beginPath();g.moveTo(a.x,a.y);g.arc(a.x,a.y,L*S,th-h,th+h);g.closePath();g.fill();g.stroke()}
 else if(m.t=='linha'){const w=C.lw*S;g.translate(a.x,a.y);g.rotate(th);g.fillRect(0,-w/2,L*S,w);g.strokeRect(0,-w/2,L*S,w)}
 else if(m.t=='quad'){g.fillRect(a.x,a.y,dx*S,dy*S);g.strokeRect(a.x,a.y,dx*S,dy*S)}
 g.restore()}
const FORMAS=['circ','cone','linha','quad'];
function fixaMedida(){if(!gmI()){toast('Só o mestre fixa áreas no mapa.');return}const m=VT.med&&FORMAS.includes(VT.med.t)?VT.med:ultMed;
 if(!m||!FORMAS.includes(m.t)){toast('Desenhe antes um círculo, cone, linha ou quadrado (ferramentas ⭕ 📐 ➖ ⬜).');return}
 const nome=prompt('Nome da área (opcional):',''),d=prompt('Duração em rodadas (vazio = até apagar):','');if(nome===null||d===null)return;
 const a={id:VX.uid(),t:m.t,a:{x:m.a.x,y:m.a.y},b:{x:m.b.x,y:m.b.y},cor:CORES_T[m.t],nome:(nome||'').trim().slice(0,30),dur:parseInt(d,10)>0?parseInt(d,10):0,r0:vtIni().r||1};
 VX.lista(VT.cena,'tpl').push(a);VX.desfaz(()=>{VT.cena.tpl=VT.cena.tpl.filter(x=>x.id!=a.id);VX.salvaC()});VT.med=null;if(VT.canal)vtEnvia(true,true);VX.salvaC();toast('📌 Área fixada no mapa.')}
VX.fixaMedida=fixaMedida;

const SAVES={fort:['Fortitude','fo'],refl:['Reflexos','re'],vont:['Vontade','vo']};
function bonusSave(t,k){try{const f=vtFicha(t);if(f){const d=derive(f);if(d.sk&&d.sk[k])return d.sk[k].tot}}catch(e){}
 if(window.vtAmSave&&t.am){const v=vtAmSave(t,SAVES[k][1]);if(v!=null)return v}return 0}
function somaTotais(ps){return (ps||[]).reduce((s,p)=>s+(parseInt(String(p.total).replace(/[^\d-]/g,''),10)||0),0)}
const PREF_K='arton_vtt_area';let PREF={expr:'6d6',tipo:'fogo',res:'refl',cd:15,meio:true};try{Object.assign(PREF,JSON.parse(localStorage.getItem(PREF_K)||'{}'))}catch(e){}
function abreArea(idPre){if(!gmI()){toast('Só o mestre aplica dano em área.');return}
 const C=VT.cena,T=VX.lista(C,'tpl'),opcs=[];if(ultMed&&FORMAS.includes(ultMed.t))opcs.push(['__med','📏 Última medida desenhada']);T.forEach(a=>opcs.push([a.id,`${a.nome||'Área'} (${a.t})`]));
 if(!opcs.length){toast('Desenhe uma medida (⭕ 📐 ➖ ⬜) ou fixe uma área primeiro.');return}
 const w=VX.janela('vxw-area','🌀 Dano em área','',380);let esc=idPre||opcs[opcs.length-1][0];
 const area=()=>esc=='__med'?ultMed:T.find(a=>a.id==esc);
 const lista=()=>{const a=area();return a?vtToks().filter(t=>dentro(a,t)):[]};
 const corpo=()=>{const L=lista();w.querySelector('.vxb').innerHTML=`
  <div class="vxrow"><label>Área <select id="vxar">${opcs.map(o=>`<option value="${o[0]}"${o[0]==esc?' selected':''}>${esc2(o[1])}</option>`).join('')}</select></label></div>
  <div class="vxrow"><label>Dano <input id="vxdx" value="${esc2(PREF.expr)}" style="width:92px"></label><label>Tipo <input id="vxdt" value="${esc2(PREF.tipo)}" style="width:80px"></label></div>
  <div class="vxrow"><label>Resistência <select id="vxrs"><option value="">nenhuma</option>${Object.entries(SAVES).map(([k,v])=>`<option value="${k}"${PREF.res==k?' selected':''}>${v[0]}</option>`).join('')}</select></label><label>CD <input id="vxcd" type="number" value="${PREF.cd}" style="width:56px"></label></div>
  <label class="vxck"><input type="checkbox" id="vxmt"${PREF.meio?' checked':''}> Passou no teste: metade do dano (desmarque = nada)</label>
  <label class="vxck"><input type="checkbox" id="vxrd"${PREF.rd!==false?' checked':''}> Descontar a RD de cada alvo (depois da resistência)</label>
  <div class="vxl"><b>Dentro da área (${L.length})</b>${L.map(t=>`<label class="vxck"><input type="checkbox" data-vxt="${t.id}" checked> ${esc2(nomeT(t))} <small class="mut">${t.pvm>0?t.pv+'/'+t.pvm+' PV':''}</small></label>`).join('')||'<small class="mut">Nenhum token dentro desta área.</small>'}</div>
  <div class="vxrow"><button type="button" data-vxap="1" class="pri">🎲 Rolar e aplicar</button><button type="button" data-vxsl="1">👥 Só selecionar</button></div>`};
 const lePref=()=>{const g=k=>w.querySelector(k);if(g('#vxdx')){PREF={expr:g('#vxdx').value.trim()||PREF.expr,tipo:g('#vxdt').value.trim(),res:g('#vxrs').value,cd:num(g('#vxcd').value,10),meio:g('#vxmt').checked,rd:g('#vxrd').checked}}};
 corpo();w.onchange=e=>{if(e.target.id=='vxar'){lePref();esc=e.target.value;corpo()}};
 w.onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.vxsl){MS.clear();lista().forEach(t=>MS.add(t.id));VT.sel=null;redesenha();toast('👥 '+MS.size+' token(s) selecionados.');return}
  if(!b.dataset.vxap)return;
  const expr=w.querySelector('#vxdx').value.trim(),tipo=w.querySelector('#vxdt').value.trim(),rs=w.querySelector('#vxrs').value,cd=num(w.querySelector('#vxcd').value,10),meio=w.querySelector('#vxmt').checked;
  const usaRD=w.querySelector('#vxrd').checked;PREF={expr,tipo,res:rs,cd,meio,rd:usaRD};try{localStorage.setItem(PREF_K,JSON.stringify(PREF))}catch(e){}
  const ids=[...w.querySelectorAll('[data-vxt]:checked')].map(i=>i.dataset.vxt),A=area();
  let ps;try{ps=dxLinha(expr)}catch(er){toast('⚠️ '+er.message);return}const total=Math.max(0,somaTotais(ps));
  const linhas=[];let n=0;
  ids.forEach(id=>{const t=tokPor(id);if(!t)return;let dano=total,det='dano cheio';
   if(rs){const bn=bonusSave(t,rs),d20=dR(20),tot=d20+bn,ok=tot>=cd;det=`${SAVES[rs][0]} ${d20}${bn>=0?'+':''}${bn}=${tot} vs CD ${cd}: ${ok?'passou':'falhou'}`;if(ok)dano=meio?Math.floor(total/2):0;
    if(ok&&dano>0&&/reflex/i.test(SAVES[rs][0])&&typeof BRB=='object'&&BRB.evasaoMagica(t)&&confirm(`${nomeT(t)} passou: o efeito é mágico? (Evasão da Aversão Mágica: nenhum dano)`))dano=0}
   if(usaRD&&dano>0&&window.vtmRD){const R=vtmRD(id,{tp:tipo});if(R.tot){det+=` · RD ${R.tot}`;dano=Math.max(0,dano-R.tot)}}
   linhas.push(`${nomeT(t)}: ${det} → ${dano}`);
   if(dano>0&&typeof vtmPvMuda=='function'){vtmPvMuda(id,dano,'dano',tipo||undefined);n++}});
  VX.chat(`🌀 ${expr}${tipo?' de '+tipo:''} em área — ${ids.length} alvo(s)`,linhas.join(' · '),String(total),'');
  if(A)VX.anima((A.a.x+A.b.x)/2,(A.a.y+A.b.y)/2,Math.max(1,Math.hypot(A.b.x-A.a.x,A.b.y-A.a.y)),A.cor||CORES_T[A.t]||'#ff6b3d',A);
  toast(`🌀 Dano aplicado em ${n} token(s) (total rolado: ${total}).`)}}
VX.abreArea=abreArea;

/* ---------- efeito visual (explosão) ---------- */
VX.anima=(x,y,r,cor,forma)=>{const e={x,y,r,cor:cor||'#ff6b3d',t0:performance.now(),cena:vtVerId(),f:forma&&forma.t?{t:forma.t,a:forma.a,b:forma.b}:null};EF.push(e);agenda();
 if(VT.canal){try{VT.canal.send({type:'broadcast',event:'anm',payload:{x,y,r,cor:e.cor,cena:e.cena,f:e.f}})}catch(er){}}};
const prevRecv=window.vxRecv;
window.vxRecv=(ev,m)=>{if(ev=='anm'&&m&&m.cena==vtVerId()&&isFinite(m.x)&&isFinite(m.y)){EF.push({x:+m.x,y:+m.y,r:Math.min(60,+m.r||2),cor:/^#[0-9a-f]{6}$/i.test(m.cor)?m.cor:'#ff6b3d',t0:performance.now(),cena:m.cena,f:m.f||null});agenda();return}
 if(typeof prevRecv=='function')prevRecv(ev,m)};

/* =====================================================================
   DESENHO: gancho "baixo" (áreas fixas) e "alto" (condições, auras, alvos, seleção, efeitos)
   ===================================================================== */
const hookBaixo=[];VX.hookBaixo=f=>hookBaixo.push(f);
window.vxBaixo=function(g,S,X,Y,r){const C=VT.cena;
 hookBaixo.forEach(f=>{try{f(g,S,X,Y,r,C)}catch(e){}});
 (C.tpl||[]).forEach(a=>{desenhaForma(g,a,X,Y,S,a.cor||CORES_T[a.t]||'#ff6b3d',.9);
  const tx=(a.nome||'')+(a.dur>0?` ⌛${Math.max(0,a.dur-((vtIni().r||1)-(a.r0||1)))}r`:'');
  if(tx.trim()){g.save();g.font='700 11px sans-serif';g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=3;g.textAlign='center';g.strokeText(tx,X(a.a.x),Y(a.a.y)-8);g.fillText(tx,X(a.a.x),Y(a.a.y)-8);g.restore()}})};
const hookAlto=[];VX.hookAlto=f=>hookAlto.push(f);
window.vxAlto=function(g,S,X,Y,r){const C=VT.cena,agora=performance.now();
 /* auras (sob os ícones) */
 vtToks().forEach(t=>{if(t.oculto&&!VT.gm)return;(t.aura||[]).forEach(a=>{const R=(num(a.r,0)/C.m+t.tam/2)*S,cx=X(t.x+t.tam/2),cy=Y(t.y+t.tam/2);if(R<=0)return;
  g.save();g.fillStyle=(a.cor||'#ffd24a')+'26';g.strokeStyle=(a.cor||'#ffd24a')+'cc';g.lineWidth=1.5;g.setLineDash([5,4]);g.beginPath();g.arc(cx,cy,R,0,7);g.fill();g.stroke();
  if(a.n&&S>=24){g.setLineDash([]);g.font='700 10px sans-serif';g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=3;g.textAlign='center';g.strokeText(a.n,cx,cy-R-3);g.fillText(a.n,cx,cy-R-3)}g.restore()})});
 vtToks().forEach(t=>{if(t.oculto&&!VT.gm)return;const s=t.tam*S,x=X(t.x),y=Y(t.y);if(x>r.width||y>r.height||x+s<0||y+s<0)return;
  /* condições */
  const cs=t.cond||[];if(cs.length&&s>=20){const ts=Math.max(11,Math.min(20,s*.3)),max=Math.max(1,Math.floor((s-4)/ts)),vis=cs.slice(0,cs.length>max?max-1:max);
   g.save();g.font=`${ts*.78}px "Segoe UI Emoji","Apple Color Emoji",sans-serif`;g.textAlign='center';g.textBaseline='middle';
   vis.forEach((c,i)=>{const d=defC(c),cx=x+2+ts/2+i*ts,cy=y+ts/2+1;g.fillStyle='rgba(8,8,20,.78)';g.beginPath();g.arc(cx,cy,ts/2,0,7);g.fill();g.fillStyle='#fff';g.fillText(d.ic,cx,cy+1);
    if(c.r!=null&&ts>=14){g.font=`700 ${Math.round(ts*.45)}px sans-serif`;g.fillStyle='#ffd24a';g.strokeStyle='#000';g.lineWidth=2;g.strokeText(c.r,cx+ts*.32,cy+ts*.4);g.fillText(c.r,cx+ts*.32,cy+ts*.4);g.font=`${ts*.78}px "Segoe UI Emoji","Apple Color Emoji",sans-serif`}});
   if(cs.length>vis.length){const i=vis.length,cx=x+2+ts/2+i*ts,cy=y+ts/2+1;g.fillStyle='rgba(8,8,20,.85)';g.beginPath();g.arc(cx,cy,ts/2,0,7);g.fill();g.fillStyle='#fff';g.font=`700 ${ts*.5}px sans-serif`;g.fillText('+'+(cs.length-vis.length),cx,cy+1)}g.restore()}
  /* elevação */
  if(t.elev&&s>=24){const tx=(t.elev>0?'⬆ ':'⬇ ')+Math.abs(t.elev)+' m';g.save();g.font='700 10px sans-serif';const w=g.measureText(tx).width+8;g.fillStyle='rgba(8,8,20,.82)';g.fillRect(x+s-w-2,y+s-30,w,13);g.fillStyle='#9fe0ff';g.textAlign='left';g.textBaseline='middle';g.fillText(tx,x+s-w+2,y+s-23.5);g.restore()}
  /* direção */
  if(t.rot!=null&&t.rot!==''&&isFinite(+t.rot)){const a=(+t.rot-90)*Math.PI/180,cx=x+s/2,cy=y+s/2,R=s/2;g.save();g.translate(cx,cy);g.rotate(a);g.fillStyle='#ffd24a';g.strokeStyle='#000';g.lineWidth=1.5;g.beginPath();g.moveTo(R+7,0);g.lineTo(R-3,-6);g.lineTo(R-3,6);g.closePath();g.fill();g.stroke();g.restore()}
  /* travado */
  if(t.trv&&s>=24){g.save();g.font='11px sans-serif';g.textAlign='left';g.textBaseline='top';g.fillText('🔒',x+s-15,y+1);g.restore()}
  /* seleção múltipla / alvo */
  if(MS.has(t.id)){g.save();g.shadowColor='#33d6ff';g.shadowBlur=12;g.strokeStyle='#33d6ff';g.lineWidth=4;g.setLineDash([6,4]);g.beginPath();g.arc(x+s/2,y+s/2,s/2+4,0,7);g.stroke();g.restore()}
  if(ALV.has(t.id)){g.save();const cx=x+s/2,cy=y+s/2,R=s/2+6;g.strokeStyle='#ff3b3b';g.lineWidth=2.5;g.beginPath();g.arc(cx,cy,R,0,7);g.stroke();
   [0,90,180,270].forEach(d=>{const a=d*Math.PI/180;g.beginPath();g.moveTo(cx+Math.cos(a)*(R-6),cy+Math.sin(a)*(R-6));g.lineTo(cx+Math.cos(a)*(R+6),cy+Math.sin(a)*(R+6));g.stroke()});g.restore()}});
 hookAlto.forEach(f=>{try{f(g,S,X,Y,r,C)}catch(e){}});
 /* terreno: custo extra durante o arrasto */
 if(VT.drag&&VX.custoTerreno){const t=VT.drag.t,o=VT.drag.o,ex=VX.custoTerreno(o,t);if(ex>0){const tx=`terreno difícil +${+ex.toFixed(1)} q (+${+(ex*C.m).toFixed(1)} m)`;g.save();g.font='700 12px sans-serif';const w=g.measureText(tx).width+12,px=X(t.x+t.tam/2)+8,py=Y(t.y)-30;g.fillStyle='rgba(60,30,0,.9)';g.fillRect(px,py-22,w,22);g.strokeStyle='#d9822b';g.strokeRect(px,py-22,w,22);g.fillStyle='#ffd9a8';g.textAlign='left';g.textBaseline='middle';g.fillText(tx,px+6,py-10.5);g.restore()}}
 /* laço de seleção */
 if(laco){g.save();g.strokeStyle='#33d6ff';g.fillStyle='rgba(51,214,255,.12)';g.setLineDash([4,3]);const x=X(Math.min(laco.a.x,laco.b.x)),y=Y(Math.min(laco.a.y,laco.b.y)),w=Math.abs(laco.b.x-laco.a.x)*S,h=Math.abs(laco.b.y-laco.a.y)*S;g.fillRect(x,y,w,h);g.strokeRect(x,y,w,h);g.restore()}
 /* efeitos */
 for(let i=EF.length-1;i>=0;i--){const e=EF[i],u=(agora-e.t0)/900;if(u>=1||e.cena!=vtVerId()){EF.splice(i,1);continue}
  g.save();g.globalAlpha=1-u;if(e.f){desenhaForma(g,e.f,X,Y,S,e.cor,(1-u)*1.4);g.globalCompositeOperation='lighter';desenhaForma(g,e.f,X,Y,S,'#ffffff',(1-u)*.7)}
  else{g.strokeStyle=e.cor;g.lineWidth=6*(1-u)+1;g.beginPath();g.arc(X(e.x),Y(e.y),e.r*S*(.2+.8*u),0,7);g.stroke()}g.restore()}
 if(EF.length||laco)agenda()};
function agenda(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(VT.open)vtDraw()})}

/* ---------- animação suave dos tokens movidos por outros ---------- */
const ANI={},ULT={};
const draw0=window.vtDraw;
window.vtDraw=function(){if(!VT.open)return draw0.apply(this,arguments);
 const agora=performance.now(),mexidos=[];
 try{vtToks().forEach(t=>{const u=ULT[t.id],arrasta=VT.drag&&VT.drag.t.id==t.id;
  if(grp&&VT.drag&&grp.ids.includes(t.id)&&t.id!=VT.drag.t.id){const o=grp.o[t.id],dx=VT.drag.t.x-VT.drag.o.x,dy=VT.drag.t.y-VT.drag.o.y;t.x=vtEnc(o.x+dx,t.tam);t.y=vtEnc(o.y+dy,t.tam)}
  else if(u&&!arrasta&&(u.x!=t.x||u.y!=t.y)){const d=Math.hypot(t.x-u.x,t.y-u.y);if(d>0&&d<=20&&!(ANI[t.id]&&ANI[t.id].x1==t.x&&ANI[t.id].y1==t.y))ANI[t.id]={x0:u.x,y0:u.y,x1:t.x,y1:t.y,t0:agora}}
  const a=ANI[t.id];if(a&&!arrasta){const p=Math.min(1,(agora-a.t0)/(180+Math.min(300,Math.hypot(a.x1-a.x0,a.y1-a.y0)*40))),e=1-Math.pow(1-p,3);t.__x=t.x;t.__y=t.y;t.x=a.x0+(a.x1-a.x0)*e;t.y=a.y0+(a.y1-a.y0)*e;mexidos.push(t);if(p>=1)delete ANI[t.id]}})}catch(e){}
 let r;try{r=draw0.apply(this,arguments)}finally{mexidos.forEach(t=>{t.x=t.__x;t.y=t.__y;delete t.__x;delete t.__y})}
 vtToks().forEach(t=>{ULT[t.id]={x:t.x,y:t.y}});if(mexidos.length)agenda();return r};

/* =====================================================================
   ENTRADAS: seleção múltipla, laço, arrastar o grupo, colisão, travar, desfazer
   ===================================================================== */
const ptDe=e=>vtPt(e);
function liga(cv){
 cv.addEventListener('pointerdown',e=>{if(e.button!==0||VT.espaco||VT.fer!='sel')return;const p=ptDe(e),t=vtHit(p);
  if(e.shiftKey){e.stopImmediatePropagation();e.preventDefault();
   if(t){if(MS.has(t.id))MS.delete(t.id);else{if(VT.sel&&!MS.size)MS.add(VT.sel);MS.add(t.id)}VT.sel=null;redesenha();barra()}
   else{try{cv.setPointerCapture(e.pointerId)}catch(er){}laco={a:p,b:p,soma:true};vtDraw()}return}
  if(!t){if(MS.size){MS.clear();barra()}if(ALV.size&&e.altKey)ALV.clear();return}
  if(MS.has(t.id)&&MS.size>1){grp={ids:[...MS].filter(id=>{const x=tokPor(id);return x&&vtPode(x)&&!x.trv}),o:{}};grp.ids.forEach(id=>{const x=tokPor(id);grp.o[id]={x:x.x,y:x.y}});
   try{cv.setPointerCapture(e.pointerId)}catch(er){}VT.sel=t.id;VT.drag=vtPode(t)?{t,o:{x:t.x,y:t.y},dx:p.x-t.x,dy:p.y-t.y}:null;e.stopImmediatePropagation();e.preventDefault();vtPainel();vtDraw();return}
  if(MS.size){MS.clear();barra()}
  grp=null},true);
 cv.addEventListener('pointermove',e=>{
  if(laco){laco.b=ptDe(e);vtDraw();return}
  if(VT.drag&&VT.drag.t.trv){VT.drag=null;grp=null;toast('🔒 Token travado — destrave em 🎛️ Token+.')}
  if(VT.drag&&e.buttons&&grp)vtDraw()});
 cv.addEventListener('pointerup',e=>{
  if(laco){const a=laco.a,b=laco.b,x0=Math.min(a.x,b.x),x1=Math.max(a.x,b.x),y0=Math.min(a.y,b.y),y1=Math.max(a.y,b.y);laco=null;
   vtToks().forEach(t=>{if(t.oculto&&!VT.gm)return;const cx=t.x+t.tam/2,cy=t.y+t.tam/2;if(cx>=x0&&cx<=x1&&cy>=y0&&cy<=y1)MS.add(t.id)});
   if(MS.size==1){VT.sel=[...MS][0];MS.clear()}else if(MS.size)VT.sel=null;redesenha();barra();return}
  if(VT.med&&FORMAS.includes(VT.med.t)&&(VT.med.a.x!=VT.med.b.x||VT.med.a.y!=VT.med.b.y))ultMed=JSON.parse(JSON.stringify(VT.med));
  if(VT.drag){const t=VT.drag.t,o=VT.drag.o,mov=t.x!=o.x||t.y!=o.y;
   if(mov){const lista=grp&&grp.ids.length>1?grp.ids.map(tokPor).filter(Boolean):[t];let bloq=false;
    if(!(gmI()&&VX.gmAtravessa&&VX.gmAtravessa())&&VX.colide)lista.forEach(m=>{const o2=m===t?o:(grp&&grp.o[m.id]),a={x:o2.x+m.tam/2,y:o2.y+m.tam/2},b={x:m.x+m.tam/2,y:m.y+m.tam/2};if(VX.colide(a,b))bloq=true});
    if(bloq){lista.forEach(m=>{const o2=m===t?o:grp.o[m.id];m.x=o2.x;m.y=o2.y;vtMov(m,true)});toast('🧱 Uma parede ou porta fechada bloqueia o caminho.');vtDraw()}
    else{const ant=lista.map(m=>[m,m===t?o.x:grp.o[m.id].x,m===t?o.y:grp.o[m.id].y]);
     if(grp&&grp.ids.length>1)lista.forEach(m=>{if(m!==t){salvaT(m);vtMov(m,true)}});
     VX.desfaz(()=>{ant.forEach(([m,x,y])=>{m.x=x;m.y=y;vtMov(m,true);salvaT(m)});vtDraw()});
     if(VX.aposMover)VX.aposMover(lista)}}
   grp=null}},true);
 cv.addEventListener('pointercancel',()=>{laco=null;grp=null})}
/* tecla T = alvo; Ctrl+Z = desfazer; , e . = girar; Enter = fixar medida */
/* Ctrl+Z vale também no meio de um clique e com o foco num controle das janelas (barra, caixa, botão, lista); em campo de texto fica o desfazer do navegador */
document.addEventListener('keydown',e=>{if(!VT.open||!(e.ctrlKey||e.metaKey)||e.shiftKey||e.altKey||e.key.toLowerCase()!='z')return;
 const el=e.target;if(el.matches('textarea')||el.isContentEditable||(el.matches('input')&&!/^(range|checkbox|radio|color|button)$/.test(el.type)))return;
 e.preventDefault();if(e.repeat)return;
 if(VX.emCurso.map(f=>f()).some(Boolean)){toast('↶ Ação cancelada');return}
 const f=VX.undo.pop();if(f){try{f();toast('↶ Desfeito')}catch(er){}}else toast('Nada para desfazer.')});
VX.emCurso.push(()=>{const k=VT.cdrag;if(VT.claco){VT.claco=null;vtDraw();return true}if(!k)return false;VT.cdrag=null;(k.f||[]).forEach(f=>{const L=VT.cena.cam.find(x=>x.id==f.id);if(L){L.x=f.x;L.y=f.y;L.w=f.w}});vtDraw();return !!(k.rs||k.mv)});
VX.emCurso.push(()=>{if(laco){laco=null;vtDraw();return true}
 if(VT.rsz){const t=VT.rsz;VT.rsz=null;t.tam=VT.rszO;vtDraw();return true}
 if(!VT.drag)return false;const d=VT.drag,mexeu=d.t.x!=d.o.x||d.t.y!=d.o.y,lista=grp?grp.ids.map(tokPor).filter(Boolean):[d.t];
 lista.forEach(m=>{const o=m===d.t?d.o:grp.o[m.id];m.x=o.x;m.y=o.y;vtMov(m,true)});VT.drag=null;grp=null;vtDraw();return mexeu});
document.addEventListener('keydown',e=>{if(!VT.open||e.target.matches('input,select,textarea'))return;const k=e.key.toLowerCase();
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(k=='t'){const cv=$('vtcv'),t=(VX.hover&&vtToks().find(x=>x.id==VX.hover))||sel1();if(t){if(ALV.has(t.id))ALV.delete(t.id);else{if(!e.shiftKey)ALV.clear();ALV.add(t.id)}redesenha();barra();toast(ALV.size?'🎯 '+ALV.size+' alvo(s) marcado(s)':'🎯 Alvo desmarcado')}else if(ALV.size){ALV.clear();redesenha();barra()}return}
 if(k==','||k=='.'){const t=sel1();if(t&&vtPode(t)){t.rot=((num(t.rot,0)+(k=='.'?45:-45))%360+360)%360;salvaT(t);vtDraw()}return}
 if(k=='enter'&&gmI()&&VT.med){e.preventDefault();fixaMedida()}});
/* setas do teclado: andam 1 quadrado com o token selecionado (ou o grupo). Mesmas regras do arraste: permissão, trava, parede e Ctrl+Z */
const SETAS={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
document.addEventListener('keydown',e=>{const d=SETAS[e.key];if(!d||!VT.open||VT.fer!='sel'||VT.drag||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey)return;
 const el=e.target;if(el.isContentEditable||el.matches('input,select,textarea')||el.closest('#vtfw,dialog')||document.querySelector('dialog[open]'))return;
 const sel=VX.selecionados().filter(vtPode);if(!sel.length)return;
 e.preventDefault();
 const lista=sel.filter(t=>!t.trv);if(!lista.length){if(!e.repeat)toast('🔒 Token travado — destrave em 🎛️ Token+.');return}
 const ant=lista.map(t=>[t,t.x,t.y]),novo=lista.map(t=>[t,vtEnc(t.x+d[0],t.tam),vtEnc(t.y+d[1],t.tam)]);
 if(!(gmI()&&VX.gmAtravessa&&VX.gmAtravessa())&&VX.colide&&novo.some(([t,x,y])=>VX.colide({x:t.x+t.tam/2,y:t.y+t.tam/2},{x:x+t.tam/2,y:y+t.tam/2}))){
  if(!e.repeat)toast('🧱 Uma parede ou porta fechada bloqueia o caminho.');return}
 novo.forEach(([t,x,y])=>{t.x=x;t.y=y;vtMov(t,true);vtSalvaT(t)});
 /* segurar a seta gera um só desfazer: volta para onde o token estava antes de apertar */
 if(!e.repeat)VX.desfaz(()=>{ant.forEach(([t,x,y])=>{t.x=x;t.y=y;vtMov(t,true);salvaT(t)});vtDraw()});
 if(VX.aposMover)VX.aposMover(lista);
 vtPainel();vtDraw()});
document.addEventListener('pointermove',e=>{const cv=$('vtcv');if(!VT.open||!cv||e.target!==cv)return;const t=vtHit(vtPt(e));VX.hover=t?t.id:null},true);

/* =====================================================================
   BARRAS: do token (🎛️) e da seleção/alvos
   ===================================================================== */
const poe=(b,x)=>{if(b._x!==x){b._x=x;b.innerHTML=x}};
function barra(){const T=VX.selecionados(),A=[...ALV].length,n=T.length;
 let b=$('vxtb');if(!VT.open){if(b)b.hidden=true;return}
 if(!b){b=document.createElement('div');b.id='vxtb';$('vtt').appendChild(b);b.addEventListener('click',barraClick)}
 const t=sel1();
 if(!t&&n<2&&!A){b.hidden=true;return}
 const gm=gmI(),pode=T.some(vtPode),alvo=VX.alvoLista();
 if(n>1||A){poe(b,`<span class="vxn">${A?'🎯 '+A+' alvo(s)':'👥 '+n+' tokens'}</span>
  ${gm?'<button data-vxb="dano" title="Aplicar dano em todos">💥 Dano</button><button data-vxb="cura" title="Curar todos">✚ Cura</button>':''}
  ${pode?'<button data-vxb="cond" title="Condições em todos">🩹 Condição</button><button data-vxb="efx" title="Efeitos temporários em todos">⏳ Efeitos</button>':''}
  ${gm?'<button data-vxb="ini" title="Adicionar à iniciativa">⚔️</button><button data-vxb="oc" title="Ocultar/mostrar">🙈</button>':''}
  <button data-vxb="limpa" title="Limpar seleção e alvos">✕</button>`)}
 else poe(b,`<span class="vxn">${esc2(nomeT(t))}</span><button data-vxb="cond" title="Condições (com duração em rodadas)">🩹 Condições</button><button data-vxb="efx" title="Efeitos temporários (por rodada ou até o fim da cena)">⏳ Efeitos</button><button data-vxb="inv" title="Invocações e companheiros guardados na ficha">🐾 Invocar</button><button data-vxb="tok" title="Aura, luz, visão, elevação, direção, travar">🎛️ Token+</button><button data-vxb="alvo" title="Marcar como alvo (T)">🎯</button>`)
 b.hidden=false}
function barraClick(e){const b=e.target.closest('[data-vxb]');if(!b)return;const a=b.dataset.vxb,T=VX.alvoLista();
 if(a=='cond')abreCond();else if(a=='efx')abreEfx();else if(a=='tok')abreTok();else if(a=='inv')invAbrir();
 else if(a=='alvo'){const t=sel1();if(t){ALV.has(t.id)?ALV.delete(t.id):ALV.add(t.id);redesenha();barra()}}
 else if(a=='limpa'){MS.clear();ALV.clear();redesenha();barra()}
 else if(a=='dano'||a=='cura'){const v=prompt((a=='dano'?'Dano':'Cura')+' em '+T.length+' token(s):','');const n=parseInt(v,10);if(!(n>0))return;T.forEach(t=>typeof vtmPvMuda=='function'&&vtmPvMuda(t.id,n,a))}
 else if(a=='ini'){if(typeof vtIniAdd=='function')vtIniAdd(T.map(t=>t.id))}
 else if(a=='oc'){const ocu=!T.every(t=>t.oculto);T.forEach(t=>vtAplica('oculto',ocu,t.id));toast(ocu?'🙈 Ocultos':'👁 Visíveis')}}
VX.barra=barra;

/* ---------- janela Token+ : elevação, direção, aura, luz, visão, travar ---------- */
function abreTok(){const t=sel1();if(!t){toast('Selecione um token.');return}if(!vtPode(t)){toast('Você não pode editar este token.');return}
 const w=VX.janela('vxw-tok','🎛️ '+esc2(nomeT(t)),'',340),gm=gmI();
 const corpo=()=>{const au=(t.aura||[]).map((a,i)=>`<div class="vxrow"><span style="color:${esc2(a.cor)}">◎</span><span>${esc2(a.n||'Aura')} — ${a.r} m</span><button type="button" data-vxax="${i}">✕</button></div>`).join('');
  w.querySelector('.vxb').innerHTML=`
  <div class="vxrow"><label>⬆ Elevação (m) <input id="vxel" type="number" step="1.5" value="${t.elev||0}" style="width:70px"></label><label>↻ Direção (°) <input id="vxro" type="number" step="45" min="0" max="359" value="${t.rot==null||t.rot===''?'':t.rot}" placeholder="—" style="width:70px"></label></div>
  <label class="vxck"><input type="checkbox" id="vxtv"${t.trv?' checked':''}> 🔒 Travar posição (não arrasta)</label>
  <details class="vxdet" open><summary>◎ Auras</summary>${au}<div class="vxrow"><input id="vxan" placeholder="Nome" maxlength="24" style="width:90px"><input id="vxar2" type="number" min="1.5" step="1.5" value="9" style="width:60px" title="Raio em metros"><input id="vxac" type="color" value="#ffd24a"><button type="button" data-vxaa="1">＋</button></div></details>
  ${gm?`<details class="vxdet"><summary>💡 Luz e visão (para névoa e iluminação)</summary>
   <div class="vxrow"><label>Luz forte (m) <input id="vxlr" type="number" min="0" step="1.5" value="${t.luz?t.luz.r:0}" style="width:60px"></label><label>Penumbra (m) <input id="vxld" type="number" min="0" step="1.5" value="${t.luz?t.luz.d:0}" style="width:60px"></label><input id="vxlc" type="color" value="${t.luz&&t.luz.cor||'#ffd9a0'}"></div>
   <div class="vxrow"><label style="flex:1">Intensidade da luz (%) <input id="vxli" type="number" min="10" max="200" step="10" value="${t.luz&&t.luz.i||100}" style="width:64px"></label></div>
   <div class="vxrow"><label>👁 Visão no escuro (m) <input id="vxvs" type="number" min="0" step="1.5" value="${t.vs||0}" style="width:60px"></label></div>
   <label class="vxck"><input type="checkbox" id="vxvz"${t.vz?' checked':''}> Compartilha a visão com todos (aliado/NPC)</label></details>`:''}
  <div class="vxrow"><button type="button" data-vxok="1" class="pri">Aplicar</button></div>`};
 corpo();
 w.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.vxaa){const n=w.querySelector('#vxan').value.trim(),r=num(w.querySelector('#vxar2').value,0);if(r>0){(t.aura=t.aura||[]).push({n:n.slice(0,24),r,cor:w.querySelector('#vxac').value});salvaT(t);vtDraw();corpo()}return}
  if(d.vxax!==undefined){t.aura.splice(+d.vxax,1);if(!t.aura.length)delete t.aura;salvaT(t);vtDraw();corpo();return}
  if(d.vxok){const el=num(w.querySelector('#vxel').value,0),ro=w.querySelector('#vxro').value;
   if(el)t.elev=el;else delete t.elev;if(ro===''||!isFinite(+ro))delete t.rot;else t.rot=((+ro%360)+360)%360;
   if(w.querySelector('#vxtv').checked)t.trv=true;else delete t.trv;
   if(gm){const lr=num(w.querySelector('#vxlr').value,0),ld=num(w.querySelector('#vxld').value,0),vs=num(w.querySelector('#vxvs').value,0);
    if(lr>0||ld>0)t.luz={r:lr,d:ld,cor:w.querySelector('#vxlc').value,i:Math.max(10,Math.min(200,num(w.querySelector('#vxli').value,100)))};else delete t.luz;if(vs>0)t.vs=vs;else delete t.vs;if(w.querySelector('#vxvz').checked)t.vz=true;else delete t.vz}
   salvaT(t);redesenha();toast('🎛️ Token atualizado.')}}}

/* ---------- ligações com o vtt.js ---------- */
const lig0=window.vtLigaCanvas;
window.vtLigaCanvas=function(cv){liga(cv);lig0(cv);
 const z=document.querySelector('#vtt .vtzoom');
 if(z&&!$('vxmb')){const b=document.createElement('button');b.id='vxmb';b.type='button';b.title='Combate e mesa: áreas, dano em área, condições, desfazer';b.innerHTML='<span class="vti">⚔️</span><span class="vtl"> Combate</span>';b.addEventListener('click',()=>abreMenuCombate(b));z.appendChild(b)}};
function abreMenuCombate(btn){const gm=gmI();VX.menu(btn,[
 ['🩹 Condições do token…',abreCond],['⏳ Efeitos temporários (rodada ou cena)…',abreEfx],gmI()?['🏁 Fim da cena (encerra efeitos de cena)',()=>fimCena(false)]:null,['🎛️ Token+ (aura, elevação, direção, luz, visão)…',abreTok],
 gm?['📌 Fixar medida atual no mapa (Enter)',fixaMedida]:null,
 gm?['🌀 Dano em área…',()=>abreArea()]:null,
 gm?['🧹 Apagar todas as áreas fixas',()=>{if(!(VT.cena.tpl||[]).length)return;if(confirm('Apagar as áreas fixas desta cena?')){VT.cena.tpl=[];VX.salvaC()}}]:null,
 ['👥 Selecionar todos os tokens visíveis',()=>{MS.clear();vtToks().forEach(t=>{if(!t.oculto||gm)MS.add(t.id)});VT.sel=null;redesenha();barra()}],
 ['🎯 Limpar alvos e seleção',()=>{MS.clear();ALV.clear();redesenha();barra()}],
 ['↶ Desfazer (Ctrl+Z)',()=>{const f=VX.undo.pop();if(f)f();else toast('Nada para desfazer.')}]])}
/* menu suspenso simples reutilizável */
VX.menu=(ancora,itens)=>{let m=$('vxmenu');if(m)m.remove();m=document.createElement('div');m.id='vxmenu';m.setAttribute('role','menu');
 const L=itens.filter(Boolean);m.innerHTML=L.map((it,i)=>it==='-'?'<div class="vxsep"></div>':`<button type="button" role="menuitem" data-i="${i}">${it[0]}</button>`).join('');document.body.appendChild(m);
 const r=ancora.getBoundingClientRect();m.style.top=Math.min(innerHeight-m.offsetHeight-8,r.bottom+4)+'px';m.style.left=Math.max(8,Math.min(innerWidth-m.offsetWidth-8,r.right-m.offsetWidth))+'px';
 const fim=ev=>{if(ev&&m.contains(ev.target)&&ev.target.closest('button')){const i=+ev.target.closest('button').dataset.i;const it=L[i];m.remove();document.removeEventListener('pointerdown',fim,true);if(it&&it[1])setTimeout(it[1],0);return}
  if(!ev||!m.contains(ev.target)){m.remove();document.removeEventListener('pointerdown',fim,true)}};
 setTimeout(()=>document.addEventListener('pointerdown',fim,true),0)};
const pn0=window.vtPainel;
window.vtPainel=function(){const r=pn0.apply(this,arguments);try{if(!VT.sel)delete VX.hover;[...MS].forEach(id=>{if(!tokPor(id))MS.delete(id)});[...ALV].forEach(id=>{if(!tokPor(id))ALV.delete(id)});barra()}catch(e){}return r};
const fecha0=window.vtFechar;
window.vtFechar=function(){MS.clear();ALV.clear();EF.length=0;laco=null;grp=null;VX.undo.length=0;ultMed=null;['vxw-cond','vxw-efx','vxw-tok','vxw-area'].forEach(VX.fecha);const b=$('vxtb');if(b)b.hidden=true;const m=$('vxmenu');if(m)m.remove();return fecha0.apply(this,arguments)};
})();
