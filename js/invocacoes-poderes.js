/* 🐾 Outros poderes e magias que criam invocações (usado por invocacoes.js).
   Cada item: re (nome na ficha) · campos (personalizações) · pm (custo, só poderes) · criar(x) → criaturas.
   x = {f, p (poder/magia), op (escolhas), ap (aprimoramentos marcados), nv(classe), der} */
(function(){
'use strict';
const TAMS={Pequeno:1,'Médio':1,Grande:2,Enorme:3,Colossal:4};
const PT=['ajudante','assassino','atirador','combatente','destruidor','fortão','guardião','magivocador','médico','perseguidor','vigilante','montaria'];
const COMP=['ajudante','assassino','atirador','combatente','fortão','guardião','perseguidor','montaria'];
const SMV=['ajudante','atirador','combatente','fortão','guardião','montaria'];
const MV={zumbi:['I',SMV],'carniçal':['V',['ajudante','atirador','combatente','fortão','guardião']],sombra:['V',['assassino','combatente','perseguidor']],'múmia':['M',['ajudante','destruidor','guardião','médico']]};
const NIV={I:'iniciante',V:'veterano',M:'mestre'};
const ELEM={Ar:['eletricidade','assassino','perseguidor','vigilante'],'Água':['frio','ajudante','guardião','médico'],Fogo:['fogo','atirador','combatente','fortão'],Terra:['impacto','combatente','guardião','montaria']};
const OBJ={'Minúsculo':[-3,4,5,8,'I',['assassino','combatente']],Pequeno:[-2,2,10,8,'I',['combatente','guardião']],'Médio':[0,1,20,4,'V',['combatente','guardião']],Grande:[2,0,40,2,'V',['fortão','guardião','montaria']],Enorme:[4,-2,80,1,'M',['fortão','guardião','montaria']]};
const nome=s=>s[0].toUpperCase()+s.slice(1);
const cat=()=>(typeof CATALOGO!='undefined'&&CATALOGO)||{};
const parc=n=>(cat().par||[]).find(o=>norm(o.n)==norm(n));
const benef=(tipo,niv)=>tipo=='montaria'?'montaria':`${tipo}: ${(parc(tipo+' (tipo de parceiro)')||{})[niv]||'veja as regras de parceiros'}`;
const parceiro=(n,tipo,niv,extra)=>({n,nota:`Parceiro ${NIV[niv]} — ${benef(tipo,niv)}${extra?' · '+extra:''}`});
const varios=(q,n,o)=>Array.from({length:q},(_,i)=>({...o,n:q>1?`${n} ${i+1}`:n}));
const qAp=(x,re)=>x.ap.filter(u=>re.test(u.a)).reduce((s,u)=>s+u.q,0);
const d=n=>Math.floor(Math.random()*n)+1;
/* campo: [chave, rótulo, opções] — opções = lista (select) ou nada (texto) */
const cNome=r=>['nome',r||'Nome / aparência'],cTipo=(L,r)=>['tipo',r||'Tipo de parceiro',L];
const patamar=nv=>nv>=17?3:nv>=11?2:nv>=5?1:0;
const tormenta=(f,p)=>f.pod.filter(o=>o!==p&&o.s=='Tormenta').length;
const montarias=()=>{const L=(cat().par||[]).filter(o=>(o.tp||[o.t]).includes('mont')).map(o=>o.n),c='Cavalo';return L.includes(c)?[c,...L.filter(n=>n!=c)]:L};
const montaria=(n,niv,extra)=>{const o=parc(n)||{};return{n,tam:({gra:2,eno:3,col:4})[o.tam]||2,nota:`Montaria ${NIV[niv]}${o[niv]?' — '+o[niv]:''}${extra?' · '+extra:''}`}};
function familiares(f){
 const base=(cat().pod||[]).filter(p=>p.s=='Arcanista'&&/^Familiar (?!Aprimorado|de )/.test(p.n)).map(p=>[p.n.slice(9),p.d]);
 const ada=(cat().par||[]).filter(o=>(o.tp||[o.t]).includes('fam')&&o.fm).map(o=>[o.n,o.fm]);
 const meus=f.pod.map(p=>p.n.replace(/^Familiar /,'').replace('Ofídico','Cobra'));
 return [...base,...ada].sort((a,b)=>meus.includes(b[0])-meus.includes(a[0]))}
function familiar(x,lista){const e=familiares(x.f).find(a=>a[0]==x.op.especie)||[x.op.especie,''],
 extra=x.f.pod.filter(p=>/^Familiar (Aprimorado|de )/.test(p.n)).map(p=>p.n);
 return [{n:x.op.nome||e[0],k:'fam-'+x.p.n,nota:`Familiar (${e[0]}): ${e[1]}${extra.length?' · '+extra.join(', '):''}${lista||''}`}]}
const cFam=f=>['especie','Familiar',familiares(f).map(a=>a[0])];

window.INV_EXTRA=[
/* ---------- magias (abre a janela de magia: PM e aprimoramentos) ---------- */
{re:/^Conjurar Mortos-Vivos$/i,magia:1,criar:x=>{
 const s=x.ap.some(u=>/conjura sombras/i.test(u.a)),c=!s&&x.ap.some(u=>/conjura carniçais/i.test(u.a)),
  [n,def,dano]=s?['Sombra',35,'2d10 trevas; incorpórea; Vontade do alvo: Fortitude ou perde 1d4 PM']:c?['Carniçal',27,'1d8+3 trevas + 1d8 veneno; Fortitude ou paralisado 1 rodada']:['Esqueleto',18,'1d6+2 trevas'];
 return varios(6+qAp(x,/número de mortos-vivos/i),n,{pv:1,def,desl:9,nota:`Capanga · Def ${def} · 1 PV · dano ${dano}`})}},
{re:/^Servo Morto-Vivo$/i,magia:1,campos:()=>[cNome(),cTipo(PT)],criar:x=>{
 const v=['múmia','sombra','carniçal'].find(k=>x.ap.some(u=>u.a.includes('cria uma '+k)||u.a.includes('cria um '+k)))||'zumbi',[niv,L]=MV[v],tipo=L.includes(x.op.tipo)?x.op.tipo:L[0];
 return [parceiro(x.op.nome||(v=='zumbi'?'Esqueleto/Zumbi':nome(v)),tipo,niv,'pode ser sacrificado para evitar dano')]}},
{re:/^Conjurar Elemental$/i,magia:1,campos:()=>{const L=Object.entries(ELEM).flatMap(([e,[,...t]])=>t.map(y=>e+' — '+y));return [['elem','Elemento e tipo',L],['elem2','2º tipo (só se Enorme, mesmo elemento)',L]]},criar:x=>{
 const [e,t]=x.op.elem.split(' — '),[e2,t2]=x.op.elem2.split(' — '),enorme=x.ap.some(u=>/muda para Enorme/i.test(u.a)),todos=x.ap.some(u=>/um elemental de cada tipo/i.test(u.a));
 return (todos?Object.keys(ELEM):[e]).map(el=>{const[dano,...tipos]=ELEM[el],a=el==e?t:tipos[0],tt=[a];if(enorme)tt.push(el==e2&&t2!=a?t2:tipos.find(y=>y!=a));
  return {n:'Elemental de '+el,tam:enorme?3:2,nota:`Parceiro mestre — ${benef('destruidor','M')} (2 PM, dano de ${dano}) · ${tt.map(y=>benef(y,'M')).join(' · ')}`}})}},
{re:/^Aliado Animal$/i,magia:1,campos:()=>[cNome('Animal'),cTipo(COMP.filter(t=>t!='assassino'&&t!='atirador')),['tipo2','2º animal (+12 PM)',['fortão','ajudante','combatente','guardião','montaria','perseguidor']]],criar:x=>{
 const niv=x.ap.some(u=>/parceiro para mestre/i.test(u.a))?'M':'V',L=[parceiro(x.op.nome||'Aliado Animal',x.op.tipo,niv)];
 if(x.ap.some(u=>/2 animais/i.test(u.a)))L.push(parceiro('Segundo aliado',x.op.tipo2,niv));return L}},
{re:/^Montaria Arcana$/i,magia:1,campos:()=>[cNome(),['base','Montaria',montarias()]],criar:x=>{
 const c=montaria(x.op.base,x.ap.some(u=>/parceiro para mestre/i.test(u.a))?'M':'V','ignora terreno difícil; Misticismo no lugar de Cavalgar');
 c.n=x.op.nome||'Montaria Arcana';c.tam=Math.min(4,c.tam+(x.ap.some(u=>/tamanho da montaria/i.test(u.a))?1:0));return [c]}},
{re:/^Animar Objetos$/i,magia:1,campos:()=>[cNome('Objeto'),['tam','Tamanho',Object.keys(OBJ)],['qtd','Quantidade',[1,2,3,4,5,6,7,8]],cTipo(['combatente','assassino','guardião','fortão','montaria'])],criar:x=>{
 const [fo,de,pv,max,niv,L]=OBJ[x.op.tam],tipo=L.includes(x.op.tipo)?x.op.tipo:L[0];
 return varios(Math.min(max,+x.op.qtd),x.op.nome||'Objeto animado',{pv,tam:TAMS[x.op.tam],nota:`Construto · For ${fo}, Des ${de}, ${pv} PV · parceiro ${NIV[niv]} — ${benef(tipo,niv)}`})}},
{re:/^Enxame de Pestes$/i,magia:1,campos:()=>[cNome('Criaturas (besouros, ratos…)')],criar:x=>{
 const el=x.ap.some(u=>/criaturas elementais/i.test(u.a)),gr=x.ap.some(u=>/criaturas maiores/i.test(u.a)),dado=(el?5:gr?3:2)+qAp(x,/dano em \+1d12/i);
 return varios(1+qAp(x,/número de enxames/i),x.op.nome||'Enxame de Pestes',{desl:12,nota:`Enxame Médio · ${dado}d12 ${el?'elemental':gr?'corte/impacto/perfuração':'corte'} no fim do seu turno (${el||gr?'Reflexos':'Fortitude'} reduz à metade) · mover: ação de movimento`})}},
{re:/^Enxame Rubro de Ichabod$/i,magia:1,criar:x=>{
 const has=re=>x.ap.some(u=>re.test(u.a));
 return [{n:'Enxame Rubro',tam:has(/vira Enorme/i)?4:2,desl:has(/voo 18m/i)?18:12,nota:`${4+qAp(x,/dano em \+1d12/i)}d12 ${has(/dano para trevas/i)?'trevas':'ácido'} no fim do turno (Reflexos reduz à metade)${has(/agar ?rada/i)?' · quem falha fica agarrado':''}${has(/voo 18m/i)?' · voo':''}${has(/parasitas/i)?' · 5-6 em 1d6 cria novo enxame':''}`}]}},
{re:/^Guardião Divino$/i,magia:1,criar:()=>[{n:'Guardião Divino',pv:100,desl:18,nota:'Elemental de luz Pequeno, incorpóreo e imune a dano · voo 18m · a barra de PV são os 100 pontos de luz (1 PV = 1 ponto; condição = 3)'}]},
{re:/^Servos Invisíveis$/i,magia:1,criar:x=>varios(3+qAp(x,/número de servos/i),'Servo Invisível',{nota:'Tarefas simples; não luta. Pode ser gasto para +2 em um teste de perícia.'})},
{re:/^Espírito Balístico$/i,magia:1,criar:x=>{
 const q=x.ap.some(u=>/para três/i.test(u.a))?3:x.ap.some(u=>/para dois/i.test(u.a))?2:1,el=x.ap.some(u=>/dado de dano para d8/i.test(u.a));
 return varios(q,'Espírito Balístico',{pv:20,def:x.der.def,desl:0,nota:`Fixo · Def ${x.der.def} · 20 PV · ${1+qAp(x,/aumenta o dano/i)}d${el?8:6}+1 ${el?'do seu elemento':'perfuração'} no início do seu turno (alcance médio)`})}},
{re:/^Duplicata Ilusória$/i,magia:1,criar:x=>varios(1+qAp(x,/cópia adicional/i),'Duplicata de '+(x.f.nome||'você'),{nota:'Ilusão intangível · suas magias podem se originar dela'})},

/* ---------- poderes ---------- */
{re:/^Servos do Dragão$/i,pm:()=>2,criar:()=>varios(d(4)+d(4)+1,'Kobold',{pv:1,def:12,desl:9,nota:'Capanga · For −1, Des 1 · Def 12 · 1 PV · 1d6−1 perfuração'})},
{re:/^Tropas Goblin[oó]ides$/i,pm:()=>2,criar:()=>varios(d(4)+1,'Goblinoide',{pv:1,def:15,desl:9,nota:'Capanga · For 1, Des 1 · Def 15 · 1 PV · 1d6+1 corte'})},
{re:/^Legião Tapistana$/i,pm:()=>2,criar:()=>varios(d(4)+1,'Legionário',{pv:1,desl:6,nota:'+2 cumulativo na Defesa de um aliado adjacente; um some quando um ataque contra o aliado erra'})},
{re:/^Cuspir Enxame$/i,campos:(f,p)=>[['extra','PM extra (+1d6 cada)',Array.from({length:Math.floor(tormenta(f,p)/2)+1},(_,i)=>i)]],pm:x=>2+(+x.op.extra||0),
 criar:x=>[{n:'Enxame Rubro (insetos)',desl:9,nota:`${2+(+x.op.extra||0)}d6 ácido no fim do seu turno · sustentado · mover: ação de movimento`}]},
{re:/^Chamado da Colmeia$/i,campos:f=>[['extra','PM extra (+2d6 cada)',Array.from({length:patamar(nivel(f))+1},(_,i)=>i)]],pm:x=>1+(+x.op.extra||0),
 criar:x=>[{n:'Enxame de abelhas',desl:12,nota:`${2+2*(+x.op.extra||0)}d6 perfuração no fim do turno (Fort CD ${10+Math.floor(nivel(x.f)/2)+x.der.sab} reduz à metade) · sustentado`}]},
{re:/^Zumbificar$/i,campos:()=>[cNome(),cTipo(['combatente','fortão','guardião'])],pm:()=>3,criar:x=>[parceiro(x.op.nome||'Cadáver zumbificado',x.op.tipo,'I','dura um dia; sacrifique para sofrer metade do dano')]},
{re:/^Animar Cadáver$/i,campos:f=>{const n=x=>nvClasse(f,'necromante')||nivel(f);return [cNome(),cTipo(PT),['tam','Tamanho',['Médio','Pequeno','Grande']],['niv','Nível',['iniciante',...(n()>=7?['veterano (6 PM)']:[]),...(n()>=11?['mestre (9 PM)']:[])]]]},
 pm:x=>({v:6,m:9})[x.op.niv[0]]||3,criar:x=>[{...parceiro(x.op.nome||'Cadáver animado',x.op.tipo,{v:'V',m:'M'}[x.op.niv[0]]||'I','sacrifique para reduzir dano à metade'),tam:TAMS[x.op.tam],k:'cadaver'}]},
{re:/Réquiem Sombrio$/i,campos:(f,p,D)=>[cNome(),cTipo(PT),['qtd','Cadáveres (máx. seu Carisma)',Array.from({length:Math.max(1,D.car)},(_,i)=>i+1)]],pm:()=>0,
 criar:x=>varios(+x.op.qtd,x.op.nome||'Cadáver',parceiro('',x.op.tipo,'I','até o fim da cena (custo pago pela Música)'))},
{re:/^Domínio Sobre a Morte$/i,campos:()=>[cNome(),['forma','Forma',Object.keys(MV)],cTipo(PT)],pm:()=>2,criar:x=>{
 const [niv,L]=MV[x.op.forma],tipo=L.includes(x.op.tipo)?x.op.tipo:L[0];return [parceiro(x.op.nome||nome(x.op.forma),tipo,niv,'servo morto-vivo')]}},
{re:/^Companheiro Animal/i,campos:()=>[cNome('Animal (lobo, águia…)'),cTipo(COMP)],criar:x=>{
 const nv=nvClasse(x.f,'druida')||nvClasse(x.f,'cacador')||nivel(x.f),niv=nv>=15?'M':nv>=7?'V':'I',n=x.op.nome||'Companheiro ('+x.op.tipo+')';
 return [{...parceiro(n,x.op.tipo,niv),k:'comp-'+x.op.tipo+'-'+norm(n)}]}},
{re:/^Familiar (Elemental)$/i,campos:()=>[cNome(),['especie','Espírito',["Adepto iniciante","Aquin’ne","T’peel","Pakk","Terrier"]]],criar:x=>{
 const o=parc(x.op.especie)||parc('Adepto (tipo de parceiro)')||{};return [{n:x.op.nome||x.op.especie,k:'famel',nota:'Familiar elemental: '+(o.fm||o.I||x.op.especie)}]}},
{re:/^Familiar Ofídico$/i,campos:()=>[cNome()],criar:x=>familiar({...x,op:{...x.op,especie:'Cobra'}},' · não conta no limite de parceiros')},
{re:/^Familiar( (Coruja|Cobra|Sapo|Falcão|Rato|Lagarto|Corvo|Gato|Borboleta|Morcego))?$/i,campos:f=>[cNome(),cFam(f)],criar:x=>familiar(x)},
{re:/^Invocar os Ancestrais$/i,campos:()=>[cNome('Ancestral')],pm:()=>2,criar:x=>varios(d(4)+1,x.op.nome||'Ancestral',{n:'',nota:'Capanga incorpóreo · 1 PV · Defesa igual à sua · +2 no dano de um personagem adjacente (cumulativo) · até o fim da cena'})},
{re:/^Manifestar Totem$/i,campos:()=>[cNome('Animal totêmico'),cTipo(COMP.filter(t=>t!='ajudante'))],pm:()=>3,criar:x=>[{...parceiro(x.op.nome||'Totem',x.op.tipo,'V','até o fim da cena'),k:'totem'}]},
{re:/Montaria Sagrada/i,campos:()=>[cNome(),['base','Montaria',montarias()]],pm:()=>2,criar:x=>{
 const c=montaria(x.op.base,(nvClasse(x.f,'paladino')||nivel(x.f))>=11?'M':'V','até o fim da cena');c.n=x.op.nome||'Montaria Sagrada';c.k='sagrada';return [c]}},
{re:/^(Caminho do Cavaleiro: )?Montaria$/i,campos:()=>[cNome(),['base','Montaria',montarias()]],criar:x=>{
 const c=montaria(x.op.base,(nvClasse(x.f,'cavaleiro')||nivel(x.f))>=11?'M':'V','+5 em Adestramento e Cavalgar');c.n=x.op.nome||x.op.base;c.k='montaria';return [c]}},
{re:/^Escolhido de Allihanna$/i,campos:()=>[cNome('Animal'),cTipo(COMP)],pm:()=>2,criar:x=>[{...parceiro(x.op.nome||'Animal de Allihanna',x.op.tipo,'I','chega em 1d4 minutos, até ser dispensado'),k:'allihanna'}]}
];
const nivel=f=>(f.classes||[]).reduce((a,c)=>a+(+c.niv||0),0)||1;
const nvClasse=(f,n)=>(f.classes||[]).filter(c=>norm(c.n||'').includes(n)).reduce((a,c)=>a+(+c.niv||0),0);
})();
