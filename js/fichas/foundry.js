/* =====================================================================
   IMPORTAR FICHA DO FOUNDRY VTT (sistema tormenta20)
   No Foundry: botão direito no ator → Exportar Dados. Aqui: Fichas → ⇪ Importar.
   fvImportar(json) devolve { f: ficha, avisos: [], manuais: [] } sem salvar nada.
   Poderes e magias que existem no catálogo usam a versão do site (com automação);
   o resto entra como personalizado, com a descrição que veio do Foundry.
   ===================================================================== */
const fvEhFoundry=j=>!!(j&&typeof j=='object'&&j.type=='character'&&j.system&&j.system.atributos&&Array.isArray(j.items));

/* HTML do Foundry → texto puro (DOMParser não executa nada nem carrega imagens) */
function fvTexto(h){const s=String(h||'');if(!s)return'';
 const d=new DOMParser().parseFromString(s.replace(/<\/(p|div|li|tr|h\d)>|<br\s*\/?>/gi,'$&\n'),'text/html');
 return d.body.textContent.replace(/[ \t\u00a0]+/g,' ').replace(/ *\n\s*/g,'\n').trim()}
const fvN=s=>norm(String(s||'')).replace(/\s+/g,' ').trim();
const fvId=s=>/^[\w-]{1,40}$/.test(String(s||''))?String(s):uid();
const fvSoma=a=>(Array.isArray(a)?a:[a]).reduce((t,v)=>t+num(v),0);
/* "Mercadora" acha "Mercador"; "Acólita" acha "Acólito" */
function fvAcha(lista,nome){const n=fvN(nome);if(!n)return null;
 return [n,n.replace(/a$/,''),n.replace(/a$/,'o')].map(x=>lista.find(o=>fvN(o.n)==x)).find(Boolean)||null}
const fvQuando=(a)=>({free:'free',action:'action',move:'move',full:'full',reaction:'reaction',passive:'passive'}[a&&a.execucao]||(a&&a.execucao?'special':''));
const FV_ALC={self:'self',touch:'touch',short:'short',medium:'medium',long:'long'};
const FV_DUR={inst:'inst',scene:'scene',turn:'turn',round:'round',sust:'sust',minute:'minute',hour:'hour',day:'day',perm:'perm'};
const FV_RD={corte:'corte',perfuracao:'perf',impacto:'impacto',fogo:'fogo',frio:'frio',eletricidade:'eletr',acido:'acido',luz:'luz',trevas:'trevas',essencia:'essencia',psiquico:'psiq'};
const FV_CIRC=[1,1,3,6,10,15];

function fvPoder(it){
 const s=it.system||{},C=CAT(),sub=fvN(s.subtipo),tipo=s.tipo||'';
 /* só usa o catálogo quando o subtipo combina: "Faro" do Moreau não é o "Faro" do Minotauro */
 const exige=['ability','classe','racial'].includes(tipo)&&sub&&sub!='geral';
 const cands=C.pod.filter(p=>fvN(p.n)==fvN(it.name));
 const hit=cands.find(p=>fvN(p.s)==sub)||cands.find(p=>p.t==tipo&&sToks(p.s).some(t=>fvN(t)==sub))||(exige?null:cands[0]);
 if(hit)return{p:{...JSON.parse(JSON.stringify(hit)),id:uid()},cat:true};
 const t=PTIPO[tipo]?tipo:tipo=='complicacao'?'geral':'custom';
 return{p:{id:uid(),n:String(it.name||'Poder'),t,s:String(s.subtipo||''),e:fvQuando(s.ativacao),c:Math.max(0,num(s.ativacao&&s.ativacao.custo)),
  d:fvTexto(s.description&&s.description.value),f:s.source||'Foundry',gc:[]},cat:false}}

function fvMagia(it){
 const s=it.system||{},hit=CAT().mag.find(m=>fvN(m.n)==fvN(it.name));
 if(hit)return{p:{...JSON.parse(JSON.stringify(hit)),id:uid()},cat:true};
 const ci=clamp(Math.round(num(s.circulo))||1,1,5),dm=[];
 (s.rolls||[]).filter(r=>r.type=='dano').forEach(r=>(r.parts||[]).forEach(p=>{if(/\d+d\d+/.test(p[0]||''))dm.push(p[0]+(p[1]?' '+p[1]:''))}));
 /* aprimoramentos: os efeitos "ao usar" do Foundry que têm custo em PM */
 const ap=(it.effects||[]).map(e=>({e,x:(e.flags&&e.flags.tormenta20)||{}})).filter(({x})=>x.onuse&&num(x.custo)>0).map(({e,x})=>`+${num(x.custo)} PM: ${e.name}`);
 let d=fvTexto(s.description&&s.description.value);
 if(!ap.length)d.split('\n').forEach(l=>{if(/^\+\d+ PM:/.test(l))ap.push(l)});
 return{p:{id:uid(),n:String(it.name||'Magia'),t:MTIPO[s.tipo]?s.tipo:'arc',ci,es:ESC[s.escola]?s.escola:'',e:fvQuando(s.ativacao)||'action',c:FV_CIRC[ci],
  al:FV_ALC[s.alcance]||'spec',av:String(s.alvo||''),ar:String(s.area||''),ef:String(s.efeito||''),du:FV_DUR[s.duracao&&s.duracao.units]||'special',dv:num(s.duracao&&s.duracao.value),ds:'',
  rs:String((s.resistencia&&s.resistencia.txt)||''),dm,ap,d,f:s.source||'Foundry',gc:[]},cat:false}}

function fvItem(it){
 const s=it.system||{},q=s.qtd==null?1:Math.max(0,Math.round(num(s.qtd)));
 /* nome com os mesmos acentos (“Maçã” não é a arma “Maça”); arma/armadura da loja só para arma/equipamento */
 const bruto=String(it.name||'').trim().toLowerCase(),combate=['arma','equipamento'].includes(it.type);
 const loja=ITEMS.find(x=>x.n.toLowerCase()==bruto&&(combate||!/^(Armas|Armaduras|Escudos)/.test(x.c)));
 const o=loja?novoItem(loja):{id:uid(),k:'foundry|'+uid(),n:String(it.name||'Item'),c:'Manual',tipo:'item',q:1,esp:num(s.espacos),p:num(s.preco)||null,eq:false,car:true,d:''};
 o.n=String(it.name||o.n);o.q=q;o.car=s.carregado!==false;
 if(s.espacos!=null&&(!loja||num(s.espacos)>0))o.esp=num(s.espacos);
 const desc=fvTexto(s.description&&s.description.value);if(desc)o.d=desc.slice(0,900);
 const eq=num(s.equipado)>0||s.equipado===true;
 if(it.type=='arma'){
  const rolls=s.rolls||[],atq=rolls.find(r=>r.type=='ataque'),dano=rolls.find(r=>r.type=='dano');
  const ap=(atq&&atq.parts)||[],dp=(dano&&dano.parts)||[],pont=ap.some(p=>p[0]=='pont')||(!ap.some(p=>p[0]=='luta')&&s.proposito&&s.proposito!='corpo-a-corpo');
  const fixo=l=>l.reduce((a,p)=>a+(/^[+-]?\d+$/.test(String(p[0]).trim())?+p[0]:0),0);
  const atrD=dp.map(p=>String(p[0]).match(/@(for|des|con|int|sab|car)\b/)).find(Boolean);
  Object.assign(o,{tipo:'arma',dano:(dp[0]&&String(dp[0][0]).match(/\d+d\d+/)||[o.dano||''])[0],tdano:(dp[0]&&dp[0][1])?cap(dp[0][1]):o.tdano||'',
   critA:num(s.criticoM)||20,critM:num(s.criticoX)||2,alc:o.alc||s.alcance||'—',atq:pont?'pont':'luta',
   datr:atrD?atrD[1]:dp.some(p=>p[0]=='padrao')?(pont?'':'for'):dp.length>1?'':(pont?'':'for'),ba:fixo(ap),bd:fixo(dp),eq})}
 else if(o.tipo=='armadura'||o.tipo=='escudo')o.eq=eq;
 return{o,loja:!!loja}}

/* mudanças de um efeito permanente do Foundry → [alvo do site, valor] */
function fvAlvo(key){
 let m;
 if(m=key.match(/^system\.pericias\.(\w+)\.(bonus|outros)$/))return PER.some(p=>p[0]==m[1])?'sk:'+m[1]:'';
 if(m=key.match(/^system\.atributos\.(for|des|con|int|sab|car)\.(value|bonus)$/))return'atr:'+m[1];
 return({'system.modificadores.pericias.geral':'per','system.modificadores.pericias.resistencia':'res','system.attributes.defesa.bonus':'def','system.attributes.defesa.outros':'def',
  'system.modificadores.ataque.cac':'atk','system.modificadores.ataque.geral':'atk','system.modificadores.dano.cac':'dano','system.modificadores.dano.geral':'dano'})[key]||''}

function fvImportar(j){
 const S=j.system,f=blank(),avisos=[],manuais=[],D=S.detalhes||{},A=S.attributes||{},T=S.tracos||{},items=j.items||[];
 f.nome=String(j.name||'Personagem do Foundry');
 ATR.forEach(([k])=>{const a=(S.atributos||{})[k]||{};f.attr[k]={b:num(a.base),r:num(a.racial),t:num(a.bonus)}});
 if(/^(https?:|data:image\/)/i.test(j.img||''))f.img=j.img;else if(j.img)avisos.push('O retrato fica no servidor do Foundry: escolha a imagem de novo na ficha.');

 /* classes e raça */
 const cls=items.filter(i=>i.type=='classe').sort((a,b)=>!!(b.system||{}).inicial-!!(a.system||{}).inicial);
 if(cls.length)f.classes=cls.map(i=>{const s=i.system||{},k=fvAcha(CAT().cls,i.name);
  if(!k)manuais.push('Classe: '+i.name);
  return{n:k?k.n:String(i.name),niv:Math.max(1,num(s.niveis)),pv:num(s.pvPorNivel)||(k?k.pv:0),pm:num(s.pmPorNivel)||(k?k.pm:0)}});
 const raca=items.find(i=>i.type=='race');
 if(raca){const r=fvAcha(CAT().rac,raca.name);f.raca=r?r.n:String(raca.name)}
 const ori=fvAcha(CAT().ori||[],D.origem);f.origem=ori?ori.n:String(D.origem||'');
 f.div=String(D.divindade||'');
 f.tam=TAM[T.tamanho]?T.tamanho:'med';
 f.xp=num(A.nivel&&A.nivel.xp&&A.nivel.xp.value);
 f.desl=num(A.movement&&A.movement.walk&&A.movement.walk.base)||9;
 if(A.defesa){f.def.atr=A.defesa.atributo||'';f.def.o=num(A.defesa.outros)}
 if(A.cd!=null&&ATRN[A.conjuracao])f.aj.cdAtr=A.conjuracao;

 /* perícias: treino, atributo trocado, "outros" e ofícios */
 Object.entries(S.pericias||{}).forEach(([k,p])=>{
  const base=PER.find(x=>x[0]==k);
  const o={tr:!!p.treinado,o:num(p.outros)};
  if(base){if(ATRN[p.atributo]&&p.atributo!=base[2])o.at=p.atributo;if(o.tr||o.o||o.at)f.per[k]=o}
  else{const at=ATRN[p.atributo]?p.atributo:'int';f.per['c_'+uid()]={custom:true,n:String(p.label||'Ofício'),at0:at,at,...o}}});

 /* proficiências, idiomas, imunidades, dinheiro */
 f.prof={armas:[...new Set(['simples',...((T.profArmas||{}).value||[]).filter(x=>['marcial','exotica','fogo'].includes(x))])],
  arm:((T.profArmaduras||{}).value||[]).filter(x=>['lev','pes','esc'].includes(x))};
 f.idiomas=((T.idiomas||{}).value||[]).join(', ');
 const ic=(T.ic||{}).value||[];if(ic.length)f.tracos='Imunidades: '+ic.join(', ');
 const din=S.dinheiro||{};f.din={tp:num(din.tl),to:num(din.to),ts:num(din.tp),tc:num(din.tc)};
 if(walletC(f.din))avisos.push('Confira o dinheiro: as moedas do Foundry foram convertidas.');
 const bio=fvTexto(D.biography&&D.biography.value);
 f.bio.hist=bio;f.bio.notas=fvTexto(D.info);

 /* itens, poderes, magias e parceiros */
 const vistos=new Set();
 items.forEach(it=>{
  if(it.type=='classe'||it.type=='race')return;
  if(it.type=='magia'){const {p,cat}=fvMagia(it);if(!f.mag.some(x=>x.n==p.n)){f.mag.push(p);if(!cat)manuais.push('Magia: '+p.n)}return}
  if(it.type=='poder'){
   const s=it.system||{},par=/^(Parceiros|Montaria)$/i.test(s.subtipo||'')&&fvAcha(CAT().par||[],String(it.name).replace(/^Montaria:\s*/i,''));
   if(par){f.parc.push(novoParc(par));avisos.push(`${par.n} entrou em Parceiros como ${PNIVEIS[(par.nv||1)-1][1]}: confira o nível.`);return}
   const {p,cat}=fvPoder(it),k=hbKey(p);if(vistos.has(k))return;vistos.add(k);f.pod.push(p);if(!cat)manuais.push('Poder: '+p.n);return}
  const {o}=fvItem(it);f.inv.push(o)});

 /* não deixa a automação de habilidades acrescentar o que a ficha do Foundry não tem */
 const tem=new Set(f.pod.map(hbKey));f.hbOff=hbDesejadas(f).map(hbKey).filter(k=>!tem.has(k));

 /* PV/PM: bônus digitados e atributos extras marcados no Foundry */
 const rec=t=>A[t]||{},bn=(t,k)=>fvSoma((rec(t).bonus||{})[k]||0);
 f.aj.pvBonus=bn('pv','total');f.aj.pmBonus=bn('pm','total');f.aj.pvNivel=bn('pv','nivel');f.aj.pmNivel=bn('pm','nivel');
 const extra=t=>Object.entries(rec(t).atributos||{}).filter(([k,v])=>v&&ATRN[k]).map(([k])=>k);
 f.aj.pmAtrX=extra('pm');
 const pvX=extra('pv').filter(k=>k!='con');
 pvX.forEach(k=>{const a=f.attr[k];f.aj.pvBonus+=a.b+a.r+a.t;avisos.push(`PV inclui ${ATRN[k][1]} (valor fixo em Ajustes → bônus de PV).`)});

 /* efeitos permanentes do Foundry que a automação do site ainda não dá */
 /* o Foundry repete no ator o efeito que está no item (com outro _id): conta uma vez só */
 const chave=e=>fvN(e.name)+JSON.stringify((e.changes||[]).map(c=>[c.key,String(c.value)])),doAtor=j.effects||[],ja=new Set(doAtor.map(chave));
 const efs=[...doAtor,...items.flatMap(i=>(i.effects||[]).filter(e=>e.transfer&&!ja.has(chave(e))))];
 let auto=[];try{auto=efAtivos(f)}catch(e){}
 efs.forEach(e=>{const x=(e.flags&&e.flags.tormenta20)||{};if(e.disabled||x.onuse)return;
  /* efeito ligado por uma magia é passageiro, mesmo sem a marca de cena */
  const temp=!!x.durationScene||f.mag.some(m=>fvN(e.name).startsWith(fvN(m.n)));
  (e.changes||[]).forEach(c=>{const alvo=fvAlvo(String(c.key||'')),v=Number(c.value);if(!alvo||!isFinite(v)||!v)return;
   const nome=String(e.name||'Efeito do Foundry');
   if(!temp&&auto.some(a=>a.alvo==alvo&&fvN(nome).includes(fvN(a.n))))return;
   f.ef.push({n:nome,alvo,v,on:!temp});
   if(temp)avisos.push(`“${nome}” era um efeito de cena: entrou desligado na aba Efeitos.`)})});
 if(f.ef.some(e=>e.alvo.startsWith('atr:')))avisos.push('Bônus de atributo por poder ficam na aba Efeitos.');

 /* RD digitada na ficha do Foundry */
 let E={};try{E=efSoma(f)}catch(e){}
 Object.entries(T.resistencias||{}).forEach(([k,r])=>{const v=num(r&&r.base);if(v<=0)return;
  if(k=='dano')f.rd.v=Math.max(0,v-num(E.rd));
  else if(FV_RD[k]){const falta=v-num(E['rd:'+FV_RD[k]]);if(falta>0)(f.rdt??={})[FV_RD[k]]=falta}});
 const rdt=Object.entries(f.rdt||{}).map(([k,v])=>`${(RDT.find(r=>r[0]==k)||[k,k])[1].toLowerCase()} ${v}`);
 if(rdt.length){f.rd.t=rdt.join(', ');delete f.rdt}

 /* PV/PM atuais (o Foundry não exporta o máximo) */
 const d=derive(f);
 ['pv','pm'].forEach(t=>{const max=t=='pv'?d.pvMax:d.pmMax;f[t].v=rec(t).value==null?max:num(rec(t).value);f[t].t=num(rec(t).temp);
  if(f[t].v>max)avisos.push(`${t.toUpperCase()} atual (${f[t].v}) maior que o máximo calculado (${max}): confira.`)});
 return{f,avisos:[...new Set(avisos)],manuais}}

/* resumo mostrado depois de importar */
function fvResumo(L){
 modal(`<div class="topo"><h2>📥 Importado do Foundry</h2><button data-fechar>✕</button></div><div class="mlist">${L.map(({f,avisos,manuais})=>{const d=derive(f);
  return `<div class="gh">${esc(f.nome)}</div><p>${esc([f.raca,f.classes.map(c=>c.n+' '+c.niv).join(' / '),f.origem].filter(Boolean).join(' · '))}<br>PV ${f.pv.v}/${d.pvMax} · PM ${f.pm.v}/${d.pmMax} · Defesa ${d.def}</p>
  ${avisos.length?`<ul>${avisos.map(a=>`<li>⚠️ ${esc(a)}</li>`).join('')}</ul>`:''}
  ${manuais.length?`<details class="dica"><summary>${manuais.length} sem versão no catálogo (entraram só com o texto, sem automação)</summary>${manuais.map(esc).join('<br>')}</details>`:''}`}).join('')}</div><div class="acoes"><button class="pri" data-fechar>Ok</button></div>`)}
