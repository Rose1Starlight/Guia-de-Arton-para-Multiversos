/* =====================================================================
   MODIFICADORES EXTRAS DA JANELA DE MAGIA — poderes, itens, melhorias, materiais e situações.
   Só entram os que a ficha TEM e que valem para a magia aberta (escola, tipo, resistência, dano).
   Todos vêm DESMARCADOS. Campos de cada um: v (PM), dice (dano), cd, lim (limite de PM) e, quando precisa:
   pd (+N por dado) · half (custo pela metade) · apx (PM só para aprimoramentos) · caos (CD com 1d20) · nota.
   Campo de regra: esc (escolas) · t ('arc'|'div') · dano (true ou regex do tipo) · cura · res (regex) · pessoal · au (efeito que a automação já soma).
   Carregar DEPOIS de magia-janela.js.
   ===================================================================== */
(function(){
 const nz=s=>norm(String(s||'')).replace(/[—–-]/g,' ').replace(/\s+/g,' ').trim();
 const E=(nomes,d)=>({nomes:nomes.split('|'),...d});
 const ENC=['enc','ilu'];
 const PODERES=[
  /* Mitos de Arton: poderes gerais de Magia */
  ...[['Alcance/Alvo',3],['Área',2],['Resistência',4]].map(([n,c])=>E('Alterar a Magia',{rot:'Alterar a Magia: '+n,v:(D,f,p)=>c*(+p.ci||1),nota:'1/rodada; Misticismo CD 20 + custo em PM da magia'})),
  ...[1,2,3,4,5].map(k=>E('Cálculos Místicos',{rot:'Cálculos Místicos: poupar '+k,v:k,nota:'limite: seu maior círculo (o dobro se já podia poupar alvos); magia de área'})),
  E('Magia Corrompida',{v:2,dano:/trev/,res:/./,nota:'dano vira perda de vida; quem falhar não pode ser curado por 1 rodada'}),
  E('Magia Rápida',{v:2,nota:'execução completa→padrão ou padrão→movimento; 1/rodada'}),
  E('Explosão Fulgente',{v:1,dano:/fogo/,res:/./,nota:'quem falhar fica cego (ou ofuscado) 1 rodada'}),
  E('Miasma Tóxico',{v:1,dano:/acid/,res:/./,nota:'quem falhar fica enjoado 1 rodada'}),
  E('Prisão Gélida',{v:1,dano:/frio/,res:/./,nota:'quem falhar fica enredado 1 rodada'}),
  E('Gênese Elemental',{v:3,dano:true,nota:'cria 1d4 (+1 por círculo) capangas elementais'}),
  E('Magia Suspensa',{rot:'Magia Suspensa: ação completa',cd:1,res:/./}),
  E('Magia Suspensa',{rot:'Magia Suspensa: 2 rodadas',cd:2,res:/./}),
  E('Magia Suspensa',{rot:'Magia Suspensa: 3 rodadas',cd:5,res:/./}),
  E('Magia Venenosa',{v:1,res:/fort/,nota:'veja o efeito do veneno na descrição do poder'}),
  E('Mestre em Escola',{v:-1,t:'arc',nota:'só na escola escolhida'}),
  E('Especialista em Escola',{cd:2,au:'cd',t:'arc',nota:'só na escola escolhida'}),
  E('Especialização em Magia',{cd:2,au:'cd',nota:'só na magia escolhida'}),
  E('Símbolo Sagrado Energizado',{v:-1,t:'div',nota:'símbolo energizado e empunhado'}),
  E('Linhagem Dracônica Aprimorada|Linhagem Dracônica Superior',{v:-1,pd:1,dano:/fogo|frio|acid|eletr/,nota:'só no tipo da sua linhagem'}),
  E('Linhagem Dracônica',{v:-1,pd:1,dano:/fogo|frio|acid|eletr/,exato:true,nota:'exige a Aprimorada; só no tipo da linhagem'}),
  E('Linhagem Feérica Aprimorada|Linhagem Feérica Superior',{v:-1,cd:2,esc:ENC}),
  E('Linhagem Feérica',{v:-1,cd:2,esc:ENC,exato:true,nota:'exige a Aprimorada'}),
  E('Companheiro Animal (Druida)',{v:-1,nota:'só com companheiro adepto (1º círculo; 2º a partir do 7º)'}),
E('Truque de Mestre',{cd:(D,f)=>1+Math.floor((Math.max(1,(f.classes||[]).filter(c=>/^(Ladino|Ventanista)/.test(c.n)).reduce((a,c)=>a+(+c.niv||0),0))-1)/4),pex:'lad:',on:true}),
E('Vínculo com a Terra',{v:-1,nota:'no terreno do sítio sagrado'}),
  E('Mago Branco',{v:-1,pd:1,t:'div',cura:true,nota:'só cura de luz'}),
  E('Versiculário',{apx:1,t:'div',nota:'magia anotada hoje: +1 PM de aprimoramento'}),
  E('Sacrário da Erudição',{apx:1,nota:'de pergaminho, dentro do sacrário'}),
  E('Navegador Sagrado',{v:-2,t:'div',nota:'em embarcação aquática'}),
  E('Força da Natureza',{v:-2,cd:2,au:'cd'}),
  E('Força da Natureza',{rot:'Força da Natureza: terreno natural',v:-2,cd:2,nota:'marque junto com a linha acima (dobra)'}),
  E('Alta Arcana',{half:true,t:'arc',nota:'custo pela metade'}),
  E('Magia Caótica',{v:2,caos:true,nota:'CD com 1d20 no lugar de 10'}),
  E('Magia Pungente',{v:1,cd:2}),
  E('Urro Divino',{v:1,dano:true,dice:D=>String(Math.max(1,D.atr.con)),nota:'soma Constituição no dano'}),
  E('Fortalecimento Arcano',{au:'cd',cd:(D,f)=>nivelDe(f,'Arcanista')>=13?2:1}),
  E('Força da Devoção',{au:'cd',t:'div',cd:(D,f)=>Math.floor((f.pod||[]).filter(p=>p.t=='concedido').length/2),nota:'só magias de clérigo'}),
  E('Xamã Místico',{au:'cd',cd:1}),
  E('Vínculo com a Terra',{v:-1,nota:'em terreno associado (no sítio: –2)'}),
E('Oráculo da Natureza',{cd:2,apx:2,nota:'parado no mesmo lugar'}),
  E('Liturgia Mágica',{cd:2,nota:'após a liturgia (ação de movimento)'}),
  E('Familiar Cobra|Familiar Ofídico',{au:'cd',cd:1,res:/fortitude/}),
  E('Familiar Lagarto',{au:'cd',cd:1,res:/reflexos|relfexos/}),
  E('Familiar Borboleta',{au:'cd',cd:1,res:/vontade/}),
  E('Magia Ilimitada',{au:'limpm',lim:(D,f)=>Math.max(0,D.atr[(f.aj||{}).cdAtr||'int']||0)}),
  E('Familiar de Luz',{apx:1,nota:'só em efeito de luz'}),
  E('Familiar de Trevas',{apx:1,nota:'só em efeito de trevas'}),
  E('Familiar de <Elemento>|Familiar de Fogo|Familiar de Água|Familiar de Ar|Familiar de Terra',{apx:1,nota:'só em efeito do seu elemento'}),
  E('Magia Instintiva',{apx:1,inst:true,t:'arc',nota:'não acumula com outros PM para aprimoramentos'}),
  E('Temor Arcano',{res:/./,nota:'alvo com medo que falhar: você ganha 1 PM temporário (some na ficha)'}),
  E('Conexão Espiritual',{au:'cd',cd:(D,f)=>typeof BRB=='object'?BRB.conexao(f):0}),
  E('Conexão Espiritual',{rot:'Conexão Espiritual: dano',dano:true,dice:(D,f)=>typeof BRB=='object'&&BRB.conexao(f)?String(BRB.conexao(f)):''}),
  E('Arte Mágica',{au:'cd',cd:(D,f)=>typeof BRD=='object'&&BRD.inspirado(f)?2:0}),
  E('Crescendo Vitorioso',{au:'cd',cd:(D,f)=>typeof BRD=='object'?BRD.cargas(f,'m'):0}),
  E('Bravado Magimarcial',{v:-1,nota:'gasta 1 carga marcial'}),
  E('Arte Sublime',{rot:'Arte Sublime: Bravado em dobro',v:-1,nota:'marque junto com o Bravado (gasta mais 1 carga marcial)'}),
  E('Cordão de Ouro',{dano:true,dice:D=>String(D.atr.car),nota:'soma Carisma no dano'}),
  E('Fúria da Tempestade',{nota:'+3 PM: maximize o dano de fogo ou eletricidade'}),
  E('Impiedoso',{dano:true,dice:'2',cd:2,nota:'contra criaturas vulneráveis'}),
  E('Arcanista de Linha de Frente',{dano:true,maisDado:1,nota:'criaturas adjacentes: −2 na resistência e 1 dado extra'}),
  E('Cura Gentil',{cura:true,dice:D=>String(D.atr.car),nota:'soma Carisma nos PV curados'}),
  E('Médico de Campo',{cura:true,dice:D=>String(D.atr.sab),nota:'só em cura mundana (habilidade ou item)'}),
  E('Arcano de Batalha',{dano:true,on:true,dice:(D,f)=>String(typeof ARC=='object'?ARC.chaveV(f,D.atr):0),nota:'soma o atributo-chave no dano'}),
  E('Familiar Coruja',{v:1,nota:'só em magia de toque: alcance curto'}),
  E('Magia Performática',{cd:1,nota:'depois do teste de Atuação (CD 20 + PM); +1 a cada 10 pontos acima da CD'}),
  E('Freira',{cura:true,v:1,curaDado:1,nota:'+1 dado de cura'})
 ];
 const ITENS=[
  E('Cetro elemental',{dano:/fogo|frio|acid|eletr/,maisDado:true,nota:'só no elemento da pedra'}),
  E('Costela de lich',{dano:true,dice:'1d6',nota:'dano de trevas'}),
  E('Pilão conspurcado',{dano:true,dice:'1d6',nota:'dano de trevas'}),
  E('Pilão conspurcado',{rot:'Pilão conspurcado: encantamento/necromancia',v:-1,cd:2,esc:['enc','nec']}),
  E('Pó de cristal',{v:-1,esc:['enc']}),
  E('Pó de giz',{v:-1,esc:['con']}),
  E('Seixo de âmbar',{v:-1,esc:['tra']}),
  E('Lantejoula',{v:-1,esc:['ilu']}),
  E('Pedra de sombras',{v:-1,nota:'só em magias de trevas'}),
  E('Bolsa de pó',{apx:2,esc:ENC}),
  E('Tomo de guerra',{apx:1,esc:['evo']}),
  E('Cajado do Poder',{v:-1,cd:3,lim:1,t:'arc',nota:'conta como cajado arcano: não marque os dois'}),
  E('Símbolo Abençoado',{v:-1,t:'div',nota:'devoto do deus do símbolo'}),
  E('Ostensório santificado',{v:-1,nota:'só na magia escolhida, em devotos do seu deus'}),
  E('Varinha milenar',{cd:4,passo:1,t:'arc',nota:'dados 1 passo maiores; alvo que resistir: você perde 1 PV por PM'}),
  E('Baga-de-fogo',{dano:true,dice:'1d6',nota:'catalisador: fogo'}),
  E('Líquen lilás',{dano:true,dice:'1d6',nota:'catalisador: frio'}),
  E('Terra de cemitério',{dano:true,dice:'1d6',nota:'catalisador: trevas'}),
  E('Dente-de-dragão',{dano:true,maisDado:1,nota:'catalisador: 1 dado extra'}),
  E('Água benta',{t:'div',dano:true,maisDado:2,nota:'mortos-vivos e abissais: −2 na resistência e 2 dados extras'}),
  E('Colar das bolas de fogo',{so:'bola de fogo',cd:2,passo:1,nota:'quebre um rubi (ação de movimento)'}),
  E('Tomo do rancor',{dano:true,v:2,dice:'2d8+2',nota:'corte, impacto ou perfuração'}),
  E('Coroa de Flores',{pd:1,nota:'devoto de Allihanna, vestindo a coroa'}),
  E('Canalizador',{lim:1,mel:true}),
  E('Energético',{dice:'1d6',dano:true,mel:true}),
  E('Harmonizado',{v:-1,mel:true,nota:'só na magia escolhida'}),
  E('Mitral',{v:2,cd:2,mat:true}),
  E('Adamante',{v:1,dano:true,mat:true,nota:'role de novo os 1 do dano (à mão)'}),
  E('Gelo eterno',{dano:/frio/,mat:true,nota:'role de novo os 1 do dano (à mão)'}),
  E('Lanajuste',{dano:/corte/,mat:true,nota:'role de novo os 1 do dano (à mão)'}),
  E('Prata',{dano:true,dice:'2',mat:true,nota:'contra espíritos e mortos-vivos'}),
  E('Aço rubi',{dano:true,mat:true,nota:'ignora 10 de RD e imunidades de lefeu'}),
  E('Essência abissal',{dano:/fogo/,passo:1,nota:'catalisador: dados de dano de fogo sobem uma categoria'}),
  E('Corrosivo mineral',{dano:/acid/,passo:1,nota:'catalisador: dados de dano de ácido sobem uma categoria'}),
  E('Gelo extremo',{dano:/frio/,passo:1,nota:'catalisador: dados de dano de frio sobem uma categoria'}),
  E('Raio cristalizado',{dano:/eletr/,passo:1,nota:'catalisador: dados de dano de eletricidade sobem uma categoria'}),
  E('Musgo púrpura',{cd:2,esc:['ilu'],nota:'catalisador'}),
  E('Ossos de monstro',{cd:2,esc:['nec'],nota:'catalisador'}),
  E('Saco de sal',{cd:2,esc:['abj'],nota:'catalisador'}),
  E('Frasco de luz',{cd:2,nota:'catalisador: só magias de luz'}),
  E('Pedaço de língua',{cd:1,res:/fort/,nota:'catalisador'}),
  E('Ramo verdejante',{cura:true,pd:1,nota:'catalisador: +1 PV por dado de cura'}),
  E('Essência fantasmal',{nota:'catalisador: a magia ignora 5 pontos da RD das criaturas afetadas'})
 ];
 const nivelDe=(f,c)=>{const x=(f.classes||[]).find(y=>String(y.n).startsWith(c));return +(x&&x.niv)||0};

 /* tipos de dano da magia: os da base + os que os aprimoramentos somam */
 const tipos=p=>nz([...(p.dm||[]),...(p.ap||[]).flatMap(a=>apParse(a).dano.map(d=>d.tipo||''))].join(' '));
 const temCura=p=>(p.dm||[]).some(s=>/pv|cura/i.test(s))||/^cur/i.test(p.n||'');
 const temDano=p=>(p.dm||[]).some(s=>!/pv|cura/i.test(s))||(p.ap||[]).some(a=>/dano/i.test(a)&&apParse(a).dano.length);
 function vale(r,p){
  if(r.pex&&!String(p.pex||'').startsWith(r.pex))return false;
  if(r.t&&p.t&&p.t!='uni'&&p.t!=r.t)return false;
  if(r.esc&&p.es&&!r.esc.includes(p.es))return false;
  if(r.res&&!r.res.test(nz(p.rs)))return false;
  if(r.so&&nz(p.n)!=r.so)return false;
  if(r.cura&&!temCura(p))return false;
  if(r.dano===true&&!temDano(p))return false;
  if(r.dano instanceof RegExp&&!r.dano.test(tipos(p)))return false;
  return true}

 /* o que a ficha tem: poderes, itens, melhorias e materiais dos esotéricos */
 function posse(f){
  const pod=(f.pod||[]).filter(x=>x.on!==false).map(x=>({n:nz(x.n),au:x.au||[],o:'poder'}));
  const it=[],mel=[],mat=[];
  (f.inv||[]).forEach(x=>{it.push({n:nz(x.n),au:x.au||[],o:'item'});
   const eso=/esot|cajado|varinha|orbe|cetro|medalhao|tomo/.test(nz((x.c||'')+' '+x.n));
   if(eso)(x.mel||[]).forEach(m=>{mel.push({n:nz(m.n),au:[],o:'melhoria',onde:x.n});
    melMats(m).forEach(s=>mat.push({n:nz(s),au:[],o:'material',onde:x.n}))})});
  return {pod,it,mel,mat}}
 const bate=(alvo,h,exato)=>h.n==alvo||(!exato&&h.n.startsWith(alvo+' '));

 function lista(f,p){
  let D;try{D=derive(f)}catch(e){return []}
  const P=posse(f),out=[];
  const poe=(r,hit,nome)=>{
   if(!vale(r,p))return;
   const val=k=>typeof r[k]=='function'?r[k](D,f):r[k];
   const m={n:r.rot||nome,on:!!r.on,v:(typeof r.v=='function'?r.v(D,f,p):r.v)||0,dice:val('dice')||'',cd:val('cd')||0,lim:val('lim')||0,auto:true,origem:hit.o,
    nota:[r.nota,hit.onde?'em '+hit.onde:''].filter(Boolean).join(' · ')};
   /* a automação da ficha já soma a CD / o limite deste poder: não somar de novo */
   if(r.au&&hit.au.some(a=>a.alvo==r.au)){if(r.au=='cd')m.cd=0;else m.lim=0;if(!m.v&&!m.dice&&!m.cd&&!m.lim)return}
   ['pd','half','apx','inst','caos','maisDado','curaDado','passo'].forEach(k=>{if(r[k])m[k]=r[k]});
   if(!m.v&&!m.dice&&!m.cd&&!m.lim&&!m.pd&&!m.half&&!m.apx&&!m.caos&&!m.maisDado&&!m.curaDado&&!m.passo&&!m.nota)return;
   out.push(m)};
  PODERES.forEach(r=>{for(const nm of r.nomes){const h=P.pod.find(x=>bate(nz(nm),x,r.exato));if(h){poe(r,h,nm);break}}});
  /* a versão “exata” de uma linhagem não repete a Aprimorada/Superior */
  ITENS.forEach(r=>{const src=r.mel?P.mel:r.mat?P.mat:P.it;
   for(const nm of r.nomes){const k=nz(nm),h=src.find(x=>bate(k,x)||(r.mat&&x.n.startsWith(k)));if(h){poe(r,h,r.mat?nm+' (esotérico)':nm);break}}});
  if(p.n=='cólera de azgher')out.push({n:'Alvo morto-vivo (dados viram d8)',on:false,v:0,dice:'',cd:0,lim:0,passo:1,auto:true,origem:'magia'});
  if(p.n=='Katana Celestial')out.push({n:'Alvo morto-vivo (dados viram d12)',on:false,v:0,dice:'',cd:0,lim:0,passo:2,auto:true,origem:'magia'});
  /* Ataque Furtivo: só em magia com dano, se a mesa permitir */
  if(temDano(p)&&P.pod.some(x=>x.n=='ataque furtivo'))
   out.push({n:'Ataque Furtivo',on:false,v:0,dice:Math.ceil((nivelDe(f,'Ladino')||D.nivel)/2)+'d6',cd:0,lim:0,auto:true,origem:'poder',nota:'alvo desprevenido ou flanqueado; magia com ataque ou alcance curto'});
  return out}

 /* situações: não mudam PM nem CD da magia; pedem um teste para ela funcionar */
 const SIT=[
  {k:'ruim',l:'Condição ruim',d:'a galope, caído, em tempestade, surdo…',per:'Vontade',cd:pm=>15+pm},
  {k:'terr',l:'Condição terrível',d:'agarrado, carroça desgovernada, terremoto…',per:'Vontade',cd:pm=>20+pm},
  {k:'fer',l:'Ferido durante a execução',d:'CD igual ao dano sofrido',per:'Vontade',cd:()=>null},
  {k:'arm',l:'De armadura (magia arcana)',d:'aplique a penalidade de armadura',per:'Misticismo',cd:pm=>20+pm,t:'arc'}
 ];
 const sits=p=>SIT.filter(s=>!(s.t&&p.t=='div'));
 const sitHTML=p=>`<div class="mjsec">Situações <small>pedem teste; se falhar, a magia se perde e os PM são gastos</small></div><div class="mjsits">${sits(p).map(s=>`<label class="mjck2"><input type="checkbox" data-mjsit="${s.k}" data-rml> <span><b>${s.l}</b> <small>${s.d}</small></span></label>`).join('')}</div>`;
 const testes=(p,pm)=>sits(p).filter(s=>{const e=document.querySelector('#magjan [data-mjsit="'+s.k+'"]');return e&&e.checked})
  .map(s=>s.per+' CD '+(s.cd(pm)===null?'igual ao dano':s.cd(pm))+' ('+s.l.toLowerCase()+')');

 /* PM só para aprimoramentos: desconta no máximo o que foi gasto em aprimoramentos */
 function apx(p,M){const on=M.mods.filter(m=>m.on&&m.apx);if(!on.length)return 0;
  const gasto=(p.ap||[]).reduce((a,x,i)=>a+Math.max(0,apParse(x).cost)*Math.max(0,Math.round(num(M.ap[i]))),0);
  const outros=on.filter(m=>!m.inst).reduce((a,m)=>a+m.apx,0);
  return Math.min(gasto,outros||1)}

 window.MJX={lista,sitHTML,testes,apx}
})();
