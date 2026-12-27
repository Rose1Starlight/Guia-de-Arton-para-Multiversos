/* =====================================================================
   🤖 CRIATURAS — aba da ficha: monta e guarda o Corin (Piloto, Mitos de Arton) e versões de
   Conjurar Monstro (JdA p. 185) e criaturas livres (de qualquer outro poder, com números digitados), e coloca cada uma no VTT como token do próprio jogador.
   Cada ficha guarda f.cri = [{id,tipo:'corin'|'monstro'|'livre',nome,img,…}].
   No mapa, o token leva t.cri = {f,c,tipo,…retrato dos números}; NÃO usa t.char (o PV dele é separado do da ficha).
   Carregar depois de vtt.js, vtt-menu.js e vtt-combate.js.
   ===================================================================== */
(function(){
const CM_TAM={p:{l:'Pequeno',tam:1,for:2,des:3,pv:20,desl:9,dano:'2d4+2',alc:1.5,pm:0,circ:1,cat:1},
 m:{l:'Médio',tam:1,for:4,des:3,pv:45,desl:12,dano:'2d6+6',alc:1.5,pm:2,circ:1,cat:2},
 g:{l:'Grande',tam:2,for:7,des:2,pv:75,desl:12,dano:'4d6+10',alc:3,pm:5,circ:2,cat:3},
 e:{l:'Enorme',tam:3,for:11,des:1,pv:110,desl:15,dano:'4d8+15',alc:4.5,pm:9,circ:4,cat:4},
 c:{l:'Colossal',tam:6,for:15,des:0,pv:180,desl:15,dano:'4d12+20',alc:9,pm:14,circ:5,cat:5}};
const CM_TIPOS=['corte','impacto','perfuração'],CM_ELEM=['ácido','fogo','frio','eletricidade'];
const n0=v=>{v=+v;return isFinite(v)?v:0};
const lista=f=>(f.cri||(f.cri=[]));
const achar=(f,id)=>lista(f).find(c=>c.id==id);
const nivelTot=f=>(f.classes||[]).reduce((a,c)=>a+n0(c.niv),0);
const nivelPiloto=f=>(f.classes||[]).filter(c=>c.n=='Piloto').reduce((a,c)=>a+n0(c.niv),0);
const patamar=n=>n>=17?3:n>=11?2:n>=5?1:0;
const sg=v=>(v>=0?'+':'')+v;

/* ---------- números calculados ---------- */
function corinCalc(f,c,D){
 D=D||derive(f);
 const niv=Math.max(1,nivelTot(f)),int=D.atr.int,des=D.atr.des,np=nivelPiloto(f);
 const pvMax=Math.max(1,20+int+(niv-1)*(5+int)+n0(c.pvx));
 const armada=c.defArm!==''&&c.defArm!=null;
 const def=(armada?n0(c.defArm):5+des+int)+n0(c.defx);
 const rd=5+5*patamar(niv)+n0(c.rdx);
 const tam=c.tam=='e'?3:2;
 const pilo=D.sk.pilo?D.sk.pilo.tot:0;
 const atqs=[];
 const soco=D.atq[0];
 const dd=String(c.dado||'').trim()||(np>=5?'1d8':(soco&&soco.dano)||'1d3');
 const bd=n0(c.bdano);
 atqs.push({n:'Punho do corin',bAtq:pilo+n0(c.batq),danoF:dd+(bd?sg(bd):''),critA:soco?soco.critA:20,critM:soco?soco.critM:2,tdano:'impacto'});
 if(c.armas!==false)D.atq.slice(1).forEach(w=>{if(w.bloq||!w.danoF)return;
  atqs.push({n:w.n,bAtq:pilo+(w.bAtq-(D.sk[w.sk]?D.sk[w.sk].tot:0))+n0(c.batq),danoF:w.danoF,critA:w.critA,critM:w.critM,tdano:w.tdano})});
 return {niv,np,pvMax,def,rd,tam,desl:6+n0(c.deslx),pilo,atqs,armada,
  melhorias:np>=9?4:np>=7?3:np>=5?2:np>=3?1:0,encantos:np>=17?3:np>=15?2:np>=13?1:0}}

function monstroCalc(f,c,D){
 D=D||derive(f);
 const T=CM_TAM[c.tam]||CM_TAM.p,q=Math.max(0,Math.floor(n0(c.desl3))),pvq=Math.max(0,Math.floor(n0(c.pvq)));
 let pm=1+T.pm;
 if(c.esc)pm+=1;pm+=q;
 const elem=CM_ELEM.includes(c.dt);if(elem)pm+=1;
 pm+=2*pvq;if(c.rd)pm+=2;if(c.sopro)pm+=4;if(c.voo)pm+=9;if(c.imu)pm+=9;
 pm=Math.max(0,pm+n0(c.ajpm));
 const desl=T.desl+3*q,pvMax=T.pv+10*T.cat*pvq;
 const extras=[];
 if(c.esc)extras.push(`${c.esc=='nat'?'natação':'escalada'} ${desl}m`);
 if(c.voo)extras.push(`voo ${desl*2}m`);
 if(c.rd)extras.push(`redução 5 (${c.rdTx||'escolha dois tipos'})`);
 if(c.imu)extras.push(`imunidade (${c.imuTx||'escolha dois tipos'})`);
 const lim=D.nivel+n0(D.E&&D.E.limpm);
 return {T,pm,pvMax,desl,def:D.def,refl:D.sk.refl?D.sk.refl.tot:0,dano:T.dano,tipo:c.dt||'corte',alc:T.alc,extras,sopro:!!c.sopro,
  circ:T.circ,lim,cd:D.cd}}

/* criatura livre: tudo digitado. Ataque sem bônus = dano direto (sem teste) */
const TAMS={1:'Pequeno ou Médio',2:'Grande',3:'Enorme',6:'Colossal'};
function livreCalc(f,c){
 const atqs=(c.atqs||[]).filter(a=>String(a.d||'').trim()).map(a=>{
  const direto=String(a.b??'').trim()==='',x={n:a.n||'Ataque',danoF:String(a.d).trim(),tdano:a.t||'',critA:20,critM:2};
  return direto?Object.assign(x,{direto:1,sub:`${x.danoF} ${x.tdano} · sem teste de ataque`}):Object.assign(x,{bAtq:n0(a.b)})});
 return {pm:Math.max(0,n0(c.pm)),sus:Math.max(0,n0(c.sus)),pvMax:Math.max(0,n0(c.pv)),def:n0(c.def),desl:c.desl===''||c.desl==null?9:n0(c.desl),refl:n0(c.refl),tam:n0(c.tam)||1,atqs,qtd:String(c.qtd||'1').trim()}}

const calc=(f,c,D)=>c.tipo=='corin'?corinCalc(f,c,D):c.tipo=='livre'?livreCalc(f,c):monstroCalc(f,c,D);
const PADRAO={corin:'Corin',monstro:'Monstro conjurado',livre:'Criatura'};
const nomeDe=c=>c.nome||PADRAO[c.tipo]||'Criatura';
const custoTxt=(f,c,D)=>c.tipo=='corin'?'sem custo':calc(f,c,D).pm+' PM';
/* nome da linha de magia sustentada no token do conjurador */
const susDe=c=>c.tipo=='monstro'?{n:'Conjurar Monstro',pm:1}:c.tipo=='livre'&&n0(c.sus)>0?{n:String(c.poder||nomeDe(c)).slice(0,30),pm:n0(c.sus)}:null;
/* "3" ou "2d4+1" → número de tokens (1 a 20) */
const quantos=q=>Math.max(1,Math.min(20,/d/i.test(q)?rolar(q).tot:Math.floor(n0(q))||1));

/* ---------- aba ---------- */
const campo=(i,k,l,v,o)=>`<label class="fld">${l}<input data-cr="${i}.${k}" value="${esc(v==null?'':v)}" ${o||''}></label>`;
const num_=(i,k,l,v,o)=>campo(i,k,l,v,'type="number" '+(o||''));
const sel=(i,k,l,v,ops)=>`<label class="fld">${l}<select data-cr="${i}.${k}">${ops.map(([a,b])=>`<option value="${a}"${a==v?' selected':''}>${b}</option>`).join('')}</select></label>`;
const chk=(i,k,l,v)=>`<label class="crchk"><input type="checkbox" data-cr="${i}.${k}"${v?' checked':''}> ${l}</label>`;
const stat=(l,v)=>`<div class="crst"><small>${l}</small><b>${v}</b></div>`;
const btn=(a,id,l,cls,extra)=>`<button data-cra="${a}" data-id="${id}"${cls?` class="${cls}"`:''} ${extra||''}>${l}</button>`;

function retrato(c){return `<div class="crimg">${c.img?`<img src="${esc(c.img)}" alt="">`:(c.tipo=='corin'?'🤖':'👾')}</div>
 <label class="fld">Imagem do token<input type="file" accept="image/*" data-crimg="${c.id}"></label>${c.img?btn('semimg',c.id,'Tirar imagem'):''}`}

function corinHTML(f,c,i,D){
 const R=corinCalc(f,c,D),pv=c.pv==null?R.pvMax:Math.min(n0(c.pv),R.pvMax);
 return `<div class="crstats">${stat('PV',`${pv}/${R.pvMax}`)}${stat('Defesa',R.def)}${stat('RD',R.rd)}${stat('Desloc.',R.desl+'m')}${stat('Pilotagem',sg(R.pilo))}</div>
 ${pv<=0?'<p class="cral">⚠️ 0 PV: o corin ejeta o piloto e não pode ser pilotado até recuperar 1 PV. Se sofrer dano de novo, é destruído e explode (6m de raio, '+R.niv+'d8 de fogo).</p>':''}
 <p class="pnt"><b>Ataques:</b> ${R.atqs.map(a=>`${esc(a.n)} ${sg(a.bAtq)} (${esc(a.danoF)})`).join(' · ')}</p>
 <div class="fgrid crg">${campo(i,'nome','Nome',c.nome,'placeholder="Corin"')}${sel(i,'tam','Tamanho',c.tam||'g',[['g','Grande'],['e','Enorme']])}${num_(i,'pv','PV atual',pv)}
  ${num_(i,'defArm','Defesa com armadura acoplada',c.defArm,'placeholder="sem armadura"')}</div>
 <label class="crchk"><input type="checkbox" data-cr="${i}.armas"${c.armas!==false?' checked':''}> Usar também as armas equipadas na ficha (atacando com Pilotagem)</label>
 <label class="fld">Melhorias do chassi ${R.np?`(${R.melhorias} pelo nível de Piloto)`:''}<textarea data-cr="${i}.melh" placeholder="Uma por linha">${esc(c.melh||'')}</textarea></label>
 ${R.encantos||c.enc?`<label class="fld">Encantos ${R.np?`(${R.encantos} pelo nível de Piloto)`:''}<textarea data-cr="${i}.enc">${esc(c.enc||'')}</textarea></label>`:''}
 <details class="craj"><summary>Ajustes manuais (bônus de melhorias, encantos e poderes)</summary><div class="fgrid crg">${num_(i,'pvx','PV extra',c.pvx)}${num_(i,'defx','Defesa extra',c.defx)}${num_(i,'rdx','RD extra',c.rdx)}${num_(i,'deslx','Desloc. extra (m)',c.deslx)}${num_(i,'batq','Ataque extra',c.batq)}${campo(i,'dado','Dado do punho',c.dado,'placeholder="automático"')}${num_(i,'bdano','Dano extra do punho',c.bdano)}</div></details>
 <p class="dica">Ao pilotar: Pilotagem substitui Atletismo, Iniciativa, Luta, Pontaria e Reflexos; você recebe +2 em resistências e penalidade de armadura –5; outras ações exigem Pilotagem (CD 20). Esses efeitos em <b>você</b> não são aplicados sozinhos. A redução de dano do corin também deve ser descontada na hora de aplicar o dano.</p>`}

function monstroHTML(f,c,i,D){
 const R=monstroCalc(f,c,D);
 return `<div class="crstats">${stat('Custo',R.pm+' PM')}${stat('PV',R.pvMax)}${stat('Defesa',R.def)}${stat('Reflexos',sg(R.refl))}${stat('Desloc.',R.desl+'m')}${stat('Dano',R.dano)}${stat('Alcance',R.alc+'m')}</div>
 ${R.pm>R.lim?`<p class="cral">⚠️ ${R.pm} PM passa do seu limite de ${R.lim} PM por magia.</p>`:''}${R.circ>1?`<p class="pnt">Este tamanho exige ${R.circ}º círculo.</p>`:''}
 ${R.extras.length?`<p class="pnt">${esc(R.extras.join(' · '))}</p>`:''}
 <div class="fgrid crg">${campo(i,'nome','Nome / aparência',c.nome,'placeholder="Lobo de brasas"')}${sel(i,'tam','Tamanho',c.tam||'p',Object.entries(CM_TAM).map(([k,t])=>[k,t.l+(t.pm?` (+${t.pm} PM)`:'')]))}
  ${sel(i,'dt','Tipo de dano',c.dt||'corte',[...CM_TIPOS.map(x=>[x,x]),...CM_ELEM.map(x=>[x,x+' (+1 PM)'])])}${sel(i,'esc','Escalada ou natação',c.esc||'',[['','nenhuma'],['esc','escalada (+1 PM)'],['nat','natação (+1 PM)']])}
  ${num_(i,'desl3','Deslocamento +3m (vezes, +1 PM)',c.desl3||0,'min="0"')}${num_(i,'pvq','PV extra por tamanho (vezes, +2 PM)',c.pvq||0,'min="0"')}${num_(i,'ajpm','Ajuste de custo em PM',c.ajpm||0)}</div>
 <div class="crchks">${chk(i,'rd','Redução 5 contra dois tipos (+2 PM)',c.rd)}${chk(i,'sopro','Arma de sopro (+4 PM)',c.sopro)}${chk(i,'voo','Voo (+9 PM)',c.voo)}${chk(i,'imu','Imunidade a dois tipos (+9 PM)',c.imu)}</div>
 ${c.rd||c.imu?`<div class="fgrid crg">${c.rd?campo(i,'rdTx','Redução contra',c.rdTx,'placeholder="corte e frio"'):''}${c.imu?campo(i,'imuTx','Imune a',c.imuTx,'placeholder="fogo e ácido"'):''}</div>`:''}
 <p class="dica">Sustentada (1 PM por rodada). Só um monstro por vez. Ele só age com uma ordem sua (ação padrão).</p>`}

function livreHTML(f,c,i){
 const R=livreCalc(f,c),L=c.atqs||[];
 return `<div class="fgrid crg">${campo(i,'nome','Nome',c.nome,'placeholder="Kobold capanga"')}${campo(i,'poder','Poder ou magia de origem',c.poder,'placeholder="Servos do Dragão"')}
  ${sel(i,'tam','Tamanho',c.tam||1,Object.entries(TAMS))}${num_(i,'pv','PV',c.pv,'min="0"')}${num_(i,'def','Defesa',c.def,'min="0"')}${num_(i,'desl','Deslocamento (m)',c.desl,'min="0"')}${num_(i,'refl','Reflexos',c.refl)}
  ${campo(i,'qtd','Quantidade (número ou dado)',c.qtd||'1','placeholder="2d4+1"')}${num_(i,'pm','Custo em PM',c.pm,'min="0"')}${num_(i,'sus','PM por rodada (sustentada)',c.sus,'min="0"')}</div>
 <p class="pnt"><b>Ataques</b> <small>(deixe o bônus vazio se o dano for direto, sem teste)</small></p>
 ${L.map((a,j)=>`<div class="cratq">${campo(i,`atqs.${j}.n`,'Nome',a.n,'placeholder="Mordida"')}${campo(i,`atqs.${j}.b`,'Bônus',a.b,'inputmode="numeric" placeholder="—"')}${campo(i,`atqs.${j}.d`,'Dano',a.d,'placeholder="1d6+2"')}${campo(i,`atqs.${j}.t`,'Tipo',a.t,'placeholder="corte"')}<button data-cra="atq-del" data-id="${c.id}" data-j="${j}" title="Remover ataque">✕</button></div>`).join('')}
 <div class="acoes row">${btn('atq-add',c.id,'＋ Ataque')}</div>
 <label class="chk crchk"><input type="checkbox" data-cr="${i}.junta"${c.junta?' checked':''}> Invocar de novo soma às que já estão no mapa (sem marcar, substitui)</label>
 <label class="fld">Habilidades e anotações<textarea data-cr="${i}.notas" placeholder="Resistências, habilidades, duração…">${esc(c.notas||'')}</textarea></label>
 ${R.atqs.length?'':'<p class="dica">Sem ataques: serve como marcador no mapa (ilusão, arma flutuante etc.).</p>'}`}

function criHTML(f,D){
 const L=lista(f);
 return `<div class="card cri"><h3>🤖 Criaturas</h3><p class="dica">Monte antes, deixe salvo e coloque no mapa na hora do combate.</p>
 <div class="acoes row">${btn('novo-corin',0,'＋ Corin (Piloto)')}${btn('novo-monstro',0,'＋ Conjurar Monstro')}${btn('novo-livre',0,'＋ Criatura livre')}</div>
 ${L.map((c,i)=>{const no=noMapa(f,c);
  return `<details class="pw crit" data-crid="${c.id}"${UI.criOpen&&UI.criOpen.has(c.id)?' open':''}><summary><b>${esc(nomeDe(c))}</b><small>${c.tipo=='corin'?'Corin':esc(c.tipo=='monstro'?'Conjurar Monstro':c.poder||'Criatura livre')+' · '+custoTxt(f,c,D)}</small>${no?'<span class="badge">no mapa</span>':''}</summary>
  <div class="corpo"><div class="crtop">${retrato(c)}</div>${c.tipo=='corin'?corinHTML(f,c,i,D):c.tipo=='livre'?livreHTML(f,c,i):monstroHTML(f,c,i,D)}
  <div class="acoes row">${btn('invocar',c.id,c.tipo=='corin'?'🗺️ Colocar no mapa':c.tipo=='monstro'?'✨ Conjurar (gasta PM)':'✨ Invocar','pri')}${no?btn('dispensar',c.id,'Tirar do mapa'):''}${btn('copiar',c.id,'⧉ Copiar')}${btn('apagar',c.id,'Excluir')}</div></div></details>`}).join('')}
 </div>`}
window.criHTML=criHTML;

/* ---------- mapa ---------- */
const toks=()=>typeof VT!='undefined'&&Array.isArray(VT.tokens)?VT.tokens:[];
const tokensDe=(fid,cid)=>toks().filter(t=>t.cri&&t.cri.f==fid&&(!cid||t.cri.c==cid));
const noMapa=(f,c)=>tokensDe(f.id,c.id).length>0;
const fichaDe=fid=>vtFichas().find(x=>x.id==fid)||null;
const conjurador=fid=>vtToks().find(t=>t.char==fid)||null;

function retratoTok(f,c,D){
 const R=calc(f,c,D);
 if(c.tipo=='corin')return {cri:{f:f.id,c:c.id,tipo:'corin',atqs:R.atqs,refl:R.pilo,rd:R.rd},nome:c.nome||'Corin',tam:R.tam,pvm:R.pvMax,def:R.def,desl:R.desl};
 if(c.tipo=='livre')return {cri:{f:f.id,c:c.id,tipo:'livre',atqs:R.atqs,refl:R.refl},nome:nomeDe(c),tam:R.tam,pvm:R.pvMax,def:R.def,desl:R.desl};
 return {cri:{f:f.id,c:c.id,tipo:'monstro',refl:R.refl,dano:R.dano,tdano:R.tipo,sopro:R.sopro,cd:R.cd,alc:R.alc,extras:R.extras},nome:c.nome||'Monstro conjurado',tam:R.T.tam,pvm:R.pvMax,def:R.def,desl:R.desl}}

function removeTok(t){
 VT.tokens=VT.tokens.filter(x=>x.id!=t.id);if(VT.sel==t.id)VT.sel=null;if(VT.mf==t.id)VT.mf=null;
 const I=vtIni();if(I.l&&I.l.includes(t.id)&&(VT.gm||!VT.cid)){I.l=I.l.filter(x=>x!=t.id);if(I.t==t.id)I.t=I.l[0]||null;vtSalvaC()}
 if(VT.cid)NV.sb.from('vtt_tokens').delete().eq('id',t.id).then(r=>{if(r.error){vtErro(r.error);vtCarrega()}});else vtLocalSalva()}
function sustenta(fid,s,liga){const t=s&&conjurador(fid);if(!t||!vtPode(t))return;
 const L=(t.sus||[]).filter(x=>x.n!=s.n);if(liga)L.push(s);t.sus=L;vtSalvaT(t,true)}

function dispensar(fid,cid){
 const L=tokensDe(fid,cid);if(!L.length)return toast('Essa criatura não está no mapa.');
 const f=fichaDe(fid),c=f&&achar(f,cid);
 L.forEach(t=>{if(vtPode(t))removeTok(t)});if(c)sustenta(fid,susDe(c),false);
 vtPainel();vtDraw();renderSeFicha();toast('Criatura retirada do mapa')}

async function invocar(fid,cid){
 if(typeof VT=='undefined')return;
 if(!VT.open){const f0=FX.fichas.find(x=>x.id==fid);await vtAbrir(f0&&ehNuvem(f0)?NVMETA[f0.id].camp:undefined)}
 const f=fichaDe(fid);if(!f)return toast('Essa ficha não pertence a esta mesa. Troque a mesa no topo do mapa.');
 if(VT.cid&&!VT.gm&&!vtFichaEd(f))return toast('Você só pode invocar com fichas que pode editar.');
 const c=achar(f,cid);if(!c)return;
 const D=derive(f),R=calc(f,c,D),dono=conjurador(fid);
 if(c.tipo=='corin'&&noMapa(f,c)){const t=tokensDe(f.id,c.id)[0];VT.sel=t.id;vtPainel();vtDraw();return toast('O corin já está no mapa.')}
 if(c.tipo!='corin'){
  const lim=D.nivel+n0(D.E&&D.E.limpm);
  if(R.pm>lim&&!confirm(`${R.pm} PM passa do limite de ${lim} PM. Invocar mesmo assim?`))return;
  if(R.pm>0&&!gastarPM(f,R.pm))return;
  /* Conjurar Monstro: só um por vez, seja qual for a versão salva */
  const sai=t=>t.cri&&t.cri.f==fid&&(c.tipo=='monstro'?t.cri.tipo=='monstro':t.cri.c==c.id&&!c.junta);
  toks().filter(sai).forEach(removeTok)}
 const m=VT.cid&&NVMETA[f.id],base=retratoTok(f,c,D),qtd=c.tipo=='livre'?quantos(R.qtd):1,ja=tokensDe(f.id,c.id).length;
 for(let i=0;i<qtd;i++){
  const extra=Object.assign({},base,{cri:Object.assign({},base.cri)});
  if(qtd+ja>1)extra.nome=`${base.nome} ${ja+i+1}`;
  extra.pv=c.tipo=='corin'?(c.pv==null?R.pvMax:Math.min(n0(c.pv),R.pvMax)):R.pvMax;
  extra.owner=VT.cid?(VT.gm?(m&&m.owner)||null:vtMe()):null;
  extra.img=c.img||'';extra.cor=c.tipo=='corin'?'#7f8c8d':c.tipo=='livre'?'#16a085':'#8e44ad';
  if(dono){const k=ja+i;extra.x=dono.x+dono.tam+(k%5)*base.tam;extra.y=dono.y+Math.floor(k/5)*base.tam}
  else if(qtd>1){const r=$('vtcv').getBoundingClientRect(),S=vtS();extra.x=Math.floor((r.width/2-VT.px)/S)+(i%5)*base.tam;extra.y=Math.floor((r.height/2-VT.py)/S)+Math.floor(i/5)*base.tam}
  vtNovo(extra)}
 const titulo=qtd>1?`${qtd}× ${base.nome}`:base.nome;
 if(c.tipo!='corin'){sustenta(fid,susDe(c),true);
  if(typeof chPublicaGrupo=='function')chPublicaGrupo([{titulo:`${f.nome||'?'} invocou ${titulo}`,formula:c.tipo=='monstro'?'Conjurar Monstro':c.poder||'Criatura',detalhe:`${R.pm} PM${susDe(c)?' · sustentada':''}`,total:'✨',cls:''}])}
 vtSync();renderSeFicha();toast((c.tipo=='corin'?'🤖 ':'✨ ')+titulo+' no mapa')}

function renderSeFicha(){if(typeof view!='undefined'&&view=='fichas'&&UI.tab=='cri')renderFichas()}

/* mantém o token em dia com a ficha (nível, atributos, edição na aba) */
function atualiza(f,pvDaFicha){
 let D=null;
 tokensDe(f.id).forEach(t=>{const c=achar(f,t.cri.c);if(!c||!vtPode(t))return;D=D||derive(f);
  const x=retratoTok(f,c,D);
  if(pvDaFicha&&pvDaFicha==c.id&&c.pv!=null)x.pv=n0(c.pv);
  if(t.pv>x.pvm&&x.pv==null)x.pv=x.pvm;
  const mudou=Object.keys(x).some(k=>JSON.stringify(t[k])!==JSON.stringify(x[k]));
  if(mudou){Object.assign(t,x);vtSalvaT(t,true);vtPainel(true);vtDraw()}})}

/* monstro conjurado: os números ficam como na hora da conjuração; só o corin acompanha a ficha */
const sync0=window.vtSync;
window.vtSync=function(){const r=sync0.apply(this,arguments);
 try{const vistos=new Set();toks().forEach(t=>{if(!t.cri||t.cri.tipo!='corin'||vistos.has(t.cri.f))return;vistos.add(t.cri.f);const f=fichaDe(t.cri.f);if(f&&vtFichaEd(f))atualiza(f)})}catch(e){}
 return r};

/* dano/cura no token do corin volta para a ficha (PV do corin é permanente) */
const push0=window.vtPush;
window.vtPush=function(t){
 if(t&&t.cri){if(t.cri.tipo=='corin'){const f=fichaDe(t.cri.f);if(f&&vtFichaEd(f)){const c=achar(f,t.cri.c);if(c&&c.pv!==t.pv){c.pv=t.pv;save();renderSeFicha()}}}return}
 return push0.apply(this,arguments)};

/* cópia de token não continua ligada à ficha (senão dois corins gravariam o mesmo PV) */
const dup0=window.vtDup;
window.vtDup=function(o){if(o&&o.cri)return toast('Para ter outra criatura, use a aba Criaturas da ficha.');return dup0.apply(this,arguments)};

/* ---------- ações no mapa (menu do token) ---------- */
window.vtCriAtqs=A=>{
 const c=A&&A.cri;if(!c)return [];
 if(c.tipo=='corin')return c.atqs||[];
  if(c.tipo=='livre')return c.atqs||[];
 const L=[{n:'Ataque',direto:1,danoF:c.dano,tdano:c.tdano,sub:`${c.dano} ${c.tdano} · sem teste de ataque`}];
 if(c.sopro)L.push({n:'Arma de sopro',direto:2,danoF:c.dano,tdano:c.tdano,sub:`2× ${c.dano} · cone 6m · 1 PM`});
 return L};
/* dano do monstro: acerta direto (a magia não pede teste de ataque) */
window.vtCriDano=(A,T,w)=>{
 const c=A.cri;
 if(w.direto==2){const f=fichaDe(c.f);if(!f||!gastarPM(f,1))return;vtSync()}
 let ps;try{ps=dxLinha(`${String(A.nome).slice(0,14)} — ${w.n} → ${String(vtNm(T)).slice(0,12)}: ${w.direto==2?w.danoF+'+'+w.danoF:w.danoF}`)}catch(e){return toast('⚠️ '+e.message)}
 if(!ps.length)return;
 const u=ps[ps.length-1],v=Math.max(0,+u.total||0);
 u.ac={k:'dano',t:T.id,n:vtNm(T),v,tp:w.tdano||''};
 if(w.direto==2)u.detalhe=(u.detalhe?u.detalhe+' · ':'')+`cone de 6m · Reflexos CD ${c.cd} reduz à metade`;
 if(typeof chPublicaGrupo=='function')chPublicaGrupo(ps);
 toast('🎲 Dano enviado ao chat (botão “Mesa”)')};
/* itens extras do menu: invocar (no token do personagem) e tirar (no token da criatura) */
window.vtCriMenu=(T,sub)=>{
 const its=[];
 if(T.cri){if(vtPode(T))its.push({ic:'💨',tx:T.cri.tipo=='corin'?'Recolher o corin':T.cri.tipo=='monstro'?'Dissipar o monstro':'Dispensar (todas desse tipo)',fn:()=>dispensar(T.cri.f,T.cri.c)});return its}
 const f=T.char&&fichaDe(T.char);
 if(f&&vtFichaEd(f)&&(f.cri||[]).length)its.push({ic:'🤖',tx:'Invocar criatura…',nav:1,fn:(x,y)=>sub(f.cri.map(c=>({ic:c.tipo=='corin'?'🤖':'👾',tx:esc(nomeDe(c)),sub:custoTxt(f,c),fn:()=>invocar(f.id,c.id)})),x,y)});
 return its};

/* ---------- eventos da aba ---------- */
document.addEventListener('toggle',e=>{const d=e.target;if(!d.classList||!d.classList.contains('crit'))return;(UI.criOpen||(UI.criOpen=new Set()))[d.open?'add':'delete'](d.dataset.crid)},true);
function aplica(el){
 const f=cur();if(!f)return;const [i,k,j,sk]=el.dataset.cr.split('.'),c=lista(f)[+i];if(!c)return;
 if(k=='atqs'){const a=(c.atqs||[])[+j];if(a){a[sk]=el.value;save();renderFichas()}return}
 c[k]=el.type=='checkbox'?el.checked:el.type=='number'?(el.value===''?(k=='defArm'?'':k=='pv'?null:0):+el.value):el.value;
 save();if(c.tipo=='corin'&&typeof VT!='undefined'){try{atualiza(f,k=='pv'?c.id:null)}catch(e){}}
 renderFichas()}
document.addEventListener('change',e=>{const el=e.target;
 if(el.dataset&&el.dataset.cr)return aplica(el);
 if(el.dataset&&el.dataset.crimg){const f=cur(),c=f&&achar(f,el.dataset.crimg),file=el.files&&el.files[0];if(!c||!file)return;
  const u=URL.createObjectURL(file);vtRedu(u).then(d=>{URL.revokeObjectURL(u);if(!d)return toast('Não consegui ler essa imagem.');c.img=d;save();
   tokensDe(f.id,c.id).forEach(t=>{t.img=d;vtSalvaT(t,true);vtDraw()});renderFichas()})}});
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-cra]');if(!el)return;const f=cur();if(!f)return;
 const a=el.dataset.cra,id=el.dataset.id,L=lista(f);
 const abre=c=>{L.push(c);(UI.criOpen||(UI.criOpen=new Set())).add(c.id);save();renderFichas()};
 if(a=='novo-corin')abre({id:uid(),tipo:'corin',nome:'',tam:'g',pv:null,defArm:'',armas:true});
 else if(a=='novo-monstro')abre({id:uid(),tipo:'monstro',nome:'',tam:'p',dt:'corte'});
 else if(a=='novo-livre')abre({id:uid(),tipo:'livre',nome:'',poder:'',tam:1,pv:10,def:10,desl:9,refl:0,qtd:'1',pm:0,sus:0,atqs:[{n:'',b:'',d:'',t:''}]});
 else if(a=='atq-add'){const c=achar(f,id);if(c){(c.atqs||(c.atqs=[])).push({n:'',b:'',d:'',t:''});save();renderFichas()}}
 else if(a=='atq-del'){const c=achar(f,id);if(c){c.atqs.splice(+el.dataset.j,1);save();renderFichas()}}
 else if(a=='invocar')invocar(f.id,id);
 else if(a=='dispensar')dispensar(f.id,id);
 else if(a=='copiar'){const c=achar(f,id);if(c)abre(Object.assign(JSON.parse(JSON.stringify(c)),{id:uid(),nome:nomeDe(c)+' (cópia)'}))}
 else if(a=='semimg'){const c=achar(f,id);if(c){c.img='';save();tokensDe(f.id,c.id).forEach(t=>{t.img='';vtSalvaT(t,true);vtDraw()});renderFichas()}}
 else if(a=='apagar'){const i=L.findIndex(c=>c.id==id);if(i<0)return;if(tokensDe(f.id,id).length)dispensar(f.id,id);const [c]=L.splice(i,1);save();renderFichas();toast('Removido: '+(c.nome||'criatura'),()=>{L.splice(i,0,c);save();renderFichas()})}});
window.criTeste={corinCalc,monstroCalc,invocar,dispensar};
})();
