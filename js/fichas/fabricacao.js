/* =====================================================================
   FABRICAÇÃO — aba da ficha (regras de Ofício do Jogo do Ano, cap. 3 e cap. 8)
   · Fabricar item comum, superior (melhorias) ou encantado: matéria-prima = 1/3 do preço; CD 15 (simples) ou 20
     (complexo) +5 por melhoria + Tabela 8-7 (encantos); tempo 1 dia (consumível), 1 semana (comum não consumível)
     ou 1 mês (superior e/ou mágico); itens mágicos permanentes sacrificam PM (1 menor · 2 médio · 3 maior).
   · Poção/pergaminho: preço T$ 30 × (PM)², CD 20 + PM (aprimoramentos somam PM — só em poções).
   · Item mágico específico: preço da tabela; CD 30 (menor) · 40 (médio) · 50 (maior).
   · Consertar: mesma CD de fabricar, 1 hora e 1/10 do preço por tentativa (gasta mesmo se falhar).
   · Sustento: CD 15, uma semana; ganha T$ 1 + T$ 1 por ponto acima da CD.  · Identificar: CD 20.
   · Sem instrumentos de ofício: −5 no teste.  · Duas unidades de consumível ao mesmo tempo: −5 (paga as duas).

   MESA DE TESTE (todos os modos): vantagem/desvantagem, vários d20 (kh/kl/dl/dh), bônus e penalidades em número ou dado,
   modificadores nomeados salvos na ficha, poderes da ficha (com bônus e custo em PM), macros da ficha e macros de chat
   (só as partes sem d20, gastando o custo), efeitos de ⚙️ Automação que já somam na perícia, 🎯 valor máximo e observação.
   O total é rolado na ficha (e vai para o chat/mesa, como qualquer rolagem) ou digitado à mão.
   PROJETOS: inicia (paga a matéria-prima), marca o tempo que passa e faz o teste final. RECEITAS: salva e recarrega configurações.
   Dados na ficha:  f.fab = {mods:[{id,n,v}], rec:[{id,n,c}], proj:[…]}
   ===================================================================== */
const FB={modo:'item',q:'',base:'',mel:[],enc:[],mats:[],aj:0,sk:'',res:'',mag:'',tipo:'pocao',pmx:0,apc:{},qtd:1,sem:false,dsc:1,
 rep:'',repRes:'',proj:'',regPM:true,od:{},
 t:{modo:'',pr:'',pn:2,b:'',obs:'',max:false,ins:false,mo:{},pod:{},pb:{},mac:{}}};
const FB_MODOS=[['item','🔨 Item'],['mag','🧪 Poção / pergaminho'],['esp','🔮 Mágico específico'],['proj','⏳ Projetos'],['rep','🔧 Consertar'],['ide','🔍 Identificar'],['sus','🪙 Sustento']];
const FB_PLANO=['item','mag','esp','proj'];
/* categorias que não se fabricam aqui */
const FB_NAO=/^(Serviços|Animais|Bases|Materiais especiais|Melhorias|Encantos|Recursos naturais|Artefatos|Itens mágicos|Itens litúrgicos|Armas mágicas|Armaduras e escudos mágicos|Esotéricos mágicos|Acessórios mágicos|Poções mágicas)/;
const FB_ESP=/^(Itens mágicos|Itens litúrgicos|Armas mágicas específicas|Armaduras e escudos mágicos|Esotéricos mágicos|Acessórios mágicos|Poções mágicas)/;
/* lembra quais seções (details) o usuário abriu, para não fecharem ao redesenhar */
const fbOp=(id,def)=>id in FB.od?FB.od[id]:def;
const fbD=(id,def)=>`data-fbd="${id}"${fbOp(id,def)?' open':''}`;
document.addEventListener('toggle',e=>{const d=e.target;if(d&&d.dataset&&d.dataset.fbd)FB.od[d.dataset.fbd]=d.open},true);
const fbF=f=>{const F=f.fab&&typeof f.fab=='object'&&!Array.isArray(f.fab)?f.fab:(f.fab={});F.mods=F.mods||[];F.rec=F.rec||[];F.proj=F.proj||[];return F};

/* o que a categoria do item diz sobre a fabricação */
function fbInfo(c){c=String(c||'');
 const cons=/^(Alquímicos|Alimentação|Munições|Poções)/.test(c);
 const cd=/^(Armas (marciais|exóticas|de fogo)|Armaduras pesadas|Ferramentas|Vestuário|Esotéricos|Alquímicos — venenos)/.test(c)?20:15;
 const sk=/^(Armas|Armaduras|Escudos|Munições)/.test(c)?'arme':/^Alquímicos|^Poções/.test(c)?'alqu':/^Alimentação/.test(c)?'cozi':/^Vestuário/.test(c)?'alfa':'arte';
 return{cons,cd,sk}}
const fbItem=k=>ITEMS.find(i=>key(i)==k)||null;
const fbTier=i=>{const t=norm(String((i.s&&i.s.Categoria)||''));return /menor/.test(t)?1:/medi/.test(t)?2:/maior/.test(t)?3:0};
const fbTempo=(cons,sup)=>cons?'1 dia':sup?'1 mês':'1 semana';
const fbDias=t=>t=='1 dia'?1:t=='1 semana'?7:30;
const fbT=v=>T(Math.round(v*100)/100);
const fbSgn=n=>n?String(n<0?'−'+Math.abs(n):'+'+n):'';

/* bloqueios (pré-requisitos e exclusões) das melhorias/encantos marcados */
function fbBloqMel(n){if(FB.mel.includes(n))return '';const pr=MEL_REQ[n];if(pr&&!pr.every(p=>FB.mel.includes(p)))return 'exige '+pr.map(melNome).join(', ');
 if(n=='Harmonizada (arma)'&&!FB.mel.length)return 'exige outra melhoria';
 const ex=MEL_EXCL.find(p=>p.includes(n)&&FB.mel.includes(p.find(x=>x!=n)));return ex?'não combina com '+ex.find(x=>x!=n):''}
function fbBloqEnc(m){if(FB.enc.includes(m.n))return '';const rq=encReq(m);return rq.length&&!rq.every(r=>FB.enc.some(x=>encStem(x)==r))?'exige '+rq.join(', '):''}
function fbLimpa(){let m=true;while(m){m=false;FB.mel=FB.mel.filter(n=>{const pr=MEL_REQ[n],ok=(!pr||pr.every(p=>FB.mel.includes(p)))&&!(n=='Harmonizada (arma)'&&FB.mel.length<2);if(!ok)m=true;return ok});
 FB.enc=FB.enc.filter(n=>{const mm=ITEMS.find(x=>x.n==n&&/^Encantos/.test(x.c)),rq=mm?encReq(mm):[],ok=!rq.length||rq.every(r=>FB.enc.some(x=>encStem(x)==r));if(!ok)m=true;return ok})}}

/* ---------- o plano: tudo que a fabricação atual custa e dá ---------- */
function fbPlano(f){
 const base={cons:false,cd:15,sk:FB.sk,pm:0,tempo:'',preco:0,nome:'',itens:[],obs:[],resumo:''};
 if(FB.modo=='proj'){const P=fbF(f).proj.find(x=>x.id==FB.proj);if(!P)return null;
  return {...base,proj:P.id,cons:P.cons,cd:P.cd,sk:P.sk,pm:P.pm,tempo:P.tempo,preco:P.preco,nome:P.nome,itens:P.itens,resumo:P.resumo,mult:P.mult,pago:P.pago,dias:P.dias,feitos:P.feitos,obs:[]}}
 if(FB.modo=='item'){const i=fbItem(FB.base);if(!i)return null;const inf=fbInfo(i.c),it=novoItem(i);
  const arma=it.tipo=='arma'||it.tipo=='armadura'||it.tipo=='escudo';
  FB.mel=FB.mel.filter(n=>melLista(it).some(m=>m.n==n));FB.enc=arma?FB.enc.filter(n=>encLista(it).some(m=>m.n==n)):[];fbLimpa();
  const sels=FB.mel.map(n=>n=='Material Especial'?{n,mats:FB.mats.slice()}:{n});
  if(sels.length)melAplicar(it,sels);if(FB.enc.length)encAplicar(it,FB.enc.slice());
  const slots=FB.enc.reduce((a,n)=>a+encSlots(ITEMS.find(m=>m.n==n&&/^Encantos/.test(m.c))||{}),0);
  const sup=sels.length>0||slots>0,cons=inf.cons&&!sup;
  Object.assign(base,{cons,cd:inf.cd+5*sels.length+encCD(slots),sk:FB.sk||inf.sk,pm:slots,tempo:fbTempo(cons,sup),preco:num(it.p),nome:it.n,base:i,
   itens:[it],resumo:sup?[sels.length?sels.length+' melhoria'+(sels.length>1?'s':''):'',slots?slots+' encanto'+(slots>1?'s':''):''].filter(Boolean).join(' + '):''});
  if(i.p==null)base.obs.push('Item sem preço de tabela (custo zero).');
  return base}
 if(FB.modo=='mag'){const m=CAT().mag.find(x=>x.n==FB.mag);if(!m)return null;const poc=FB.tipo=='pocao',ap=fbAps(m),adj=Math.round(num(FB.pmx)),pm=Math.max(1,num(m.c)+ap.pm+adj),preco=30*pm**2;
  const apTxt=ap.L.map(a=>(a.n>1?'×'+a.n+' ':'')+a.t.replace(/\.\s*$/,'')),adjTxt=adj?'Ajuste manual de PM: '+(adj>0?'+':'−')+Math.abs(adj)+'.':'';
  const it={id:uid(),k:'fab|'+FB.tipo+'|'+m.n,n:(poc?'Poção de ':'Pergaminho de ')+m.n,c:'Itens mágicos',tipo:'item',q:1,esp:.5,p:preco,eq:false,car:true,apl:ap.L.map(a=>({t:a.t,n:a.n})),
   d:`${poc?'Poção':'Pergaminho'} de ${m.n} (${m.ci}º círculo, ${pm} PM). ${poc?'Beber':'Ler'} aplica a magia como se você a lançasse. Uso único.`+(apTxt.length?' Aprimoramentos: '+apTxt.join(' | ')+'.':'')+(adjTxt?' '+adjTxt:'')};
  Object.assign(base,{cons:true,cd:20+pm,sk:FB.sk||(poc?'alqu':'arte'),pm:0,tempo:'1 dia',preco,nome:it.n,itens:[it],resumo:`${m.ci}º círculo · ${pm} PM`+(ap.L.length?` · ${ap.L.reduce((a,x)=>a+x.n,0)} aprimoramento(s)`:'')});
  base.obs.push('Quem fabrica precisa ter a magia (ou poder apropriado). Aprimoramentos e ajustes de PM mudam o PM final e, com isso, o preço e a CD (preço = T$ 30 × PM², CD = 20 + PM; mínimo 1 PM).');
  return base}
 if(FB.modo=='esp'){const i=fbItem(FB.base);if(!i)return null;const t=fbTier(i),it=novoItem(i),poc=/^Poções/.test(i.c);
  const inf=fbInfo(i.c),pmEst=poc?Math.max(1,Math.round(Math.sqrt(num(i.p)/30))):0;
  Object.assign(base,{cons:poc,cd:poc?20+pmEst:(t?20+10*t:30),sk:FB.sk||(/^(Armas|Armaduras)/.test(i.c)?'arme':inf.sk=='arme'?'arme':poc?'alqu':'arte'),pm:poc?0:(t||1),tempo:poc?'1 dia':'1 mês',preco:num(i.p),nome:it.n,itens:[it],resumo:t?['','menor','médio','maior'][t]:''});
  if(poc)base.obs.push('CD estimada pelo preço (T$ 30 × PM²): '+(20+pmEst)+'.');
  if(!poc&&!t)base.obs.push('Sem categoria (menor/médio/maior) na tabela: CD 30 por padrão — ajuste abaixo se o mestre mandar.');
  base.obs.push('Itens específicos não recebem encantos nem melhorias.');
  return base}
 return null}

/* aprimoramentos marcados na fabricação de poção/pergaminho: {pm: soma do custo, L:[{t,n,i}]} */
function fbAps(m){const L=[];let pm=0;(m.ap||[]).forEach((a,i)=>{const n=Math.max(0,Math.round(num(FB.apc[i])));if(!n)return;const pa=apParse(a);pm+=pa.cost*n;L.push({t:String(a).trim(),n,i})});return {pm,L}}

/* ---------- ficha: Ofício, bônus, mesa de teste ---------- */
const fbOficios=f=>skillList(f).filter(s=>/^Ofício/.test(s.l));
function fbSk(f,D,k){const s=skillList(f).find(x=>x.k==k);return s?{k,l:s.l,tr:!!(f.per[k]&&f.per[k].tr),tot:D.sk[k]?D.sk[k].tot:0}:null}
/* divisor do desconto na matéria-prima (1 = sem desconto) */
const fbDsc=()=>Math.max(1,num(FB.dsc)||1);
const fbQtd=()=>clamp(Math.round(num(FB.qtd))||1,1,999);
const fbModDois=p=>fbQtd()>1&&p.cons&&!p.proj?-5:0;
const fbOfi0=f=>{const o=fbOficios(f);return o[0]?o[0].k:'arte'};
/* efeitos de ⚙️ Automação / aba Efeitos que já estão somados na perícia (só para mostrar de onde vem) */
function fbAuto(f,k){let R={};try{R=autResumo(f)}catch(e){}const st=f.per[k]||{},p=PER.find(x=>x[0]==k),at=st.at||(p?p[2]:st.at0)||'int',ats=new Set([at,...(Array.isArray(st.ax)?st.ax:[])]);
 return [...(R['sk:'+k]||[]),...(R.per||[]),...[...ats].flatMap(a=>R['satr:'+a]||[])]}

/* tudo que entra no teste agora: modificador fixo, bônus (número/dado), custos, vários d20… */
function fbMesa(f,D,k,extra){const T_=FB.t,s=fbSk(f,D,k),F=fbF(f);let mod=(s?s.tot:0)+(extra||0),parts=[],nomes=[],custos=[],err='';
 const add=(txt,nome)=>{const n=rmNorm(txt);if(!n.ok){err=err||'Valor inválido em “'+nome+'”: use número ou dado (+2, −1, +1d4)';return}if(n.v){parts.push(n.v);nomes.push(nome+' '+n.v.replace(/-/g,'−'))}};
 if(extra)nomes.push((extra<0?'duas unidades ':'')+fbSgn(extra));
 if(T_.ins){mod-=5;nomes.push('sem instrumentos −5')}
 add(T_.b,'bônus');
 F.mods.filter(m=>T_.mo[m.id]).forEach(m=>add(m.v,m.n));
 (f.pod||[]).filter(p=>T_.pod[p.id]).forEach(p=>{add(T_.pb[p.id]||'',p.n);if(num(p.c)>0||(p.gc&&p.gc.length)){custos.push({n:p.n,cpm:num(p.c),cpv:0,gc:p.gc||[]})}else if(!T_.pb[p.id])nomes.push(p.n)});
 let ml=[];try{ml=rmMacroLista(f,{})}catch(e){}
 ml.filter(x=>T_.mac[x.m.id]).forEach(x=>{if(x.b)add(x.b,x.m.n);else nomes.push(x.m.n);if(mcTemCusto(x.m))custos.push(x.m)});
 const pool=T_.pr?{n:clamp(Math.round(num(T_.pn))||2,2,10),r:T_.pr}:null,modo=T_.modo||RM.m;
 return {s,mod,bonus:rmNorm(parts.join('')).v||'',nomes,custos,pool,modo,err,ml}}
function fbFormula(M){const b=M.pool?M.pool.n+'d20'+M.pool.r:M.modo=='v'?'2d20 (vantagem)':M.modo=='d'?'2d20 (desvantagem)':'1d20';
 return b+(M.mod?fbSgn(M.mod):'')+(M.bonus?M.bonus.replace(/-/g,'−'):'')+(FB.t.max?' · 🎯 máximo':'')}

function fbRolarMesa(f,D,titulo,k,cd,extra){const M=fbMesa(f,D,k,extra);if(M.err){toast(M.err);return null}if(!M.s){toast('Perícia não encontrada');return null}
 for(const m of M.custos){const g=mcTemCusto(m)?mcCusto(f,m):'';if(g===false)return null}
 if(M.custos.length)save();
 const o={bonus:M.bonus,max:FB.t.max?true:undefined},x=d20(M.pool?'n':rmodo(FB.t.modo||undefined),M.pool,o.max),e=rmExtra(o),tot=x.r+M.mod+(e?e.tot:0);
 logRoll(titulo,`${x.f||'1d20'}${M.mod?sgn(M.mod):''}${e?e.f:''}`,x.txt+(e?' · mod. '+e.det:'')+(M.nomes.length?' · '+M.nomes.join(', '):'')+(FB.t.obs?' · '+FB.t.obs:'')+(cd?' · CD '+cd:''),tot,x.mx==20?'crit':x.un&&x.r==1?'fail':'');
 return tot}

/* ---------- desenho ---------- */
const fbSelOfi=(f,id,val)=>`<select data-fb="${id}">${fbOficios(f).map(s=>`<option value="${s.k}"${s.k==val?' selected':''}>${esc(s.l)}</option>`).join('')}</select>`;
function fbBusca(sel,ph){return `<input type="search" id="fb-q" data-fb="q" placeholder="${sel?'Trocar: digite para buscar outro…':ph}" value="${esc(FB.q)}" autocomplete="off"><div id="fb-res" class="fb-res">${sel&&!FB.q.trim()?'':fbResultados()}</div>`}
function fbLista(){if(FB.modo=='mag')return CAT().mag.map(m=>({n:m.n,sub:`${m.ci}º círculo · ${m.c} PM · ${m.t=='arc'?'arcana':m.t=='div'?'divina':'universal'}`,id:m.n}));
 const L=ITEMS.filter(i=>i.p!=null&&(FB.modo=='esp'?FB_ESP.test(i.c):!FB_NAO.test(i.c)));
 return L.map(i=>({n:i.n,sub:i.c+(i.p!=null?' · '+fbT(i.p):''),id:key(i)}))}
function fbResultados(){const q=norm(FB.q.trim()),L=fbLista().filter(x=>!q||norm(x.n).includes(q)||norm(x.sub).includes(q)).sort((a,b)=>AZ(a.n,b.n));
 const tot=L.length;return (L.slice(0,40).map(x=>`<button class="fb-r" data-fb="pick" data-id="${esc(x.id)}"><b>${esc(x.n)}</b><small>${esc(x.sub)}</small></button>`).join('')||'<p class="dica">Nada encontrado.</p>')+(tot>40?`<p class="dica">+${tot-40} resultados — refine a busca.</p>`:'')}

function fbOpcoes(f,p){let h='';
 if(FB.modo=='item'&&p){const it=novoItem(p.base),arma=['arma','armadura','escudo'].includes(it.tipo),ML=melLista(it).filter(m=>m.n!='Aprimorado'),mats=melMateriais(it);
  h+=`<details class="fb-det" ${fbD('mel',FB.mel.length>0)}><summary>✨ Melhorias <span class="mut2">(${FB.mel.length} marcada${FB.mel.length==1?'':'s'} · +5 na CD cada)</span></summary><div class="mellist">${ML.map(m=>{const on=FB.mel.includes(m.n),bl=fbBloqMel(m.n);
   return `<div class="melr${on?' on':''}${bl?' off':''}"><label><input type="checkbox" data-fb="mel" data-n="${esc(m.n)}" ${on?'checked':''} ${bl?'disabled':''}> <b>${esc(m.n)}</b>${bl?` <small>— ${esc(bl)}</small>`:''}</label>
   ${on&&m.n=='Material Especial'?(mats.length?`<div class="tg" style="margin:4px 0">${mats.map(x=>`<label><input type="checkbox" data-fb="mat" data-n="${esc(x.n)}"${FB.mats.includes(x.n)?' checked':''}> ${esc(matBase(x))} (+${T(x.p)})</label>`).join('')}</div>`:'<small class="dica">Sem material para este item</small>'):''}
   <small class="dica">${esc(melResumo(m.txt)).slice(0,200)}</small></div>`}).join('')||'<p class="dica">Nenhuma melhoria serve a este item.</p>'}</div><p class="dica">“Aprimorado” (bônus em perícia) você aplica depois, pelo ✨ do inventário.</p></details>`;
  if(arma)h+=`<details class="fb-det" ${fbD('enc',FB.enc.length>0)}><summary>🔮 Encantos <span class="mut2">(${FB.enc.length} marcado${FB.enc.length==1?'':'s'} · Tabela 8-7)</span></summary><div class="mellist">${encLista(it).map(m=>{const on=FB.enc.includes(m.n),bl=fbBloqEnc(m);
   return `<div class="melr${on?' on':''}${bl?' off':''}"><label><input type="checkbox" data-fb="enc" data-n="${esc(m.n)}" ${on?'checked':''} ${bl?'disabled':''}> <b>${esc(m.n.replace(/\s*\(encanto opcional\)/,' (opcional)'))}</b>${encSlots(m)>1?' <small>(conta como 2)</small>':''}${bl?` <small>— ${esc(bl)}</small>`:''}</label><small class="dica">${esc(melResumo(m.txt)).replace(/\s*Pré-requisito:.*$/,'').slice(0,200)}</small></div>`}).join('')}</div></details>`}
 if(FB.modo=='mag'){const m=CAT().mag.find(x=>x.n==FB.mag),ap=m?fbAps(m):{pm:0,L:[]};
  h+=`<div class="fgrid fb-g"><label class="fld">Tipo<select data-fb="tipo"><option value="pocao"${FB.tipo=='pocao'?' selected':''}>🧪 Poção</option><option value="perg"${FB.tipo=='perg'?' selected':''}>📜 Pergaminho</option></select></label>
  <label class="fld">Ajuste de PM (negativo reduz)<input type="number" step="1" data-fb="pmx" value="${FB.pmx||0}" placeholder="ex.: −1, +2"></label></div>`;
  if(m&&m.ap&&m.ap.length)h+=`<details class="fb-det" ${fbD('apr',ap.L.length>0)}><summary>✨ Aprimoramentos da magia <span class="mut2">(${ap.L.reduce((a,x)=>a+x.n,0)} aplicado${ap.L.reduce((a,x)=>a+x.n,0)==1?'':'s'} · ${ap.pm>=0?'+':'−'}${Math.abs(ap.pm)} PM)</span></summary><div class="mjaps">${m.ap.map((a,i)=>{const pa=apParse(a),n=Math.max(0,Math.round(num(FB.apc[i])));
   return `<div class="mjap${n?' on':''}"><div class="mjapc"><button data-fb="apdn" data-i="${i}" aria-label="Menos um">−</button><b>${n}</b><button data-fb="apup" data-i="${i}" aria-label="Mais um">＋</button></div><div class="mjapt"><b class="pc">${pa.cost>=0?'+':'−'}${Math.abs(pa.cost)} PM</b> ${esc(pa.txt)}</div></div>`}).join('')}</div><p class="dica">Cada aprimoramento soma (ou reduz) PM, como na janela de lançar. Eles ficam registrados na descrição do item fabricado.</p></details>`}
 return h}

/* ---- a mesa de teste: tudo que modifica a rolagem ---- */
function fbMesaHTML(f,D,k,extra){const T_=FB.t,F=fbF(f),M=fbMesa(f,D,k,extra),au=fbAuto(f,k),pods=(f.pod||[]);
 const seg=(a,l,v,cur)=>`<button data-fb="${a}" data-id="${v}" aria-pressed="${cur==v}">${l}</button>`;
 const nPar=[T_.ins,Object.values(T_.mo).filter(Boolean).length,Object.values(T_.pod).filter(Boolean).length,Object.values(T_.mac).filter(Boolean).length,T_.b?1:0,T_.pr||T_.modo?1:0].reduce((a,b)=>a+(+b||0),0);
 const macs=M.ml||[],mf=macs.filter(x=>!x.m.chat),mc=macs.filter(x=>x.m.chat);
 const mrow=x=>`<label class="rmck"><input type="checkbox" data-fb="tmac" data-id="${esc(x.m.id)}" ${T_.mac[x.m.id]?'checked':''}><span><b>${esc(x.m.n)}</b> <code>${esc((x.b||'').replace(/-/g,'−')||'só custo')}</code>${mcTemCusto(x.m)?` <small>· gasta ${esc(custoRotM(f,x.m))}</small>`:''}</span></label>`;
 return `<details class="fb-det fb-mesa" ${fbD('mesa',nPar>0)}><summary>🎛️ Mesa de teste <span class="mut2">${nPar?nPar+' ajuste'+(nPar>1?'s':'')+' ativo'+(nPar>1?'s':''):'bônus, penalidades, kh/kl, poderes, macros…'}</span></summary>
  <div class="fb-sec"><b>Dado</b><div class="rmseg">${seg('tmodo','Automático','',T_.modo)}${seg('tmodo','Normal','n',T_.modo)}${seg('tmodo','Vantagem','v',T_.modo)}${seg('tmodo','Desvantagem','d',T_.modo)}</div>
   <div class="fb-row"><label class="fld">Vários d20<select data-fb="tpr"><option value=""${T_.pr==''?' selected':''}>Só 1d20 (usa o modo acima)</option>${[['kh1','Pegar o melhor (kh)'],['kl1','Pegar o pior (kl)'],['dl1','Descartar o menor (dl)'],['dh1','Descartar o maior (dh)']].map(([v,l])=>`<option value="${v}"${T_.pr==v?' selected':''}>${l}</option>`).join('')}</select></label>
   ${T_.pr?`<label class="fld" style="max-width:90px">Qtd.<input type="number" min="2" max="10" data-fb="tpn" value="${T_.pn}"></label>`:''}
   <label class="rmck"><input type="checkbox" data-fb="tmax" ${T_.max?'checked':''}> 🎯 valor máximo</label></div></div>
  <div class="fb-sec"><b>Bônus / penalidade</b><div class="fb-row"><input type="text" data-fb="tb" value="${esc(T_.b)}" placeholder="ex.: +2, −1, +1d4" autocomplete="off" spellcheck="false" style="max-width:200px">
   ${['+1','+2','+5','−1','−2','−5','+1d4','+1d6'].map(c=>`<button class="mini" data-fb="tchip" data-id="${c}">${c}</button>`).join('')}<button class="mini" data-fb="tchip" data-id="x">limpar</button></div>
   <label class="rmck"><input type="checkbox" data-fb="tins" ${T_.ins?'checked':''}> Sem instrumentos de ofício <b>(−5)</b></label></div>
  <div class="fb-sec"><b>Modificadores salvos <small class="mut2">(ficam na ficha)</small></b>
   ${F.mods.map(m=>`<div class="fb-mod"><label class="rmck"><input type="checkbox" data-fb="tmod" data-id="${m.id}" ${T_.mo[m.id]?'checked':''}><span>${esc(m.n)} <code>${esc(String(m.v).replace(/-/g,'−'))}</code></span></label><button class="mini" data-fb="tmoddel" data-id="${m.id}" title="Apagar">✕</button></div>`).join('')||'<small class="dica">Nenhum ainda — ex.: “Oficina completa +2”, “Ajudante +1”, “Pressa −2”.</small>'}
   <div class="fb-row"><input type="text" id="fb-mn" placeholder="Nome (ex.: Oficina própria)" style="max-width:210px"><input type="text" id="fb-mv" placeholder="+2 ou −1d4" style="max-width:110px"><button class="mini" data-fb="tmodadd">＋ Salvar</button></div></div>
  ${au.length?`<div class="fb-sec"><b>⚙️ Já somado pela ficha</b> <small class="mut2">(Automação / Efeitos)</small><div class="fb-chips">${au.map(a=>`<span>${esc(a.n)} <b>${fbSgn(a.v)}</b></span>`).join('')}</div></div>`:''}
  ${pods.length?`<details class="fb-sub" ${fbD('pod',Object.values(T_.pod).some(Boolean))}><summary>💠 Poderes da ficha <span class="mut2">(marque o que está usando; some bônus e gasta PM)</span></summary>${pods.map(p=>`<div class="fb-mod"><label class="rmck"><input type="checkbox" data-fb="tpod" data-id="${p.id}" ${T_.pod[p.id]?'checked':''}><span><b>${esc(p.n)}</b>${num(p.c)>0?` <small>· gasta ${p.c} PM</small>`:''}</span></label>${T_.pod[p.id]?`<input type="text" data-fb="tpodb" data-id="${p.id}" value="${esc(T_.pb[p.id]||'')}" placeholder="bônus (ex.: +2)" style="max-width:120px">`:''}</div>`).join('')}</details>`:''}
  ${macs.length?`<details class="fb-sub" ${fbD('mac',Object.values(T_.mac).some(Boolean))}><summary>🎲 Macros <span class="mut2">(somam só os bônus e dados extras, gastando o custo)</span></summary>${mf.length?`<div class="rmmg">Macros da ficha</div>${mf.map(mrow).join('')}`:''}${mc.length?`<div class="rmmg">Macros de chat <small>(atalhos /def)</small></div>${mc.map(mrow).join('')}`:''}</details>`:''}
  <label class="fld">Observação <small class="mut2">(vai no detalhe da rolagem e no chat)</small><input type="text" data-fb="tobs" value="${esc(T_.obs)}" placeholder="ex.: forja da guilda, pressa, Bênção…"></label>
  ${M.err?`<p class="fb-warn">⚠️ ${esc(M.err)}</p>`:`<p class="rmprev">Vai rolar: <code>${esc(fbFormula(M))}</code>${M.nomes.length?` <small class="mut2">· ${esc(M.nomes.join(' · '))}</small>`:''}</p>`}
 </details>`}

/* bloco de teste: mesa + rolar + resultado digitado + veredito */
function fbTesteHTML(f,D,c){const s=fbSk(f,D,c.k),M=fbMesa(f,D,c.k,c.extra),res=c.res,ver=res===''||res==null?'':num(res)>=c.cd;
 return `${fbMesaHTML(f,D,c.k,c.extra)}
 <div class="fb-teste"><span>Teste: <b>${s?esc(s.l):'—'}</b> ${fbSgn(M.mod)||'+0'}${M.bonus?' '+esc(M.bonus.replace(/-/g,'−')):''} <small class="mut2">vs CD ${c.cd}</small></span>
  <button data-fb="${c.act||'rolar'}" ${c.data||''}>🎲 Rolar</button><label class="fld fb-res-in">Resultado<input type="number" step="1" data-fb="${c.resAct||'res'}" value="${esc(res??'')}" placeholder="total"></label>
  <span class="fb-ver ${ver===''?'':ver?'ok':'no'}">${ver===''?'':ver?'✔ sucesso':'✘ abaixo da CD'}</span></div>
  ${s&&!s.tr?`<p class="dica fb-warn">⚠️ ${esc(s.l)} é “somente treinada” e esta ficha não é treinada nela — confirme com o mestre.</p>`:''}`}

function fbResumo(f,D,p){
 const proj=!!p.proj,sk=FB.sk||p.sk,dois=fbModDois(p),cdF=proj?p.cd:p.cd+num(FB.aj),mult=proj?p.mult:fbQtd(),mat=proj?0:p.preco/3*mult/fbDsc(),n=p.itens.length*mult,
  saldo=walletC(f.din)/10,pmAt=num(f.pm&&f.pm.v);
 const ok=FB.res!==''&&num(FB.res)>=cdF,temPo=proj?p.feitos>=p.dias:true,pode=ok&&temPo;
 const head=`<div class="card fb-res-card"><h3>${proj?'⏳':'📋'} ${esc(p.nome)}${p.resumo?` <span class="acc mut2">${esc(p.resumo)}</span>`:''}</h3>
  <div class="fb-grid">
   <div><small>Preço de venda</small><b>${fbT(p.preco)}</b></div>
   <div class="${!proj&&!FB.sem&&mat>saldo?'bad':''}"><small>Matéria-prima (⅓${!proj&&fbDsc()>1?' ÷ '+fbDsc():''})</small><b>${proj?'paga':fbT(mat)}</b>${!proj?`<em>bolsa: ${fbT(saldo)}</em>`:''}</div>
   <div><small>CD do teste</small><b>${cdF}</b></div>
   <div><small>Tempo</small><b>${p.tempo}${n>1?' · '+n+' un.':''}</b></div>
   ${p.pm?`<div class="${pmAt<p.pm*mult?'bad':''}"><small>PM sacrificados</small><b>${p.pm*mult} PM</b><em>PM atuais: ${pmAt}</em></div>`:''}
  </div>
  ${proj?`<div class="fb-prog"><i style="width:${Math.min(100,Math.round(p.feitos/p.dias*100))}%"></i><span>${p.feitos}/${p.dias} dia${p.dias>1?'s':''} de trabalho</span></div>
   <div class="fb-row"><button class="mini" data-fb="ptempo" data-id="${p.proj}" data-v="1">+1 dia</button><button class="mini" data-fb="ptempo" data-id="${p.proj}" data-v="7">+1 semana</button><button class="mini" data-fb="ptempo" data-id="${p.proj}" data-v="all">⏩ concluir o tempo</button></div>`:''}
  <div class="fgrid fb-g"><label class="fld">Perícia (Ofício)${fbSelOfi(f,'sk',sk)}</label>
   ${proj?'':`<label class="fld">Ajuste da CD (mestre)<input type="number" step="1" data-fb="aj" value="${FB.aj||0}"></label>`}</div>
  ${proj?'':`<label class="fld">Quantidade<input type="number" min="1" max="999" step="1" data-fb="qtd" value="${fbQtd()}"></label>${p.cons&&fbQtd()>1?'<p class="dica">Mais de uma unidade de uma vez: −5 no teste. Acima de 2 é regra da mesa.</p>':''}`}
  ${proj?'':`<details class="fb-sub" ${fbD('dsc',fbDsc()>1)}><summary>🏷️ Desconto na matéria-prima <span class="mut2">(Tinta do Mago e afins)</span></summary><div class="fgrid fb-g"><label class="fld">Pagar<select data-fb="dsc">${[[1,'Custo normal'],[2,'Metade (1/2)'],[3,'Um terço (1/3)'],[4,'Um quarto (1/4)'],[5,'Um quinto (1/5)'],[10,'Um décimo (1/10)']].map(([v,t])=>`<option value="${v}"${fbDsc()==v?' selected':''}>${t}</option>`).join('')}</select></label>
   <label class="fld">Ou divida por<input type="number" min="1" step="any" data-fb="dsc" value="${fbDsc()}"></label></div></details>`}
  ${proj?'':`<label class="chk"><input type="checkbox" data-fb="sem" ${FB.sem?'checked':''}> 🆓 Fabricar de graça (já tenho a matéria-prima — não descontar da bolsa)</label>`}
  ${p.pm?`<label class="chk"><input type="checkbox" data-fb="regpm" ${FB.regPM?'checked':''}> Registrar os ${p.pm*mult} PM sacrificados na aba Efeitos (reduz o PM máximo até você desligar o efeito)</label>`:''}
  ${(p.obs||[]).map(o=>`<p class="dica">${esc(o)}</p>`).join('')}`;
 const teste=fbTesteHTML(f,D,{k:sk,cd:cdF,extra:dois,res:FB.res});
 const acoes=proj?`<div class="acoes"><button class="pri" data-fb="pfim" ${pode?'':'disabled'} title="${!temPo?'Falta cumprir o tempo de trabalho':!ok?'Role ou digite um resultado igual ou maior que a CD':''}">✅ Concluir projeto</button><button data-fb="pdesc" data-id="${p.proj}">🗑 Cancelar projeto</button><button data-fb="pvolta">← Voltar</button></div>${!temPo?`<p class="dica">Faltam ${p.dias-p.feitos} dia(s) de trabalho antes do teste final.</p>`:''}`
  :`<div class="acoes"><button class="pri" data-fb="fazer" ${ok?'':'disabled'} title="${ok?'':'Role ou digite um resultado igual ou maior que a CD'}">⚡ Fabricar agora</button><button data-fb="iniciar" title="Paga a matéria-prima e guarda em ⏳ Projetos para marcar o tempo de trabalho">⏳ Iniciar projeto</button><button data-fb="receita">⭐ Salvar receita</button><button data-fb="limpar">↶ Limpar</button></div>
  <p class="dica">“Fabricar agora” ignora o tempo (${p.tempo}); “Iniciar projeto” paga a matéria-prima e deixa o tempo correr em ⏳ Projetos.</p>`;
 return {s:fbSk(f,D,sk),cdF,mat,n,ok,html:head+teste+acoes+'</div>'}}

function fbProjetos(f,D){const F=fbF(f);
 if(FB.proj&&F.proj.find(x=>x.id==FB.proj))return fbResumo(f,D,fbPlano(f)).html;
 return `<div class="card"><h3>⏳ Projetos em andamento <span class="acc mut2">${F.proj.length}</span></h3>${F.proj.length?F.proj.map(P=>{const pr=Math.min(100,Math.round(P.feitos/P.dias*100));
  return `<div class="fb-proj"><div class="fb-pn"><b>${esc(P.nome)}</b><small>${esc(P.resumo||'')} · CD ${P.cd} · ${P.tempo}${P.mult>1?' · '+(P.itens.length*P.mult)+' un.':''} · matéria-prima paga: ${fbT(P.pago)}</small>
   <div class="fb-prog"><i style="width:${pr}%"></i><span>${P.feitos}/${P.dias} dia${P.dias>1?'s':''}</span></div></div>
   <div class="fb-pa"><button class="mini" data-fb="ptempo" data-id="${P.id}" data-v="1">+1 dia</button><button class="mini" data-fb="ptempo" data-id="${P.id}" data-v="7">+1 sem.</button><button class="pri" data-fb="pabrir" data-id="${P.id}">${P.feitos>=P.dias?'🎲 Teste final':'Abrir'}</button></div></div>`}).join(''):'<p class="dica">Nenhum projeto. Escolha um item e use “⏳ Iniciar projeto”: a matéria-prima é paga na hora e o tempo de trabalho (1 dia, 1 semana ou 1 mês) passa em dias que você marca aqui.</p>'}</div>`}

function fbReceitas(f){const F=fbF(f);if(!F.rec.length)return '';
 return `<details class="fb-det" ${fbD('rec',false)}><summary>⭐ Receitas salvas <span class="mut2">(${F.rec.length})</span></summary><div class="fb-rec">${F.rec.map(r=>`<div class="fb-mod"><button class="fb-r" data-fb="rload" data-id="${r.id}"><b>${esc(r.n)}</b><small>${esc(({item:'Item',mag:'Poção/pergaminho',esp:'Mágico específico'})[r.c.modo]||'')}</small></button><button class="mini" data-fb="rdel" data-id="${r.id}" title="Apagar">✕</button></div>`).join('')}</div></details>`}

function fbSimples(f,D){
 if(FB.modo=='rep'){const L=f.inv.filter(i=>i.p!=null&&i.p>0),it=f.inv.find(i=>i.id==FB.rep)||L[0];
  if(!it)return `<div class="card"><h3>🔧 Consertar</h3><p class="dica">Nada no inventário com preço para consertar.</p></div>`;
  const inf=fbInfo(it.c),sk=FB.sk||inf.sk,cd=inf.cd+num(FB.aj),custo=num(it.p)/10;
  return `<div class="card"><h3>🔧 Consertar</h3><p class="dica">Reparar um item destruído tem a mesma CD de fabricá-lo. Cada tentativa consome <b>1 hora</b> e <b>1/10 do preço original</b>. Em caso de falha, o tempo e o dinheiro são perdidos (mas você pode tentar de novo).</p>
  <div class="fgrid fb-g"><label class="fld">Item<select data-fb="repit">${L.map(i=>`<option value="${i.id}"${i.id==it.id?' selected':''}>${esc(i.n)} (${fbT(i.p)})</option>`).join('')}</select></label><label class="fld">Perícia${fbSelOfi(f,'sk',sk)}</label><label class="fld">Ajuste da CD<input type="number" step="1" data-fb="aj" value="${FB.aj||0}"></label></div>
  <div class="fb-grid"><div><small>CD</small><b>${cd}</b></div><div class="${custo>walletC(f.din)/10?'bad':''}"><small>Custo por tentativa</small><b>${fbT(custo)}</b></div><div><small>Tempo</small><b>1 hora</b></div></div>
  ${fbMesaHTML(f,D,sk,0)}
  <div class="acoes"><button class="pri" data-fb="consertar" data-cd="${cd}" data-custo="${custo}" data-sk="${sk}">🎲 Tentar consertar (gasta ${fbT(custo)})</button></div>${FB.repRes?`<p class="fb-ver ${FB.repRes.ok?'ok':'no'}" style="margin-top:8px">${esc(FB.repRes.txt)}</p>`:''}</div>`}
 if(FB.modo=='ide'){const sk=FB.sk||fbOfi0(f);
  return `<div class="card"><h3>🔍 Identificar</h3><p class="dica">Você pode identificar itens <b>raros e exóticos ligados ao seu Ofício</b>. Se passar (CD 20), descobre as propriedades e o preço. Gasta uma <b>ação completa</b>.</p>
  <div class="fgrid fb-g"><label class="fld">Perícia${fbSelOfi(f,'sk',sk)}</label></div>${fbTesteHTML(f,D,{k:sk,cd:20,extra:0,res:FB.res})}</div>`}
 if(FB.modo=='sus'){const sk=FB.sk||fbOfi0(f),sks=skillList(f),res=FB.res,ganho=res===''?null:1+Math.max(0,Math.round(num(res))-15);
  return `<div class="card"><h3>🪙 Sustento</h3><p class="dica">Com <b>uma semana de trabalho</b> e um teste de Ofício (CD 15) você ganha <b>T$ 1</b>, mais <b>T$ 1 por ponto</b> que o teste exceder a CD. Quem não tem treinamento usa testes de atributo; o mestre pode aceitar outras perícias (Adestramento, Cura, Sobrevivência).</p>
  <div class="fgrid fb-g"><label class="fld">Perícia<select data-fb="sk">${sks.map(x=>`<option value="${x.k}"${x.k==sk?' selected':''}>${esc(x.l)}</option>`).join('')}</select></label></div>
  ${fbTesteHTML(f,D,{k:sk,cd:15,extra:0,res})}
  ${ganho!=null?`<p class="fb-ver ok">+ ${fbT(ganho)} nesta semana</p>`:''}
  <div class="acoes"><button class="pri" data-fb="receber" ${ganho==null?'disabled':''}>💰 Receber na bolsa</button></div></div>`}
 return ''}

function fabHTML(f,D){
 fbF(f);
 const modos=`<div class="fb-modos">${FB_MODOS.map(([k,l])=>`<button class="${FB.modo==k?'on':''}" data-fb="modo" data-id="${k}">${l}${k=='proj'&&fbF(f).proj.length?` <i>${fbF(f).proj.length}</i>`:''}</button>`).join('')}</div>`;
 let corpo='';
 if(['item','mag','esp'].includes(FB.modo)){
  const p=fbPlano(f);
  const ph=FB.modo=='mag'?'Buscar magia…':FB.modo=='esp'?'Buscar item mágico específico…':'Buscar item (arma, armadura, poção alquímica, comida…)';
  const sel=FB.modo=='mag'?FB.mag:(fbItem(FB.base)||{}).n;
  corpo=`<div class="card"><h3>${FB.modo=='mag'?'Escolha a magia':FB.modo=='esp'?'Escolha o item mágico':'Escolha o item'}${sel?` <span class="acc">${esc(sel)}</span>`:''}</h3>${fbBusca(sel,ph)}${fbReceitas(f)}</div>
  ${p?`<div class="card"><h3>Opções</h3>${fbOpcoes(f,p)||'<p class="dica">Sem opções extras para este item.</p>'}</div>`:''}`;
  if(p)corpo+=fbResumo(f,D,p).html;
 }else if(FB.modo=='proj')corpo=fbProjetos(f,D);
 else corpo=fbSimples(f,D);
 return `<div class="card"><h3>🔨 Fabricação <span class="acc mut2">regras de Ofício · Jogo do Ano</span></h3>${modos}
  <p class="dica">Fabrique itens e deixe a ficha cuidar das contas: preço, matéria-prima (⅓), CD, tempo e PM. Na <b>mesa de teste</b> entram vantagem/desvantagem, kh/kl, bônus e penalidades, poderes, macros e macros de chat. Ao concluir, o item vai para o inventário (cada unidade separada) e a matéria-prima sai da bolsa.</p></div>${corpo}`}

/* ---------- eventos ---------- */
/* contexto: a mesma tela serve a aba da ficha (#v-fichas) e a aba 🔨 da mini-ficha do VTT (#vtmf) */
const FBX={mini:false};
const fbRaiz=el=>el&&el.closest?el.closest('#vtmf,#v-fichas'):null;
const fbMiniF=()=>{try{return vtFicha(VT.tokens.find(x=>x.id==VT.mf))}catch(e){return null}};
const fbQ=(el,id)=>{const r=fbRaiz(el);return r?r.querySelector('#'+id):null};
/* ficha do evento (null = não pode editar) */
function fbFichaEv(el){const mini=!!(el.closest&&el.closest('#vtmf'));FBX.mini=mini;if(!mini)return cur();
 const f=fbMiniF();if(f&&typeof vtFichaEd=='function'&&!vtFichaEd(f)){toast('Somente leitura: você não pode editar esta ficha.');return null}return f}
function fbRender(){if(FBX.mini){try{save();vtSync()}catch(e){}VT.mfH='';vtMF();return}mantemScroll(()=>renderFichas())}
document.addEventListener('input',e=>{const el=e.target;if(!el.dataset||el.dataset.fb!='q')return;FB.q=el.value;const r=fbQ(el,'fb-res');if(r)r.innerHTML=fbResultados()});
const FB_CHANGE=['mel','mat','enc','sk','aj','res','tipo','pmx','qtd','sem','dsc','repit','regpm','tpr','tpn','tb','tobs','tmax','tins','tmod','tpod','tpodb','tmac'];
document.addEventListener('change',e=>{const el=e.target,d=el.dataset;if(!d||!d.fb||!fbRaiz(el))return;const f=fbFichaEv(el);if(!f)return;const a=d.fb,T_=FB.t;
 if(!FB_CHANGE.includes(a))return;
 if(a=='mel'){const l=new Set(FB.mel);el.checked?l.add(d.n):l.delete(d.n);FB.mel=[...l];if(!l.has('Material Especial'))FB.mats=[]}
 else if(a=='mat'){const l=new Set(FB.mats);el.checked?l.add(d.n):l.delete(d.n);FB.mats=[...l]}
 else if(a=='enc'){const l=new Set(FB.enc);el.checked?l.add(d.n):l.delete(d.n);FB.enc=[...l]}
 else if(a=='sk'){FB.sk=el.value}
 else if(a=='aj')FB.aj=Math.round(num(el.value));
 else if(a=='res')FB.res=el.value===''?'':Math.round(num(el.value));
 else if(a=='tipo'){FB.tipo=el.value;FB.sk='';FB.res=''}
 else if(a=='pmx'){FB.pmx=Math.round(num(String(el.value).replace(/[−–]/g,'-')));FB.res=''}
 else if(a=='qtd'){FB.qtd=num(el.value);FB.res=''}
 else if(a=='sem')FB.sem=el.checked;
 else if(a=='dsc')FB.dsc=Math.max(1,num(el.value)||1);
 else if(a=='regpm')FB.regPM=el.checked;
 else if(a=='repit'){FB.rep=el.value;FB.repRes='';FB.sk=''}
 else if(a=='tpr'){T_.pr=el.value}
 else if(a=='tpn')T_.pn=clamp(Math.round(num(el.value))||2,2,10);
 else if(a=='tb')T_.b=el.value;
 else if(a=='tobs')T_.obs=el.value;
 else if(a=='tmax')T_.max=el.checked;
 else if(a=='tins')T_.ins=el.checked;
 else if(a=='tmod')T_.mo[d.id]=el.checked;
 else if(a=='tpod')T_.pod[d.id]=el.checked;
 else if(a=='tpodb')T_.pb[d.id]=el.value;
 else if(a=='tmac')T_.mac[d.id]=el.checked;
 if(['mel','mat','enc'].includes(a))FB.res='';
 fbRender()});

/* guarda/recarrega a configuração atual como receita */
const fbCfg=()=>JSON.parse(JSON.stringify({modo:FB.modo,base:FB.base,mag:FB.mag,tipo:FB.tipo,pmx:FB.pmx,apc:FB.apc,mel:FB.mel,enc:FB.enc,mats:FB.mats,sk:FB.sk,aj:FB.aj,qtd:FB.qtd}));
const FB_ACOES_CHANGE=new Set(FB_CHANGE.concat(['q']));
/* concluir: itens no inventário, PM sacrificados */
function fbEntrega(f,p,mult){
 for(let x=0;x<mult;x++)p.itens.forEach(src=>{const it=JSON.parse(JSON.stringify(src));it.id=uid();it.q=1;it.eq=false;guardarItem(f,it)});
 if(p.pm&&FB.regPM)f.ef.push({n:'PM sacrificados — '+p.nome,alvo:'pm',v:-p.pm*mult,on:true,fab:1})}

document.addEventListener('click',e=>{const el=e.target.closest('[data-fb]');if(!el||!fbRaiz(el))return;const d=el.dataset,a=d.fb;if(FB_ACOES_CHANGE.has(a))return;
 const f=fbFichaEv(el);if(!f)return;const D=derive(f),F=fbF(f),T_=FB.t;
 if(a=='modo'){FB.modo=d.id;FB.q='';FB.res='';FB.sk='';FB.aj=0;FB.repRes='';FB.proj='';FB.base='';FB.mel=[];FB.enc=[];FB.mats=[];FB.mag='';FB.apc={};FB.pmx=0;FB.qtd=1;return fbRender()}
 if(a=='pick'){if(FB.modo=='mag'){FB.mag=d.id;FB.apc={};FB.pmx=0}else FB.base=d.id;FB.mel=[];FB.enc=[];FB.mats=[];FB.res='';FB.sk='';FB.aj=0;FB.qtd=1;FB.q='';return fbRender()}
 if(a=='apup'||a=='apdn'){const i=+d.i;FB.apc[i]=Math.max(0,Math.round(num(FB.apc[i]))+(a=='apup'?1:-1));FB.res='';return fbRender()}
 if(a=='limpar'){FB.apc={};FB.pmx=0;FB.res='';FB.mel=[];FB.enc=[];FB.mats=[];FB.aj=0;FB.qtd=1;FB.dsc=1;return fbRender()}
 /* mesa de teste */
 if(a=='tmodo'){T_.modo=d.id;return fbRender()}
 if(a=='tchip'){T_.b=d.id=='x'?'':(T_.b||'')+d.id;return fbRender()}
 if(a=='tmodadd'){const n=((fbQ(el,'fb-mn')||{}).value||'').trim(),v=((fbQ(el,'fb-mv')||{}).value||'').trim(),r=rmNorm(v);if(!n||!v)return toast('Dê um nome e um valor (ex.: +2)');if(!r.ok||!r.v)return toast('Valor inválido: use número ou dado (+2, −1, +1d4)');
  const m={id:uid(),n,v:v.includes('@')?v:r.v};F.mods.push(m);T_.mo[m.id]=true;save();return fbRender()}
 if(a=='tmoddel'){F.mods=F.mods.filter(m=>m.id!=d.id);delete T_.mo[d.id];save();return fbRender()}
 /* rolar */
 if(a=='rolar'){const ctx=fbCtx(f);if(!ctx)return;const r=fbRolarMesa(f,D,ctx.titulo,ctx.k,ctx.cd,ctx.extra);if(r!=null){FB.res=r;fbRender()}return}
 /* fabricar agora */
 if(a=='fazer'){const p=fbPlano(f);if(!p)return;const r=fbResumo(f,D,p);if(!r.ok)return toast('O resultado precisa igualar ou superar a CD');
  if(!FB.sem){const nd=spendC(f.din,Math.round(r.mat*10));if(!nd)return toast('Saldo insuficiente para a matéria-prima ('+fbT(r.mat)+')');f.din=nd}
  const mult=fbQtd();fbEntrega(f,p,mult);
  FB.res='';save();fbRender();toast(`${mult>1?mult+'× ':''}${p.nome} fabricad${mult>1?'os':'o'}${FB.sem?'':' · − '+fbT(r.mat)}${p.pm?' · '+p.pm*mult+' PM sacrificados':''}`);return}
 /* projetos */
 if(a=='iniciar'){const p=fbPlano(f);if(!p)return;const mult=fbQtd(),mat=p.preco/3*mult/fbDsc();
  if(!FB.sem){const nd=spendC(f.din,Math.round(mat*10));if(!nd)return toast('Saldo insuficiente para a matéria-prima ('+fbT(mat)+')');f.din=nd}
  F.proj.push({id:uid(),nome:p.nome,resumo:p.resumo,itens:JSON.parse(JSON.stringify(p.itens)),cons:p.cons,cd:p.cd+num(FB.aj),sk:FB.sk||p.sk,pm:p.pm,tempo:p.tempo,dias:fbDias(p.tempo),feitos:0,mult,preco:p.preco,pago:FB.sem?0:mat});
  FB.res='';save();toast('Projeto iniciado: '+p.nome);FB.modo='proj';FB.proj='';return fbRender()}
 if(a=='ptempo'){const P=F.proj.find(x=>x.id==d.id);if(!P)return;P.feitos=d.v=='all'?P.dias:Math.min(P.dias,P.feitos+num(d.v));save();return fbRender()}
 if(a=='pabrir'){FB.proj=d.id;FB.res='';FB.sk='';return fbRender()}
 if(a=='pvolta'){FB.proj='';FB.res='';return fbRender()}
 if(a=='pdesc'){const P=F.proj.find(x=>x.id==d.id);if(P&&confirm('Cancelar o projeto “'+P.nome+'”? A matéria-prima já paga não volta.')){F.proj=F.proj.filter(x=>x!=P);FB.proj='';save();fbRender()}return}
 if(a=='pfim'){const p=fbPlano(f);if(!p)return;const P=F.proj.find(x=>x.id==FB.proj);if(!P)return;if(P.feitos<P.dias)return toast('Falta cumprir o tempo de trabalho');if(FB.res===''||num(FB.res)<P.cd)return toast('O resultado precisa igualar ou superar a CD');
  fbEntrega(f,{...P},P.mult);F.proj=F.proj.filter(x=>x!=P);FB.proj='';FB.res='';save();fbRender();toast(`${P.mult>1?P.mult+'× ':''}${P.nome} concluíd${P.mult>1?'os':'o'}${P.pm?' · '+P.pm*P.mult+' PM sacrificados':''}`);return}
 /* receitas */
 if(a=='receita'){const p=fbPlano(f);if(!p)return;const n=prompt('Nome da receita:',p.nome);if(!n||!n.trim())return;F.rec.push({id:uid(),n:n.trim(),c:fbCfg()});save();toast('Receita salva');return fbRender()}
 if(a=='rload'){const r=F.rec.find(x=>x.id==d.id);if(!r)return;Object.assign(FB,JSON.parse(JSON.stringify(r.c)),{res:'',q:''});return fbRender()}
 if(a=='rdel'){F.rec=F.rec.filter(x=>x.id!=d.id);save();return fbRender()}
 /* consertar */
 if(a=='consertar'){const it=f.inv.find(i=>i.id==(FB.rep||''))||f.inv.find(i=>i.p>0);if(!it)return;const custo=num(d.custo),nd=spendC(f.din,Math.round(custo*10));if(!nd)return toast('Saldo insuficiente');
  const r=fbRolarMesa(f,D,'Consertar: '+it.n,d.sk,num(d.cd),0);if(r==null)return;f.din=nd;const ok=r>=num(d.cd);
  FB.repRes={ok,txt:ok?`Total ${r} (CD ${d.cd}) — consertado! Gastou ${fbT(custo)} e 1 hora.`:`Total ${r} (CD ${d.cd}) — falhou. Perdeu ${fbT(custo)} e 1 hora; pode tentar de novo.`};save();return fbRender()}
 /* sustento */
 if(a=='receber'){if(FB.res==='')return;const g=1+Math.max(0,num(FB.res)-15);f.din=addC(f.din,Math.round(g*10));FB.res='';save();fbRender();toast('Sustento: + '+fbT(g))}});

/* título, perícia, CD e modificador fixo do teste que a tela atual pede */
function fbCtx(f){
 if(FB_PLANO.includes(FB.modo)){const p=fbPlano(f);if(!p)return null;return {titulo:(p.proj?'Concluir: ':'Fabricar: ')+p.nome,k:FB.sk||p.sk,cd:p.proj?p.cd:p.cd+num(FB.aj),extra:fbModDois(p)}}
 if(FB.modo=='sus')return {titulo:'Sustento',k:FB.sk||fbOfi0(f),cd:15,extra:0};
 if(FB.modo=='ide')return {titulo:'Identificar item',k:FB.sk||fbOfi0(f),cd:20,extra:0};
 return null}
