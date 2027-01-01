/* LADINO e Ventanista: ações com custo em PM, lembretes e truques. Linhas de rolagem: tabela-poderes.js. */
const LAD=(()=>{
const qt=(f,n)=>(f.pod||[]).filter(p=>p.n==n&&p.on!==false).length;
const nv=f=>(f.classes||[]).filter(c=>/^(Ladino|Ventanista)/i.test(c.n||'')).reduce((a,c)=>a+(+c.niv||0),0);
const cd=(f,a)=>{const D=derive(f);return 10+D.meio+(+D.atr[a]||0)};
const d=(n,l)=>Array.from({length:n},()=>1+Math.floor(Math.random()*l)).reduce((a,b)=>a+b,0);
/* nome: [PM, efeito, rolagem] */
const USOS={
 'Velocidade Ladina':[2,'ação de movimento adicional (1/rodada)'],
 'Rolamento Defensivo':[2,'dano reduzido à metade; você fica caído'],
 'Mãos Rápidas':[1,'teste de Ladinagem como ação livre (1/rodada)'],
 'Emboscar (Ladino)':[2,'ação padrão adicional na primeira rodada'],
 'Oportunismo':[2,'ataque corpo a corpo contra inimigo adjacente ferido por aliado'],
 'Assassino em Série':[2,'Ataque Furtivo uma segunda vez na rodada'],
 'Mestre Assassino':[2,'Assassinar melhorado (some ao custo de Assassinar)'],
 'Mestre Envenenador':[2,'veneno potencializado'],
 'Capa de Lâminas':[6,'cone de 6 m com 8 adagas: um ataque contra a Defesa de cada alvo; Ataque Furtivo reduzido em 50%'],
 'Truque da Capa':[2,'camuflagem leve por 1 rodada'],
 'Shunpô':[3,'teleporte até a arma arremessada (alcance curto)'],
 'Virar a Casaca':[1,'remove o disfarce e tenta se esconder'],
 'Embaralhar':[1,'troca de lugar com uma cópia restante'],
 'Execução Desonesta':[2,'ataque adicional no mesmo alvo'],
 'Salto de Fé':[1,'teste de Religião para amortecer a queda'],
 'Rei do Crime':[6,'assassinos capangas (Defesa 17, dano 1d6+5, Furtivo +4d6); 1/cena',()=>d(2,4)+2],
 'Saltar das Sombras':[0,f=>`Atletismo CD ${15+nv(f)}`,f=>rolar('1d20+'+derive(f).sk.atle.tot,1).tot],
 'Enganar os Olhos':[0,f=>`após passar por inimigo: Reflexos CD ${cd(f,'des')} evita`]};
const LEMBRE={'Evasão':'Reflexos para metade: passou, não sofre dano','Evasão Aprimorada':'passou: nenhum dano; falhou: metade','Evasão (Ladino)':'Reflexos para metade: passou, não sofre dano','Evasão Aprimorada (Ladino)':'passou: nenhum dano; falhou: metade',
 'Olhos nas Costas':'não pode ser flanqueado','Veneno Potente':'CD dos seus venenos +5','Veneno Persistente':'a dose dura três ataques',
 'Bombardeiro Furtivo':'Ataque Furtivo com preparados de dano','Chefe de Gangue':'capangas: Furtivo +1d6 e Evasão','Papo Furado':'passe em Diplomacia e depois em Enganação (ver poder)',
 'Improvisação Arcana':'ver margem do teste de Misticismo no pergaminho','Ladrão Arcano':'ao ferir conjurador com Furtivo, roube uma magia que o viu lançar',
 'Truque do Chapéu':'movimento: arremesse um item vestido (ver poder)','Duplicatas Trapaceiras':'Imagem Espelhada: +3 PM, cópias viram capangas',
 'Trapaceiro Divino':'truques podem ser magias divinas (Carisma)',
 'Precisão Assassina':'Assassinar alcança a mesma distância do Furtivo','Disfarce Elaborado':'disfarces simulam habilidades úteis (ver poder)',
 'Provocação Ousada':'1º turno da cena: ação completa para provocar (ver poder)',
 'Vi Veri Veniversum Vivus Vici':'recebe Duelo e um poder de outra classe'};
const nvV=f=>(f.classes||[]).filter(c=>/^Ventanista/i.test(c.n||'')).reduce((a,c)=>a+(+c.niv||0),0);
const FONTES=['Truque Mágico','Truque de Palco','Truques do Ofício'];
const circ=f=>[1,6,10,14].filter(n=>nvV(f)>=n).length;
const total=(f,n)=>!qt(f,n)?0:n=='Truque Mágico'?qt(f,n):n=='Truque de Palco'?3:2+Math.floor(nvV(f)/2);
const vagas=(f,n)=>total(f,n)-(f.mag||[]).filter(m=>m.pex=='lad:'+n).length;
const divina=(f,n)=>n!='Truque de Palco'&&qt(f,'Trapaceiro Divino');
function permitidas(f,n){const of=n=='Truques do Ofício';return (CATALOGO.mag||[]).filter(m=>(m.t!='div'||divina(f,n))&&m.ci<=(of?circ(f):1)&&(!of||/^(enc|ilu)$/.test(m.es)))}
function usar(f,n){const [pm,t,r]=USOS[n];if(pm&&mcCusto(f,{n,cpm:pm})===false)return false;
 logRoll(n,(pm?pm+' PM · ':'')+(typeof t=='function'?t(f):t),r?r(f):'usado','');return true}
function aprender(f,fonte,nome){const s=permitidas(f,fonte).find(m=>norm(m.n)==norm(nome||''));
 if(!s||vagas(f,fonte)<1||f.mag.some(m=>m.n==s.n)){toast('Magia fora das regras do poder, já conhecida ou sem vaga');return false}
 f.mag.push({...JSON.parse(JSON.stringify(s)),id:uid(),pex:'lad:'+fonte});return true}
function html(f){if(!nv(f))return '';const b=(k,n,t)=>`<button type="button" class="mini" data-${k}="${esc(n)}">${esc(t||n)}</button>`;let h='';
 const U=Object.keys(USOS).filter(n=>qt(f,n)),L=Object.keys(LEMBRE).filter(n=>qt(f,n)),F=Object.keys(FONTES).filter(n=>qt(f,n)&&vagas(f,n)>0);
 if(U.length)h+=`<p class="dica">${U.map(n=>b('lad',n,USOS[n][0]?`${n} (${USOS[n][0]} PM)`:n)).join(' ')}</p>`;
 if(L.length)h+=`<p class="dica">Lembretes: ${L.map(n=>b('ladl',n)).join(' ')}</p>`;
 F.forEach(n=>{const k=FONTES.indexOf(n);h+=`<p class="dica">${n} (${vagas(f,n)}): <input id="lad-m${k}" list="lad-l${k}" aria-label="${n}" placeholder="magia"><datalist id="lad-l${k}">${permitidas(f,n).map(m=>`<option value="${esc(m.n)}">`).join('')}</datalist> ${b('ladm',String(k),'Aprender')}</p>`});
 if(qt(f,'O Grande Golpe')){const G=f.ladGolpe||[],max=Math.max(0,+derive(f).atr.int||0);
  h+=`<p class="dica">O Grande Golpe (${G.length}/${max}): ${G.map((x,i)=>b('ladg',String(i),`${x.m} · ${x.t} (0 PM)`)).join(' ')} ${G.length<max?`<input id="lad-g" list="lad-lg" aria-label="magia do golpe" placeholder="magia"><datalist id="lad-lg">${(CATALOGO.mag||[]).map(m=>`<option value="${esc(m.n)}">`).join('')}</datalist> <select id="lad-gt" aria-label="tipo de cena"><option>ação</option><option>exploração</option><option>interpretação</option></select> ${b('ladga','1','Escolher')}`:''} ${G.length?b('ladgz','1','Nova aventura'):''}</p>`}
 return h}
if(typeof PEXT=='object'){const h0=PEXT.html;PEXT.html=f=>h0(f)+html(f)}
document.addEventListener('click',e=>{const x=e.target.closest('#v-fichas [data-lad],#v-fichas [data-ladl],#v-fichas [data-ladm],#v-fichas [data-ladg],#v-fichas [data-ladga],#v-fichas [data-ladgz]'),f=x&&cur();if(!f)return;const k=x.dataset;
 if(k.lad){if(!usar(f,k.lad))return}
 else if(k.ladl){const t=LEMBRE[k.ladl];logRoll(k.ladl,typeof t=='function'?t(f):t,'lembrete','')}
 else if(k.ladm){if(!aprender(f,FONTES[+k.ladm],document.getElementById('lad-m'+k.ladm).value))return}
 else if(k.ladg){const g=f.ladGolpe[+k.ladg];logRoll('O Grande Golpe',`${g.m} sem gastar PM (cena de ${g.t}, limite 20 PM, Int)`,'usado','')}
 else if(k.ladga){const m=(CATALOGO.mag||[]).find(m=>norm(m.n)==norm(document.getElementById('lad-g').value));if(!m)return toast('Escolha uma magia da lista');(f.ladGolpe||(f.ladGolpe=[])).push({m:m.n,t:document.getElementById('lad-gt').value})}
 else delete f.ladGolpe;
 save();renderFichas()});
return {USOS,usar,aprender,permitidas,vagas};
})();
