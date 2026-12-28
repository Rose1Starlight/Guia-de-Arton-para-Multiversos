/* =====================================================================
   TEMAS — paleta (data-skin) × modo (data-theme: dark | light)
   Salvo em localStorage: arton_skin e arton_mode ('dark' | 'light' | 'auto').
   As paletas ficam em css/temas.css.
   ===================================================================== */
const SKINS=[
 ['neon','Neon','Ciano e magenta sobre breu. O visual original.'],
 ['cyberpunk','Cyberpunk','Amarelo-ácido e rosa, cantos retos e linhas de varredura.'],
 ['synthwave','Synthwave','Magenta e ciano sobre roxo, com grade de horizonte dos anos 80.'],
 ['terminal','Terminal','Verde fosforescente em fonte monoespaçada, estilo hacker.'],
 ['arcade','Arcade','Amarelo e turquesa sobre azul-noite, com grade de pixels.'],
 ['medieval','Medieval','Pergaminho, ouro velho e ferrugem; letras de manuscrito.'],
 ['steampunk','Steampunk','Latão polido e azinhavre, de engenhocas e vapor.'],
 ['floresta','Floresta Élfica','Verdes profundos e dourado suave, textura de folhagem.'],
 ['arcano','Arcano','Violeta e rosa-místico com poeira de estrelas.'],
 ['realeza','Realeza','Azul-real e ouro, com trama de brasão.'],
 ['sakura','Sakura','Rosa de cerejeira e lilás, cantos arredondados e suaves.'],
 ['mare','Maré','Azul-petróleo e coral, calmo como porto ao entardecer.'],
 ['gelo','Gelo','Azul glacial e lavanda, frio e limpo como as montanhas.'],
 ['deserto','Deserto','Areia dourada e terracota, de dunas e caravanas.'],
 ['pantano','Pântano','Verde-musgo e âmbar, úmido e orgânico.'],
 ['brasa','Brasa','Laranja de forja e brasas, de dragão e vulcão.'],
 ['ferro','Ferro','Aço azulado e laranja de bigorna, industrial e anão.'],
 ['carmesim','Carmesim','Grafite e vermelho-sangue, sóbrio e sombrio.'],
 ['leitura','Leitura','Tons de papel, baixo brilho: o mais confortável para textos longos.'],
 ['contraste','Alto contraste','Preto/branco com amarelo ou azul, bordas firmes. Máxima legibilidade.'],
// --- 20 temas adicionais ---
 ['pergaminho','Pergaminho','Vermelho de iluminura, azul-lápis e ouro sobre pele de manuscrito.'],
 ['taverna','Taverna','Madeira escura, âmbar de caneca e verde-lúpulo; aconchego de balcão.'],
 ['castelo','Castelo','Pedra fria, tocha dourada e estandarte vermelho.'],
 ['cruzado','Cruzado','Branco de manto, cruz vermelha e azul de escudo.'],
 ['grimorio','Grimório','Couro velho, tinta esmeralda e filete de ouro.'],
 ['nordico','Nórdico','Fiorde cinzento, bronze de machado e aço azulado.'],
 ['egito','Egito Antigo','Ouro de faraó, turquesa do Nilo e obsidiana.'],
 ['roma','Roma Imperial','Púrpura imperial, louro dourado e mármore.'],
 ['edo','Edo','Tinta sumi, vermelhão de torii e papel washi.'],
 ['sepia','Sépia','Fotografia antiga, bordas queimadas e tons de cobre.'],
 ['jornal','Jornal','Papel de jornal, manchete vermelha e retícula de impressão.'],
 ['dragao','Dragão Ancestral','Escamas verde-profundo, olho dourado e hálito de brasa.'],
 ['noir','Noir','Preto e branco de filme antigo e luz âmbar de poste.'],
 ['minimal','Minimalista','Neutro e limpo, um único azul de destaque.'],
 ['moderno','Moderno','Índigo e turquesa, cantos suaves e aparência de aplicativo.'],
 ['menta','Menta','Verde-menta fresco e rosa-goiaba, leve e arredondado.'],
 ['retro70','Retrô 70','Laranja, mostarda e marrom de cozinha dos anos 70.'],
 ['vaporwave','Vaporwave','Pastéis de neon, aqua e rosa-chiclete sobre roxo-noite.'],
 ['cosmos','Cosmos','Espaço profundo, nebulosa alaranjada e poeira de estrelas.'],
 ['olimpo','Olimpo','Mármore branco, azul do Egeu e louro de oliveira.'],
// --- 15 temas das eras ---
 ['caverna','Caverna Primordial','Pinturas na rocha, fogueira tremulando e cartões de pedra irregular.'],
 ['sumeria','Suméria','Lápis-lazúli, escrita em cunha e cartões em degraus de zigurate.'],
 ['atlantida','Atlântida Submersa','Cidade no fundo do mar: bolhas subindo, luz na água e cartões em arco.'],
 ['maia','Calendário Maia','Jade e terracota com a roda do sol girando e cantos escalonados.'],
 ['vitral','Vitral Gótico','Vidros coloridos mudando de luz e cartões em arco ogival.'],
 ['alquimia','Alquimia','Círculos de transmutação girando e bordas traçadas a compasso.'],
 ['corsario','Mar dos Corsários','Ondas em movimento, mapa do tesouro e cartões como velas.'],
 ['circo','Circo das Maravilhas','Lona listrada, lâmpadas piscando e cartões como bilhetes.'],
 ['deco','Art Déco','Leque dourado, holofotes varrendo a noite e molduras duplas.'],
 ['bauhaus','Bauhaus','Formas geométricas primárias flutuando e blocos assimétricos.'],
 ['hq','Gibi','Retícula, linhas de ação e cartões de quadrinho com sombra dura.'],
 ['atomico','Era Atômica','Futuro dos anos 50: órbitas, estrelas e cartões em formato de cápsula.'],
 ['aero','Aero 2000','Céu brilhante, bolhas de vidro e cartões translúcidos como gel.'],
 ['holo','Holograma','Grade em perspectiva, feixe de varredura e cartões com cantos de mira.'],
 ['solarpunk','Solarpunk','Futuro verde: sol nascente, pólen no ar e cartões em forma de folha.'],
// --- mais 10 temas ---
 ['jurassico','Era Jurássica','Samambaias, vagalumes e cartões de placa fóssil.'],
 ['jade','Dinastia de Jade','Lanternas balançando, nuvens douradas e cartões octogonais.'],
 ['persia','Mil e Uma Noites','Mosaico persa, lua e estrelas, cartões com cúpula.'],
 ['faroeste','Velho Oeste','Pôr do sol, poeira ao vento e cartazes de procurado.'],
 ['projeto','Prancheta do Inventor','Papel de projeto, engrenagens em traço e cartões cotados.'],
 ['disco','Discoteca','Globo espelhado, pista de luz e cartões em pílula inclinada.'],
 ['portatil','Portátil 8-bit','Tela esverdeada de videogame de bolso e cartões em forma de console.'],
 ['grafite','Grafite Urbano','Muro de tijolos, manchas de spray e cartões colados com fita.'],
 ['marte','Colônia Marte','Planeta vermelho, tempestade de poeira e cartões como escotilhas.'],
 ['singularidade','Singularidade','O fim dos tempos: buraco negro girando e cartões em horizonte de eventos.'],
// --- 20 temas dos Deuses de Arton (css/temas-deuses.css) ---
 ['deus-aharadak','Aharadak','Senhor da Tormenta: vermelho-carne, olho de pupila vertical e espinhos girando.'],
 ['deus-allihanna','Allihanna','Natureza: verde-folha, verde-musgo e marrom; capim ao vento e folhas à deriva.'],
 ['deus-arsenal','Arsenal','Guerra e estratégia: púrpura e verde-escuro, placas cruzadas e varredura de HUD.'],
 ['deus-azgher','Azgher','Deus do Sol: branco e dourado, disco solar, raios girando e poeira de ouro.'],
 ['deus-hyninn','Hyninn','Deus da Trapaça: vermelho, cinza e preto; arlequim e olhos que piscam no escuro.'],
 ['deus-kallyadranoch','Kallyadranoch','Deus dos Dragões: as cinco cores, escamas descendo e brasas coloridas.'],
 ['deus-khalmyr','Khalmyr','Deus da Justiça: azul, branco e cinza; colunas simétricas e uma balança oscilando.'],
 ['deus-lena','Lena','Deusa da Vida: verde, amarelo e branco; lua crescente prateada e vagalumes.'],
 ['deus-linwu','Lin-Wu','Deus da Honra: vermelho, verde e dourado; sol nascente, nuvens e pétalas.'],
 ['deus-marah','Marah','Deusa da Paz: branco e tons pastel; bolhas suaves, corações subindo e borda de festa.'],
 ['deus-megalokk','Megalokk','Deus dos Monstros: ocre, osso e laranja-fúria; garras no canto e presas no chão.'],
 ['deus-nimb','Nimb','Deus do Caos: preto, branco, vermelho e púrpura; dados, giros e cartões todos diferentes.'],
 ['deus-oceano','Oceano','Deus dos Mares: azul-marinho e verde-água; ondas em movimento e bolhas subindo.'],
 ['deus-sszzaas','Sszzaas','Deus da Traição: verde-veneno e vermelho; malha de escamas e uma serpente deslizando.'],
 ['deus-tannatoh','Tanna-Toh','Deusa do Conhecimento: papel, amarelo e cinza; pauta de caderno, margem e páginas empilhadas.'],
 ['deus-tenebra','Tenebra','Deusa das Trevas: preto, roxo e azul-escuro; estrelas cintilando e pentagramas à deriva.'],
 ['deus-thwor','Thwor','Punho de Ferro: verde, vermelho e marrom; pintura de guerra, faíscas e placas rebitadas.'],
 ['deus-thyatis','Thyatis','Deus da Ressurreição: laranja, ouro e amarelo; chamas de fênix e brasas subindo.'],
 ['deus-valkaria','Valkaria','Deusa da Ambição: vermelho e púrpura; seis faixas entrelaçadas e um halo que nasce no horizonte.'],
 ['deus-wynna','Wynna','Deusa da Magia: cinza e as seis cores da magia; anel girando, faíscas e borda arco-íris.'],
// --- Deuses Menores (css/temas-deuses-menores.css) ---
 ['deus-gloria','Glória','Deusa da Vitória: ouro, azul-aço e branco; águia sagrada, raios de alvorada, penas e asas no cursor.']
];
const lerLS=(k,d)=>{try{return localStorage.getItem(k)||d}catch(e){return d}};
const gravaLS=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const modoPref=()=>lerLS('arton_mode','dark');
const modoEfetivo=()=>{const m=modoPref();return m=='auto'?(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):m};
const fxcLigado=()=>lerLS('arton_fxc','on')!='off';
/* "Animações": o que você escolhe em 🎨 Temas manda. Sem escolha salva, segue o "reduzir movimento" do sistema. */
const reduzMov=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const animEscolha=()=>lerLS('arton_anim','');
const animLigada=()=>{const a=animEscolha();return a=='on'||(a!='off'&&!reduzMov())};
/* nomes antigos de temas que foram renomeados (o valor salvo no navegador é migrado sozinho) */
const SKIN_ANTIGO={tenebra:'carmesim'};
const skinAtual=()=>{let k=lerLS('arton_skin','neon');if(SKIN_ANTIGO[k]){k=SKIN_ANTIGO[k];gravaLS('arton_skin',k)}return SKINS.some(s=>s[0]==k)?k:'neon'};

/* ----- tema por ficha (f.tema; vazio = tema geral) -----
   Vale enquanto a ficha está aberta, na janela de ficha do VTT, ou num VTT em que o token dela está. */
const temaValido=f=>f&&SKINS.some(s=>s[0]==f.tema)?f.tema:'';
function temaDaVez(){
  try{
    if(typeof VT!='undefined'&&VT.open){
      const jan=$('v-fichas').closest('.vtfwb');
      if(jan&&!jan.parentElement.classList.contains('min'))return temaValido(cur());
      /* só os meus tokens: o mestre clicar na ficha de um jogador não troca o tema dele */
      const meu=t=>!VT.cid||(!!vtMe()&&t.owner==vtMe()),tema=t=>t&&meu(t)?temaValido(vtFicha(t)):'';
      const foco=VT.tokens.find(t=>t.id==(VT.sel||VT.mf));
      if(foco&&meu(foco)&&vtFicha(foco))return tema(foco);
      const l=[...new Set(vtToks().map(tema).filter(Boolean))];
      return l.length==1?l[0]:'';
    }
    return view=='fichas'?temaValido(cur()):'';
  }catch(e){return ''}   /* durante o carregamento, antes das fichas/VTT existirem */
}
const skinEfetivo=()=>temaDaVez()||skinAtual();
function temaFichaHTML(f){
  return `<select data-temaficha="${f.id}" aria-label="Tema desta ficha" style="width:100%"><option value="">Usar o tema geral do site</option>${SKINS.map(([k,n])=>`<option value="${k}"${f.tema==k?' selected':''}>${n}</option>`).join('')}</select>`}

function aplicaTema(){
 const r=document.documentElement;r.dataset.skin=skinEfetivo();r.dataset.theme=modoEfetivo();r.dataset.anim=animLigada()?'on':'off';if(animEscolha()=='on')r.dataset.animx='1';else r.removeAttribute('data-animx');r.dataset.fxc=lerLS('arton_fxc','on')=='off'?'off':'on';
 const mt=document.querySelector('meta[name=theme-color]');
 if(mt)mt.content=getComputedStyle(r).getPropertyValue('--bg').trim()||'#07070f'}

const ehDeus=k=>k.startsWith('deus-');
const MENORES=['deus-gloria'];
function temasModal(){
 const ef=modoEfetivo(),pref=modoPref(),sk=skinAtual();
 const btnSkin=([k,n,d])=>`<button class="skin" data-skin="${k}" data-theme="${ef}" data-tm="skin" data-v="${k}" aria-pressed="${sk==k}" title="${d}"><span class="pv"><i></i><i></i><i></i><em></em></span><b>${n}</b></button>`;
 modal(`<div class="tm-wrap"><div class="topo"><h2>🎨 Temas</h2><button data-fechar>✕</button></div>
 ${(()=>{let f=null;try{f=(view=='fichas'||(typeof VT!='undefined'&&VT.open))&&cur()}catch(e){}return f?`<div class="mut2">📜 Tema só de ${esc(f.nome||'esta ficha')}</div>${temaFichaHTML(f)}<p class="dica">Os botões abaixo mudam o tema geral. Uma ficha com tema próprio continua com o dela.</p>`:''})()}
  <button type="button" data-ct="abrir">🛠️ Criar meu tema (importar e exportar)</button>
  <div class="mut2">Modo</div>
 <div class="modos" role="group" aria-label="Modo">${[['dark','🌙 Escuro'],['light','☀️ Claro'],['auto','🖥️ Automático']].map(([v,l])=>`<button data-tm="modo" data-v="${v}" aria-pressed="${pref==v}">${l}</button>`).join('')}</div>
 <div class="mut2" style="margin-top:12px">Animações do fundo</div>
 <div class="modos" role="group" aria-label="Animações">${[['on','✨ Ligadas'],['off','⏸️ Desligadas']].map(([v,l])=>`<button data-tm="anim" data-v="${v}" aria-pressed="${(animLigada()?'on':'off')==v}">${l}</button>`).join('')}</div>
 ${reduzMov()&&animEscolha()!='on'?`<p class="dica">⚠️ Seu aparelho está com “reduzir movimento” (ou “remover animações”) ligado, por isso as animações começam desligadas. Toque em ✨ Ligadas para ativá-las só aqui.</p>`:''}
 <div class="mut2" style="margin-top:12px">🎲 Dados 3D (rolam e quicam na tela)</div>
 <div class="modos" role="group" aria-label="Dados 3D">${[['on','🧊 Ligados'],['off','🚫 Desligados']].map(([v,l])=>`<button data-tm="d3d" data-v="${v}" aria-pressed="${(window.D3D&&D3D.ligado()?'on':'off')==v}">${l}</button>`).join('')}</div>
 <div class="modos" style="margin-top:6px" role="group" aria-label="Dados dos outros jogadores">${[['on','👥 Mostrar os dados dos outros'],['off','🙈 Só os meus']].map(([v,l])=>`<button data-tm="d3do" data-v="${v}" aria-pressed="${(window.D3D&&D3D.outros()?'on':'off')==v}">${l}</button>`).join('')}</div>
 <div class="mut2" style="margin-top:10px">Material dos dados</div>
 <div class="modos" style="align-items:center" role="group" aria-label="Material dos dados"><select data-tmsel="d3dm" aria-label="Material dos dados" style="flex:1;min-width:0">${window.D3D?`<option value=""${D3D.matEscolha()?'':' selected'}>✨ Seguir o tema (${(D3D.materiais().find(x=>x[0]==D3D.matDoTema(sk))||[,''])[1]})</option>`+D3D.materiais().map(([k,n])=>`<option value="${k}"${D3D.matEscolha()==k?' selected':''}>${n}</option>`).join(''):''}</select><button data-tm="d3dtest" type="button">🎲 Testar</button></div>
 ${ehDeus(sk)?`<div class="mut2" style="margin-top:12px">Efeitos do cursor e do clique (temas dos deuses)</div>
 <div class="modos" role="group" aria-label="Efeitos do cursor">${[['on','🪄 Ligados'],['off','🚫 Desligados']].map(([v,l])=>`<button data-tm="fxc" data-v="${v}" aria-pressed="${(fxcLigado()?'on':'off')==v}">${l}</button>`).join('')}</div>`:''}
 <div class="mut2" style="margin-top:14px">🕯️ Deuses de Arton</div>
 <div class="skins" role="group" aria-label="Temas dos deuses">${SKINS.filter(x=>ehDeus(x[0])&&!MENORES.includes(x[0])).map(btnSkin).join('')}</div>
 <div class="mut2" style="margin-top:14px">🌟 Deuses Menores</div>
 <div class="skins" role="group" aria-label="Temas dos deuses menores">${SKINS.filter(x=>MENORES.includes(x[0])).map(btnSkin).join('')}</div>
 <div class="mut2" style="margin-top:14px">Outros temas</div>
 <div class="skins" role="group" aria-label="Paleta">${SKINS.filter(x=>!ehDeus(x[0])).map(btnSkin).join('')}</div>
 </div>`);$('modal').classList.add('dlg-temas')}

document.addEventListener('click',e=>{
 const b=e.target.closest('[data-tm]');if(!b)return;
 if(b.dataset.tm=='d3dtest'){if(window.D3D)D3D.testar();return}
 if(b.dataset.tm=='skin')gravaLS('arton_skin',b.dataset.v);
 if(b.dataset.tm=='modo')gravaLS('arton_mode',b.dataset.v);
 if(b.dataset.tm=='anim')gravaLS('arton_anim',b.dataset.v);
 if(b.dataset.tm=='fxc')gravaLS('arton_fxc',b.dataset.v);
 if(b.dataset.tm=='d3d')gravaLS('arton_d3d',b.dataset.v);
 if(b.dataset.tm=='d3do')gravaLS('arton_d3d_o',b.dataset.v);
 aplicaTema();temasModal()});
document.addEventListener('change',e=>{const s=e.target.closest&&e.target.closest('[data-tmsel=d3dm]');if(!s)return;gravaLS('arton_d3d_m',s.value);if(window.D3D)D3D.testar()});
document.addEventListener('change',e=>{const s=e.target.closest&&e.target.closest('[data-temaficha]');if(!s)return;
  const f=FX.fichas.find(x=>x.id==s.dataset.temaficha);if(!f)return;f.tema=s.value;save();aplicaTema()});
/* acompanha troca de ficha, de tela, de token e de mesa */
setInterval(()=>{if(document.documentElement.dataset.skin!=skinEfetivo())aplicaTema()},300);
$('temas').onclick=temasModal;
$('tema').onclick=()=>{gravaLS('arton_mode',modoEfetivo()=='dark'?'light':'dark');aplicaTema()};
matchMedia('(prefers-color-scheme: light)').addEventListener?.('change',()=>{if(modoPref()=='auto')aplicaTema()});
matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',aplicaTema);
aplicaTema();
