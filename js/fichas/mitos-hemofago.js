/* Automação do Hemófago (Mitos de Arton). Usa os botões e o motor de js/fichas/mitos-racas.js. */
(function(){
'use strict';
if(!window.MITOSR)return;
const {ACOES,achar}=MITOSR,H='Hemófago';
const niv=f=>paNivel(f,'hemofago'),circ=f=>Math.min(5,1+Math.floor((niv(f)-1)/4)),con=f=>num(derive(f).atr.con);
const tem=(f,n)=>!!achar(f,H,n);
const cd=(f,D)=>10+D.meio+D.atr.con+(PEXT.cdExtra?PEXT.cdExtra(f,D):0);
const uso=(n,pm,txt,o)=>ACOES.push([H,n,{pm,txt:typeof txt=='function'?txt:()=>txt,...o}]);
const liga=(n,pm,fn,txt,o)=>uso(n,pm,txt,{ef:fn,...o});

/* passivos */
const soma=(n,fn)=>{const ant=PA[n];PA[n]=(f,atr,p)=>{const a={...(ant?ant(f,atr,p):{})};if(p.s==H)for(const [k,v] of Object.entries(fn(f,atr,p)))a[k]=(a[k]||0)+v;return a}};
soma('Magias',(f,atr)=>({pm:atr.con}));
soma('Sangue Potente',()=>({'sk:fort':2}));

/* ligáveis */
liga('Adrenalina',3,f=>{const m=niv(f)>=14?2:1;return [['per',m],['rd',2*m],['desl',3*m]]},'perícias, RD e deslocamento até o fim da cena');
liga('Couraça do Defunto',3,f=>[['rd',niv(f)>=14?10:5]],'sem armadura, até o fim da cena');
liga('Rondó de Sangue',0,f=>{const t=dR(20)+num(derive(f).sk.atua.tot);f.mrRondo=t;return [['def',Math.floor(t/10)]]},f=>`Atuação ${f.mrRondo}: +${Math.floor(f.mrRondo/10)} na Defesa`,{rot:'1º turno'});

/* contadores: espíritos, Aurora da Dor, cargas do orbe */
const ajusta=(f,key,alvos,d,max,n)=>{const q=Math.max(0,Math.min(max,num((f.mrCont||{})[key])+d));(f.mrCont=f.mrCont||{})[key]=q;
 f.ef=(f.ef||[]).filter(e=>e.pex!='mrc|'+key);if(q)for(const [alvo,v] of alvos)f.ef.push({n,alvo,v:v*q,on:true,cena:true,pex:'mrc|'+key});return q};
const conta=(n,rot,key,alvos,d,max)=>uso(n,0,f=>`${rot}: agora ${num((f.mrCont||{})[key])}`,{rot,ganho:f=>{ajusta(f,key,alvos,d,max(f),n);return ''}});
const esp=[['def',2],['res',2]];
conta('Agrilhoar os Caídos','+1 espírito','esp',esp,1,f=>Math.max(0,con(f)));
conta('Agrilhoar os Caídos','libertar (+2d6 trevas)','esp',esp,-1,f=>Math.max(0,con(f)));
conta('Aurora da Dor','+20 de dano sofrido','aur',[['dano',1]],1,niv);
conta('Aurora da Dor','zerar','aur',[['dano',1]],-99,niv);
conta('Orbe de Sangue','+1 carga','orbe',[],1,f=>2*niv(f));
conta('Orbe de Sangue','gastar 1 carga (+1 CD)','orbe',[],-1,f=>2*niv(f));

/* usos */
const cura=(f,q)=>{f.pv.v=Math.min(derive(f).pvMax,num(f.pv.v)+q);return ` · +${q} PV`};
uso('Hemofilia',0,'3 PV viram 1 PM temporário para pagar a habilidade',{rot:'3 PV → 1 PM',ganho:f=>{if(num(f.pv.v)<=3)return ' · PV insuficientes';f.pv.v=num(f.pv.v)-3;f.pm.t=num(f.pm.t)+1;return ' · −3 PV, +1 PM temp.'}});
uso('Alma Determinada',1,'com 0 PV ou menos (1/cena)',{ganho:f=>cura(f,3)});
uso('Ária de Dor',5,'não fica inconsciente',{rot:'ativar (5 PM)'});
uso('Ária de Dor',2,'mantém por mais uma rodada',{rot:'manter (2 PM)'});
uso('Diplomacia Cadavérica',1,'conversa com um cadáver');
uso('Manto do Oblívio',2,'PV temporários = 2 × ND do cadáver (anote na ficha)');
uso('Liquefação',6,'poça de 3m de raio; não é alvo, só área');
uso('Puxar as Cordas',3,f=>`Misticismo ${dR(20)+num(derive(f).sk.mist.tot)} contra o ataque ou a CD do alvo`);
uso('Couraça de Espinhos',3,'metade do dano reduzido volta como trevas');
uso('Grimório das Almas',1,'ignora 10 de RD por PM (repita até o círculo máximo)');
uso('Mestre das Marionetes',10,(f,D)=>`servo: PV ${Math.floor(D.pvMax/2)}, Defesa ${D.def}, dano ${circ(f)}d12+${D.atr.con} de trevas`);
uso('Magia Vampírica',2,'some a Hemofagia à magia (role pelo botão Usar, sem o custo dela)');
uso('Linhagens de Sangue',0,'elo sustentado: Hemofilia pode usar os PV do aliado');
uso('Lamento da Inocência',0,'transfira o dano ao orbe, aliado vinculado ou capanga (1/rodada)');
uso('Aperto da Não-Vida',0,()=>'puxe o agarrado: 1d6 de trevas por 3m, role à parte');
uso('Sinfonia da Noite',0,(f,D)=>`Vontade CD ${cd(f,D)}: fascinado e depois vulnerável`);
uso('Caminhos do Sangue',6,'Liquefação como reação; teleporte entre poças');
uso('Maldição da Escuridão',0,(f,D)=>`com o dobro de PM na Hemofagia: Fortitude CD ${cd(f,D)} evita o parasita`);

/* dano: Hemofagia e Explosão de Cadáver */
const FACES=f=>{let x=niv(f)>=20?10:8;if(tem(f,'Saciação'))x+=2;return x};
const pdc=pdConf;
pdConf=function(p){if(p&&p.s==H&&!p.dn){const f=cur();
 if(p.n=='Hemofagia')return {d:'1d'+(f?FACES(f):8),pm:2,tp:'trevas',esc:'',ed:'',rs:'Fortitude (CD Con) reduz à metade; você recupera metade do dano',metade:true,pre:'mr-hemo'};
 if(p.n=='Explosão de Cadáver')return {d:(f?circ(f):1)+'d'+(f&&tem(f,'Explosão Grotesca')?8:6),pm:2,tp:'trevas',esc:'',ed:'',rs:'Reflexos (CD Con) reduz à metade; some a ND do cadáver',metade:true,pre:'mr-expl'}}
 return pdc.apply(this,arguments)};
const ops0=pdOps;
pdOps=function(f,p,dn){const L=ops0.apply(this,arguments);if(p.s!=H||p.dn||p.n!='Hemofagia')return L;
 for(let k=1;k<=Math.floor(niv(f)/4);k++)L.push({k:'hf:'+k,n:`+${k} PM: +${k} dado(s)`,pm:k,add:k+'d'+FACES(f),grp:'hf'});
 const op=(n,id,o)=>{if(tem(f,n))L.push({k:'hf:'+id,n,...o})};
 op('Sanguessuga','sg',{pm:2,nota:'alvo sangrando: dados dobrados'});
 op('Sangue Perfurante','sp',{tipo:'perfuracao',nota:'resistência passa a ser Reflexos'});
 op('Interromper Fluxo Sanguíneo','if',{pm:1,nota:'imóvel 1 rodada (lento se passar)'});
 op('Doador Involuntário','di',{pm:1,nota:'um aliado também é curado'});
 op('Trespassar Sangue','ts',{pm:1,nota:'área em linha de 18m'});
 return L};
const mod0=pdModelo;
pdModelo=function(){const m=mod0.apply(this,arguments),p=PD.p,f=PD.f;
 if(p.s!=H||(p.n!='Hemofagia'&&p.n!='Explosão de Cadáver'))return m;
 const D=derive(f);m.cd+=num(D.atr.con)-num(D.atr[(f.aj&&f.aj.cdAtr)||'int']);
 if(p.n=='Hemofagia'){if(tem(f,'Sangue Potente'))m.cd+=2;
  if(PD.sel['hf:sg']&&PD.sel['hf:sg'].on){m.dice=m.dice.map(d=>({...d,n:d.n*2}));m.st=dstat(m.dice,m.flat);m.txt=dtxt(m.dice,m.flat)}}
 return m};

/* arma de sangue */
uso('Arma de Sangue',2,'arma de sangue até o fim da cena',{ef:()=>[['dano',0]]});
const n0=PEXT.naturais;
PEXT.naturais=f=>{const L=[...n0(f)];if(!(f.ef||[]).some(e=>e.pex=='mr|Hemófago|Arma de Sangue'&&e.on)||!tem(f,'Arma de Sangue'))return L;
 const passos=Math.max(0,Math.floor((niv(f)-3)/5));
 const add=(id,n,dano,tdano,alc,atq)=>L.push({id,n,dano:typeof passoDano=='function'?passoDano(dano,passos):dano,tdano,critA:20,critM:2,atq,datr:atq=='pont'?'':'for',alc,nat:true});
 add('pexvib-mrhs','Arma de Sangue','1d6','Corte','—','luta');
 if(tem(f,'Flechas de Sangue'))add('pexvib-mrhf','Flechas de Sangue','1d8','Perfuração','Médio','pont');
 return L};
})();
