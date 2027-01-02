/* Automação do Bruxeiro (Mitos de Arton). Usa o motor de mitos-racas.js. */
(function(){
'use strict';
if(!window.MITOSR)return;
const {ACOES,achar,passivo}=MITOSR,B='Bruxeiro';
const nv=f=>paNivel(f,'bruxeiro'),int=f=>num(derive(f).atr.int),intL=f=>Math.max(0,Math.min(int(f),nv(f)));
const tb=(f,n)=>!!achar(f,B,n),esc_=(f,e)=>tb(f,'Escola da '+e)||tb(f,'Escola do '+e);
const vet=(f,e)=>esc_(f,e)&&tb(f,'Bruxeiro Veterano'),mes=(f,e)=>esc_(f,e)&&tb(f,'Bruxeiro Mestre');
const liga=(f,k)=>(f.ef||[]).some(e=>e.pex=='bx:'+k&&e.on);
const uso=(n,pm,txt,o)=>ACOES.push([B,n,{pm,txt:typeof txt=='function'?txt:()=>txt,...o}]);
const lem=(n,txt)=>uso(n,0,txt,{rot:'lembrete'});
/* arma de bruxeiro: item do inventário escolhido no cartão; sem escolha, a primeira "espada" */
const armas=f=>(f.inv||[]).filter(x=>x.dano||/espada|adaga|sabre|cimitarra|katana|florete|montante|besta/i.test(x.n));
const arma=f=>(f.inv||[]).find(x=>x.id==f.bxArma)||armas(f).find(x=>/espada/i.test(x.n));
const naArma=(f,w)=>{const a=arma(f);return !!a&&w.id==a.id};
const noAlvo=(f,alvo,v)=>{const a=arma(f);return [alvo,v,a?'i:'+a.id:'all']};
/* liga/desliga; o efeito pode ter escopo (3º item). Clicar de novo desliga sem cobrar. */
function lig(n,rot,pm,k,efs,txt,o){uso(n,0,txt,{rot,req:o&&o.req,ganho:f=>{
 if(liga(f,k)){f.ef=f.ef.filter(e=>e.pex!='bx:'+k);return ' · desligado'}
 const c=typeof pm=='function'?pm(f):pm;
 if(c&&mcCusto(f,{n,cpm:c})===false)return ' · sem PM, nada ligado';
 f.ef=f.ef||[];for(const [alvo,v,esc] of efs(f))f.ef.push({n,alvo,v,esc:esc||'all',on:true,cena:true,pex:'bx:'+k});
 return c?` · −${c} PM`:''}})}

/* ---------- passivos ---------- */
passivo(B,'Sinais',(f,atr)=>({pm:atr.int}));
passivo(B,'Olhos Laranjas',(f,atr)=>{const v=Math.max(0,Math.min(atr.int,nv(f))),o={'sk:intu':v,'sk:perc':v,'sk:refl':v};
 if(tb(f,'Olhos do Andarilho'))o['sk:cura']=o['sk:sobr']=v;return o});
passivo(B,'Cicatrizes',()=>({'sk:inti':2,rd:5}));
passivo(B,'Apático',()=>({'resc:medo':5}));
passivo(B,'Lobo Branco',()=>({'resc:veneno':5}));
passivo(B,'Escola do Gato',()=>({'sk:enga':2,'sk:furt':2,'sk:ladi':2}));
passivo(B,'Escola do Urso',f=>({pv:3+nv(f)}));
passivo(B,'Bruxeiro Veterano',f=>esc_(f,'Serpente')?{pm:nv(f)}:{});

/* ---------- Arma Letal ---------- */
const maxD=f=>1+Math.floor((nv(f)-1)/4),qtd=f=>Math.max(1,Math.min(num(f.bxDados)||maxD(f),maxD(f)));
const DADOS=[4,6,8,10,12];
uso('Arma Letal',0,f=>arma(f)?`na arma: ${arma(f).n}`:'escolha a arma de bruxeiro no cartão',{rot:'ativar / encerrar',req:f=>!arma(f)&&'Escolha a arma de bruxeiro',ganho:f=>{
 if(liga(f,'letal')){f.ef=f.ef.filter(e=>!['bx:letal','bx:passo'].includes(e.pex));return ' · encerrada'}
 const lobo=vet(f,'Lobo')&&f.bxLobo,luz=vet(f,'Grifo')&&f.bxLuz,c=qtd(f)+(lobo?3:0)+(luz?1:0);
 if(mcCusto(f,{n:'Arma Letal',cpm:c})===false)return ' · sem PM';
 f.ef=f.ef||[];f.ef.push({n:'Arma Letal',alvo:'bx',v:qtd(f),esc:'all',on:true,cena:true,pex:'bx:letal',luz:!!luz});
 if(lobo){const [alvo,v,esc]=noAlvo(f,'passo',1);f.ef.push({n:'Arma Letal (Lobo)',alvo,v,esc,on:true,cena:true,pex:'bx:passo'})}
 return ` · +${qtd(f)} dado(s) · −${c} PM`}});
XD.add((f,w)=>{const e=(f.ef||[]).find(x=>x.pex=='bx:letal'&&x.on),L=[];if(!naArma(f,w))return L;
 if(e&&!tb(f,'Malandro')){const p=(nv(f)>=20?1:0)+(f.bxExt&&tb(f,'Exterminador de (Criatura)')?1:0);
  L.push({d:e.v+'d'+DADOS[p],t:tb(f,'Venomância')?'perda de vida':e.luz?'luz':'',n:'Arma Letal',mult:false})}
 if(liga(f,'cacador'))L.push({d:f.bxExt&&tb(f,'Exterminador de (Criatura)')?'3d6':'2d8',t:'',n:'Vínculo do Caçador',mult:false});
 return L});

/* ---------- ataque ---------- */
lig('Arma Incisiva','próximo ataque (2 PM)',2,'inc',f=>[noAlvo(f,'atk',intL(f))],f=>`+${intL(f)} no ataque; desligue depois do teste${nv(f)>=20?' · role dois dados e use o melhor':''}`);
lig('Escola do Lobo','margem de ameaça',0,'lobo',f=>[noAlvo(f,'crit',1)],'+1 na margem da arma de bruxeiro');
lig('Escola da Mantícora','duas armas',0,'mant',f=>achar(f,'','Estilo de Duas Armas')||(f.pod||[]).some(p=>p.n=='Estilo de Duas Armas')?[]:[['atk',-2]],'dois ataques na ação agredir');
lig('Fulgor Negro','perder 5 PV',0,'fulgor',()=>[['atk',2],['dano',2],['rd',5]],'+2 ataque e dano, RD 5 até o próximo turno; esses PV só voltam com descanso',{req:f=>!liga(f,'fulgor')&&num(f.pv.v)<=5&&'PV insuficientes'});
const ful=ACOES[ACOES.length-1][2],g0=ful.ganho;ful.ganho=f=>{const ja=liga(f,'fulgor'),r=g0(f);if(!ja)f.pv.v=num(f.pv.v)-5;return r};
lig('Vínculo do Caçador','contra abissal/lefou/morto-vivo',0,'cacador',()=>[['bx',1]],'dados extras na arma de bruxeiro');
lig('Escola do Urso','armadura pesada',0,'urso',f=>{const o=[];if(vet(f,'Urso'))o.push(['rd',5]);
 if(mes(f,'Urso'))o.push(['def',int(f)-Math.max(0,num(f.bxDes))]);return o},'benefícios de veterano/mestre com armadura pesada');
for(const [k,n] of [['enga','Enganação'],['furt','Furtividade'],['ladi','Ladinagem']])
 lig('Escola do Gato',n+' (3 PM)',3,'gato'+k,f=>[['sk:'+k,int(f)]],'Inteligência em '+n+' até o fim da cena',{req:f=>!mes(f,'Gato')&&'Requer Bruxeiro Mestre'});

/* ---------- sinais ---------- */
const SIN={Aard:[2,'Soco de Arsenal, ou +10 no próximo teste de desarmar'],Axii:[2,'Enfeitiçar, ou +5 no próximo Diplomacia/Enganação/Jogatina',1],
 Igni:[2,'Explosão de Chamas, ou em chamas (Reflexos evita)'],Quen:[2,'Campo de Força, ou reação: RD 15 contra o próximo dano'],
 Yrden:[4,'círculo de 3m: terreno difícil e lentidão (Fortitude evita)']};
const marcado=(f,poder,s)=>(f.pod||[]).some(p=>p.s==B&&p.n==poder&&p.on!==false&&p.bxSin==s);
const custoS=(f,s,base)=>Math.max(1,base-(esc_(f,'Serpente')?1:0)-(marcado(f,'Sinal Favorito',s)?1:0)-(f.bxSoz&&tb(f,'Viajante Solitário')?1:0));
const cdS=(f,D,s,mental)=>10+D.meio+D.atr.int+(PEXT.cdExtra?PEXT.cdExtra(f,D):0)+(vet(f,'Serpente')?1:0)+(marcado(f,'Sinal Poderoso',s)?2:0)+(mental&&tb(f,'Terror Mental')?2:0);
const sinal=(poder,s,base,txt,mental,req)=>uso(poder,f=>custoS(f,s,base),(f,D)=>`${txt} · CD ${cdS(f,D,s,mental)}`,{rot:'lançar '+s,req});
for(const s in SIN)sinal('Sinal '+s,s,SIN[s][0],SIN[s][1],SIN[s][2]);
sinal('Escola da Garça','Sanai',2,'Curar Ferimentos, ou remove condição de metabolismo/veneno');
sinal('Escola do Lobo','Gladii',2,'Arma Mágica, ou aumenta os dados de Arma Letal no próximo ataque',0,f=>!mes(f,'Lobo')&&'Requer Bruxeiro Mestre');
uso('Purgatório',0,(f,D)=>{const q=nv(f)>=14?6:3;let t=0;for(let i=0;i<q;i++)t+=dR(6);return `${q}d6 = ${t} de impacto na área do Yrden (Fortitude CD ${cdS(f,D,'Yrden')} reduz à metade)`},{rot:'dano'});

/* ---------- usos ---------- */
uso('Ataque em Sequência',2,'1/rodada: ataque adicional com a arma de bruxeiro');
uso('Cambalhota',1,'reação: move até metade do deslocamento');
uso('Disparo Oculto',1,'ataque extra com a besta de uma mão');
uso('Lendas e Histórias',1,'role de novo o teste de informação ou identificação');
uso('Linha de Fogo',1,'Igni em linha (some ao custo do sinal)');
uso('Sobrepeliz Espinhosa',2,(f,D)=>`agressor sofre o dano reduzido pelo Quen (Reflexos evita, CD ${cdS(f,D,'Quen')})`);
lem('Afiação','o dano extra de Arma Letal ignora até 10 de RD');
lem('Rei da Caçada','no crítico com Arma Letal: +2 no dano por dado extra');
lem('Absorção de Sobrepeliz','fim do combate: metade dos PV temporários do Quen vira cura');

uso('Escola do Grifo',f=>2+qtd(f)-1,f=>{let t=0;const q=1+qtd(f);for(let i=0;i<q;i++)t+=dR(6);f.pv.t=Math.max(num(f.pv.t),t);return `${q}d6 = ${t} PV temporários para você e aliados em alcance curto`},{rot:'PV temporários (usa o seletor de dados)',req:f=>!mes(f,'Grifo')&&'Requer Bruxeiro Mestre'});

/* ---------- dano dos sinais (Igni, Aard) ---------- */
const piro=f=>tb(f,'Piromância'),temido=f=>tb(f,'Temido')&&f.bxMedo;
const rolaN=(q,f,fogo)=>{let t=0;for(let i=0;i<q;i++)t+=dR(6)+(fogo&&piro(f)?1:0)+(temido(f)?1:0);return t};
const tipoIgni=f=>{const t=f.bxTipo||'fogo',h=f.bxHerm;return h&&tb(f,'Tirano Hermético')?h:t};
const TIPOS={fogo:['fogo','em chamas'],acido:['ácido','vulnerável'],eletricidade:['eletricidade','frustrado'],frio:['frio','lento'],luz:['luz','ofuscado'],trevas:['trevas','enjoado']};
const igniDano=(rot,q,base,nome,req)=>uso('Sinal Igni',f=>custoS(f,'Igni',base)+(f.bxTipo&&f.bxTipo!='fogo'&&esc_(f,'Lince')?1:0)+(f.bxLinha&&tb(f,'Linha de Fogo')?1:0),(f,D)=>{
 const t=TIPOS[tipoIgni(f)]||TIPOS.fogo,r=rolaN(q,f,t[0]=='fogo');
 return `${nome}: ${q}d6 = ${r} de ${t[0]}${temido(f)?' (+1/dado Temido)':''}${t[0]=='fogo'&&piro(f)?' (+1/dado Piromância)':''} · ${f.bxLinha&&tb(f,'Linha de Fogo')?'linha':'área'} · Reflexos CD ${cdS(f,D,'Igni')} reduz à metade${f.bxTipo&&f.bxTipo!='fogo'?` · falhar: ${t[1]}`:''}`},{rot:rot,req});
igniDano('Igni: dano (Explosão de Chamas)',2,2,'Explosão de Chamas');
igniDano('Igni: Bola de Fogo',6,8,'Bola de Fogo',f=>!vet(f,'Lince')&&'Requer Bruxeiro Veterano (Lince)');
igniDano('Igni: Relâmpago',6,8,'Relâmpago',f=>!vet(f,'Lince')&&'Requer Bruxeiro Veterano (Lince)');
uso('Escola do Lince',16,'Trumm: Relâmpago Flamejante de Reynard (completa); descarrega após três usos do efeito misto; exige as duas mãos livres',{rot:'Trumm (16 PM)',req:f=>!mes(f,'Lince')&&'Requer Bruxeiro Mestre'});
uso('Escola da Serpente',16,(f,D)=>`sinal de 4º círculo (padrão) · CD ${cdS(f,D,'4º')}${'; gaste +2 PM para reduzir a execução em um passo'}`,{rot:'sinal de 4º círculo',req:f=>!mes(f,'Serpente')&&'Requer Bruxeiro Mestre'});
uso('Escola da Serpente',2,'reduz a execução do próximo sinal em um passo',{rot:'execução −1 passo (+2 PM)',req:f=>!mes(f,'Serpente')&&'Requer Bruxeiro Mestre'});
uso('Escola da Mantícora',2,'terceiro ataque com a arma primária (após dois ataques, um com cada arma)',{rot:'3º ataque (2 PM)',req:f=>!mes(f,'Mantícora')&&'Requer Bruxeiro Mestre'});
uso('Escola da Mantícora',4,'quarto ataque com a arma secundária',{rot:'4º ataque (4 PM)',req:f=>!mes(f,'Mantícora')&&'Requer Bruxeiro Mestre'});
uso('Escola do Lobo',2,'1/rodada: ataque adicional com a arma de bruxeiro',{rot:'ataque adicional (2 PM)',req:f=>!vet(f,'Lobo')&&'Requer Bruxeiro Veterano'});
uso('Escola da Garça',2,f=>`cura +${intL(f)} (Inteligência, até o nível) somada ao efeito de cura`,{rot:'cura +Int (+2 PM)',req:f=>!vet(f,'Garça')&&'Requer Bruxeiro Veterano'});

/* ---------- Exegeta de Glifos: cada cópia do poder guarda um sinal (nome e círculo) ---------- */
uso('Exegeta de Glifos',0,(f,D)=>{const L=(f.pod||[]).filter(p=>p.s==B&&p.n=='Exegeta de Glifos'&&p.bxG);
 if(!L.length)return 'defina o nome e o círculo da magia no cartão';
 const i=L.length==1?0:Math.max(0,Math.min(L.length-1,Math.floor(num(prompt('Qual sinal?\n'+L.map((p,j)=>`${j+1}. ${p.bxG}`).join('\n')))-1)||0)),p=L[i],c=Math.max(1,Math.min(3,num(p.bxC)||1)),b=[2,4,8][c-1],pm=custoS(f,p.bxG,b);
 if(mcCusto(f,{n:p.bxG,cpm:pm})===false)return 'sem PM';return `Sinal ${p.bxG} (${c}º círculo, ${pm} PM) · CD ${cdS(f,D,p.bxG)}`},{rot:'lançar glifo (cobra o PM ao usar)',req:f=>!(f.pod||[]).some(p=>p.s==B&&p.n=='Exegeta de Glifos'&&p.bxG)&&'Defina o glifo no cartão'});
ACOES[ACOES.length-1][2].pm=0;

/* ---------- Alma Íntegra: bônus cumulativo por perícia repetida ---------- */
const ai=f=>Math.min(num(f.bxAI),int(f));
uso('Alma Íntegra',0,f=>`próximo teste da mesma perícia: +${ai(f)} (limite Int ${int(f)})`,{rot:'mesma perícia (+1)',ganho:f=>{f.bxAI=Math.min(int(f),num(f.bxAI)+1);return ` · acumulado +${f.bxAI}`}});
uso('Alma Íntegra',0,'bônus perdido',{rot:'outra perícia (zera)',ganho:f=>{f.bxAI=0;return ''}});

/* ---------- lembretes e poderes sem efeito numérico automático ---------- */
lem('Temido','imune a medo; criaturas sob medo sofrem +1 por dado (ataques e sinais; marque “alvo sob medo” no cartão: vale nos sinais de dano)');
lem('Tirano Hermético','Igni (Lince), Grifo avançado e Igni Gladii podem causar luz (ofuscado) ou trevas (enjoado): escolha no cartão');
lem('Piromância','+1 de dano por dado de fogo (já soma no Igni)');
lem('Igni Gladii','Gladii: 2º e 3º aprimoramentos; o dano da arma muda para o tipo escolhido');
lem('Asas Guardiãs','Grifo mestre: você +5 na Defesa e aliados afetados +2, enquanto durarem os PV temporários');
lem('Couro de Aço','Cota de Bruxeiro conta como armadura pesada (exceto liberdade de movimentos)');
lem('Presas','arma secundária não precisa ser leve para o efeito básico da Mantícora');
lem('Exótico','qualquer arma de corte (ou perfuração, no Gato) pode ser arma de bruxeiro');
lem('Aço e Prata','segunda arma de bruxeiro; Exterminador afeta outro tipo de criatura');
lem('Arma da Víbora','esotérico aplicado na arma vale para os sinais; Arma Letal soma no dano dos sinais');
lem('Malandro','Ataque Furtivo com nível de bruxeiro; perde Arma Letal');
lem('Vagabundo','um poder de ladino cujos pré-requisitos cumpra');
lem('Carpeado','Adestramento CD 20: cavalo de guerra (parceiro veterano; mestre no 15º)');
lem('Curandeiro do Forte','maleta: teste de Cura, +1 dado de cura a cada 10 pontos (1 criatura por cena)');
lem('Alquimista do Forte','óleo ou veneno na arma de bruxeiro: dano sobe um passo (ligue o botão abaixo)');
lig('Alquimista do Forte','óleo/veneno ativo',0,'alq',f=>[noAlvo(f,'passo',1)],'+1 passo de dano na arma enquanto o item durar');
lem('Venomância','Arma Letal vira perda de vida (processo de 1 dia, T$ 250; o dado extra já sai como perda de vida)');
lem('Ferreiro do Forte','trocar a arma: 1 hora e T$ 50, Ofício (armeiro) CD 20');
lem('Artesão Independente','itens superiores (2 melhorias) e poções arcanas de 1º ao 3º círculo');
lem('Entalhador de Runas','itens mágicos menores: 2 meses e metade do valor do encanto');
lem('Taxidermista','troféu: criaturas do tipo abaladas (Vontade CD Int); +2 em testes contra elas');
lem('Ouro para o Bruxeiro',f=>`ganho em T$ +${nv(f)>=11?20:10}%`);
lem('Conhecimento Amplo','treinado em duas perícias de bruxeiro (marque na ficha)');
lem('Sinal Favorito','−1 PM no sinal escolhido (escolha no cartão)');
lem('Sinal Poderoso','+2 na CD do sinal escolhido (escolha no cartão)');
lem('Terror Mental','+2 na CD dos sinais com efeito de medo ou mental (já soma)');
lem('Exterminador de (Criatura)','dados de Arma Letal sobem um passo contra o tipo escolhido (marque “alvo do Exterminador”)');
lem('Bruxeiro Veterano','efeitos de veterano da escola (soma sozinho o que tem número)');
lem('Bruxeiro Mestre','efeitos de mestre da escola (botões da escola)');
lem('Viajante Solitário','−1 PM nas habilidades de bruxeiro sem ajuda de aliados na cena (o seletor vale para os sinais)');

/* proficiências da escola: marca na ficha uma vez */
const marca=f=>{if(!(f.pod||[]).some(p=>p.s==B))return;f.prof=f.prof||{armas:[],arm:[]};f.prof.armas=f.prof.armas||[];f.prof.arm=f.prof.arm||[];
 const a=(L,k)=>{if(!L.includes(k))L.push(k)};if(esc_(f,'Lobo'))a(f.prof.armas,'exotica');if(esc_(f,'Urso'))a(f.prof.arm,'pes');if(esc_(f,'Grifo'))a(f.prof.arm,'esc')};

/* ---------- cartão ---------- */
const x0=PEXT.html;PEXT.html=f=>{marca(f);let h=x0(f);if(!(f.pod||[]).some(p=>p.s==B))return h;
 const sel=(a,ops,v)=>`<select ${a}>${ops.map(([k,n])=>`<option value="${esc(String(k))}"${k==v?' selected':''}>${esc(String(n))}</option>`).join('')}</select>`;
 const chk=(k,n)=>`<label><input type="checkbox" data-bx="${k}"${f[k]?' checked':''}> ${n}</label>`;
 const a=arma(f),L=[`<label>Arma de bruxeiro ${sel('data-bx="bxArma"',[['','—'],...armas(f).map(x=>[x.id,x.n])],a?a.id:'')}</label>`,
  `<label>Dados da Arma Letal ${sel('data-bx="bxDados"',Array.from({length:maxD(f)},(_,i)=>[i+1,i+1]),qtd(f))}</label>`];
 if(vet(f,'Lobo'))L.push(chk('bxLobo','+1 passo (3 PM)'));if(vet(f,'Grifo'))L.push(chk('bxLuz','dano de luz (1 PM)'));
 if(tb(f,'Exterminador de (Criatura)'))L.push(chk('bxExt','alvo do Exterminador'));if(tb(f,'Temido'))L.push(chk('bxMedo','alvo sob medo'));if(tb(f,'Linha de Fogo'))L.push(chk('bxLinha','Igni em linha (+1 PM)'));
 if(esc_(f,'Lince'))L.push(`<label>Igni ${sel('data-bx="bxTipo"',[['fogo','fogo'],['acido','ácido (+1 PM)'],['eletricidade','eletricidade (+1 PM)'],['frio','frio (+1 PM)']],f.bxTipo||'fogo')}</label>`);
 if(tb(f,'Tirano Hermético'))L.push(`<label>Hermético ${sel('data-bx="bxHerm"',[['','—'],['luz','luz'],['trevas','trevas']],f.bxHerm||'')}</label>`);
 (f.pod||[]).filter(p=>p.s==B&&p.n=='Exegeta de Glifos').forEach(p=>L.push(`<label>Glifo <input data-bxg="${p.id}" value="${esc(p.bxG||'')}" placeholder="magia" style="width:9em"> ${sel(`data-bxc="${p.id}"`,[[1,'1º'],[2,'2º'],[3,'3º']],p.bxC||1)}</label>`));if(tb(f,'Viajante Solitário'))L.push(chk('bxSoz','sem ajuda nesta cena (−1 PM nos sinais)'));
 if(mes(f,'Urso'))L.push(`<label>Des a retirar da Defesa <input type="number" data-bx="bxDes" value="${num(f.bxDes)}" style="width:4em"></label>`);
 (f.pod||[]).filter(p=>p.s==B&&/^Sinal (Favorito|Poderoso)$/.test(p.n)).forEach(p=>L.push(`<label>${esc(p.n)} ${sel(`data-bxsin="${p.id}"`,[['','—'],...['Aard','Axii','Igni','Quen','Yrden','Sanai','Gladii'].map(s=>[s,s])],p.bxSin||'')}</label>`));
 return h+`<p class="dica">${L.join(' ')}</p>`};
document.addEventListener('change',e=>{const d=e.target.dataset||{};if(d.bxg||d.bxc){const f=cur(),p=f&&f.pod.find(x=>x.id==(d.bxg||d.bxc));if(p){if(d.bxg)p.bxG=e.target.value.trim();else p.bxC=+e.target.value;save();renderFichas()}return}
 if(!d.bx&&!d.bxsin)return;const f=cur();if(!f)return;
 if(d.bx)f[d.bx]=e.target.type=='checkbox'?e.target.checked:e.target.value;
 else{const p=f.pod.find(x=>x.id==d.bxsin);if(p)p.bxSin=e.target.value}
 save();renderFichas()});
})();
