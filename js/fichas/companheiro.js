/* Companheiro animal do druida (parceiro: iniciante, veterano no 7º, mestre no 15º), magias aprendidas por poder
   e lembretes. Estado em f.dru.comp; efeitos em f.ef com pex 'druc'. */
const DRUC=(()=>{
const CA='Companheiro Animal (Druida)';
const qt=(f,n)=>(f.pod||[]).filter(p=>p.n==n&&p.on!==false).length,tem=(f,n)=>qt(f,n)>0;
const grau=f=>{const n=DRU.nv(f);return n>=15?2:n>=7?1:0};
const TIPOS=['ajudante','assassino','atirador','combatente','fortão','guardião','perseguidor','montaria'],MAG=['adepto','destruidor','magivocador','médico'];
const PER=[['acro','Acrobacia'],['ades','Adestramento'],['atle','Atletismo'],['cura','Cura'],['furt','Furtividade'],['inic','Iniciativa'],['intu','Intuição'],['luta','Luta'],['mist','Misticismo'],['perc','Percepção'],['pont','Pontaria'],['reli','Religião'],['sobr','Sobrevivência']];
const lista=f=>{const s=f.dru||{},L=s.comp||[];return Array.from({length:qt(f,CA)},(_,i)=>L[i]||{tipo:'guardião',per:['perc','furt','sobr']})};
const tipos=(f,c)=>[c.tipo,c.mag&&tem(f,'Companheiro Animal Mágico')&&c.mag,c.apr&&tem(f,'Companheiro Animal Aprimorado')&&c.apr,c.ele&&tem(f,'Companheiro Elemental')&&'destruidor',c.abe&&tem(f,'Companheiro Aberrante')&&'aberrante'].filter(Boolean);
const arm=(f,c)=>c.arm&&tem(f,'Companheiro Póstumo');
const mult=(f,c,t)=>c.lend&&t==c.tipo&&tem(f,'Companheiro Animal Lendário')?2:1;
function efeitos(f){const E={},g=grau(f),pos=(k,v)=>{E[k]=Math.max(E[k]||0,v)};
 for(const c of lista(f)){
  if(c.post&&tem(f,'Companheiro Póstumo')){pos('sk:inti',5);if(arm(f,c)){['corte','frio','perf','trevas'].forEach(t=>pos('rd:'+t,5));continue}}
  for(const t of tipos(f,c)){const m=mult(f,c,t);
   if(t=='guardião'){pos('def',[2,3,4][g]*m);if(g==2)['fort','refl','vont'].forEach(k=>pos('sk:'+k,2*m))}
   if(t=='combatente')pos('atk',[2,3,4][g]*m);
   if(t=='perseguidor'){pos('sk:perc',2*m);pos('sk:sobr',2*m)}
   if(t=='ajudante')(c.per||[]).slice(0,g?3:2).forEach(k=>pos('sk:'+k,(g==2?4:2)*m));
   if(t=='magivocador'&&g)pos('cd',g*m)}}
 return E}
const DANO={'fortão':[[1,8],[1,12],[3,6]],'atirador':[[1,6],[1,10],[2,8]],'assassino':[[1,6],[1,6],[2,6]]};
function dano(f,t){let m=0;for(const c of lista(f))if(!arm(f,c)&&tipos(f,c).includes(t))m=Math.max(m,mult(f,c,t));if(!m)return 0;const [q,l]=DANO[t][grau(f)];return q*m+'d'+l}
function sync(f){if(!f||!Array.isArray(f.ef)||!f.pod)return;const E=Object.entries(efeitos(f)),sig=L=>L.map(a=>a.join(':')).sort().join();
 if(sig(E)!=sig(f.ef.filter(e=>e.pex=='druc').map(e=>[e.alvo,e.v]))){f.ef=f.ef.filter(e=>e.pex!='druc');for(const [alvo,v] of E)f.ef.push({n:'Companheiro animal',alvo,v,on:true,cena:false,pex:'druc'})}
 if(Array.isArray(f.mag))f.mag=f.mag.filter(m=>!String(m.pex).startsWith('druc:')||tem(f,m.pex.slice(5)))}
/* ações dos companheiros: [PM, dados, texto] por grau */
const ACT={destruidor:[[1,'2d6'],[2,'4d6'],[4,'6d6']],'médico':[[1,'1d8+1'],[3,'3d8+3'],[5,'6d8+6']],aberrante:[[1,'2d6'],[2,'4d6'],[4,'6d6']]};
const paga=(f,n,pm)=>!pm||mcCusto(f,{n,cpm:pm})!==false;
function agir(f,t,j){const [pm,d]=ACT[t][j],n='Companheiro '+t;if(!paga(f,n,pm))return false;const r=rolar(d,1);
 logRoll(n,t=='médico'?'cura':t=='aberrante'?`psíquico (ou o alvo perde ${j+1}d4 PM)`:j==2?'área de 6 m':'dano elemental',r.det,r.tot);return true}
const FONTES={'Segredos da Natureza':2,'Aspecto da Primavera':1,'Aspecto do Verão':1,'Aspecto do Outono':1,'Aspecto do Inverno':1,'Orador dos Elementos':1,'Segredo Primordial':1};
const vagas=(f,n)=>FONTES[n]*qt(f,n)-(f.mag||[]).filter(m=>m.pex=='druc:'+n).length;
function aprender(f,fonte,nome){const s=(CATALOGO.mag||[]).find(m=>norm(m.n)==norm(nome||''));
 if(!s){toast('Escolha uma magia da lista');return false}if(vagas(f,fonte)<1||f.mag.some(m=>m.n==s.n)){toast('Sem vaga ou magia já conhecida');return false}
 f.mag.push({...JSON.parse(JSON.stringify(s)),id:uid(),pex:'druc:'+fonte});return true}
const LEMBRE={'Periélio do Entardecer':'curas +1 PV por dado; fogo e luz +1 por dado','Periélio do Meio-Dia':'ao sol: dado de fogo/luz sobe um passo (máx. d12)',
 'Magia Natural':'em forma selvagem: lança magias e usa catalisadores e esotéricos','Coração da Selva':'venenos: CD +2 e +1 de perda de vida por dado',
 'Instinto Venenoso':'venenos usam Sab; em forma selvagem, aplicar nas armas naturais é ação livre','Caminho dos Ermos':'terreno difícil natural não reduz deslocamento; CD para rastrear +10',
 'Empatia Selvagem (Druida)':'pode usar Adestramento para mudar a atitude de animais','Proteção do Cardume':'aliados no seu espaço recebem camuflagem leve','Simbiose Árborea':'arma de tollon: efeitos passam para as armas naturais','Mestre Naturalista':'1 PM: par no dado preserva o catalisador'};
const opt=(v,a,t)=>`<option value="${v}"${v==a?' selected':''}>${t||v||'—'}</option>`;
function html(f){if(!DRU.nv(f))return '';let h='';
 const sel=(i,k,L,v,a)=>`<select data-druc="${i}|${k}" aria-label="${a}">${L.map(x=>Array.isArray(x)?opt(x[0],v,x[1]):opt(x,v)).join('')}</select>`;
 const ck=(i,k,v,t)=>`<label><input type="checkbox" data-druc="${i}|${k}"${v?' checked':''}> ${t}</label>`;
 const g=grau(f);
 lista(f).forEach((c,i)=>{const T=tipos(f,c);
  h+=`<p class="dica">Companheiro ${i+1} (${['iniciante','veterano','mestre'][g]}): <input data-druc="${i}|nome" placeholder="nome/espécie" value="${esc(c.nome||'')}"> ${sel(i,'tipo',TIPOS,c.tipo,'tipo')}
  ${tem(f,'Companheiro Animal Aprimorado')?'2º tipo '+sel(i,'apr',['',...TIPOS,...MAG],c.apr,'segundo tipo'):''} ${tem(f,'Companheiro Animal Mágico')?'mágico '+sel(i,'mag',['',...MAG],c.mag,'tipo mágico'):''}
  ${[['ele','Companheiro Elemental','elemental'],['abe','Companheiro Aberrante','aberrante'],['lend','Companheiro Animal Lendário','lendário'],['post','Companheiro Póstumo','póstumo']].filter(x=>tem(f,x[1])).map(x=>ck(i,x[0],c[x[0]],x[2])).join(' ')}
  ${c.post&&tem(f,'Companheiro Póstumo')?ck(i,'arm',c.arm,'virou armadura (2 PM)'):''} ${tem(f,'Companheiro Dracônico')?'Corcel de Kally: '+sel(i,'drac',['','ácido','eletricidade','fogo','frio'],c.drac,'dano do corcel'):''}
  ${T.includes('ajudante')?'perícias '+[0,1,2].slice(0,g?3:2).map(j=>sel(i,'per'+j,PER,(c.per||[])[j],'perícia')).join(''):''}
  ${arm(f,c)?'':T.filter(t=>ACT[t]).map(t=>ACT[t].slice(0,g+1).map((a,j)=>`<button type="button" class="mini" data-druca="${t}|${j}">${t} ${a[1]} (${a[0]} PM)</button>`).join(' ')).join(' ')}</p>`});
 const F=Object.keys(FONTES).filter(n=>tem(f,n)&&vagas(f,n)>0);
 if(F.length)h+=`<p class="dica">Aprender magia: <select id="druc-f" aria-label="poder">${F.map(n=>opt(n,'',`${n} (${vagas(f,n)})`)).join('')}</select> <input id="druc-m" list="druc-l" placeholder="magia (respeite escola e círculo do poder)"><datalist id="druc-l">${(CATALOGO.mag||[]).map(m=>`<option value="${esc(m.n)}">`).join('')}</datalist> <button type="button" class="mini" data-drucm>Aprender</button></p>`;
 if(tem(f,'Raio de Dragão')&&!tem(f,'Raio Arcano'))h+=`<p class="dica"><button type="button" class="mini" data-drucr>Receber Raio Arcano</button></p>`;
 const L=Object.keys(LEMBRE).filter(n=>tem(f,n));
 if(L.length)h+=`<p class="dica">Lembretes: ${L.map(n=>`<button type="button" class="mini" data-drucl="${esc(n)}">${esc(n)}</button>`).join(' ')}</p>`;
 return h}
if(typeof PEXT=='object'){const h0=PEXT.html;PEXT.html=f=>h0(f)+html(f)}
const d0=window.derive;
if(typeof d0=='function')window.derive=function(f){try{sync(f)}catch(e){console.warn(e)}return d0.apply(this,arguments)};
document.addEventListener('change',e=>{const x=e.target.closest&&e.target.closest('#v-fichas [data-druc]'),f=x&&cur();if(!f)return;
 const [i,k]=x.dataset.druc.split('|'),v=x.type=='checkbox'?x.checked:x.value,L=lista(f),c=L[+i]={...L[+i]};
 if(k=='arm'&&v&&!paga(f,'Armadura de ossos',2)){x.checked=false;return}
 if(k.startsWith('per')){c.per=[...(c.per||[])];c.per[+k.slice(3)]=v}else c[k]=v;
 (f.dru||(f.dru={tier:'base',animal:'Ágil',esp:'',elem:'Fogo',bonus:{}})).comp=L;save();renderFichas()});
document.addEventListener('click',e=>{const b=e.target.closest('#v-fichas [data-druca],#v-fichas [data-drucm],#v-fichas [data-drucr],#v-fichas [data-drucl]'),f=b&&cur();if(!f)return;const d=b.dataset;
 if(d.druca){const [t,j]=d.druca.split('|');if(!agir(f,t,+j))return}
 else if('drucm' in d){if(!aprender(f,document.getElementById('druc-f').value,document.getElementById('druc-m').value))return}
 else if('drucr' in d){const p=CATALOGO.pod.find(p=>p.n=='Raio Arcano');if(!p)return toast('Raio Arcano não está no catálogo');f.pod.push({...p,id:uid()})}
 else{const n=d.drucl;if(n=='Mestre Naturalista'){if(!paga(f,n,1))return;const r=1+Math.floor(Math.random()*6);logRoll(n,r%2?'catalisador consumido':'catalisador preservado',r,'')}else logRoll(n,LEMBRE[n],'usado','')}
 save();renderFichas()});
return {dano,efeitos,aprender,grau};
})();
