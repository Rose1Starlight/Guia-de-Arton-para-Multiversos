/* =====================================================================
   PODERES QUE CAUSAM DANO — automação (js/fichas/poder-dano.js, css/poder-dano.css)

   Poderes com dano (Raio Arcano, Sopro do Mar, Armadilha: Espinhos…) ganham o botão “💥 Usar” (ficha e mini-ficha do VTT).
   Ele abre uma janela parecida com a de lançar magia, onde dá para:
   • ligar OPÇÕES do poder (cada uma com custo em PM, dado extra, troca de dado/tipo de dano e uma nota de efeito);
   • ajustar o círculo máximo (ou os passos de escala), PM, bônus de dano e de CD, nº de alvos e o tipo de dano;
   • 🎯 rolar o valor máximo, ➕ somar macros e escrever uma observação.
   O custo (PM + contadores) é descontado antes (temporários primeiro, tudo ou nada) e o dano vai para o chat/mesa.

   DADOS — p.dn (opcional, em qualquer poder; vai no Exportar/Importar e na sincronização):
     d      dano base            '1d8' · '2d6+@car'
     tp     tipo de dano         'essencia' · 'fogo' …
     esc    escala               '' · 'circ' (+ed por círculo acima do 1º) · 'meio' (+ed por ½ nível) · 'nivel' (+ed por nível)
     ed     dado de cada passo   '1d8'
     rs     texto de resistência 'Reflexos (CD atributo-chave) reduz à metade'
     metade mostra o dano pela metade de quem passa no teste
     op     opções próprias [{n, pm, add, dado, faces, tipo, nota, def, grp}]
              pm    custo extra em PM (negativo reduz)      add    dado/bônus somado ('+1d6', '+@tormenta')
              dado  dados extras do dado base (+1 dado)     faces  troca as faces dos dados (12 → d12)
              tipo  troca o tipo de dano                    grp    opções do mesmo grupo não ligam juntas
              def   já vem ligada                           nota   texto que vai no detalhe da rolagem
     pre    nome-chave do preset a que o poder pertence (guarda as opções automáticas)
   Sem p.dn, o poder usa um PRESET pelo nome (PD_PRE) ou o dano é lido da descrição (pdAuto).

   OPÇÕES AUTOMÁTICAS (PD_MODS): se a ficha tem os poderes que mexem no Raio Arcano (Raio Poderoso, Raio Elemental,
   Raio Psíquico, Raio Dividido, Lâmina Arcana, Supremacia Elemental + Herança Superior), cada um aparece como opção.

   Variáveis nas fórmulas: @for…@car, @nivel, @meio, @chave (atributo-chave das magias), @tormenta (poderes da Tormenta).
   ===================================================================== */
const PD={f:null,p:null,dn:null,ops:[],sel:{},ml:[],depois:null};
const PD_TIPOS=[['','(do poder)'],['essencia','essência'],['acido','ácido'],['eletricidade','eletricidade'],['fogo','fogo'],['frio','frio'],['luz','luz'],['trevas','trevas'],['psiquico','psíquico'],['corte','corte'],['impacto','impacto'],['perfuracao','perfuração'],['veneno','veneno']];
const PD_ESC=[['','sem escala'],['circ','+ dado por círculo acima do 1º'],['meio','+ dado a cada 2 níveis (½ nível)'],['nivel','+ dado por nível']];
const pdTipoRot=t=>{const x=PD_TIPOS.find(a=>a[0]==t);return x&&x[0]?x[1]:(typeof tdLabel=='function'?tdLabel(t):t)||''};
const PD_ELEM={acido:'vulnerável por 1 rodada',eletricidade:'ofuscado por 1 rodada',fogo:'em chamas',frio:'lento por 1 rodada',trevas:'não pode curar PV por 1 rodada'};

/* ---------- presets (por nome do poder, sem acento e em minúsculas) ---------- */
const PD_PRE={
 'raio arcano':{d:'1d8',tp:'essencia',esc:'circ',ed:'1d8',rs:'Reflexos (CD atributo-chave) reduz à metade',metade:true},
 /* Paladino */
 'cura pelas maos':{d:'1d8+1',pm:1,cura:true,tp:'',esc:'',ed:''},
 'aura ardente':{d:'5+@car',tp:'luz',cura:false,esc:'',ed:''},
 'aura de cura':{d:'5+@car',cura:true,tp:'',esc:'',ed:''},
 'conviccao heroica':{d:'50',pm:5,cura:true,tp:'',esc:'',ed:''},
 'guardiao celestial':{d:'4d8+@car',tp:'luz',pm:2,esc:'',ed:''},
 /* Cavaleiro (un = o que é recuperado, quando não é PV) */
 'armadura da honra':{d:'@nivel+@car',cura:true,un:'PV temporários',tp:'',esc:'',ed:''},
 'estandarte':{d:'@car',cura:true,un:'PM temporários',tp:'',esc:'',ed:''},
 'paixao: honra':{d:'4d12',cura:true,un:'PV',paixao:12,tp:'',esc:'',ed:'',rs:'só se passar no teste de Carisma da Paixão'},
 'paixao: amor':{d:'4d4',cura:true,un:'PM',paixao:4,tp:'',esc:'',ed:'',rs:'só se passar no teste de Carisma da Paixão'},
 /* Santo */
 'santo curandeiro':{d:'2d8',pm:1,cura:true,tp:'',esc:'',ed:''},
 'pira santa':{d:'2d8',pm:1,tp:'luz',esc:'',ed:'',rs:'Fortitude (CD Car) reduz à metade',metade:true}
};
/* opções que vêm de OUTROS poderes da ficha (aparecem sozinhas quando a ficha tem o poder em `de`) */
const PD_MODS={
 'raio arcano':[
  {id:'rp',de:'Raio Poderoso',n:'Raio Poderoso',perm:true,faces:12,nota:'alcance médio'},
  {id:'re',de:'Raio Elemental',n:'Raio Elemental',pm:1,tipos:Object.keys(PD_ELEM),grp:'tp',notaTipo:PD_ELEM,nota:'se falhar em Reflexos sofre a condição do tipo'},
  {id:'rps',de:'Raio Psíquico',n:'Raio Psíquico',pm:1,tipo:'psiquico',grp:'tp',add:'@tormenta',nota:'soma 1 por poder da Tormenta · se falhar na resistência, fica frustrado'},
  {id:'rd',de:'Raio Dividido',n:'Raio Dividido',alvos:'chave',nota:'ação completa · afeta alvos = atributo-chave'},
  {id:'la',de:'Lâmina Arcana',n:'Lâmina Arcana',nota:'corpo a corpo: Misticismo oposto à Defesa; se acertar, causa o dano do Raio'},
  {id:'hs',de:'Herança Superior',req:'Supremacia Elemental',n:'Herança Superior (Supremacia Elemental)',perm:true,dado:1,nota:'+1 dado de dano'}
 ]
};

/* ---------- ler o poder: p.dn → preset → descrição ---------- */
const PD_AUTO=new Map();
function pdAuto(p){const t=String(p&&p.d||'');if(!t)return null;if(PD_AUTO.has(t))return PD_AUTO.get(t);
 const ativo=/^(action|move|full|free|reaction|special|hour)$/.test(p.e||''),teste=/teste de (reflexos|fortitude|vontade)/i;let r=null;
 if(!/capangas?/i.test(t)){                                                           // invocações: o dano é da criatura, não do poder
  const re=/(\d+d\d+(?:\s*[+\-−–]\s*\d+)?)\s+(?:pontos?\s+de\s+)?dano(?:\s+(?:de\s+|do tipo\s+)?(\p{L}+))?/giu;let m;
  while((m=re.exec(t))){if(/[+\-−–]\s*$/.test(t.slice(0,m.index)))continue;          // “+1d6 de dano” é bônus de ataque, não dano próprio
   if(!ativo&&(p.e=='passive'||!teste.test(t)))continue;
   const tp=norm(m[2]||''),par=[...t.matchAll(/\(([^)]*)\)/g)].map(x=>x[1]).find(x=>/\b(reflexos|fortitude|fort|vontade)\b/i.test(x)&&/metade/i.test(x)),
    s0=par||(t.match(/[^.]*teste de (?:reflexos|fortitude|vontade)[^.]*\.?/i)||[''])[0].trim().slice(0,140),s=/metade|reduz/i.test(s0)?s0:'',
    sc=t.match(/aumenta em \+?(\d+d\d+) para cada círculo de magia acima do 1º/i);
   r={d:m[1].replace(/\s+/g,'').replace(/[−–]/g,'-'),tp:PD_TIPOS.some(a=>a[0]&&a[0]==tp)?tp:'',esc:sc?'circ':'',ed:sc?sc[1]:'',rs:s,metade:/metade/i.test(s),auto:true};break}}
 PD_AUTO.set(t,r);return r}
const pdDuelo=f=>2+Math.max(0,Math.floor((paNivel(f,'cavaleiro')-2)/5));
const pdPaixao=(f,dn)=>dn&&dn.paixao?{...dn,d:2*pdDuelo(f)+'d'+dn.paixao}:dn;
function pdConf(p){if(!p)return null;if(p.dn&&typeof p.dn=='object')return p.dn;const k=norm(p.n||''),pr=PD_PRE[k];if(pr)return {...pr,pre:k};const a=pdAuto(p);return a?{...a}:null}
const pdTem=p=>!!pdConf(p);

/* ---------- variáveis e dados ---------- */
const pdTormenta=f=>(f.pod||[]).filter(p=>norm(p.s||'')=='tormenta').length;
const pdChave=(f,D)=>num(D.atr[(f.aj&&f.aj.cdAtr)||'int']);
function pdVars(s,f,D){return String(s??'').replace(/@(tormenta|chave|nivel|meio)\b/gi,(m,k)=>{k=k.toLowerCase();
 return String(k=='tormenta'?pdTormenta(f):k=='chave'?pdChave(f,D):k=='nivel'?D.nivel:D.meio)})}
const pdFaces=(ex,fc)=>fc?String(ex||'').replace(/(\d*)d(\d+)/gi,(m,n)=>(n||'')+'d'+fc):String(ex||'');
const pdPassoPad=(dn,D)=>dn.esc=='circ'?circMax(D.nivel):dn.esc=='meio'?D.meio:dn.esc=='nivel'?D.nivel:0;

/* opções ativas na janela: automáticas (de outros poderes) + as do próprio poder */
function pdOps(f,p,dn){const tem=n=>(f.pod||[]).some(x=>norm(x.n)==norm(n)),ops=[];
 (PD_MODS[dn.pre||norm(p.n||'')]||[]).forEach(m=>{if(!tem(m.de)||(m.req&&!tem(m.req)))return;
  ops.push({...m,k:'p:'+m.id,sup:m.id=='re'&&tem('Supremacia Elemental')})});
 if(/^canalizar energia/.test(norm(p.n||''))&&(f.inv||[]).some(i=>/^f[eé]rula/i.test(i.n)))ops.push({k:'i:ferula',n:'Férula',add:'+1d6',def:true});
 (dn.op||[]).forEach((o,i)=>{if(o&&(o.n||o.pm||o.add||o.dado||o.faces||o.tipo))ops.push({...o,k:'u:'+i})});
 if(norm(p.n||'')=='cura pelas maos'&&!p.dn){const comp=tem('Virtude Paladinesca: Compaixão'),dd=comp?'2d6+1':'1d8+1',max=Math.floor((paNivel(f,'paladino')-2)/4);
  for(let k=1;k<=max;k++)ops.push({k:'cm:'+k,n:`+${k} PM: +${k}× ${dd}`,pm:k,add:Array(k).fill(dd).join('+'),grp:'cm'});
  if(tem('Virtude Paladinesca: Caridade'))ops.push({k:'cm:car',n:'Caridade (alvo é um aliado)',pm:-1})}
 /* Santo: 2d8 por PM gasto, até o limite do Carisma */
 if(['santo curandeiro','pira santa'].includes(norm(p.n||''))&&!p.dn){const max=num(derive(f).atr.car);
  for(let k=1;k<max;k++)ops.push({k:'st:'+k,n:`+${k} PM: +${2*k}d8`,pm:k,add:2*k+'d8',grp:'st'})}
 return ops}
const pdPm=o=>{const s=PD.sel[o.k];return o.sup&&s&&s.tipo&&s.tipo==PD.p.pdLin?0:num(o.pm)};

/* ---------- abrir ---------- */
function pdAbrir(f,p,depois){if(!f||!p)return;let dn=pdPaixao(f,pdConf(p));if(!dn)return;
 if(dn.pre=='cura pelas maos'&&(f.pod||[]).some(x=>x.n=='Virtude Paladinesca: Compaixão'&&x.on!==false))dn={...dn,d:'2d6+1'};
 if(typeof RMOD!='undefined'&&!RMOD.on&&!dn.pm)return pdDireto(f,p,dn,depois);
 PD.f=f;PD.p=p;PD.dn=dn;PD.depois=depois||null;PD.ops=pdOps(f,p,dn);PD.sel={};
 PD.ops.forEach(o=>{PD.sel[o.k]={on:!!(o.perm||o.def),tipo:o.tipos?o.tipos[0]:''}});
 let ml=[];try{ml=rmMacroLista(f,{dano:true,semCusto:false})}catch(e){}PD.ml=ml;
 const d=pdDlg();{const t=document.getElementById('toast');if(t&&d.contains(t))document.body.append(t)}
 d.innerHTML=pdHTML();pdPrev();if(!d.open)d.showModal()}
/* janela de modificadores desligada: gasta o custo base e rola o dano base */
function pdDireto(f,p,dn,depois){const g=gastarRec(f,p);if(g===false)return;recAtualiza(f);
 let D;try{D=derive(f)}catch(e){return}
 const dice=[];let flat=0;const add=(ex,m)=>{const e=dparse(pdVars(ex,f,D),D);e.dice.forEach(x=>dice.push({...x,n:x.n*m,m:false}));flat+=e.flat*m};
 add(dn.d,1);const st=pdPassoPad(dn,D),pas=dn.esc=='circ'?Math.max(0,st-1):st;if(pas&&dn.ed)add(dn.ed,pas);
 const r=rdice(dice,flat,1,false);logRoll('Poder: '+p.n,`${g} · CD ${D.cd+(typeof PEXT=='object'?PEXT.cdExtra(f,D):0)}`,r.det+(dn.tp?' '+pdTipoRot(dn.tp):''),r.tot);
 if(depois)depois()}

function pdDlg(){let d=document.getElementById('poddano');if(d)return d;
 d=document.createElement('dialog');d.id='poddano';document.body.append(d);
 d.addEventListener('click',e=>{const b=e.target.closest('[data-pd]');if(!b)return;const a=b.dataset.pd;
  if(a=='ok')return pdOk();
  if(a=='cfg'){const f=PD.f,p=PD.p;pdFecha();if(f&&p)pdCfg(f,p,PD.depois);return}
  if(a=='chip'){const t=document.getElementById('pd-d');if(t){t.value=(t.value||'')+b.dataset.v;pdPrev()}return}
  if(a=='chipx'){const t=document.getElementById('pd-d');if(t){t.value='';pdPrev()}}});
 const live=e=>{const el=e.target;
  if(el.dataset&&el.dataset.pdk){const k=el.dataset.pdk,o=PD.ops.find(x=>x.k==k),s=PD.sel[k];if(!o||!s)return;s.on=el.checked;
   if(el.checked&&o.grp)PD.ops.forEach(x=>{if(x.k!=k&&x.grp==o.grp&&PD.sel[x.k].on){PD.sel[x.k].on=false;const c=d.querySelector('[data-pdk="'+x.k+'"]');if(c){c.checked=false;c.closest('.mjap').classList.remove('on')}}});
   el.closest('.mjap').classList.toggle('on',el.checked);pdPrev();return}
  if(el.dataset&&el.dataset.pdt){const s=PD.sel[el.dataset.pdt];if(s){s.tipo=el.value;pdPrev()}return}
  if(el.id=='pd-lin'){PD.p.pdLin=el.value;pdPrev();return}
  if(el.closest&&el.closest('#poddano')&&(el.id&&el.id.startsWith('pd-')||el.dataset.rml!==undefined))pdPrev()};
 d.addEventListener('input',live);d.addEventListener('change',live);
 d.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.tagName=='INPUT'&&e.target.type!='checkbox'){e.preventDefault();pdOk()}});
 return d}
function pdFecha(){const d=document.getElementById('poddano');if(d&&d.open)d.close()}

/* ---------- formulário ---------- */
function pdOpHTML(o){const s=PD.sel[o.k],pm=num(o.pm),tag=[];
 if(o.sup)tag.push('<small>sem PM no tipo da linhagem</small>');
 const info=[o.faces?'dados d'+o.faces:'',o.dado?'+'+o.dado+' dado':'',o.add?'+ '+o.add.replace(/^\+/,''):'',o.cd?'CD +'+o.cd:'',o.tipo?pdTipoRot(o.tipo):'',o.nota||''].filter(Boolean).join(' · ');
 return `<label class="mjap pdop${s.on?' on':''}"><input type="checkbox" data-pdk="${esc(o.k)}" ${s.on?'checked':''} aria-label="${esc(o.n||'Opção')}">
  <div class="mjapt">${pm?`<b class="pc">${pm>0?'+':'−'}${Math.abs(pm)} PM</b> `:''}<b>${esc(o.n||'Opção')}</b>${o.perm?' <i class="ptag">poder da ficha</i>':''}
  ${o.tipos?` <select data-pdt="${esc(o.k)}" aria-label="Tipo de dano">${o.tipos.map(t=>`<option value="${t}"${s.tipo==t?' selected':''}>${esc(pdTipoRot(t))}</option>`).join('')}</select>`:''}
  ${o.sup?` <select id="pd-lin" aria-label="Tipo da sua linhagem"><option value="">linhagem…</option>${o.tipos.map(t=>`<option value="${t}"${PD.p.pdLin==t?' selected':''}>${esc(pdTipoRot(t))}</option>`).join('')}</select>`:''}
  ${info?`<div class="pdinfo">${esc(info)}</div>`:''}</div></label>`}
function pdHTML(){const f=PD.f,p=PD.p,dn=PD.dn,D=derive(f),pad=pdPassoPad(dn,D);
 const rot=dn.esc=='circ'?'Círculo máximo que você lança (o dano cresce a cada círculo acima do 1º)':dn.esc=='meio'?'Passos de escala (½ nível)':'Passos de escala (nível)';
 const meta=[p.s,EXEC[p.e]||'',dn.rs&&'Resist.: '+dn.rs].filter(Boolean).join(' · ');
 const chips=['+1','+2','+5','−1','−2','+1d4','+1d6'];
 return `<div class="topo"><h2>💥 ${esc(p.n)}</h2><button data-fechar aria-label="Fechar">✕</button></div>
 <p class="rmbase">${esc(meta)}${dn.d?` · Dano base: <code>${esc(dn.d)}${dn.tp?' '+esc(pdTipoRot(dn.tp)):''}</code>`:''}${dn.esc&&dn.ed?` · <code>+${esc(dn.ed)}</code> por passo`:''}${dn.auto?' <i class="ptag" title="Lido da descrição — confira o texto e ajuste em Configurar">dano lido da descrição</i>':''}</p>
 ${dn.esc?`<label class="fld">${rot}<input id="pd-n" type="number" min="${dn.esc=='circ'?1:0}" step="1" value="${pad}"></label>`:''}
 ${PD.ops.length?`<div class="mjsec">Opções <small>(marque as que quer usar agora)</small></div><div class="mjaps">${PD.ops.map(pdOpHTML).join('')}</div>`:''}
 <div class="mjsec">Custo em PM</div>
 <div class="rmpool"><label>Ajuste de PM (número ou @atributo, negativo reduz)<input id="pd-aj" type="text" inputmode="numeric" autocomplete="off" placeholder="ex.: −1, +2, +@int" data-rml></label></div>
 <div class="mjsec">Dano e CD</div>
 <label class="fld">Tipo de dano<select id="pd-tp">${PD_TIPOS.map(([v,l])=>`<option value="${v}">${esc(v?l:'(automático)')}</option>`).join('')}</select></label>
 <label class="fld">Bônus / penalidade no dano (número, dado ou @atributo)<input id="pd-d" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ex.: +2, −1, +1d6, +@int" data-rml></label>
 <div class="rmchips">${chips.map(c=>`<button data-pd="chip" data-v="${c}">${c}</button>`).join('')}<button data-pd="chipx">limpar</button></div>
 <label class="fld">Bônus / penalidade na CD<input id="pd-cd" type="text" inputmode="numeric" autocomplete="off" placeholder="ex.: +1, −2, +@int" data-rml></label>
 <label class="fld">Número de alvos <small>(vazio = automático)</small><input id="pd-al" type="number" min="1" step="1" placeholder="1"></label>
 <label class="rmck"><input type="checkbox" id="pd-sep"> Rolar o dano separado para cada alvo</label>
 <label class="rmck"><input type="checkbox" id="pd-mx"> 🎯 Rolar o valor máximo possível (todos os dados no máximo)</label>
 <label class="rmck"><input type="checkbox" id="pd-rd" checked> Rolar o dano ao usar</label>
 ${typeof rmMacHTML=='function'?rmMacHTML(f,PD.ml):''}
 <label class="fld">Observação (opcional — aparece no detalhe da rolagem)<input id="pd-o" type="text" autocomplete="off" placeholder="ex.: em área, a pedido do mestre"></label>
 ${dn.alq?'<label class="rmck"><input type="checkbox" id="pd-gasta" checked> Gastar 1 unidade do inventário</label>':''}
 <div class="rmprev" id="pd-p"></div>
 <div class="acoes"><button class="pri" data-pd="ok" id="pd-ok">💥 Usar</button>${dn.alq||dn.item?'':'<button data-pd="cfg" title="Dano base, escala, resistência e opções deste poder">⚙️ Configurar dano</button>'}<button data-fechar>Cancelar</button></div>`}

/* ---------- leitura + modelo ---------- */
function pdLe(){const v=id=>{const e=document.getElementById(id);return e?e.value:''},q=id=>{const e=document.getElementById(id);return !!(e&&e.checked)};
 const d=rmNorm(v('pd-d'));if(!d.ok)return {err:'⚠️ Bônus de dano: use número ou dado, ex.: +2, −1, +1d6'};
 const ms=PD.ml.filter(x=>{const i=document.querySelector('#poddano [data-rmmac="'+x.m.id+'"]');return i&&i.checked});
 const extra=rmNorm(d.v+ms.map(x=>x.b).join(''));if(!extra.ok)return {err:'⚠️ Não consegui somar as macros marcadas'};
 const n=Math.round(num(v('pd-n')));
 return {aj:mjInt(v('pd-aj')),cd:mjInt(v('pd-cd')),n:Math.max(PD.dn.esc=='circ'?1:0,n),tipo:v('pd-tp'),alvos:Math.max(0,Math.round(num(v('pd-al')))),
  ms,extra:extra.v||'',max:q('pd-mx'),sep:q('pd-sep'),rolar:q('pd-rd'),obs:v('pd-o').trim()}}
/* itens alquímicos: CD = 10 + metade do nível + atributo do texto de resistência (Granadeiro: Int no lugar de Des) */
function pdCdAtr(f,dn){const m=String(dn.rs||'').match(/CD (Destreza|Sabedoria|Carisma|Inteligência|Força|Constituição)/i);if(!m)return '';
 const k={destreza:'des',sabedoria:'sab',carisma:'car',inteligencia:'int',forca:'for',constituicao:'con'}[norm(m[1])];
 return k=='des'&&(f.pod||[]).some(p=>p.n=='Granadeiro'&&p.on!==false)?'int':k}
function pdModelo(L){const f=PD.f,p=PD.p,dn=PD.dn,D=derive(f),S=PD.sel,at=PD.ops.filter(o=>S[o.k]&&S[o.k].on);
 let faces=0;at.forEach(o=>{if(o.faces)faces=Math.max(faces,+o.faces||0)});
 let tp=L.tipo||'';if(!tp)at.forEach(o=>{const t=o.tipos?S[o.k].tipo:o.tipo;if(t)tp=t});if(!tp)tp=dn.tp||'';
 const dice=[];let flat=0;const add=(ex,m)=>{const e=dparse(pdVars(ex,f,D),D);e.dice.forEach(x=>dice.push({...x,n:x.n*m,m:false}));flat+=e.flat*m};
 const bx=pdFaces(dn.d,faces);if(bx)add(bx,1);
 const passos=dn.esc?Math.max(0,dn.esc=='circ'?L.n-1:L.n):0;if(passos&&dn.ed)add(pdFaces(dn.ed,faces),passos);
 at.forEach(o=>{if(o.dado){const m=String(bx).match(/(\d*)d(\d+)/i);if(m)add('1d'+m[2],+o.dado||1)}if(o.add)add(o.add,1)});
 if(L.extra)add(L.extra,1);
 const rows=[{l:'Custo base',v:pmDe(p)||num(dn.pm)}];at.forEach(o=>{const v=pdPm(o);if(v)rows.push({l:o.n||'Opção',v})});if(L.aj)rows.push({l:'Ajuste de PM',v:L.aj});
 const fin=Math.max(0,rows.reduce((a,r)=>a+r.v,0)),mc=L.ms.map(x=>x.m);
 const pmMac=mc.reduce((a,m)=>a+Math.max(0,Math.round(num(m.cpm))),0),pvMac=mc.reduce((a,m)=>a+Math.max(0,Math.round(num(m.cpv))),0);
 const alOp=at.find(o=>o.alvos=='chave'),alvos=L.alvos>0?L.alvos:alOp?Math.max(1,pdChave(f,D)):1;
 const ak=dn.alq?pdCdAtr(f,dn):'';
 const notas=[];at.forEach(o=>{const nt=[o.n];if(o.tipos&&o.notaTipo&&o.notaTipo[S[o.k].tipo])nt.push(pdTipoRot(S[o.k].tipo)+': '+o.notaTipo[S[o.k].tipo]);else if(o.nota)nt.push(o.nota);notas.push(nt.join(' — '))});
 return {dice,flat,tp,passos,rows,fin,pmMac,pvMac,tot:fin+pmMac,alvos,cd:(ak?10+D.meio+(+D.atr[ak]||0):D.cd+(typeof PEXT=='object'?PEXT.cdExtra(f,D):0))+L.cd+at.reduce((a,o)=>a+(num(o.cd)||0),0),notas,st:dstat(dice,flat),txt:dtxt(dice,flat),maxi:!!L.max,mc,
  metade:!!(dn.metade||/metade/i.test(dn.rs||''))}}

function pdPrev(){const e=document.getElementById('pd-p'),b=document.getElementById('pd-ok');if(!e||!PD.p)return;
 const L=pdLe();if(L.err){e.innerHTML='<span class="rmerr">'+L.err+'</span>';if(b)b.disabled=true;return}
 const f=PD.f,m=pdModelo(L),disp=recDisp(f.pm),falta=m.tot>disp,pt=Math.max(0,num(f.pm.t));
 const rows=[...m.rows,...L.ms.filter(x=>num(x.m.cpm)>0).map(x=>({l:'Macro '+x.m.n,v:Math.round(num(x.m.cpm))}))];
 const cel=(r,i)=>`${r.v>0&&i>0?'+':''}${r.v<0?'−'+Math.abs(r.v):r.v}`;
 const v=m.maxi?{mn:m.st.mx,av:m.st.mx,mx:m.st.mx}:m.st;
 const gcTxt=[...gcMerge(f,PD.p).map(g=>g.q+' '+contNome(g.c)),...(m.pvMac?[m.pvMac+' PV']:[]),...L.ms.flatMap(x=>gcMerge(f,x.m).map(g=>g.q+' '+contNome(g.c)))].join(' · ');
 e.innerHTML=`${m.tot||rows.length>1?`<table class="ct cost"><tbody>${rows.map((r,i)=>`<tr class="${r.v<0?'neg':''}"><th>${esc(r.l)}</th><td>${cel(r,i)}</td></tr>`).join('')}<tr class="tt"><th>Custo final</th><td><b>${m.tot} PM</b></td></tr></tbody></table>`:''}
 <small class="mut2">${m.tot?(falta?'⚠️ PM insuficientes':`PM: ${f.pm.v}${pt?` + ${pt} temp.`:''} → depois de usar: <b>${f.pm.v-Math.max(0,m.tot-pt)}</b>`):'Sem custo em PM'}${gcTxt?` · também gasta ${esc(gcTxt)}`:''}</small>
 <div class="lim">CD <b>${m.cd}</b>${m.alvos>1?` · alvos: <b>${m.alvos}</b>`:''}${PD.dn.rs?` · ${esc(PD.dn.rs)}`:''}</div>
 ${m.dice.length||m.flat?`<table class="ct"><thead><tr><th>${PD.dn.cura?'Cura':'Dano'}${m.maxi?' (máximo)':''}</th><th>Mín</th><th>Média</th><th>Máx</th></tr></thead><tbody><tr><th>${esc(m.txt)} <small>${esc(pdTipoRot(m.tp)||(PD.dn.cura?PD.dn.un||'PV':'dano'))}</small></th><td>${v.mn}</td><td><b>${fmt(v.av)}</b></td><td>${v.mx}</td></tr></tbody></table>`:'<p class="dica">Este poder não tem dano configurado — use “⚙️ Configurar dano”.</p>'}
 ${m.notas.length?`<small class="mut2">${esc(m.notas.join(' · '))}</small>`:''}`;
 if(b){b.disabled=falta;b.textContent=m.tot?`💥 Usar (−${m.tot} PM)`:'💥 Usar'}}

/* ---------- usar ---------- */
function pdOk(){const f=PD.f,p=PD.p;if(!f||!p)return;
 const L=pdLe();if(L.err){pdPrev();return}
 const m=pdModelo(L),gc=[...(p.gc||[]),...m.mc.flatMap(x=>x.gc||[])];
 const tp=Math.min(Math.max(0,num(f.pm.t)),m.tot);
 const g=gastarCusto(f,{pm:m.tot,pv:m.pvMac,gc});if(g===false)return;                     /* tudo ou nada */
 try{if(m.tot>0&&f.calc&&Array.isArray(f.calc.log))logPM(f,p.n,m.tot,tp)}catch(e){}
 const notas=[...m.notas];
 if(L.aj)notas.push('ajuste '+(L.aj>0?'+':'−')+Math.abs(L.aj)+' PM');
 if(L.cd)notas.push('CD '+(L.cd>0?'+':'−')+Math.abs(L.cd));
 if(L.ms.length)notas.push('macro: '+m.mc.map(x=>x.n).join(', '));
 if(m.maxi)notas.push('valor máximo');
 if(L.obs)notas.push(L.obs);
 const form=`${g} · CD ${m.cd}`;pdFecha();
 try{
  if(!L.rolar||(!m.dice.length&&!m.flat)){logRoll('Poder: '+p.n,form,notas.join(' · ')||'sem rolar o dano','CD '+m.cd)}
  else{
   const n=L.sep&&m.alvos>1?m.alvos:1,rs=Array.from({length:n},()=>rdice(m.dice,m.flat,1,m.maxi)),lab=pdTipoRot(m.tp);
   const det=rs.map((r,i)=>(n>1?`alvo ${i+1}: `:'')+r.det+(lab?' '+lab:'')).join(n>1?' | ':'')+(m.maxi?' (máximo)':'');
   const meio=m.metade?(n>1?' · passou no teste: '+rs.map(r=>Math.floor(Math.max(0,r.tot)/2)).join(' / '):` · passou no teste: ${Math.floor(Math.max(0,rs[0].tot)/2)}`):'';
   logRoll('Poder: '+p.n,form,det+meio+(m.alvos>1&&n==1?` · ${m.alvos} alvos (mesmo dano)`:'')+(notas.length?' · '+notas.join(' · '):''),rs.map(r=>Math.max(0,r.tot)).join(' / '))}
 }finally{recAtualiza(f);save();if(PD.depois){try{PD.depois()}catch(e){}}}}

/* ---------- configurar (dano base, escala, resistência e opções do poder) ---------- */
const pdSel=(id,list,sel)=>`<select id="${id}">${list.map(([v,l])=>`<option value="${v}"${v==sel?' selected':''}>${esc(l)}</option>`).join('')}</select>`;
function pdCfgOpHTML(o){o=o||{};return `<div class="pdcop"><div class="pdcl1"><input type="text" data-pc="n" value="${esc(o.n||'')}" placeholder="Nome da opção (ex.: Raio Prolongado)" aria-label="Nome"><button class="mini" data-pd="cfgdel" aria-label="Remover opção">✕</button></div>
 <div class="pdcgrid"><label>PM<input type="number" data-pc="pm" value="${num(o.pm)||''}" step="1" placeholder="0"></label><label>Dado/bônus extra<input type="text" data-pc="add" value="${esc(o.add||'')}" placeholder="+1d6" autocomplete="off" spellcheck="false"></label>
 <label>+ dados base<input type="number" data-pc="dado" value="${num(o.dado)||''}" min="0" step="1" placeholder="0"></label><label>Troca p/ d…<input type="number" data-pc="faces" value="${num(o.faces)||''}" min="2" step="1" placeholder="12"></label>
 <label>Tipo<select data-pc="tipo">${PD_TIPOS.map(([v,l])=>`<option value="${v}"${v==(o.tipo||'')?' selected':''}>${esc(v?l:'—')}</option>`).join('')}</select></label><label>Grupo<input type="text" data-pc="grp" value="${esc(o.grp||'')}" placeholder="ex.: tipo" autocomplete="off"></label></div>
 <input type="text" data-pc="nota" value="${esc(o.nota||'')}" placeholder="Nota de efeito (vai no detalhe da rolagem)" aria-label="Nota"><label class="rmck"><input type="checkbox" data-pc="def" ${o.def?'checked':''}> Já vem ligada</label></div>`}
function pdCfg(f,p,depois){if(!f||!p)return;const dn=pdConf(p)||{d:'',tp:'',esc:'',ed:'',rs:'',metade:true,op:[]};PD.cf={f,p,pre:dn.pre||'',depois:depois||null};
 modal(`<div class="topo"><h2>💥 Dano de ${esc(p.n)}</h2><button data-fechar aria-label="Fechar">✕</button></div>
 <p class="dica">Configure o dano que o botão <b>💥 Usar</b> rola. ${dn.auto?'O dano abaixo foi lido da descrição — confira.':''} Variáveis: <code>@for</code>…<code>@car</code>, <code>@nivel</code>, <code>@meio</code>, <code>@chave</code>, <code>@tormenta</code>.</p>
 <div class="fgrid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">${campo('pc-d','Dano base (ex.: 1d8, 2d6+@car)',dn.d||'','text','autocomplete="off" spellcheck="false"')}${fld('Tipo de dano',pdSel('pc-tp',PD_TIPOS,dn.tp||''))}${fld('Escala',pdSel('pc-esc',PD_ESC,dn.esc||''))}${campo('pc-ed','Dado de cada passo (ex.: 1d8)',dn.ed||'','text','autocomplete="off" spellcheck="false"')}</div>
 <label class="fld" style="margin-top:8px">Resistência / teste do alvo<input id="pc-rs" type="text" value="${esc(dn.rs||'')}" placeholder="ex.: Reflexos (CD Int) reduz à metade" autocomplete="off"></label>
 <label class="rmck"><input type="checkbox" id="pc-mt" ${dn.metade!==false?'checked':''}> Mostrar o dano pela metade de quem passa no teste</label>
 <div class="mjsec">Opções do poder <span class="acc"><button class="mini" data-pd="cfgadd">＋ Opção</button></span></div>
 <div id="pc-ops">${(dn.op||[]).map(pdCfgOpHTML).join('')||'<p class="dica" id="pc-vazio">Sem opções próprias. As opções de outros poderes (ex.: Raio Elemental) já aparecem sozinhas.</p>'}</div>
 <div class="acoes"><button class="pri" data-pd="cfgsave">Salvar</button>${p.dn?'<button data-pd="cfgreset" title="Apaga a configuração e volta ao preset ou à leitura da descrição">↺ Voltar ao automático</button>':''}<button data-fechar>Cancelar</button></div>`)}
function pdCfgSalvar(){const C=PD.cf;if(!C)return;const {f,p}=C,v=id=>{const e=document.getElementById(id);return e?e.value.trim():''};
 const op=[...document.querySelectorAll('#modal .pdcop')].map(r=>{const g=k=>{const e=r.querySelector('[data-pc="'+k+'"]');return e?(e.type=='checkbox'?e.checked:e.value.trim()):''},o={n:g('n')};
  const pm=Math.round(num(g('pm'))),dado=Math.max(0,Math.round(num(g('dado')))),fc=Math.round(num(g('faces')));
  if(pm)o.pm=pm;if(g('add'))o.add=g('add');if(dado)o.dado=dado;if(fc>=2)o.faces=fc;if(g('tipo'))o.tipo=g('tipo');if(g('grp'))o.grp=g('grp');if(g('nota'))o.nota=g('nota');if(g('def'))o.def=true;return o}).filter(o=>o.n||o.pm||o.add||o.dado||o.faces||o.tipo);
 const d=v('pc-d').replace(/\s+/g,'');if(d&&!/^[\d+\-*\/().@a-z\s]+$/i.test(d))return toast('Dano base inválido — use dado e número, ex.: 1d8 ou 2d6+@car');
 const ed=v('pc-ed').replace(/\s+/g,'');
 const dn={d,tp:v('pc-tp'),esc:v('pc-esc'),ed,rs:v('pc-rs'),metade:!!document.getElementById('pc-mt').checked,op};if(C.pre)dn.pre=C.pre;
 p.dn=dn;PD_AUTO.clear();save();closeModal();try{renderFichas()}catch(e){}toast('Dano do poder salvo: '+p.n);if(C.depois){try{C.depois()}catch(e){}}}

document.addEventListener('click',e=>{const b=e.target.closest('#modal [data-pd]');if(!b)return;const a=b.dataset.pd;
 if(a=='cfgadd'){const box=document.getElementById('pc-ops');if(!box)return;const z=document.getElementById('pc-vazio');if(z)z.remove();box.insertAdjacentHTML('beforeend',pdCfgOpHTML());const n=box.querySelector('.pdcop:last-child [data-pc="n"]');if(n)n.focus();return}
 if(a=='cfgdel'){const r=b.closest('.pdcop');if(r)r.remove();return}
 if(a=='cfgsave'){pdCfgSalvar();return}
 if(a=='cfgreset'){const C=PD.cf;if(!C)return;delete C.p.dn;PD_AUTO.clear();save();closeModal();try{renderFichas()}catch(err){}toast('Dano de '+C.p.n+': voltou ao automático')}});
