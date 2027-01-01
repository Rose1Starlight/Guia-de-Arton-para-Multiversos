/* CAÇADOR e Seteiro: passivos (PA), Marca da Presa, armadilhas, ervas e demais ações da ficha. Linhas de rolagem: tabela-poderes.js. */
const CAC=(()=>{
const tem=(f,n)=>(f.pod||[]).some(p=>p.n==n&&p.on!==false);
const qtd=(f,n)=>(f.pod||[]).filter(p=>p.n==n).length;
const nv=f=>(f.classes||[]).filter(c=>/^(Caçador|Seteiro)/.test(c.n||'')).reduce((a,c)=>a+(+c.niv||0),0)||(f.classes||[]).reduce((a,c)=>a+(+c.niv||0),0)||1;
const DADOS=['1d4','1d8','1d12','2d8','2d10'];
const maxM=f=>Math.min(5,1+Math.max(0,Math.floor((nv(f)-1)/4)));
const marca=f=>{const v=(f.tabp||{})['cena|Marca da Presa'];return typeof v=='number'?v:v===true?0:null};
if(typeof PA!='undefined')Object.assign(PA,{
 'Elo com a Natureza':(f,atr)=>({pm:Math.max(0,atr.sab)}),
 'Explorador':(f,atr)=>f.cacTer&&!paPes(f)?{def:Math.max(1,atr.sab)}:{}});
const log=(a,b,c,d)=>logRoll(a,b,c,d==null?'usado':d);
const fim=f=>{save();renderFichas()};
const paga=(f,n,pm)=>!pm||mcCusto(f,{n,cpm:pm})!==false;
const efeito=(f,n,alvo,v,rod)=>{f.ef=(f.ef||[]).filter(e=>!(e.n==n&&e.alvo==alvo));f.ef.push({n,alvo,v,on:true,cena:true,pex:'cac',...(rod?{rod}:{})})};
const cd=f=>{const D=derive(f);return 10+D.meio+D.atr.sab+(typeof PEXT=='object'?PEXT.cdExtra(f,D):0)};
const noMapa=()=>typeof VT!='undefined'&&VT.open&&window.VX;
const alvos=()=>{if(!noMapa())return [];const S=new Set([...(VX.alvos||[])].map(String));return vtToks().filter(t=>S.has(String(t.id)))};
function conds(ids){if(!ids||!noMapa()||!VX.poeCond)return;const L=alvos();L.forEach(t=>ids.forEach(i=>VX.poeCond(t,i)));if(L.length)vtDraw()}
const op={pm:0,erva:1,tipo:'combatente'};

/* ---------- Marca da Presa ---------- */
function marcar(f){const k=Math.min(+op.pm||0,maxM(f)-1);if(!paga(f,'Marca da Presa',k+1))return;(f.tabp=f.tabp||{})['cena|Marca da Presa']=k;
 log('Marca da Presa',(k+1)+' PM',`+${DADOS[k]} no dano contra a presa`+(tem(f,'Olho do Falcão')?' · alcance longo':'')+(tem(f,'Tocaia Habilidosa')?` · CD +${k+1} contra ela (dobra no Inimigo)`:''))}
/* ---------- Ervas Curativas ---------- */
function ervas(f){const x=Math.max(1,+op.erva||1);if(!paga(f,'Ervas Curativas',x))return;const r=rolar(x+(tem(f,'Curandeiro dos Ermos')?'d8':'d6'),1);
 log('Ervas Curativas',x+' PM',r.det,r.tot);if(typeof vtmPvMuda=='function')alvos().forEach(t=>vtmPvMuda(t.id,r.tot,'cura','Ervas Curativas'))}
/* ---------- Armadilhas (3 PM) ---------- */
const ARM={'Armadilha: Laço':['Reflexos: passou fica caída, falhou fica agarrada','',['agarrado']],
 'Armadilha: Arataca':['agarrada (Força ou Acrobacia solta)','2d6',['agarrado']],
 'Armadilha: Rede':['todas na área ficam enredadas; terreno difícil; CD 25 solta','',['enredado']],
 'Armadilha: Espinhos':['Reflexos reduz à metade','6d6']};
function armadilha(f,n){const [txt,dado,c]=ARM[n];if(!paga(f,n,3))return;const D=derive(f),a=tem(f,'Armadilheiro')?D.atr.sab:0;
 const r=dado?rolar(dado+(a?sgn(a):''),1):null;
 log(n,`3 PM · CD ${cd(f)+a}`,txt+(tem(f,'Armadilha Alquímica')?' · pode gastar um preparado':'')+(r?' · dano '+r.det:''),r?r.tot:null);conds(c)}
/* nome: [PM, texto, extra(f)] */
const USOS={
 'Emboscar (Caçador)':[2,'ação padrão adicional (1ª rodada)'],
 'Camuflagem':[2,'esconder-se sem camuflagem ou cobertura'],
 'Sombra dos Ermos':[1,'camuflagem leve, sustentada'],
 'Avanço do Predador':[1,'mova-se até a presa que se afastou (1/rodada)'],
 'Ímpeto (Caçador)':[1,'+6 m de deslocamento por 1 rodada',f=>efeito(f,'Ímpeto','desl',6,1)],
 'Disparo Constritor':[2,'após mirar: desarmar, empurrar ou quebrar com um ataque à distância'],
 'Rajada de Flechas':[2,'um ataque contra cada inimigo a 3 m do ponto; dano +2 por acerto'],
 'Pega!':[1,'agarrar com o companheiro animal usando Adestramento',f=>{const k=marca(f),r=rolar('1d20+'+derive(f).sk.ades.tot+(k!=null?'+'+DADOS[k]:''),1);log('Pega!','manobra',r.det,r.tot)}]};
function usar(f,n){const u=USOS[n];if(!u||!tem(f,n)||!paga(f,n,u[0]))return;log(n,u[0]+' PM',u[1]);if(u[2])u[2](f)}
const temPM=(f,n)=>{const m=f.tabp||(f.tabp={}),k='cena|cacHeroi',ja=num(m[k]),q=Math.min(2,derive(f).nivel-ja);if(q<=0)return toast('Limite da cena atingido');m[k]=ja+q;f.pm.t=num(f.pm.t)+q;log(n,'PM temporários','acertou um vilão','+'+q)};
const recupera=(f,n,q)=>{f.pm.v=Math.min(derive(f).pmMax,num(f.pm.v)+q);log(n,'recupera PM','','+'+q)};
const ACOES=[
 ['Explorador',f=>f.cacTer?'✓ No meu terreno (Defesa)':'Estou no meu terreno',f=>{f.cacTer=!f.cacTer}],
 ['Escaramuça',()=>'Movi 6 m (Escaramuça)',f=>{if(paPes(f))return toast('Não vale de armadura pesada');efeito(f,'Escaramuça','def',tem(f,'Escaramuça Superior')?5:2,1)}],
 ['Lâminas Guardiãs',()=>'Inimigo ao alcance (+2 Defesa)',f=>efeito(f,'Lâminas Guardiãs','def',2,1)],
 ['Herói do Povo',()=>'Acertei um vilão (+2 PM temp.)',f=>temPM(f,'Herói do Povo')],
 ['Batedor Marcial',()=>'Analisei o terreno: recuperar 1 PM',f=>recupera(f,'Batedor Marcial',1)],
 ['Mestre Caçador',()=>'Presa caiu: recuperar 5 PM',f=>recupera(f,'Mestre Caçador',5)]];

/* ---------- companheiro e magias do Elo Maior ---------- */
const TIPOS=['ajudante','assassino','atirador','combatente','destruidor','fortão','guardião','perseguidor','vigilante'];
function companheiro(f){const src=(CATALOGO.par||[]).find(o=>norm(o.n)==norm(op.tipo+' (tipo de parceiro)'));if(!src)return toast('Tipo não encontrado no catálogo');
 f.parc=(f.parc||[]).filter(p=>!p.cacA);f.parc.push({...JSON.parse(JSON.stringify(src)),id:uid(),niv:1,nome:'Companheiro animal',notas:'Companheiro Animal (Caçador)',cacA:1});toast('Companheiro adicionado aos parceiros')}
const ELO=['Abençoar Alimentos','Acalmar Animal','Alarme','Aviso','Conjurar Armadilha','Detectar Ameaças','Orientação','Suporte Ambiental'];
function magia(f,i,nome){const pex='Elo Maior '+i;f.mag=(f.mag||[]).filter(m=>m.pex!=pex);const s=(CATALOGO.mag||[]).find(m=>norm(m.n)==norm(nome));
 if(s&&!f.mag.some(m=>m.n==s.n))f.mag.push({...JSON.parse(JSON.stringify(s)),id:uid(),pex})}

const bt=(a,rot)=>`<button type="button" class="mini" data-cac="${esc(a)}">${esc(rot)}</button>`;
const sel=(k,L,v)=>`<select data-cacs="${esc(k)}" aria-label="${esc(k)}">${L.map(([x,t])=>`<option value="${esc(x)}"${String(x)==String(v)?' selected':''}>${esc(t)}</option>`).join('')}</select>`;
function html(f){if(!f||!Array.isArray(f.pod))return '';const L=[];
 if(tem(f,'Marca da Presa')){const k=marca(f);L.push(sel('pm',Array.from({length:maxM(f)},(_,i)=>[i,`${i+1} PM: +${DADOS[i]}`]),op.pm)+' '+bt('marcar','Marcar presa')+(k!=null?` <b>Presa marcada: +${DADOS[k]}</b>`:''))}
 if(tem(f,'Ervas Curativas')){const m=Math.max(1,derive(f).atr.sab);L.push(sel('erva',Array.from({length:m},(_,i)=>[i+1,(i+1)+' PM']),op.erva)+' '+bt('ervas','Ervas Curativas'))}
 const B=[...Object.keys(ARM).filter(n=>tem(f,n)).map(n=>bt('arm:'+n,n+' (3 PM)')),
  ...Object.keys(USOS).filter(n=>tem(f,n)).map(n=>bt('u:'+n,`${n} (${USOS[n][0]} PM)`)),
  ...ACOES.map((a,i)=>tem(f,a[0])?bt('a:'+i,a[1](f)):'').filter(Boolean)];
 if((f.ef||[]).some(e=>e.pex=='cac'&&e.rod))B.push(bt('turno','Novo turno'));
 if(B.length)L.push(B.join(' '));
 if(tem(f,'Companheiro Animal (Caçador)'))L.push('Companheiro animal: '+sel('tipo',TIPOS.map(t=>[t,t]),op.tipo)+' '+bt('comp','Adicionar aos parceiros'));
 for(let i=0;i<qtd(f,'Elo Com a Natureza Maior')*2;i++)L.push('Elo Maior: '+sel('mag:'+i,[['','escolha a magia…'],...ELO.map(x=>[x,x])],(f.mag||[]).find(m=>m.pex=='Elo Maior '+i)?.n||''));
 return L.map(x=>`<p class="dica">${x}</p>`).join('')}
if(typeof PEXT=='object'){const h0=PEXT.html;PEXT.html=f=>h0(f)+html(f)}
document.addEventListener('change',e=>{const s=e.target.closest&&e.target.closest('#v-fichas [data-cacs]'),f=s&&cur();if(!f)return;const k=s.dataset.cacs;
 if(k.startsWith('mag:')){magia(f,k.slice(4),s.value);return fim(f)}op[k]=s.value});
document.addEventListener('click',e=>{const b=e.target.closest('#v-fichas [data-cac]'),f=b&&cur();if(!f)return;const [a,...r]=b.dataset.cac.split(':'),x=r.join(':');
 if(a=='marcar')marcar(f);else if(a=='ervas')ervas(f);else if(a=='arm')armadilha(f,x);else if(a=='u')usar(f,x);else if(a=='a')ACOES[+x][2](f);else if(a=='comp')companheiro(f);else if(a=='turno')BRB.novoTurno(f);fim(f)});
return {nv,marca,maxM,DADOS,html,ARM,USOS,ELO};
})();
