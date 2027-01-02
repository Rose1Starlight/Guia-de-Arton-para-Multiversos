/* =====================================================================
   AÇÕES DA FICHA (cliques, edição de campos, modais)
   ===================================================================== */
const $v=id=>{const e=$(id);return e?e.value:''};
function skFilter(){const f=cur();if(!f)return;const q=norm(UI.q);
 document.querySelectorAll('#fx .sk').forEach(r=>{const tr=r.querySelector('input[type=checkbox]').checked,fav=r.querySelector('.star').classList.contains('on');
  let show=true;if(q)show=r.dataset.nm.includes(q);else if(UI.sk=='uteis')show=!((r.dataset.t||r.dataset.o)&&!tr);else if(UI.sk=='trein')show=tr;else if(UI.sk=='fav')show=fav;r.hidden=!show})}
function download(nome,obj){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(obj,null,1)],{type:'application/json'}));
 a.download=(nome.replace(/[^\p{L}\p{N} ._-]/gu,'').trim()||'ficha')+'.json';document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function removerItem(f,it){const idx=f.inv.indexOf(it);f.inv.splice(idx,1);save();renderFichas();toast('Removido: '+it.n,()=>{f.inv.splice(idx,0,it);save();renderFichas()})}
/* gasta PM tirando dos temporários primeiro. Devolve {t: quanto saiu dos temporários} ou false */
function gastarPM(f,c){if(c>recDisp(f.pm)){toast(`PM insuficientes (${f.pm.v}/${derive(f).pmMax}${num(f.pm.t)>0?` + ${num(f.pm.t)} temp.`:''})`);return false}const t=tiraRec(f.pm,c);save();return {t}}

/* ----- modais ----- */
const campo=(id,l,v,t='text',o='')=>`<label class="fld">${l}<input id="${id}" type="${t}" value="${esc(v)}" ${o}></label>`;
function itemModal(f,it,novo){const w=it.tipo=='arma',a=it.tipo=='armadura'||it.tipo=='escudo';
 modal(`<div class="topo"><h2>${novo?'Novo item':'Editar item'}</h2><button data-fechar>✕</button></div><div class="fgrid" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr))">
 ${campo('m-n','Nome',it.n)}${fld('Tipo',`<select id="m-tipo" data-a2="itipo" data-id="${it.id}">${optsOf([['item','Item'],['arma','Arma'],['armadura','Armadura'],['escudo','Escudo']],it.tipo)}</select>`)}
 ${campo('m-q','Quantidade',it.q,'number','min="1"')}${campo('m-esp','Espaços',it.esp,'number','step="any" min="0"')}${campo('m-p','Preço unitário (T$)',it.p??'','number','step="any" min="0" placeholder="sem preço"')}
 ${w?campo('m-dano','Dano (ex.: 1d8)',it.dano||'')+campo('m-ca','Margem de ameaça',it.critA||20,'number','min="2" max="20"')+campo('m-cm','Multiplicador',it.critM||2,'number','min="2" max="6"')+campo('m-alc','Alcance',it.alc||'—')+campo('m-td','Tipo de dano',it.tdano||'')+
  fld('Perícia de ataque',`<select id="m-atq">${optsOf([['luta','Luta'],['pont','Pontaria']],it.atq)}</select>`)+fld('Atributo no dano',`<select id="m-datr">${optsOf(ATR.map(x=>[x[0],x[2]]),it.datr,'(nenhum)')}</select>`)+campo('m-ba','Bônus de ataque',it.ba||0,'number')+campo('m-bd','Bônus de dano',it.bd||0,'number'):''}
 ${a?campo('m-def','Bônus de Defesa',it.def||0,'number')+campo('m-pen','Penalidade de armadura (negativa)',it.pen||0,'number')+`<label class="fld">Pesada (não soma atributo à Defesa)<input type="checkbox" id="m-pes" ${it.pesada?'checked':''}></label>`:''}
 </div><label class="fld" style="margin-top:10px">Descrição<textarea id="m-d" style="min-height:70px">${esc(it.d||'')}</textarea></label>
 ${gcEditHTML(f,it.gc)}<div class="acoes"><button class="pri" data-a="isave" data-id="${it.id}" data-v="${novo?1:0}">Salvar</button><button data-fechar>Cancelar</button></div>`)}
function desarmModal(f){const it=desarmado(f);
 modal(`<div class="topo"><h2>Editar ataque desarmado</h2><button data-fechar>✕</button></div><div class="fgrid" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr))">
 ${campo('m-n','Nome',it.n)}${campo('m-dano','Dano (ex.: 1d8)',it.dano)}${campo('m-ca','Margem de ameaça',it.critA,'number','min="2" max="20"')}${campo('m-cm','Multiplicador',it.critM,'number','min="2" max="6"')}${campo('m-alc','Alcance',it.alc)}${campo('m-td','Tipo de dano',it.tdano)}
 ${fld('Perícia de ataque',`<select id="m-atq">${optsOf([['luta','Luta'],['pont','Pontaria']],it.atq)}</select>`)}${fld('Atributo no dano',`<select id="m-datr">${optsOf(ATR.map(x=>[x[0],x[2]]),it.datr,'(nenhum)')}</select>`)}${campo('m-ba','Bônus de ataque',it.ba,'number')}${campo('m-bd','Bônus de dano',it.bd,'number')}
 </div><label class="fld" style="margin-top:10px">Descrição<textarea id="m-d" style="min-height:70px">${esc(it.d)}</textarea></label>
 <div class="acoes"><button class="pri" data-a="dessave">Salvar</button>${f.desarm?'<button data-a="desreset">Restaurar padrão</button>':''}<button data-fechar>Cancelar</button></div>`)}
function lerItemModal(it){const g=id=>$(id)?$(id).value:'';it.n=g('m-n')||'Item';it.tipo=g('m-tipo')||it.tipo;it.q=Math.max(1,Math.round(num(g('m-q')))||1);it.esp=num(g('m-esp'));const p=g('m-p');it.p=p===''?null:num(p);it.d=g('m-d');{const gc=lerGC();if(gc)it.gc=gc}
 if(it.tipo=='arma'){it.dano=g('m-dano');it.critA=clamp(Math.round(num(g('m-ca')))||20,2,20);it.critM=Math.max(2,Math.round(num(g('m-cm')))||2);it.alc=g('m-alc');it.tdano=g('m-td');it.atq=g('m-atq')||'luta';it.datr=g('m-datr');it.ba=num(g('m-ba'));it.bd=num(g('m-bd'))}
 if(it.tipo=='armadura'||it.tipo=='escudo'){it.def=num(g('m-def'));it.pen=-Math.abs(num(g('m-pen')));it.pesada=!!($('m-pes')&&$('m-pes').checked)&&it.tipo=='armadura'}}
function sepModal(it){modal(`<div class="topo"><h2>Separar ${esc(it.n)}</h2><button data-fechar>✕</button></div>
 
 <div class="fgrid">${campo('sp-q','Quantas separar?',it.q,'number',`min="1" max="${it.q}"`)}</div>
 <div class="acoes"><button class="pri" data-a="isepok" data-id="${it.id}" data-v="ind">Separar em itens individuais</button><button data-a="isepok" data-id="${it.id}" data-v="monte">Separar num novo monte</button><button data-fechar>Cancelar</button></div>
 `)}
function separarItem(f,it,n,modo){const cp=()=>{const c=JSON.parse(JSON.stringify(it));c.id=uid();c.eq=false;return c};
 n=clamp(Math.round(n)||1,1,it.q);const idx=f.inv.indexOf(it);
 if(modo=='monte'){n=Math.min(n,it.q-1);if(n<1)return false;const c=cp();c.q=n;it.q-=n;f.inv.splice(idx+1,0,c);return n}
 const novos=[];for(let x=0;x<n;x++){const c=cp();c.q=1;novos.push(c)}
 if(n>=it.q){it.q=1;novos.pop()}else it.q-=n;
 f.inv.splice(idx+1,0,...novos);return n}
function sellModal(f,it){modal(`<div class="topo"><h2>Vender ${esc(it.n)}</h2><button data-fechar>✕</button></div>
 <div class="fgrid">${campo('s-q','Quantidade (máx. '+it.q+')',1,'number',`min="1" max="${it.q}"`)}${campo('s-pct','% do preço de tabela',50,'number','min="0" step="any"')}</div>
 <p class="dica">Preço de tabela: ${T(it.p)} cada. Você receberá <b id="s-prev"></b>.</p><div class="acoes"><button class="pri" data-a="isellok" data-id="${it.id}">Vender</button><button data-fechar>Cancelar</button></div>`);sellPrev(it)}
const sellVal=it=>Math.round((it.p||0)*clamp(Math.round(num($v('s-q'))),1,it.q)*Math.max(0,num($v('s-pct')))/100*10);
function sellPrev(it){$('s-prev').textContent=T(sellVal(it)/10)}
function novoPModal(t,p){const ed=!!p,V=(k,d='')=>ed&&p[k]!=null?p[k]:d;
 modal(`<div class="topo"><h2>${ed?(t=='pod'?'Editar poder':'Editar magia'):(t=='pod'?'Novo poder':'Nova magia')}</h2><button data-fechar>✕</button></div><div class="fgrid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">
 ${campo('n-n','Nome',V('n'))}${campo('n-c','Custo (PM)',V('c',0),'number','min="0"')}${fld('Execução',`<select id="n-e">${optsOf(Object.entries(EXEC),V('e','action'))}</select>`)}
 ${t=='pod'&&ed?campo('n-s','Classe / raça / categoria',V('s')):''}
 ${campo('n-or','Origem (de onde veio)',V('or'),'text','maxlength="60" placeholder="ex.: 3º nível de Guerreiro, poder Treinamento, raça…"')}
 ${t=='mag'?fld('Espécie',`<select id="n-t">${optsOf(Object.entries(MTIPO),V('t','arc'))}</select>`)+fld('Círculo',`<select id="n-ci">${optsOf([1,2,3,4,5].map(c=>[c,c+'º']),V('ci',1))}</select>`)+fld('Alcance',`<select id="n-al">${optsOf(Object.entries(ALC),V('al','short'))}</select>`)+campo('n-av','Alvo / área',V('av'))+fld('Duração',`<select id="n-du">${optsOf(Object.entries(DUR),V('du','inst'))}</select>`)+campo('n-rs','Resistência',V('rs'))+campo('n-dm','Dano (ex.: 2d6)',ed?(p.dm||[]).join(' + '):''):''}</div>
 <label class="fld" style="margin-top:10px">Descrição<textarea id="n-d">${esc(V('d'))}</textarea></label>${gcEditHTML(cur(),ed?p.gc:[])}${t=='pod'&&ed?`<div class="row" style="margin-top:8px"><button data-a="pdcfg" data-pid="${p.id}" title="Dano base, escala, resistência e opções do botão 💥 Usar">💥 Configurar dano automático${p.dn?' ✓':''}</button></div>`:''}<div class="acoes">${ed?`<button class="pri" data-a="pupd" data-id="${t}" data-pid="${p.id}">Salvar</button>`:`<button class="pri" data-a="psave" data-id="${t}">Adicionar</button>`}<button data-fechar>Cancelar</button></div>`)}
function skModal(){modal(`<div class="topo"><h2>Nova perícia</h2><button data-fechar>✕</button></div><div class="fgrid">${campo('k-n','Nome','')}${fld('Atributo',`<select id="k-at">${optsOf(ATR.map(a=>[a[0],a[1]]),'int')}</select>`)}</div><div class="acoes"><button class="pri" data-a="sksave">Adicionar</button><button data-fechar>Cancelar</button></div>`)}

/* ----- cliques ----- */
document.addEventListener('click',e=>{if(e.target.closest('[data-pa]'))return;const el=e.target.closest('[data-a]');if(!el||!el.closest('#v-fichas,#modal'))return;
 const a=el.dataset.a,id=el.dataset.id,v=el.dataset.v,f=cur();const D=f?derive(f):null;
 switch(a){
 case 'sel':FX.ativa=id;if(innerWidth<=900)ladoLig(false);save();renderFichas();break;
 case 'nova':UI.tab='main';novaFicha();setTimeout(()=>document.querySelector('[data-p="nome"]')?.select(),50);break;
 case 'imp':$('impf').click();break;
 case 'dup':{const c=JSON.parse(JSON.stringify(f));delete c.vinc;c.id=uid();c.nome=(f.nome||'Ficha')+' (cópia)';novaFicha(c);break}
 case 'exp':download(f.nome,f);break;
 case 'expall':download('fichas-guia-de-arton',{fichas:FX.fichas.filter(x=>!ehNuvem(x)),pastas:FX.pastas});break;
 case 'del':if(ehNuvem(f)){nvExcluir(f.id);break}if(confirm(`Excluir a ficha "${f.nome}"? Isso não pode ser desfeito (exporte antes se precisar).`)){FX.fichas=FX.fichas.filter(x=>x!=f);FX.ativa=FX.fichas[0]?.id||'';save();renderFichas()}break;
 case 'tab':UI.tab=id;renderFichas();break;
 case 'divadd':{const X=UI.divX||(UI.divX={});X[f.id]=(X[f.id]||0)+1;renderFichas();break}
 case 'divdel':{const tk=divToks(f),i=+id;if(i<tk.length){tk.splice(i,1);f.div=tk.join(', ');save()}else if(UI.divX&&UI.divX[f.id])UI.divX[f.id]--;renderFichas();break}
 case 'oadd':origensDe(f);f.oris.push('');save();renderFichas();document.querySelector(`#fx [data-p="oris.${f.oris.length-1}"]`)?.focus();break;
 case 'odel':origensDe(f);if(+id<0)f.origem=f.oris.shift()||'';else f.oris.splice(+id,1);hbAuto(f);save();renderFichas();break;
 case 'cadd':if(D.nivel<20){f.classes.push({n:'',niv:1,pv:0,pm:0});save();renderFichas()}break;
 case 'cdel':f.classes.splice(+id,1);hbAuto(f);save();renderFichas();break;
 case 'clv':{const c=f.classes[+id],n=c.niv+ +v;if(n>=1&&D.nivel+ +v<=20){c.niv=n;hbAuto(f);save();renderFichas()}break}
 case 'racial':{const r=CAT().rac.find(r=>norm(r.n)==norm(racaBase(f.raca)));if(r){ATR.forEach(([k])=>f.attr[k].r=r.a[k]||0);if(r.tam)f.tam=r.tam;save();renderFichas();toast('Bônus racial aplicado')}break}
 case 'rolla':rmTeste('Teste de '+ATRN[id][1],D.atr[id]);break;
 case 'rolls':rmTeste(skillList(f).find(s=>s.k==id).l,D.sk[id].tot);break;
 case 'atq':rmAtacar(f,D,id);break;
 case 'dano':rmDano(f,D,id,false);break;
 case 'crit':rmDano(f,D,id,true);break;
 case 'rollclr':ROLLS.length=0;$('rolls').innerHTML=rollsHTML();break;
 case 'hit':{const o=f[id],bruto=Math.abs(num($v('q-'+id)));if(!bruto)break;const usaRD=id=='pv'&&$('q-rd')&&$('q-rd').checked,r0=usaRD?Math.max(0,bruto-D.rd):bruto;UI.rdOn=!!usaRD;if(!r0){toast(`RD ${D.rd} absorveu todo o dano (${bruto})`);break}let r=r0;const t=Math.min(o.t,r);o.t-=t;r-=t;o.v-=r;o.v=Math.max(o.v,id=='pv'?-Math.floor(D.pvMax/2):0);save();renderFichas();toast(`${id.toUpperCase()} −${r0}`+(usaRD?` (${bruto} − RD ${D.rd})`:''));break}
 case 'heal':{const o=f[id],r0=Math.abs(num($v('q-'+id)));if(!r0)break;o.v=Math.min(Math.max(o.v,0)+r0,id=='pv'?D.pvMax:D.pmMax);save();renderFichas();toast(`${id.toUpperCase()} +${r0}`);break}
 case 'descanso':{delete f.pexdia;const B=typeof BRD=='object'?BRD.descanso(f,num(id),D):{m:num(id),pm:0},m=B.m;
  const q=m>=999?1e9:Math.floor(D.nivel*m),qm=q+B.pm,C=typeof CONS=='object'?CONS.descanso(f,D.nivel):{pv:0,pm:0,n:[]};   /* pratos “próximo sono” (+1 PV/PM por nível) */
  f.pv.v=Math.min(Math.max(f.pv.v,0)+q+C.pv,D.pvMax);f.pm.v=Math.min(f.pm.v+qm+C.pm,D.pmMax);save();renderFichas();toast('Descansou'+(C.n.length?CONS.descTxt(C):''));break}
 case 'fav':{f.fav[id]=!f.fav[id];el.classList.toggle('on',f.fav[id]);save();skFilter();break}
 case 'skadd':skModal();break;
 case 'sksave':{const n=$v('k-n').trim();if(!n)break;const k='c_'+uid();f.per[k]={custom:true,n,at0:$v('k-at'),at:$v('k-at'),tr:false,o:0};closeModal();save();renderFichas();break}
 case 'skdel':e.stopPropagation();if(confirm('Remover esta perícia?')){delete f.per[id];save();renderFichas()}break;
 /* inventário */
 case 'iabre':{UI.iopen=UI.iopen||{};if(UI.iopen[id])delete UI.iopen[id];else UI.iopen[id]=1;mantemScroll(()=>renderFichas());break}
 case 'iabretudo':{UI.iopen=UI.iopen||{};f.inv.forEach(i=>UI.iopen[i.id]=1);mantemScroll(()=>renderFichas());break}
 case 'ifechatudo':{UI.iopen={};mantemScroll(()=>renderFichas());break}
 case 'iq':{const it=f.inv.find(i=>i.id==id);if(it.q+ +v<1)return removerItem(f,it);it.q+=+v;save();renderFichas();break}
 case 'ieq':{const it=f.inv.find(i=>i.id==id);it.eq=!it.eq;if(it.eq&&eqUnico(f,it))f.inv.forEach(x=>{if(x!=it&&x.tipo==it.tipo)x.eq=false});
  if(it.eq&&it.tipo=='arma'&&f.inv.filter(x=>x.eq&&x.tipo=='arma').length>2)toast('Atenção: mais de 2 armas empunhadas');save();renderFichas();break}
 case 'icar':{const it=f.inv.find(i=>i.id==id);it.car=!it.car;save();renderFichas();break}
 case 'iedit':itemModal(f,f.inv.find(i=>i.id==id),false);break;
 case 'inew':{const it={id:uid(),k:'manual|'+uid(),n:'Novo item',c:'Manual',tipo:'item',q:1,esp:1,p:null,eq:false,car:true,d:''};f.inv.push(it);save();renderFichas();itemModal(f,it,true);break}
 case 'desedit':desarmModal(f);break;
 case 'dessave':{const g=i=>$(i).value;f.desarm={n:g('m-n').trim()||'Desarmado',dano:g('m-dano').replace(/\s+/g,'').toLowerCase()||'1d3',critA:clamp(Math.round(num(g('m-ca')))||20,2,20),critM:Math.max(2,Math.round(num(g('m-cm')))||2),alc:g('m-alc'),tdano:g('m-td'),atq:g('m-atq'),datr:g('m-datr'),ba:num(g('m-ba')),bd:num(g('m-bd')),d:g('m-d')};closeModal();save();renderFichas();break}
 case 'desreset':delete f.desarm;closeModal();save();renderFichas();break;
 case 'isave':{const it=f.inv.find(i=>i.id==id);lerItemModal(it);closeModal();save();renderFichas();break}
 case 'ientregar':if(typeof entEnviarModal=='function')entEnviarModal(f,f.inv.find(i=>i.id==id));break;
 case 'iemp':{const it=f.inv.find(i=>i.id==id);if(!it)break;if(empilhar(f,it)){save();renderFichas();toast('Empilhado: '+it.q+'× '+it.n)}break}
  case 'isep':{const it=f.inv.find(i=>i.id==id);if(it&&it.q>1)sepModal(it);break}
 case 'isepok':{const it=f.inv.find(i=>i.id==id);if(!it)break;const r=separarItem(f,it,num($v('sp-q')),v);if(r===false){toast('Sobraria nada no item original — use “individuais” ou separe menos unidades');break}closeModal();save();renderFichas();toast('Separado: '+it.n);break}
 case 'isell':sellModal(f,f.inv.find(i=>i.id==id));break;
 case 'isellok':{const it=f.inv.find(i=>i.id==id),q=clamp(Math.round(num($v('s-q'))),1,it.q),val=sellVal(it);f.din=addC(f.din,val);it.q-=q;if(it.q<=0)f.inv.splice(f.inv.indexOf(it),1);closeModal();save();renderFichas();toast(`Vendido: + ${T(val/10)}`);break}
 case 'idel':removerItem(f,f.inv.find(i=>i.id==id));break;
 case 'rec':case 'gas':{const amt=Math.round(num($v('movT'))*10);if(amt<=0)break;if(a=='rec')f.din=addC(f.din,amt);else{const nd=spendC(f.din,amt);if(!nd)return toast('Saldo insuficiente');f.din=nd}save();renderFichas();break}
 case 'mkt':go('mercado');break;
 case 'estorno':if(confirm('Estornar a última compra? Os itens saem do inventário e o valor volta para a bolsa.'))estornar(f);break;
 /* poderes e magias */
 case 'cat':UI.cat=id;UI.mq='';UI.mf={};UI.catpg=0;modal(catHTML());break;
 case 'catpg':{UI.catpg=+id;modal(catHTML());const l=document.querySelector('#modal .mlist');if(l){l.scrollTop=0;l.scrollIntoView({block:'nearest'})}break}
 case 'catadd':{const C=CAT(),src=C[UI.cat=='pod'?'pod':'mag'][+id],lst=UI.cat=='pod'?f.pod:f.mag;if(lst.some(p=>p.n==src.n))break;lst.push({...JSON.parse(JSON.stringify(src)),id:uid()});save();const sc=document.querySelector('#modal .mlist')?.scrollTop||0;renderFichas();modal(catHTML());document.querySelector('#modal .mlist').scrollTop=sc;toast(src.n+' adicionado');break}
 case 'pnew':novoPModal(id);break;
 case 'psave':{const n=$v('n-n').trim();if(!n)break;const b={id:uid(),n,c:Math.max(0,Math.round(num($v('n-c')))),e:$v('n-e'),d:$v('n-d'),f:'Personalizado',gc:lerGC()||[]};{const o=$v('n-or').trim().slice(0,60);if(o)b.or=o}
  if(id=='pod')f.pod.push({...b,t:'custom',s:''});else f.mag.push({...b,t:$v('n-t'),ci:+$v('n-ci'),es:'',al:$v('n-al'),av:$v('n-av'),ar:'',ef:'',du:$v('n-du'),dv:0,ds:'',rs:$v('n-rs'),dm:$v('n-dm').trim()?[$v('n-dm').trim()]:[]});
  closeModal();save();renderFichas();break}
 case 'usarpod':{const p=f.pod.find(x=>x.id==id),g=gastarRec(f,p);if(g!==false){refresh();contAtualiza(f);toast(`${p.n}: ${g}`)}break}
 case 'iusar':{const it=f.inv.find(x=>x.id==id);if(!it)break;const g=gastarRec(f,it);if(g!==false){refresh();contAtualiza(f);toast(`${it.n}: ${g}`)}break}
 case 'pdano':{const p=f.pod.find(x=>x.id==id);if(p)pdAbrir(f,p);break}                /* poder com dano: janela de opções (js/fichas/poder-dano.js) */
 case 'pdcfg':{const p=f.pod.find(x=>x.id==el.dataset.pid);if(p)pdCfg(f,p);break}
 case 'usarmag':{const p=f.mag.find(x=>x.id==id);if(p)mjLancar(f,p);break}   /* janela de aprimoramentos/PM/bônus (js/fichas/magia-janela.js) */
 case 'magdel':{const k=f.mag.findIndex(x=>x.id==id);if(k<0)break;const p=f.mag[k];f.mag.splice(k,1);save();renderFichas();toast('Magia removida: '+p.n,()=>{f.mag.splice(Math.min(k,f.mag.length),0,p);save();renderFichas()});break}
 case 'poddel':{const k=f.pod.findIndex(x=>x.id==id);if(k<0)break;const p=f.pod[k];if(p.gr){toast('Poder concedido por automação ('+(p.or||'efeito')+'). Para tirá-lo, remova o efeito na aba Automação.');break}if(p.auto){(f.hbOff=f.hbOff||[]).push(hbKey(p))}f.pod.splice(k,1);if(typeof chLimpa=='function')chLimpa(f);save();renderFichas();toast('Poder removido: '+p.n,()=>{const off=f.hbOff||[],q=off.indexOf(hbKey(p));if(q>=0)off.splice(q,1);f.pod.splice(Math.min(k,f.pod.length),0,p);save();renderFichas()});break}
 case 'pedit':{const L=el.dataset.id=='mag'?f.mag:f.pod,p=L.find(x=>x.id==el.dataset.pid);if(p)novoPModal(el.dataset.id,p);break}
 case 'pupd':{const L=id=='mag'?f.mag:f.pod,p=L.find(x=>x.id==el.dataset.pid);if(!p)break;const n=$v('n-n').trim();if(!n)break;
  p.n=n;p.c=Math.max(0,Math.round(num($v('n-c'))));p.e=$v('n-e');p.d=$v('n-d');delete p.auto;{const gc=lerGC();if(gc)p.gc=gc}{const o=$v('n-or').trim().slice(0,60);if(o)p.or=o;else delete p.or}
  if(id=='pod'){p.s=$v('n-s').trim()}else{p.t=$v('n-t');p.ci=+$v('n-ci');p.al=$v('n-al');p.av=$v('n-av');p.du=$v('n-du');p.rs=$v('n-rs');const dm=$v('n-dm').trim(),ant=(p.dm||[]).join(' + ');if(dm!=ant)p.dm=dm?dm.split('+').map(x=>x.trim()).filter(Boolean):[]}
  closeModal();save();renderFichas();toast('Alterações salvas');break}
 case 'chrem':{const p=f.pod.find(x=>x.id==id);if(!p)break;const snap=f.pod.slice(),hb=(f.hbOff||[]).slice();
  f.pod=f.pod.filter(x=>x!=p);if(p.auto)(f.hbOff=f.hbOff||[]).push(hbKey(p));chLimpa(f);const dep=snap.length-1-f.pod.length;
  save();renderFichas();toast('Escolha removida: '+p.n+(dep?` (+${dep} dependente${dep>1?'s':''})`:''),()=>{f.pod=snap;f.hbOff=hb;save();renderFichas()});break}
 case 'chabrir':modal(chModal(id));break;
 case 'chok':chConfirmar(f,id);break;
 case 'hbsync':{const r=hbSync(f,true);save();renderFichas();toast(r.add||r.rem?`Habilidades sincronizadas: +${r.add}${r.rem?' · '+r.rem+' removida(s)':''}`:'Habilidades já estavam em dia');break}
 case 'efadd':f.ef.push({n:'Novo efeito',alvo:'per',v:1,on:true});save();renderFichas();break;
 case 'efdel':f.ef.splice(+id,1);save();renderFichas();break;
 }});

/* ----- edição de campos (change = ao sair do campo; não recria a tela → Tab preservado) ----- */
document.addEventListener('change',e=>{const el=e.target,d=el.dataset,f=cur();if(!f)return;
 if(el.id=='skf'){UI.sk=el.value;skFilter();return}
 if(el.id=='q-rd'){UI.rdOn=el.checked;return}
 if(d.mf!==undefined){UI.catpg=0;UI.mf[d.mf]=el.type=='checkbox'?el.checked:el.value===''?'':(d.mf=='c'?+el.value:el.value);if(d.mf=='t'&&UI.cat=='pod')UI.mf.s='';const sc=0;modal(catHTML());return}
 if(d.a2=='divsel'){const tk=divToks(f),i=+d.id,X=UI.divX||(UI.divX={});let v=el.value;if(v=='__outra'){v=(prompt('Nome da divindade:')||'').trim();if(!v){renderFichas();return}}
  if(i<tk.length){if(v)tk[i]=v;else tk.splice(i,1)}else if(v){tk.push(v);if(X[f.id])X[f.id]--}
  f.div=[...new Set(tk)].join(', ');save();renderFichas();return}
 if(d.a2=='cls'){const c=f.classes[+d.id],k=CAT().cls.find(k=>k.n==el.value);if(k){c.n=k.n;c.pv=k.pv;c.pm=k.pm}else if(el.value=='__outra'){c.n='Personalizada'}else{c.n='';c.pv=0;c.pm=0}hbAuto(f);save();renderFichas();return}
 if(d.a2=='itipo'){const it=f.inv.find(i=>i.id==d.id);lerItemModal(it);if(it.tipo=='arma'){Object.assign(it,{dano:it.dano||'1d6',critA:it.critA||20,critM:it.critM||2,alc:it.alc||'—',atq:it.atq||'luta',datr:it.datr??'for',ba:it.ba||0,bd:it.bd||0})}itemModal(f,it,false);return}
 if(d.a2=='prof'){const [g,k]=d.id.split('.'),arr=f.prof[g],i=arr.indexOf(k);if(el.checked&&i<0)arr.push(k);if(!el.checked&&i>=0)arr.splice(i,1);save();renderFichas();return}
 if(!d.p)return;
 let v=el.type=='checkbox'?el.checked:el.type=='number'?(el.value===''?0:(d.ty=='int'?Math.max(0,Math.round(num(el.value))):num(el.value))):el.value;
 if(d.p=='aj.manual'&&v){const D0=derive(f);f.pv.max=D0.pvMax;f.pm.max=D0.pmMax}
 setp(f,d.p,v);if(d.p=='raca'||d.p=='origem'||d.p.startsWith('oris.'))hbAuto(f);save();
 if(d.r||/^per\.[^.]+\.tr$/.test(d.p)&&UI.sk=='trein'){renderFichas();return}
 if(/^per\.[^.]+\.tr$/.test(d.p))skFilter();
 refresh()});
document.addEventListener('input',e=>{const el=e.target,d=el.dataset;
 if(el.id=='skq'){UI.q=el.value;skFilter();return}
 if(el.id=='mq'){UI.mq=el.value;UI.catpg=0;const t=document.createElement('div');t.innerHTML=catHTML();const m=$('modal');m.querySelector('.mlist').replaceWith(t.querySelector('.mlist'));m.querySelector('h2 .badge').replaceWith(t.querySelector('h2 .badge'));return}
 if(el.id=='s-q'||el.id=='s-pct'){const f=cur();const it=f&&f.inv.find(i=>$('modal').querySelector('[data-a=isellok]')?.dataset.id==i.id);if(it)sellPrev(it);return}
 if(d.live&&d.p){const f=cur();if(f){setp(f,d.p,el.value);save();if(d.p=='nome'){fbarRender()}}}
 else if(d.p&&el.type=='number'&&el.closest('#fx')){const f=cur();if(f&&!d.r){setp(f,d.p,d.ty=='int'?Math.max(0,Math.round(num(el.value))):num(el.value));save();refresh()}}   // números ao vivo
 else if(d.p=='nome'){const f=cur();if(f){f.nome=el.value;save();fbarRender()}}});

/* ----- importar ----- */
$('impf').onchange=async ev=>{const files=[...ev.target.files];ev.target.value='';if(!files.length)return;
 let n=0,ruins=0;const fv=[];
 for(const file of files){try{const j=JSON.parse(await file.text());
  if(typeof fvEhFoundry=='function'&&fvEhFoundry(j)){const r=fvImportar(j);FX.fichas.push(r.f);FX.ativa=r.f.id;fv.push(r);n++;continue}
  const arr=Array.isArray(j.fichas)?j.fichas:[j];let ok=0;
  const mapa={};(Array.isArray(j.pastas)?j.pastas:[]).forEach(p=>{if(p&&p.id&&typeof p.n=='string')mapa[p.id]={id:uid(),n:p.n,p:p.p||'',o:p.o!==false}});
  Object.values(mapa).forEach(p=>{p.p=mapa[p.p]?mapa[p.p].id:''});FX.pastas.push(...Object.values(mapa));
  arr.forEach(x=>{if(!x||typeof x!='object'||!x.attr)return;x.pasta=mapa[x.pasta]?mapa[x.pasta].id:'';delete x.vinc;x.id=uid();fill(x,blank());FX.fichas.push(x);FX.ativa=x.id;ok++});
  if(!ok)throw 0;n+=ok}catch(e){console.warn('Importar:',file.name,e);ruins++}}
 if(!n)return toast('Arquivo inválido');
 save();renderFichas();toast(n+' ficha'+(n>1?'s':'')+' importada'+(n>1?'s':'')+(ruins?` · ${ruins} arquivo${ruins>1?'s':''} inválido${ruins>1?'s':''}`:''));
 if(fv.length)fvResumo(fv)};

/* arrastar pela alça ⠿ até um item igual para empilhar (mouse e toque) */
document.addEventListener('pointerdown',e=>{const h=e.target.closest&&e.target.closest('[data-arr]');if(!h||e.button>0)return;
 const f=cur(),it=f&&f.inv.find(i=>i.id==h.dataset.arr);if(!it||it.eq)return;e.preventDefault();
 const card=h.closest('.it'),ids=new Set(pilhaIguais(f,it).map(x=>String(x.id)));
 const alvos=[...document.querySelectorAll('.it')].filter(c=>{const b=c.querySelector('[data-a="iabre"]');return b&&ids.has(b.dataset.id)});
 alvos.forEach(c=>c.classList.add('alvo'));card.classList.add('arrastando');let sobre=null;
 const achar=ev=>{const el=document.elementFromPoint(ev.clientX,ev.clientY),c=el&&el.closest('.it');return alvos.includes(c)?c:null};
 const mover=ev=>{if(ev.pointerId!=e.pointerId)return;const c=achar(ev);if(sobre&&sobre!=c)sobre.classList.remove('sobre');sobre=c;if(c)c.classList.add('sobre');
  if(ev.clientY<60)scrollBy(0,-12);else if(ev.clientY>innerHeight-60)scrollBy(0,12)};
 const fim=ev=>{if(ev.pointerId!=e.pointerId)return;removeEventListener('pointermove',mover);removeEventListener('pointerup',fim);removeEventListener('pointercancel',fim);
  alvos.forEach(c=>c.classList.remove('alvo','sobre'));card.classList.remove('arrastando');
  const c=ev.type=='pointerup'&&achar(ev);if(!c)return;
  const d=f.inv.find(i=>String(i.id)==c.querySelector('[data-a="iabre"]').dataset.id),idx=f.inv.indexOf(it);if(!d||idx<0)return;
  const q=it.q;d.q+=q;f.inv.splice(idx,1);save();renderFichas();
  toast('Empilhado: '+d.q+'× '+d.n,()=>{d.q-=q;f.inv.splice(idx,0,it);save();renderFichas()})};
 addEventListener('pointermove',mover);addEventListener('pointerup',fim);addEventListener('pointercancel',fim)});
