/* =====================================================================
   🗓️ CALENDÁRIO DE ARTON: data, hora, lua, clima e eventos da mesa.
   Aba "Calendário" + botão na barra do VTT. Carregar depois de passar-cena.js.
   Mesa pessoal: localStorage. Campanha: tabela vtt_calendario (supabase/calendario.sql).
   Sem temporizadores: só redesenha quando algo muda e a tela está aberta.
   ===================================================================== */
(function(){
 'use strict';
 const MESES=['Caravana','Pomo','Keenvia','Sirravia','Vigília','Prussvia','Ceifa','Contenda','Clausura','Pharstyth','Véu','Pyra'];
 const SEMANA=['Valk','Hedryl','Luna','Astar','Dallia','Haya','Leen'];
 const EST=[['Primavera','🌱',6,18],['Verão','☀️',5,19],['Outono','🍂',6,18],['Inverno','❄️',7,17]];
 /* [mês, dia, duração, nome, descrição] */
 const FESTAS=[
  [1,1,1,'Dia do Reencontro','Ano novo e equinócio da primavera: celebra a chegada dos refugiados de Lamnor aos pés da estátua de Valkaria.'],
  [1,15,1,'Cerimônia do Plantio','Começo do plantio entre os camponeses; a Ordem de Lena ordena novas clérigas.'],
  [3,20,7,'Sckharal','Semana de festejos em Sckharshantallas.'],
  [4,6,1,'Dia da Memória','Homenagem aos mortos da Guerra Artoniana.'],
  [5,12,1,'Admissão da Ordem da Luz','Norm recebe os candidatos à ordem de cavalaria.'],
  [7,1,1,'Exposição de Inventos','Mostra de engenhocas em Valkaria.'],
  [8,11,7,'Grande Feira','Semana de festa e comércio em Nova Malpetrim.'],
  [9,17,1,'Noite das Máscaras','Fundação de Ahlen; baile de máscaras em Thartann.'],
  [10,7,1,'Noite das Sombras','Espíritos e fadas vagam com mais força; o povo se tranca em casa.'],
  [12,3,1,'Dia da Profecia','Dia de buscar conselhos e profecias com os clérigos.']];
 /* clima: [ícone, nome, ajuste de temperatura] */
 const CEU={sol:['☀️','Céu limpo',2],nuv:['⛅','Parcialmente nublado',0],enc:['☁️','Encoberto',-2],chu:['🌧️','Chuva',-3],tem:['⛈️','Tempestade',-4],neb:['🌫️','Neblina',-2],ven:['💨','Ventania',-2],nev:['🌨️','Neve',-6],cal:['🥵','Calor intenso',7],are:['🏜️','Tempestade de areia',3]};
 /* região: nome, temperatura média por estação, pesos do céu */
 const ZONAS={temp:['Temperada',[18,26,15,5],{sol:30,nuv:25,enc:15,chu:18,tem:5,neb:4,ven:3}],
  trop:['Tropical',[27,30,27,23],{sol:22,nuv:22,enc:12,chu:30,tem:10,neb:4}],
  des:['Deserto',[29,38,28,18],{sol:62,nuv:14,cal:12,ven:7,are:5}],
  fria:['Fria',[0,8,-2,-16],{sol:15,nuv:18,enc:25,nev:30,ven:9,neb:3}]};
 const REP={nao:'Não repete',ano:'Todo ano',mes:'Todo mês',dias:'A cada X dias'};
 const COR={ac:'Padrão',red:'Vermelho',gold:'Dourado',green:'Verde',violet:'Violeta'};

 const mod=(a,b)=>((a%b)+b)%b,int=(v,min,max)=>Math.min(max,Math.max(min,Math.round(+v)||0));
 function sorte(txt){let h=2166136261;for(const c of txt)h=Math.imul(h^c.charCodeAt(0),16777619);
  h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^h>>>16)>>>0)/4294967296}

 const novo=()=>({cal:null,ano:1420,m:1,d:1,min:480,v:2,zona:'temp',sem:Math.random().toString(36).slice(2,9),wd:5,rer:{},clima:{},oculto:false});
 /* junta o que foi salvo com o padrão; datas salvas antes da v2 usavam o dia da semana errado */
 const salvo=(o,extra)=>{const x=Object.assign(novo(),extra,o);if(o&&!o.v&&!o.wd&&!o.cal)x.wd=5;x.v=2;x.cal=valida(x.cal);return x};
 let S=novo(),N=[],cid,pronto=false,canal=null,seq=0,sel=null,ver=null,ed=null,erro='',rasc=null,tg=0,voando=0,pend=new Map(),memo={};

 /* ---------- calendário em uso: o de Arton (S.cal vazio) ou o criado pelo mestre ---------- */
 const ARTON={meses:MESES.map(n=>[n,30]),semana:SEMANA,luas:[['Vitália',29]],nimb:true,prim:1};
 /* limpa o que veio digitado, salvo ou da nuvem; devolve null se não der um calendário válido */
 function valida(c){if(!c)return null;const nm=v=>String(v||'').trim().slice(0,30);
  const meses=(c.meses||[]).map(x=>[nm(x[0]),int(x[1],1,99)]).filter(x=>x[0]).slice(0,24),semana=(c.semana||[]).map(nm).filter(Boolean).slice(0,14);
  if(!meses.length||!semana.length)return null;
  return{meses,semana,luas:(c.luas||[]).map(x=>[nm(x[0]),int(x[1],4,999)]).filter(x=>x[0]).slice(0,3),nimb:!!c.nimb,prim:int(c.prim,1,meses.length)}}
 const def=()=>S.cal||ARTON,nMes=()=>def().meses.length,len=m=>def().meses[m-1][1],mes=m=>(def().meses[m-1]||['?'])[0];
 const antesDe=m=>def().meses.slice(0,m-1).reduce((a,x)=>a+x[1],0),total=()=>antesDe(nMes()+1);
 const eNimb=(m,d)=>d>len(m);

 /* ---------- datas ---------- */
 /* Dias de Nimb: 2 a 8 por ano, todos juntos no fim de um mês sorteado (derivados da semente, nada a guardar) */
 const chave=y=>y+'|'+(S.rer[y]||0)+'|'+S.sem,qNimb=y=>def().nimb?2+Math.floor(sorte(chave(y)+'q')*7):0;
 function ano(y){const k=chave(y);if(memo[k])return memo[k];
  const nimb=Array(nMes()+1).fill(0);nimb[1+Math.floor(sorte(k+'m')*nMes())]=qNimb(y);
  const dias=[];for(let m=1;m<=nMes();m++){for(let d=1;d<=len(m)+nimb[m];d++)dias.push([m,d])}
  return memo[k]={nimb,dias}}
 const ordem=(y,m,d)=>{const a=ano(y);let o=0;for(let i=1;i<m;i++)o+=len(i)+a.nimb[i];return o+d-1};
 function corrido(y,m,d){const t=total();let n=ordem(y,m,d)+(y-1420)*t;for(let i=1420;i<y;i++)n+=qNimb(i);for(let i=y;i<1420;i++)n-=qNimb(i);return n}
 function soma(y,m,d,q){let o=ordem(y,m,d)+q;while(o<0)o+=ano(--y).dias.length;while(o>=ano(y).dias.length)o-=ano(y++).dias.length;const x=ano(y).dias[o];return{ano:y,m:x[0],d:x[1]}}
 const reg=(y,m,d)=>(y-1420)*total()+antesDe(m)+d-1;           /* dias comuns (ignora os de Nimb) */
 const diaSem=(y,m,d)=>eNimb(m,d)?'Dia de Nimb':def().semana[mod(reg(y,m,d)+S.wd,def().semana.length)];
 const nomeData=(y,m,d)=>eNimb(m,d)?`Dia de Nimb (após ${mes(m)}) de ${y}`:`${d} de ${mes(m)} de ${y}`;
 const estacao=m=>EST[Math.floor(mod(m-def().prim,nMes())*4/nMes())];
 const hora=min=>String(Math.floor(min/60)).padStart(2,'0')+':'+String(min%60).padStart(2,'0');
 /* cada lua: [desenho, fase, mudou hoje?, nome]. Vitália tem as fases próprias; as criadas, quatro iguais. */
 const FASES=[['treva','Nova'],['arco','Crescente'],['escudo','Cheia'],['foice','Minguante']];
 function luas(y,m,d){if(!def().luas.length)return[];const n=corrido(y,m,d);
  if(!S.cal){const x=mod(n,29);return[[...(x<16?['escudo','Escudo',!x]:x<21?['foice','Foice',x==16]:x<24?['treva','Treva',x==21]:['arco','Arco',x==24]),'Vitália']]}
  return def().luas.map(([nome,c])=>{const q=v=>Math.floor(mod(v,c)*4/c),i=q(n);return[...FASES[i],i!=q(n-1),nome]})}
 function clima(y,m,d){const k=y+'-'+m+'-'+d,z=ZONAS[S.zona]||ZONAS.temp,e=EST.indexOf(estacao(m));
  let t=S.clima[k];if(!CEU[t]){const L=Object.entries(z[2]);let r=sorte(S.sem+S.zona+k)*L.reduce((a,x)=>a+x[1],0);t=(L.find(x=>(r-=x[1])<0)||L[0])[0]}
  const max=Math.round(z[1][e]+CEU[t][2]+sorte(S.sem+k+'t')*6-1);return{t,ico:CEU[t][0],nome:CEU[t][1],max,min:max-7-Math.floor(sorte(S.sem+k+'n')*5)}}

 /* ---------- eventos ---------- */
 function bate(n,y,m,d){
  if(n.m>nMes())return false;                              /* evento de um mês que não existe neste calendário */
  if(eNimb(m,d)||eNimb(n.m,n.d))return n.m==m&&n.d==d&&(n.rep=='ano'||n.ano==y);
  const hoje=reg(y,m,d),ini=reg(n.ano,n.m,n.d),dur=n.dur||1;
  if(hoje<ini)return false;
  if(n.rep=='mes'){let x=d-n.d;if(x<0)x+=len(m>1?m-1:nMes());return x>=0&&x<dur}
  const per=n.rep=='ano'?total():n.rep=='dias'?Math.max(1,n.n||1):0;
  return per?mod(hoje-ini,per)<dur:hoje-ini<dur}
 const eventos=(y,m,d)=>[
  ...FESTAS.filter(f=>!S.cal&&d<=30&&f[0]==m&&d>=f[1]&&d<f[1]+f[2]).map(f=>({t:f[3],desc:f[4],cor:'gold',canon:true,ini:d==f[1]})),
  ...N.filter(n=>(gm()||n.pub)&&bate(n,y,m,d))];
 function proximos(q){const r=[],vistos=new Set(),fim=Math.max(400,total()+10);let x={ano:S.ano,m:S.m,d:S.d};
  for(let i=0;i<fim&&r.length<q;i++){eventos(x.ano,x.m,x.d).forEach(e=>{const k=e.id||e.t;if(!vistos.has(k)){vistos.add(k);r.push({e,x,i})}});x=soma(x.ano,x.m,x.d,1)}
  return r.slice(0,q)}

 /* ---------- mesa atual e gravação ---------- */
 const mesa=()=>typeof VT!='undefined'&&VT.open?VT.cid||null:typeof NV!='undefined'&&NV.user&&NV.camp?NV.camp.id:null;
 const camp=()=>typeof NV!='undefined'?(NV.camps||[]).find(c=>c.id==cid)||(NV.camp&&NV.camp.id==cid?NV.camp:null):null;
 function gm(){if(typeof VX!='undefined'&&VX.previa)return false;if(!cid)return true;const c=camp();return!!(c&&NV.user&&c.gm_id==NV.user.id)}
 const falha=e=>{erro=/vtt_calendario/.test(e&&e.message)?'Falta criar a tabela: rode supabase/calendario.sql no Supabase.':'Não foi possível sincronizar: '+(e&&e.message||e);toast(erro)};
 function local(){try{localStorage.setItem('arton_calendario',JSON.stringify({S,N}))}catch(e){toast('Calendário: sem espaço no navegador.')}}

 function abreMesa(){const c=mesa();if(c===cid)return carregando;
  if(tg)envia();if(canal){try{NV.sb.removeChannel(canal)}catch(e){}canal=null}
  cid=c;S=novo();N=[];pronto=false;erro='';sel=ver=ed=rasc=null;memo={};
  if(cid)canal=NV.sb.channel('calendario-'+cid).on('postgres_changes',{event:'*',schema:'public',table:'vtt_calendario',filter:'campaign_id=eq.'+cid},()=>{clearTimeout(rec);rec=setTimeout(carrega,300)}).subscribe();
  return carregando=carrega()}
 let carregando=Promise.resolve(),rec=0;
 const VT_ESP=()=>typeof VT!='undefined'&&!!VT.esp;
 async function carrega(){const c=cid,s=++seq;
  if(!c){try{const o=JSON.parse(localStorage.getItem('arton_calendario'));if(o){S=salvo(o.S);N=o.N||[];memo={}}else local()}catch(e){}pronto=true;return muda()}
  if(tg||voando)return;                                    /* há alteração local ainda não enviada */
  const {data,error}=VT_ESP()?await espExtra('calendario',carrega):await NV.sb.from('vtt_calendario').select('id,d').eq('campaign_id',c);
  if(s!=seq||c!=cid||tg||voando)return;if(error){falha(error);return muda()}
  const antes=pronto&&reg(S.ano,S.m,S.d);
  const e=data.find(r=>r.id=='estado');S=salvo(e&&e.d,{sem:c.slice(0,8)});memo={};
  N=data.filter(r=>r.id!='estado').map(r=>Object.assign({},r.d,{id:r.id}));pronto=true;erro='';
  if(antes!==false&&antes!=reg(S.ano,S.m,S.d)&&!gm()&&!S.oculto)avisa();
  muda()}
 /* grava o estado (e, se preciso, um evento). O estado sempre sobe junto para avisar os jogadores. */
 function grava(n,apagar){if(!cid)return local();
  if(n)pend.set(n.id,apagar?null:n);clearTimeout(tg);tg=setTimeout(envia,350)}
 async function envia(){clearTimeout(tg);tg=0;const c=cid,est=Object.assign({},S,{rev:Date.now()}),itens=[...pend];pend=new Map();if(!c)return;
  voando++;try{const tb=()=>NV.sb.from('vtt_calendario');
   for(const [id,n] of itens){const r=n?await tb().upsert({campaign_id:c,id,publico:!!n.pub,d:n}):await tb().delete().eq('campaign_id',c).eq('id',id);if(r.error)throw r.error}
   const {error}=await tb().upsert({campaign_id:c,id:'estado',publico:true,d:est});if(error)throw error}catch(e){falha(e)}finally{voando--}}

 function avisa(){const L=eventos(S.ano,S.m,S.d).filter(e=>!e.canon||e.ini);toast(`🗓️ ${nomeData(S.ano,S.m,S.d)}${L.length?' · '+L.map(e=>e.t).join(', '):''}`)}
 function passa(min){if(!pronto||!gm())return;const t=S.min+min,dias=Math.floor(t/1440);S.min=mod(t,1440);
  if(dias){Object.assign(S,soma(S.ano,S.m,S.d,dias));ver=sel=null;avisa()}grava();muda()}

 /* ---------- tela ---------- */
 let host=null,dlg=null;
 const visivel=()=>dlg&&dlg.open?dlg.firstElementChild:typeof view!='undefined'&&view=='calendario'?$('calx'):null;
 function muda(){botao();if(!ed)desenha()}
 const bt=(a,txt,ex='')=>`<button type="button" data-cal="${a}" ${ex}>${txt}</button>`;
 const opts=(o,v)=>Object.entries(o).map(([k,r])=>`<option value="${k}"${k==v?' selected':''}>${r}</option>`).join('');
 const luaIco=l=>`<i class="cal-lua ${l[0]}" title="${esc(l[3])}: ${l[1]}"></i>`;

 function topo(){const [,,nasce,poe]=estacao(S.m),h=S.min/60,dia=h>=nasce&&h<poe;
  const p=dia?(h-nasce)/(poe-nasce):mod(h-poe,24)/(24-poe+nasce),fase=dia?(p<.14?'aurora':p>.86?'ocaso':'dia'):'noite';
  const c=clima(S.ano,S.m,S.d),L=luas(S.ano,S.m,S.d),e=estacao(S.m);
  return `<div class="cal-ceu ${fase}"><span class="cal-astro" style="left:${(52+p*42).toFixed(1)}%;bottom:${(32+Math.sin(p*Math.PI)*48).toFixed(1)}%">${dia?'☀️':L[0]?luaIco(L[0]):'🌙'}</span>
   <div class="cal-agora"><b>${hora(S.min)}</b><h2>${esc(diaSem(S.ano,S.m,S.d))}, ${esc(nomeData(S.ano,S.m,S.d))}</h2></div>
   <ul><li>${e[1]} ${e[0]}</li><li>${c.ico} ${c.nome}, ${c.min}° a ${c.max}°</li>${L.map(l=>`<li>${luaIco(l)} ${S.cal?esc(l[3])+': ':''}${l[1]}</li>`).join('')}</ul></div>`}

 function grade(){const {y,m}=ver,a=ano(y),sem=def().semana;let h=sem.map(s=>`<b>${esc(s.slice(0,3))}</b>`).join('');
  h+='<span></span>'.repeat(mod(reg(y,m,1)+S.wd,sem.length));
  const cel=(d,rot,cls)=>{const ev=eventos(y,m,d),l=luas(y,m,d)[0],hoje=y==S.ano&&m==S.m&&d==S.d,s=sel.ano==y&&sel.m==m&&sel.d==d;
   return bt('dia',`<em>${rot}</em>${l&&l[2]?luaIco(l):''}<u>${ev.slice(0,4).map(e=>`<i class="${COR[e.cor]?e.cor:'ac'}"></i>`).join('')}</u>`,
    `data-d="${d}" class="${cls}${hoje?' hoje':''}${s?' sel':''}" aria-label="${esc(nomeData(y,m,d)+(ev.length?': '+ev.map(e=>e.t).join(', '):''))}"${hoje?' aria-current="date"':''}`)};
  for(let d=1;d<=len(m);d++)h+=cel(d,d,'');
  let nimb='';for(let i=1;i<=a.nimb[m];i++)nimb+=cel(len(m)+i,'✦','nimb');
  return `<div class="card cal-mes"><div class="cal-nav">${bt('mes','‹','data-n="-1" aria-label="Mês anterior"')}<h3>${esc(mes(m))} <span>${y}</span></h3>${bt('mes','›','data-n="1" aria-label="Próximo mês"')}${bt('hoje','Hoje')}</div>
   <div class="cal-grade" style="--cols:${sem.length}">${h}</div>${nimb&&(gm()||reg(y,m,1)<=reg(S.ano,S.m,1))?`<div class="cal-nimbs"><span>Dias de Nimb</span>${nimb}</div>`:''}</div>`}

 function lado(){if(ed)return form();const {ano:y,m,d}=sel,c=clima(y,m,d),futuro=corrido(y,m,d)>corrido(S.ano,S.m,S.d);
  const ev=eventos(y,m,d).map(e=>`<li class="${COR[e.cor]?e.cor:'ac'}"><b>${esc(e.t)}</b>${e.canon?'':gm()?`<span>${e.pub?'':'🔒 '}${bt('edita','✏️',`data-id="${esc(e.id)}" aria-label="Editar"`)}</span>`:''}<p>${esc(e.desc||'')}</p></li>`).join('');
  return `<div class="card"><h3>${esc(diaSem(y,m,d))}, ${esc(nomeData(y,m,d))}</h3>
   ${gm()||!futuro?`<p class="dica">${c.ico} ${c.nome}, ${c.min}° a ${c.max}°</p>`:''}
   <ul class="cal-ev">${ev||'<li class="vazio">Nada marcado neste dia.</li>'}</ul>
   ${gm()?`<div class="cal-row">${bt('nova','＋ Evento','class="pri"')}${bt('aqui','Ir para este dia')}</div>
   <label class="cal-f">Clima do dia<select data-cal-s="ceu"><option value="">Sorteado</option>${opts(Object.fromEntries(Object.entries(CEU).map(([k,v])=>[k,v[0]+' '+v[1]])),S.clima[y+'-'+m+'-'+d])}</select></label>`:''}</div>
   <div class="card"><h3>Próximos eventos</h3><ol class="cal-prox">${proximos(6).map(p=>`<li>${bt('salta',`<b>${esc(p.e.t)}</b><span>${p.i?p.i==1?'amanhã':'em '+p.i+' dias':'hoje'}</span>`,`data-y="${p.x.ano}" data-m="${p.x.m}" data-d="${p.x.d}"`)}</li>`).join('')}</ol></div>`}

 function form(){return `<form class="card cal-form"><h3>${N.some(n=>n.id==ed.id)?'Editar evento':'Novo evento'}</h3><p class="dica">${esc(nomeData(ed.ano,ed.m,ed.d))}</p>
  <label class="cal-f">Título<input name="t" maxlength="80" required value="${esc(ed.t)}"></label>
  <label class="cal-f">Detalhes<textarea name="desc" rows="4" maxlength="2000">${esc(ed.desc)}</textarea></label>
  <div class="cal-2"><label class="cal-f">Repetição<select name="rep">${opts(REP,ed.rep)}</select></label><label class="cal-f">X (dias)<input name="n" type="number" min="1" max="999" value="${ed.n}"></label>
  <label class="cal-f">Duração (dias)<input name="dur" type="number" min="1" max="90" value="${ed.dur}"></label><label class="cal-f">Cor<select name="cor">${opts(COR,ed.cor)}</select></label></div>
  <label class="cal-chk"><input type="checkbox" name="pub"${ed.pub?' checked':''}> Jogadores podem ver</label>
  <div class="cal-row"><button class="pri">Salvar</button>${bt('cancela','Cancelar')}${N.some(n=>n.id==ed.id)?bt('apaga','🗑️ Apagar'):''}</div></form>`}

 function mestre(){if(!gm())return'';
  return `<div class="cal-tempo" role="group" aria-label="Passar o tempo">${[['−1 dia',-1440],['+10 min',10],['+1 h',60],['+8 h',480],['+1 dia',1440],['+1 semana',10080]].map(x=>bt('passa',x[0],`data-n="${x[1]}"`)).join('')}</div>`}
 function ajustes(){if(!gm())return'';
  return `<details class="card cal-aj"><summary>⚙️ Ajustes da mesa</summary><div class="cal-2">
   <label class="cal-f">Ano<input type="number" data-cal-s="ano" min="1" max="3000" value="${S.ano}"></label>
   <label class="cal-f">Hora<input type="time" data-cal-s="hora" value="${hora(S.min)}"></label>
   <label class="cal-f">Região (clima)<select data-cal-s="zona">${opts(Object.fromEntries(Object.entries(ZONAS).map(([k,v])=>[k,v[0]])),S.zona)}</select></label>
   <label class="cal-f">1º de ${esc(mes(1))} de 1420 foi<select data-cal-s="wd">${opts(Object.assign({},def().semana.map(esc)),S.wd)}</select></label></div>
   <label class="cal-chk"><input type="checkbox" data-cal-s="oculto"${S.oculto?' checked':''}> Esconder data e hora dos jogadores (perderam a noção do tempo)</label>
   ${def().nimb?`<div class="cal-row">${bt('nimb','🎲 Resortear Dias de Nimb de '+S.ano)}</div>`:''}${editor()}</details>`}
 const linhas=L=>L.map(x=>x.join(', ')).join('\n');
 const rascunho=c=>({meses:linhas(c.meses),semana:c.semana.join('\n'),luas:linhas(c.luas),nimb:c.nimb,prim:c.prim});
 function editor(){const v=rasc||rascunho(def()),area=(n,r,t)=>`<label class="cal-f">${t}<textarea name="${n}" rows="${r}" spellcheck="false">${esc(v[n])}</textarea></label>`;
  return `<details class="cal-custom-box"><summary>🛠️ Calendário personalizado ${S.cal?'(em uso)':''}</summary><form class="cal-custom">
   <p class="dica">Uma linha para cada item. Com um calendário próprio, as datas festivas de Arton saem; crie as suas como eventos com “Todo ano”.</p>
   <div class="cal-row">Começar de: ${bt('modelo','Arton','data-n="arton"')}${bt('modelo','Terra','data-n="terra"')}${bt('modelo','Em branco','data-n="vazio"')}</div>
   <div class="cal-2">${area('meses',12,'Meses: nome, dias')}<div>${area('semana',7,'Dias da semana')}${area('luas',3,'Luas: nome, ciclo em dias (até 3)')}</div></div>
   <label class="cal-f">A primavera começa no mês nº<input name="prim" type="number" min="1" max="24" value="${esc(v.prim)}"></label>
   <label class="cal-chk"><input type="checkbox" name="nimb"${v.nimb?' checked':''}> Dias de Nimb (2 a 8 dias extras por ano)</label>
   <div class="cal-row"><button class="pri">Usar este calendário</button>${S.cal?bt('padrao','Voltar ao de Arton'):''}</div></form></details>`}
 function modelo(n){const T=['Janeiro,31','Fevereiro,28','Março,31','Abril,30','Maio,31','Junho,30','Julho,31','Agosto,31','Setembro,30','Outubro,31','Novembro,30','Dezembro,31'].map(x=>x.split(','));
  return rascunho(n=='arton'?ARTON:n=='terra'?{meses:T,semana:['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'],luas:[['Lua',30]],nimb:false,prim:3}:{meses:[],semana:[],luas:[],nimb:false,prim:1})}
 function lido(f){const v=f.elements;return{meses:v.meses.value,semana:v.semana.value,luas:v.luas.value,nimb:v.nimb.checked,prim:v.prim.value}}
 /* "Nome, 30" por linha; sem número, usa o padrão */
 const pares=(txt,pad)=>txt.split('\n').map(l=>{const x=l.match(/^(.*?)[,;:]\s*(\d+)\s*$/);return x?[x[1],+x[2]]:[l,pad]});
 function troca_cal(c){S.cal=JSON.stringify(c)==JSON.stringify(ARTON)?null:c;memo={};S.m=Math.min(S.m,nMes());S.d=Math.min(S.d,len(S.m));S.wd=mod(S.wd,def().semana.length);sel=ver=rasc=ed=null;grava();muda()}

 function desenha(){const r=visivel();if(!r)return;host=r;
  const onde=cid?'Campanha: '+esc((camp()||{}).name||''):'Mesa pessoal (salva neste navegador)';
  if(!pronto){r.innerHTML=`<p class="dica">${esc(erro||'Carregando o calendário…')}</p>`;return}
  if(!gm()&&S.oculto){r.innerHTML='<div class="card"><h2>🌀 Vocês perderam a noção do tempo</h2><p>O mestre ocultou o calendário por enquanto.</p></div>';return}
  if(!sel)sel={ano:S.ano,m:S.m,d:S.d};if(!ver)ver={y:sel.ano,m:sel.m};
  const abertos=['.cal-aj','.cal-custom-box'].filter(q=>r.querySelector(q)?.open);
  r.innerHTML=`<div class="cal">${topo()}${mestre()}<div class="cal-corpo">${grade()}<div class="cal-lado">${lado()}</div></div>${ajustes()}<p class="dica">${onde}</p></div>`;
  abertos.forEach(q=>{const x=r.querySelector(q);if(x)x.open=true})}

 function le(){const f=host&&host.querySelector('.cal-form');if(!f||!ed)return;const v=f.elements;
  Object.assign(ed,{t:v.t.value,desc:v.desc.value,rep:v.rep.value,n:int(v.n.value,1,999),dur:int(v.dur.value,1,90),cor:v.cor.value,pub:v.pub.checked})}

 function clique(ev){const b=ev.target.closest('[data-cal]');if(!b)return;const a=b.dataset.cal,D=b.dataset;
  if(a=='passa')return passa(+D.n);
  if(a=='dia')sel={ano:ver.y,m:ver.m,d:+D.d},ed=null;
  else if(a=='mes'){let m=ver.m+ +D.n,y=ver.y;if(m<1){m=12;y--}else if(m>12){m=1;y++}ver={y,m}}
  else if(a=='hoje')sel={ano:S.ano,m:S.m,d:S.d},ver={y:S.ano,m:S.m},ed=null;
  else if(a=='salta')sel={ano:+D.y,m:+D.m,d:+D.d},ver={y:+D.y,m:+D.m},ed=null;
  else if(a=='cancela')ed=null;
  else if(!gm())return;
  else if(a=='aqui'){Object.assign(S,sel);grava();avisa();botao()}
  else if(a=='nova')ed=Object.assign({id:crypto.randomUUID(),t:'',desc:'',rep:'nao',n:7,dur:1,cor:'ac',pub:false},sel);
  else if(a=='edita'){const n=N.find(x=>x.id==D.id);if(n)ed=Object.assign({},n)}
  else if(a=='apaga'){if(!confirm('Apagar este evento?'))return;N=N.filter(n=>n.id!=ed.id);grava(ed,true);ed=null}
  else if(a=='modelo')rasc=modelo(D.n);
  else if(a=='padrao'){if(confirm('Voltar ao calendário de Arton?'))troca_cal(null);return}
  else if(a=='nimb'){if(!confirm('Resortear os Dias de Nimb de '+S.ano+'?'))return;S.rer[S.ano]=(S.rer[S.ano]||0)+1;
   S.d=Math.min(S.d,len(S.m));sel=null;grava()}
  desenha()}
 function salva(ev){ev.preventDefault();if(!gm())return;
  if(ev.target.classList.contains('cal-custom')){const v=lido(ev.target),c=valida({meses:pares(v.meses,30),semana:v.semana.split('\n'),luas:pares(v.luas,30),nimb:v.nimb,prim:v.prim});
   if(!c)return toast('Informe ao menos um mês e um dia da semana.');troca_cal(c);return toast('Calendário atualizado.')}
  if(!ed)return;le();if(!ed.t.trim())return toast('Dê um título ao evento.');
  const n=Object.assign({},ed,{t:ed.t.trim()});N=N.filter(x=>x.id!=n.id).concat(n);ed=null;grava(n);desenha()}
 function troca(ev){const e=ev.target,k=e.dataset.calS;if(!k||!gm())return;
  if(k=='ceu'){const c=sel.ano+'-'+sel.m+'-'+sel.d;e.value?S.clima[c]=e.value:delete S.clima[c]}
  else if(k=='ano'){S.ano=int(e.value,1,3000);S.d=Math.min(S.d,len(S.m));sel=ver=null}
  else if(k=='hora'){const [h,m]=e.value.split(':');if(m==null)return;S.min=+h*60+ +m}
  else if(k=='zona')S.zona=e.value;else if(k=='wd')S.wd=+e.value;else if(k=='oculto')S.oculto=e.checked;
  grava();muda()}
 function liga(r){r.addEventListener('click',clique);r.addEventListener('submit',salva);r.addEventListener('change',troca);
  r.addEventListener('input',e=>{const f=e.target.closest('.cal-custom');if(f)rasc=lido(f)})}

 /* ---------- aba, VTT e "Novo dia" ---------- */
 liga($('calx'));
 window.calRender=function(){abreMesa();desenha()};
 function abreJanela(){
  if(!dlg){dlg=document.createElement('dialog');dlg.id='caldlg';dlg.innerHTML='<div></div><button type="button" class="cal-x" aria-label="Fechar">✕</button>';document.body.append(dlg);
   liga(dlg.firstElementChild);dlg.lastElementChild.onclick=()=>dlg.close();dlg.addEventListener('close',()=>{ed=null;dlg.firstElementChild.innerHTML=''});
   ['keydown','keyup'].forEach(k=>dlg.addEventListener(k,e=>e.stopPropagation()))}
  abreMesa();ed=sel=ver=rasc=null;dlg.showModal();desenha();dlg.scrollTop=0}
 function botao(){const b=$('calvt');if(!b)return;const ok=pronto&&(gm()||!S.oculto),dia=ok&&S.min/60>=estacao(S.m)[2]&&S.min/60<estacao(S.m)[3];
  b.innerHTML=(ok?dia?'☀️':'🌙':'🗓️')+`<span class="vtl"> ${ok?hora(S.min)+' · '+(eNimb(S.m,S.d)?'Nimb':S.d+' '+esc(mes(S.m).slice(0,3))):'Calendário'}</span>`;
  b.title=ok?'Calendário: '+nomeData(S.ano,S.m,S.d)+', '+hora(S.min):'Calendário de Arton'}
 if(typeof VT!='undefined'&&typeof vtLayout=='function'){
  const lay=vtLayout;vtLayout=function(){const r=lay.apply(this,arguments),l=$('vtfl-left');
   if(l){if(!$('calvt')){const b=document.createElement('button');b.id='calvt';b.type='button';b.onclick=abreJanela;const p=$('vtpb');l.insertBefore(b,p&&p.parentNode==l?p:null);botao()}abreMesa()}
   return r};
  const fe=vtFechar;vtFechar=function(){if(dlg&&dlg.open)dlg.close();const r=fe.apply(this,arguments);if(typeof view!='undefined'&&view=='calendario')setTimeout(window.calRender);return r}}
 /* "Novo dia" (Passar o tempo) também vira a página do calendário, se quem clicou é o mestre */
 if(typeof pcPassa=='function'){const base=pcPassa;pcPassa=async function(q){base(q);if(q!='dia')return;await abreMesa();
  if(pronto&&gm()){passa(mod(360-S.min,1440)||1440)}}}
 /* só para os testes */
 window.CAL={ano,soma,corrido,diaSem,bate,get estado(){return S}};
 if(typeof view!='undefined'&&view=='calendario')calRender();
})();
