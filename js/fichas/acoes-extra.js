/* =====================================================================
   AÇÕES EXTRAS — botões de ataque extra, reação (Aparar) e dano de reação
   Aparecem só para quem tem o poder ou a magia: card na aba Principal e bloco no Resumo da mini-ficha do VTT.
   O custo em PM é cobrado quando a rolagem sai (cancelar a janela não gasta nada).
   Arma natural (Mordida, Chifres) e ataque com escudo não precisam estar no inventário: a arma é montada só para a rolagem.
   “Uma vez por rodada”, fúria ativa etc. não são controlados pelo site.
   ===================================================================== */
const AX=(()=>{
 const tem=(f,n)=>(f.pod||[]).some(p=>p.n==n&&p.on!==false),mag=(f,n)=>(f.mag||[]).some(m=>m.n==n);
 const escudo=f=>(f.inv||[]).find(i=>i.tipo=='escudo'&&i.eq);
 /* arma que não está na lista de ataques: monta uma cópia da ficha só para a rolagem (a ficha em si não muda) */
 function comArma(f,arma){
  ['tabp','tabn','tabpend','tabesc','tabmx'].forEach(k=>{f[k]=f[k]||{}});f.tabm=f.tabm||[];f.cont=f.cont||[];
  return {...f,inv:[...f.inv,{tipo:'arma',eq:true,q:1,atq:'luta',datr:'for',critA:20,critM:2,d:'',...arma}]}}
 const ARMAS={
  natural:(f,D,n,re,tdano)=>{const w=D.atq.find(x=>re.test(x.n));return w?{f,D,ids:[w.id]}:virtual(f,{id:'ax-'+n,n,dano:'1d6',tdano,nat:true})},
  escudo:(f,D)=>{const w=D.atq.find(x=>/escudo/i.test(x.n));if(w)return {f,D,ids:[w.id]};const e=escudo(f);if(!e)return null;
   return virtual(f,{id:'ax-escudo',n:e.n,dano:/pesado/i.test(e.n)?'1d6':'1d4',tdano:'Impacto',mel:e.mel,enc:e.enc})}};
 ARMAS.atleta=(f,D)=>{if(typeof LUT!='object')return null;const i=(f.inv||[]).find(x=>x.tipo=='arma'&&x.eq&&(x.sk||x.atq||'luta')=='luta'&&LUT.ARR.test(x.n));
  return i?virtual(f,{...i,id:'ax-atleta',atq:'pont',sk:'pont',datr:'for',alc:i.alc||'curto'}):null};
 function virtual(f,arma){const f2=comArma(f,arma);return {f:f2,D:derive(f2),ids:[arma.id]}}
 /* Escudo Heroico: o escudo vira arma de arremesso (teste de Pontaria, Força no dano) */
 function arremesso(f){const e=escudo(f);if(!e)return null;
  return virtual(f,{id:'ax-arremesso',n:e.n,dano:/pesado/i.test(e.n)?'1d6':'1d4',tdano:'Impacto',atq:'pont',datr:'for',alc:'curto',mel:e.mel,enc:e.enc})}
 const empunhadas=(f,D)=>({f,D,ids:fim(D.atq.filter(w=>w.id!='des'&&!/escudo/i.test(w.n)))});
 /* a arma equipada vem antes do ataque desarmado */
 const fim=L=>L.sort((x,y)=>(x.id=='des')-(y.id=='des')).map(w=>w.id);
 const luta=(f,D)=>({f,D,ids:fim(D.atq.filter(w=>w.sk=='luta'))}),todas=(f,D)=>({f,D,ids:fim([...D.atq])});
 const desarm=(f,D)=>({f,D,ids:['des']});
 /* [chave, nome, PM, quando vale, de onde vem a arma] */
 const ATQ=[
  ['mordida','Mordida',1,'ao agredir com outra arma, 1/rodada',(f,D)=>ARMAS.natural(f,D,'Mordida',/mordida/i,'Perfuração')],
  ['chifres','Chifres',1,'ao agredir com outra arma, 1/rodada',(f,D)=>ARMAS.natural(f,D,'Chifres',/chifre/i,'Perfuração')],
  ['escudo','Ataque com Escudo',1,'ao agredir, 1/rodada',ARMAS.escudo],
  ['heroico','Arremessar Escudo',1,'arremesso, alcance curto; 1 PM para voltar ou ricochetear',arremesso,'Escudo Heroico'],
  ['investida','Investida com Escudo',1,'na investida (+2 no ataque, –2 Defesa); o mesmo resultado vale para derrubar',ARMAS.escudo],
  ['derrubou','Golpe após a Investida',2,'se a investida derrubou o alvo',empunhadas,'Investida com Escudo'],
  ['frenesi','Frenesi',2,'em fúria, ao agredir corpo a corpo ou com arremesso, 1/rodada',todas],
  ['arratl','Arremesso Atlético',0,'arremessar arma corpo a corpo: dano da Briga, alcance maior',(f,D)=>ARMAS.atleta(f,D)],
  ['relampago','Golpe Relâmpago',1,'ao agredir desarmado',desarm],
  ['trocacao','Trocação',0,'após acertar desarmado; PM = ataques já feitos na rodada',desarm],
  ['trespassar','Trespassar',1,'após derrubar um alvo com ataque corpo a corpo',luta],
  ['talhos','Talhos Invisíveis',0,'em fúria com Campeão Espiritual, 1/rodada: cone de 6 m, um teste contra a Defesa de cada criatura',luta],
  ['retaliadora','Provocação Retaliadora',3,'após Brado: Provocador, aliado adjacente sofreu dano',luta],
  ['ancora','Âncora Oportunista (Antigo)',3,'após Rugido da Âncora, por aliado atingido, 1/rodada',luta],
  ['revide','Revide',2,'em fúria, ao sofrer dano corpo a corpo, 1/rodada',luta],
  ['aparar','Aparar',1,'ao ser atingido, 1/rodada; só com arma leve ou ágil',luta],
  ['estocada','Estocada no Flanco',2,'após passar pelo inimigo, 1/rodada',luta],
  ['remise','Remise',2,'em En Garde, ao agredir, 1/rodada',luta],
  ['sambur','Esgrima Sambur',1,'duas armas leves: um ataque com cada',luta],
  ['contra','Contra-ataque ambidestro',1,'inimigo errou você, 1/rodada (Escola Ambidestra)',luta,'Técnica Avançada'],
  ['chuva','Chuva de Lâminas',2,'com Ambidestria, 1/rodada',luta],
  ['tempestade','Tempestade de Lâminas',0,'com Chuva de Lâminas',luta],
  ['bote','Bote',1,'investida com duas armas',luta],
  ['trespassante','Tiro Trespassante',1,'alvo a 0 PV: outro na mesma linha',todas],
  ['sentinela','Sentinela',1,'a presa acertou um aliado, 1/rodada',todas],
  ['mestredisp','Mestre do Disparo',0,'contra a presa, 1/rodada',todas],
  ['punicao','Punição Divina (ataque)',0,'após a magia com Punição Divina, 1/rodada',luta,'Punição Divina'],
  ['ripostar','Ripostar',1,'depois de evitar o ataque com Aparar',luta],
  ['castigo','Castigo de Ferro',1,'aliado adjacente sofreu ataque corpo a corpo',luta,'Postura de Combate: Castigo de Ferro'],
  ['quebramagia','Quebra-Magia',1,'criatura ao seu alcance usou habilidade mágica, 1/rodada',luta,'Postura de Combate: Quebra-Magia'],
  ['blindada','Sequência Blindada',0,'ao agredir, com armadura pesada',desarm,'Postura de Combate: Sequência Blindada']];
 /* dano de reação (a magia já foi lançada, não cobra PM de novo): dados base, tipos e quantos d6 o aprimoramento pode somar */
 const REA=[
  ['espiritual','Arma Espiritual','ao sofrer um ataque corpo a corpo, 1/rodada',['corte','perfuração','impacto','essência'],c=>c],
  ['elemental','Armadura Elemental','criatura adjacente acertou você corpo a corpo',['fogo','frio','ácido','eletricidade','essência'],c=>Math.max(0,c-2)]];
 const lista=f=>({atq:ATQ.filter(a=>tem(f,a[5]||a[1])&&(!['escudo','heroico','investida'].includes(a[0])||escudo(f))),rea:REA.filter(r=>mag(f,r[1]))});

 const sel=(f,k)=>(f.axsel||{})[k]||{};
 const ops=(L,v)=>L.map(([x,t])=>`<option value="${esc(x)}"${x==v?' selected':''}>${esc(t)}</option>`).join('');
 const campo=(f,k,c,L,rot)=>`<select data-axs="${c}" data-ax="${k}" data-f="${esc(f.id)}" aria-label="${rot}">${ops(L,sel(f,k)[c])}</select>`;
 const bt=(f,k,a,rot,ti)=>`<button data-axa="${a}" data-ax="${k}" data-f="${esc(f.id)}" title="${esc(ti||rot)}">${rot}</button>`;
 function linhas(f){
  const L=lista(f);if(!L.atq.length&&!L.rea.length)return [];
  let D;try{D=derive(f)}catch(e){return []}
  const out=[];
  for(const [k,n,pm,quando,arma] of L.atq){
   const a=arma(f,D);if(!a||!a.ids.length)continue;
   const W=a.ids.map(id=>a.D.atq.find(x=>x.id==id)).filter(Boolean);
   let c=W.length>1?campo(f,k,'w',W.map(w=>[w.id,w.n]),'Arma'):'';
   if(k=='heroico')c=campo(f,k,'r',[['0','1º arremesso (1 PM)'],['s','Sem retorno (0 PM)'],['1','Ricochete –5'],['2','Ricochete –10'],['3','Ricochete –15'],['4','Ricochete –20']],'Arremesso');
   if(k=='trocacao')c=`<label class="axn">PM<input type="number" min="1" value="${+sel(f,k).pm||1}" data-axs="pm" data-ax="${k}" data-f="${esc(f.id)}"></label>`;
   out.push({n,info:(pm?pm+' PM · ':'')+quando,ctl:c+(k=='aparar'?bt(f,k,'atq','🛡️ Aparar','Teste de ataque + nível'):bt(f,k,'atq','🎲 Atacar','Ataque extra')+bt(f,k,'dano','💥 Dano','Dano deste ataque'))})}
  const maxC=TABP.maxCirc(f,D);
  for(const [k,n,quando,tipos,lim] of L.rea){
   const max=lim(maxC);
   out.push({n,info:quando,ctl:(max?campo(f,k,'d',Array.from({length:max+1},(_,i)=>[String(i),(2+i)+'d6']),'Dados'):'')+campo(f,k,'t',tipos.map(t=>[t,t]),'Tipo de dano')+bt(f,k,'rea','💥 Fui atingido')})}
  return out}
 const corpoHTML=f=>linhas(f).map(l=>`<div class="ax"><div><b>${esc(l.n)}</b><small>${esc(l.info)}</small></div><span>${l.ctl}</span></div>`).join('');
 const card=f=>{const h=corpoHTML(f);return h?`<div class="card"><h3>Ações extras</h3>${h}</div>`:''};
 const mini=f=>{const h=corpoHTML(f);return h?`<div class="axmini"><h4>⚡ Ações extras</h4>${h}</div>`:''};

 const ficha=id=>{const c=typeof cur=='function'?cur():null;if(c&&c.id==id)return c;return (typeof vtFichas=='function'?vtFichas():FX.fichas).find(x=>x.id==id)||null};
 function depois(f){if(typeof save=='function')save();recAtualiza(f);
  try{if(typeof VT!='undefined'&&VT.open){vtSync();VT.mfH='';vtMF()}}catch(e){}}
 function paga(f,pm){if(!pm)return true;const g=gastarCusto(f,{pm});if(g===false)return false;depois(f);return g}
 function agir(f,k,acao){
  if(typeof vtFichaEd=='function'&&!vtFichaEd(f))return toast('Você não pode editar esta ficha');
  const R=REA.find(r=>r[0]==k);
  if(R){const s=sel(f,k),n=2+Math.min(+s.d||0,R[4](TABP.maxCirc(f,derive(f)))),tipo=s.t||R[3][0],x=rolar(n+'d6',1);
   return logRoll('Dano: '+R[1],n+'d6',x.det+' · '+tipo,x.tot,'')}
  const A=ATQ.find(a=>a[0]==k);if(!A)return;
  const a=A[4](f,derive(f));if(!a)return;
  const id=a.ids.includes(sel(f,k).w)?sel(f,k).w:a.ids[0],w=a.D.atq.find(x=>x.id==id);if(!w)return;
  if(acao=='dano')return rmDano(a.f,a.D,id,!!lastAtq[id]);
  /* arremesso: só o 1º com retorno custa PM; ricochetes têm –5 cumulativo */
  const r=k=='heroico'?sel(f,k).r||'0':'0',ric=+r||0,aj=k=='investida'?2:-5*ric;
  const pm=k=='trocacao'?Math.max(1,Math.round(+sel(f,k).pm)||1):k=='heroico'&&r!='0'?0:A[2],nome=A[1]==w.n?w.n+' (extra)':A[1]+' ('+w.n+')';
  if(pm>recDisp(f.pm))return toast('PM insuficientes');
  const nivel=a.D.nivel,apara=k=='aparar',mod=w.bAtq+(apara?nivel:0)+aj;
  rmPedir({titulo:(apara?'':'Ataque extra: ')+nome,base:'1d20'+sgn(mod),d20:true,f:a.f,tab:{tipo:'atq',w,chave:'atq:'+id,sem:[A[1]]},depois:()=>depois(f),
   run:o=>{const g=paga(f,pm);if(g===false)return;const gasto='gasto: '+g;
    if(apara)return teste(nome,mod,'evita o ataque se superar o do inimigo',{...o,obs:[o.obs,gasto].filter(Boolean).join(' · ')});
    if(k=='investida')toast('Compare o mesmo resultado no teste de derrubar');
    const D2=rmArma(a.D,id,o);D2.atq=D2.atq.map(x=>x.id==id?{...x,n:nome,bAtq:x.bAtq+aj}:x);
    atacar(a.f,D2,id,{...o,obs:[o.obs,gasto].filter(Boolean).join(' · ')})}})}

 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-axa]');if(!b)return;e.preventDefault();
  const f=ficha(b.dataset.f);if(f)agir(f,b.dataset.ax,b.dataset.axa)});
 document.addEventListener('change',e=>{const c=e.target.dataset&&e.target.dataset.axs;if(!c)return;const f=ficha(e.target.dataset.f);if(!f)return;
  const S=f.axsel||(f.axsel={}),k=e.target.dataset.ax;(S[k]||(S[k]={}))[c]=e.target.value;if(typeof save=='function')save()});
 return {card,mini,linhas}
})();
