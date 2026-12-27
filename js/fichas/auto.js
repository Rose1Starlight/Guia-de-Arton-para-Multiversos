/* =====================================================================
   HABILIDADES AUTOMÁTICAS — ao escolher a raça ou mudar a classe/nível, a ficha recebe
   · as habilidades da raça (poderes raciais “fixos”; os opcionais — Heróis de Arton, Mitos, Prazeres, os que têm “Pré-requisito:” e as listas de escolha — ficam de fora e saem pelo botão Escolher)
   · as habilidades de classe cujo nível já foi alcançado
   Itens adicionados assim levam a marca  auto:true  e acompanham mudanças (raça trocada,
   nível reduzido). O que você adicionou à mão nunca é removido; o que você apagar de um item
   automático não volta (a menos que clique em “Sincronizar”).  Desligue em Ajustes → Habilidades automáticas.
   ===================================================================== */
const hbKey=p=>[p.t,p.s,p.n].join('|');
const hbNomeNv=s=>norm(String(s).replace(/\(.*?\)/g,'').replace(/\s*[+–-]\s*\d.*$/,''));
/* nível em que uma habilidade de classe é recebida: tabela de níveis (classes do Mitos) → texto da descrição → 1º */
function hbNivel(p,cl){
 if(cl&&cl.nv){const n=norm(p.n);for(const [nv,t] of cl.nv){if(String(t).split(',').some(x=>hbNomeNv(x)==n))return nv}}
 const m=String(p.d||'').slice(0,170).match(/(?:\b[Nn]o|[Aa] partir do|[Aa]o alcançar o|[Aa]o chegar ao)\s+(\d+)[ºª°]\s*nível/);
 return m?+m[1]:1}
function hbDesejadas(f){
 const C=CAT(),out=[],raca=norm(f.raca||'');
 const rs=new Set([raca]);if(/^(aggelus|sulfure)$/.test(raca))rs.add('suraggel');/* Aggelus e Sulfure são suraggels (Herança Divina) */
 if(raca)C.pod.forEach(p=>{if(p.t=='racial'&&!p.o&&!/^Heróis/.test(p.f||'')&&!/Pr[eé]-requisitos?:/.test(p.d||'')&&rs.has(norm(p.s)))out.push(p)});/* poder com “Pré-requisito:” é opcional por natureza: nunca entra sozinho */
 const vistos=new Set();
 f.classes.forEach(c=>{if(!c.n)return;const cl=C.cls.find(k=>k.n==c.n);
  C.pod.forEach(p=>{if(p.t=='ability'&&!p.na&&p.s==c.n&&hbNivel(p,cl)<=c.niv&&!vistos.has(hbKey(p))){vistos.add(hbKey(p));out.push(p)}})});
 /* origem Criação dos Deuses: já vem com o poder Escolhido dos Deuses e o traço de espírito */
 if([f.origem,f.aj&&f.aj.origem2?f.origem2:''].some(o=>norm(o||'')==norm('Criação dos Deuses')))C.pod.forEach(p=>{if((p.t=='geral'&&p.n=='Escolhido dos Deuses')||(p.t=='origem'&&p.s=='Criação dos Deuses'))out.push(p)});
 return out}
/* devolve {add,rem}; não salva nem redesenha */
function hbSync(f,limpar){
 if(limpar)f.hbOff=[];
 const off=new Set(f.hbOff||[]),des=hbDesejadas(f),dk=new Set(des.map(hbKey));
 const rem=f.pod.filter(p=>p.auto&&!dk.has(hbKey(p)));
 f.pod=f.pod.filter(p=>!rem.includes(p));
 const tem=new Set(f.pod.map(hbKey));let add=0;
 des.forEach(p=>{const k=hbKey(p);if(tem.has(k)||off.has(k))return;f.pod.push({...JSON.parse(JSON.stringify(p)),id:uid(),auto:true});tem.add(k);add++});
 return {add,rem:rem.length}}
/* chamado quando raça/classe/nível mudam (respeita o ajuste da ficha) */
function hbAuto(f){
 if(!f||f.aj.auto===false)return;
 const r=hbSync(f);
 if(r.add||r.rem){save();toast((r.add?`+${r.add} habilidade${r.add>1?'s':''} automática${r.add>1?'s':''}`:'')+(r.add&&r.rem?' · ':'')+(r.rem?`${r.rem} removida${r.rem>1?'s':''}`:''))}}
