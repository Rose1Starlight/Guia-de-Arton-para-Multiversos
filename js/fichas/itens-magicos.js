/* =====================================================================
   ITENS MÁGICOS ESPECÍFICOS — armas, armaduras e escudos que já vêm prontos
   (ex.: Armadura da Luz = armadura completa banhada a ouro reforçada guardiã zelosa).
   Ao entrar no inventário, o item ganha o perfil do item base (dano / Defesa / penalidade), as melhorias e os encantos
   que a descrição cita (com os mesmos efeitos de ✨ Melhorias e 🔮 Encantos), os bônus fixos e o botão 💥 das habilidades
   que causam dano. O preço continua sendo o do catálogo.
   Cada linha: b = item base · mel = melhorias · mat = material · enc = encantos · au = bônus fixos [alvo, valor]
   uso = habilidade com dano {d, tp, pm, rs, nota} · set = campos do item que mudam
   ===================================================================== */
const ITM=(()=>{
 const F=['Formidável'],M=['Formidável','Magnífica'],D=['Defensor'],G=['Defensor','Guardião'],Da=['Defensora'];
 const a=(b,enc,x)=>({b,enc,...x});
 const rd=(t,v=10)=>['rd:'+t,v];
 const T={
 /* armas (livro H) */
 'Adaga da bruma':a('Adaga',F),
 'Arco das sombras':a('Arco curto',['Sombrio']),
 'Arco do crepúsculo':a('Arco longo',F),
 'Azagaia fantasma':a('Azagaia',['Caçadora']),
 'Besta estelar':a('Besta leve',F,{mel:['Cravejado de Gemas']}),
 'Clava de lava':a('Clava',['Flamejante','Formidável'],{mel:['Maciça']}),
 'Espada da tempestade':a('Espada longa',['Formidável','Trovejante'],{mel:['Precisa']}),
 'Espada do guardião':a('Espada longa',['Defensora','Formidável']),
 'Espada solar':a('Espada bastarda',M),
 'Florete do vendaval':a('Florete',F,{mat:'Mitral'}),
 'Lança da fênix':a('Lança',['Flamejante',...M],{uso:{d:'10d6',tp:'fogo',pm:5,nota:'uma vez por cena, ao cair a 0 PV'}}),
 'Machado da natureza':a('Machado de batalha',F,{mel:['Precisa']}),
 'Machado do abismo':a('Machado de batalha',F,{mel:['Macabro'],uso:{d:'4d8',tp:'essencia',pm:3,rs:'Vontade (CD For ou Des) reduz à metade e evita abalado'}}),
 'Machado do vulcão':a('Machado de guerra',['Flamejante','Formidável'],{mel:['Maciça'],uso:{d:'3d10',tp:'fogo',pm:3,rs:'Reflexos (CD For ou Des) reduz à metade e evita em chamas'}}),
 'Martelo da terra':a('Martelo de guerra',F,{mel:['Cravejado de Gemas'],mat:'Adamante'}),
 'Martelo do titã':a('Martelo de guerra',F),
 'Punhal das profundezas':a('Adaga',F),
 /* armas (Jogo do Ano) */
 'Azagaia dos Relâmpagos':a('Azagaia',[],{uso:{d:'8d6',tp:'eletricidade',rs:'CD For ou Des reduz à metade',nota:'quando arremessada'}}),
 'Espada Baronial':a('Espada longa',[]),
 'Lâmina da Luz':a('Espada bastarda',F),
 'Lança Animalesca':a('Lança',F),
 'Maça do Terror':a('Maça',F),
 'Florete Fugaz':a('Florete',F),
 'Cajado da Destruição':a('Bordão',F),
 'Cajado da Vida':a('Bordão',F),
 'Machado Silvestre':a('Machado de batalha',F),
 'Martelo de Doherimm':a('Martelo de guerra',F),
 'Arco do Poder':a('Arco longo',F,{set:{dano:'3d8',dd:'3d8',tdano:'Essência',datr:''},uso:{d:'3d6',tp:'fogo',rs:'Reflexos (CD Des) reduz à metade',nota:'flecha explosiva'}}),
 'Língua do Deserto':a('Cimitarra',F),
 'Besta Explosiva':a('Besta pesada',F,{uso:{d:'6d6',tp:'fogo',pm:3,rs:'Reflexos (CD Des) reduz à metade'}}),
 'Punhal Sszzaazita':a('Adaga',['Assassina','Formidável','Venenosa']),
 'Espada Sortuda':a('Espada curta',F),
 'Avalanche':a('Machado de guerra',['Congelante','Formidável'],{mat:'Gelo eterno',au:[rd('fogo')],uso:{d:'6d6',pm:6,nota:'por rodada: metade impacto, metade frio'}}),
 'Cajado do Poder':a('Bordão',['Defensora',...M]),
 'Vingadora Sagrada':a('Espada longa',F),
 /* armaduras e escudos (livro H) */
 'Armadura das sombras profundas':a('Cota de malha',['Defensor','Sombrio'],{mel:['Ajustada','Sob Medida'],au:[rd('luz')]}),
 'Armadura do dragão ancião':a('Armadura completa',[...G,'Invulnerável'],{au:[rd('eletr'),rd('fogo'),rd('frio')]}),
 'Armadura do inverno perene':a('Couraça',['Defensor','Gélido'],{mat:'Gelo eterno',au:[rd('frio')]}),
 'Cota da serpente marinha':a('Cota de malha',G,{mel:['Ajustada']}),
 'Couraça do guardião celeste':a('Couraça',['Defensor','Protetor'],{mel:['Banhado a Ouro'],au:[['atr:car',1]]}),
 'Escudo da luz estelar':a('Escudo leve',D),
 'Escudo da ira vulcânica':a('Escudo pesado',G,{au:[rd('fogo')]}),
 'Escudo da natureza viva':a('Escudo leve',D,{mat:'Madeira Tollon'}),
 'Escudo do grifo':a('Escudo pesado',D),
 'Escudo do trovão':a('Escudo pesado',G,{mat:'Mitral'}),
 /* armaduras e escudos (Jogo do Ano) */
 'Cota Élfica':a('Cota de malha',D,{mat:'Mitral',set:{pesada:false}}),
 'Couro de Monstro':a('Gibão de peles',D),
 'Escudo do Conjurador':a('Escudo leve',D),
 'Loriga do Centurião':a('Loriga segmentada',D),
 'Manto da Noite':a('Couro batido',['Defensor','Sombrio'],{mel:['Ajustada']}),
 'Couraça do Comando':a('Couraça',D,{mel:['Banhado a Ouro','Ajustada','Sob Medida'],au:[['atr:car',1]]}),
 'Baluarte Anão':a('Armadura completa',D,{mel:['Reforçada'],mat:'Adamante'}),
 'Escudo Espinhoso':a('Escudo pesado',D,{uso:{d:'1d10+2',tp:'perfuracao',pm:2,nota:'acerta automaticamente'}}),
 'Escudo do Leão':a('Escudo pesado',D,{uso:{d:'2d6+2',tp:'perfuracao',pm:2,nota:'acerta automaticamente, 1/rodada'}}),
 'Carapaça Demoníaca':a('Armadura completa',G,{mel:['Macabro','Reforçada']}),
 'Escudo do Eclipse':a('Escudo pesado',D,{au:[rd('trevas')]}),
 'Escudo de Azgher':a('Escudo pesado',G,{uso:{d:'6d6',tp:'fogo',pm:10,nota:'mortos-vivos e vulneráveis à luz sofrem 6d8'}}),
 'Armadura da Luz':a('Armadura completa',[...G,'Zeloso'],{mel:['Banhado a Ouro','Reforçada']})
 };
 const acha=(n,re)=>ITEMS.find(i=>i.n==n&&(!re||re.test(i.c)));
 const tem=it=>!!(it&&T[it.n]&&/mágic/i.test(it.c||''));
 /* aplica o perfil (de novo, se for preciso): mantém id, quantidade, equipado, nome, preço e descrição */
 function aplica(it){if(!tem(it))return it;const r=T[it.n],bi=acha(r.b,/^(Armas(?!.*mágic)|Armaduras (leves|pesadas)|Escudos$)/);if(!bi)return it;
  const base=novoItem(bi),preco=it.p;
  ['au','mel','mb','enc','pm','pe','pb'].forEach(k=>delete it[k]);
  ['tipo','dano','dd','critA','critM','alc','tdano','atq','datr','ba','bd','def','pen','pesada','esp'].forEach(k=>{if(k in base)it[k]=base[k]});
  Object.assign(it,r.set||{});
  const mel=(r.mel||[]).map(n=>({n}));
  if(r.mat){const suf=it.tipo=='arma'?'arma':it.tipo=='escudo'?'escudo':it.pesada||/^(Couraça)$/.test(r.b)?'armadura pesada':'armadura leve';
   if(acha(r.mat+' — '+suf))mel.push({n:'Material Especial',mats:[r.mat+' — '+suf]})}
  if(mel.length)melAplicar(it,mel);
  if(r.enc.length)encAplicar(it,r.enc.slice());
  const extra=[...(r.au||[])];
  extra.forEach(([alvo,v])=>(it.au=it.au||[]).push({alvo,v,q:'e',mag:1}));
  /* o preço é o do catálogo: pb absorve a conta das melhorias e encantos para não somar duas vezes */
  it.p=preco;if((it.mel||it.enc)&&preco!=null)it.pb=preco-num(it.pm)-num(it.pe);else delete it.pb;
  it.im=1;return it}
 /* efeitos que dependem do personagem */
 const POSITIVOS=/\b(allihanna|azgher|khalmyr|lena|marah|thyatis|valkaria)\b/i;
 const luz=f=>(f.pod||[]).some(p=>p.on!==false&&(/^C[óo]digo (do Her[óo]i|de Honra)/i.test(p.n)||/^Energia \(.*\): Positiva/i.test(p.n)))||POSITIVOS.test(String(f.div||''));
 function efeitos(f,E,atr){if((f.inv||[]).some(i=>i.eq&&i.n=='Armadura da Luz'&&i.im)&&luz(f))E.rd=(E.rd||0)+Math.max(0,atr.car)}
 const uso=it=>tem(it)&&T[it.n].uso;
 function usar(f,id){const it=f.inv.find(i=>i.id==id),u=it&&uso(it);if(!u)return;
  pdAbrir(f,{id:'im:'+it.id,n:it.n,c:0,d:'',s:'Item mágico',dn:{d:u.d,tp:u.tp||'',pm:u.pm||0,rs:u.rs||'',metade:/metade/.test(u.rs||''),item:true,op:[]}})}
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-imuso],[data-imag]');if(!b)return;const f=typeof cur=='function'&&cur();if(!f)return;
  if(b.dataset.imuso)return usar(f,b.dataset.imuso);
  const it=f.inv.find(i=>i.id==b.dataset.imag);if(!it)return;
  if((it.au||[]).length||(it.enc||[]).length||(it.mel||[]).length){if(!confirm('Preencher '+it.n+' substitui os efeitos, melhorias e encantos que já estão neste item. Continuar?'))return}
  aplica(it);save();renderFichas();toast(it.n+' preenchido')});
 const botoes=i=>!tem(i)?'':!i.im?`<button data-imag="${i.id}" title="Preencher Defesa/dano, melhorias e encantos deste item">⚙️ Preencher</button>`:T[i.n].uso?`<button data-imuso="${i.id}" title="${T[i.n].uso.nota||'Usar a habilidade: gasta PM e rola o dano'}">💥</button>`:'';
 return {T,tem,aplica,efeitos,botoes}
})();
