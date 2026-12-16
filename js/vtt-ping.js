/* =====================================================================
   📍 Ponteiro e Ping no VTT — js/vtt-ping.js · css/vtt-ping.css · ping/assets/*.svg
   Adaptação para o site do módulo Foundry "PnP - Pointer and Pings!".
   • Ponteiro: segure a tecla (X) e os outros veem o seu cursor no mapa, com o seu nome e cor.
   • Ping: tecla (Z) no cursor, ferramenta 📍 Ping (clique) ou botão direito → "Ping aqui".
   • Mestre: Shift+Z / Shift+clique (ou a opção "meu ping leva a vista de todos") move a vista dos jogadores.
   • Tudo vai pelo broadcast do Realtime (eventos 'ptr' e 'png'); nada é gravado no Supabase.
   ===================================================================== */
(()=>{
if(typeof VT=='undefined'||typeof vtLigaCanvas!='function')return;
const KEY='arton_vtt_ping';
/* hx/hy = ponta do desenho (0..1); t = pode ser pintado com a cor do jogador */
const EST={
 seta:{f:'pointer_cursor_style.svg',n:'Cursor',hx:.02,hy:.02,t:1},
 mao:{f:'pointer.svg',n:'Mão',hx:.04,hy:.06,t:0},
 alvo:{f:'convergence-target.svg',n:'Alvo',hx:.5,hy:.5,t:1},
 foco:{f:'focus.svg',n:'Foco',hx:.5,hy:.5,t:1},
 pin:{f:'pin.svg',n:'Alfinete',hx:.02,hy:.98,t:1},
 baixo:{f:'plain-arrow.svg',n:'Seta para baixo',hx:.5,hy:.96,t:1},
 tri:{f:'triangle-target.svg',n:'Triângulo',hx:.5,hy:.55,t:1}};
const D={ptr:'seta',png:'alvo',cor:'#ff2bd6',auto:true,esc:1,dur:4,kp:'x',kz:'z',mostra:true,aceita:true,sempre:false,forca:false};
const P=Object.assign({},D);try{Object.assign(P,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const salva=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}};
const RESERV='vrcklqmfh';
const eu=()=>(typeof vtMe=='function'&&vtMe())||'local';
const nome=()=>((typeof NV!='undefined'&&NV.nome)||'Jogador').toString().slice(0,40);
const hash=s=>{let h=0;String(s).split('').forEach(c=>h=(h*31+c.charCodeAt(0))>>>0);return h};
const minhaCor=()=>(!P.auto&&/^#[0-9a-f]{6}$/i.test(P.cor))?P.cor:VT_CORES[hash(eu())%VT_CORES.length];
const num=(v,a,b,d)=>{v=+v;return isFinite(v)?Math.min(b,Math.max(a,v)):d};
const gmVT=()=>!!VT.gm;

/* ---------- imagens (pintadas com a cor do jogador, em cache) ---------- */
const IMG={},TINT={};
function img(k){let i=IMG[k];if(!i){i=IMG[k]=new Image();i.onload=agenda;i.src='ping/assets/'+EST[k].f}return i}
function icone(g,k,cor,x,y,tam){const e=EST[k]||EST.alvo,i=img(k);if(!i.complete||!i.naturalWidth)return;
 /* sombra e cor ficam pré-renderizadas num canvas de 160px (16px de folga) — nada de shadowBlur a cada quadro */
 const key=k+(e.t?cor:'');let c=TINT[key];
 if(!c){let b=i;if(e.t){b=document.createElement('canvas');b.width=b.height=128;const h=b.getContext('2d');h.drawImage(i,0,0,128,128);h.globalCompositeOperation='source-in';h.fillStyle=cor;h.fillRect(0,0,128,128)}
  c=TINT[key]=document.createElement('canvas');c.width=c.height=160;const h=c.getContext('2d');h.shadowColor='#000d';h.shadowBlur=7;h.drawImage(b,16,16,128,128)}
 const f=tam/128;g.drawImage(c,x-e.hx*tam-16*f,y-e.hy*tam-16*f,160*f,160*f)}
const LW={};
function rotulo(g,x,y,tx,cor){g.save();g.font='700 11px sans-serif';g.textAlign='center';g.textBaseline='middle';const w=(LW[tx]??=g.measureText(tx).width)+12,h=18;
 g.fillStyle='rgba(8,8,20,.78)';g.strokeStyle=cor;g.lineWidth=1.5;g.beginPath();(g.roundRect?g.roundRect(x-w/2,y-h/2,w,h,9):g.rect(x-w/2,y-h/2,w,h));g.fill();g.stroke();
 g.fillStyle='#fff';g.fillText(tx,x,y+.5);g.restore()}

/* ---------- estado ---------- */
const REM={},PINGS=[],ME={on:false,x:0,y:0,tm:0,hb:0};let tecla=false,last=null,raf=0,anim=0;
const mesmaCena=m=>!m.cena||m.cena==vtVerId();
function envia(ev,m){if(!VT.canal)return;try{VT.canal.send({type:'broadcast',event:ev,payload:m})}catch(e){}}
const base=()=>({u:eu(),n:nome(),c:minhaCor(),s:+P.esc,cena:vtVerId()});

/* ---------- ponteiro (meu) ---------- */
const ptrAtivo=()=>tecla||P.sempre;
function mandaPtr(forca){if(!ME.on||!last)return;const n=Date.now();
 if(!forca){
  if(n-ME.tm<90){if(!ME.tt)ME.tt=setTimeout(()=>{ME.tt=0;mandaPtr(true)},90-(n-ME.tm));return}   /* ≤ ~11 msgs/s; a última posição sempre é enviada */
  if(ME.lx!==undefined&&Math.abs(last.x-ME.lx)<.5&&Math.abs(last.y-ME.ly)<.5)return}
 ME.tm=n;ME.lx=last.x;ME.ly=last.y;envia('ptr',Object.assign(base(),{g:P.ptr,x:Math.round(last.x*10)/10,y:Math.round(last.y*10)/10,on:1}))}
function ligaPtr(){if(ME.on)return;ME.on=true;ME.lx=undefined;const cv=$('vtcv');if(cv)cv.classList.add('vtpg-ptr');mandaPtr(true);clearInterval(ME.hb);ME.hb=setInterval(()=>mandaPtr(true),1000);agenda()}
function desligaPtr(){if(!ME.on)return;ME.on=false;clearInterval(ME.hb);clearTimeout(ME.tt);ME.tt=0;const cv=$('vtcv');if(cv)cv.classList.remove('vtpg-ptr');envia('ptr',{u:eu(),on:0});agenda()}

/* ---------- ping ---------- */
function addPing(m){PINGS.push({x:m.x,y:m.y,c:m.c,g:m.g,s:m.s,d:m.d,n:m.n,t0:performance.now(),own:m.u==eu()});if(PINGS.length>40)PINGS.shift();agenda()}
function ping(x,y,forca){if(!VT.open)return;const m=Object.assign(base(),{g:P.png,d:+P.dur,x,y});
 const f=forca&&gmVT()&&!!VT.cid;if(f)m.f=1;addPing(m);envia('png',m);
 if(f)toast('👁 Vista dos jogadores levada até o ping');}
window.vtPgPing=ping;

/* ---------- receber ---------- */
const COR=/^#[0-9a-f]{6}$/i;
window.vtPgRecv=(ev,m)=>{if(!m||typeof m!='object'||m.u==eu())return;
 if(ev=='ptr'){if(!m.on){delete REM[m.u];agenda();return}if(!P.mostra)return;
  const nx=num(m.x,-1e5,1e5,0),ny=num(m.y,-1e5,1e5,0),o=REM[m.u],mesma=o&&o.cena==m.cena;
  REM[m.u]={n:String(m.n||'Jogador').slice(0,40),c:COR.test(m.c)?m.c:'#ff2bd6',g:EST[m.g]?m.g:'seta',s:num(m.s,.5,3,1),x:mesma?o.x:nx,y:mesma?o.y:ny,tx:nx,ty:ny,cena:m.cena,ts:performance.now()};agenda();return}
 if(ev=='png'){if(!mesmaCena(m))return;
  const q={u:m.u,n:String(m.n||'Jogador').slice(0,40),c:COR.test(m.c)?m.c:'#ff2bd6',g:EST[m.g]?m.g:'alvo',s:num(m.s,.5,3,1),d:num(m.d,1,10,4),x:num(m.x,-1e5,1e5,0),y:num(m.y,-1e5,1e5,0)};
  addPing(q);
  if(m.f&&P.aceita&&!VT.gm&&VT.cid&&m.u==chGmId(VT.cid))vaPara(q.x,q.y)}};
function vaPara(x,y){const cv=$('vtcv');if(!cv)return;const r=cv.getBoundingClientRect(),S=vtS(),tx=r.width/2-x*S,ty=r.height/2-y*S,x0=VT.px,y0=VT.py,t0=performance.now();anim++;
 const passo=n=>{const a=Math.min(1,(n-t0)/450),e=1-Math.pow(1-a,3);VT.px=x0+(tx-x0)*e;VT.py=y0+(ty-y0)*e;vtDraw();agenda();if(a<1)requestAnimationFrame(passo);else anim--};
 requestAnimationFrame(passo);toast('👁 O mestre levou a sua vista até um ping')}

/* ---------- desenho (canvas próprio por cima do mapa; só anima enquanto houver algo vivo) ---------- */
function overlay(){let o=$('vtpgov');if(o)return o;const t=$('vtt');if(!t)return null;o=document.createElement('canvas');o.id='vtpgov';t.appendChild(o);return o}
const easeBack=u=>{const c=1.7;return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2)};
function pinta(){const o=overlay(),cv=$('vtcv');if(!o||!cv||!VT.open){return false}
 const r=cv.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,1.5);
 const sig=r.left+'|'+r.top+'|'+r.width+'|'+r.height;if(o._sig!==sig){o._sig=sig;o.style.left=r.left+'px';o.style.top=r.top+'px';o.style.width=r.width+'px';o.style.height=r.height+'px'}
 if(o.width!=Math.round(r.width*d)||o.height!=Math.round(r.height*d)){o.width=Math.round(r.width*d);o.height=Math.round(r.height*d)}
 const g=o.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,r.width,r.height);
 const S=vtS(),X=x=>x*S+VT.px,Y=y=>y*S+VT.py,now=performance.now();let vivo=anim>0;
 /* ponteiros dos outros (somem 3,5 s sem sinal) */
 for(const u in REM){const m=REM[u],idade=now-m.ts;if(idade>3500){delete REM[u];continue}vivo=true;
  const dx=m.tx-m.x,dy=m.ty-m.y;if(Math.abs(dx)+Math.abs(dy)>.3){m.x+=dx*.35;m.y+=dy*.35}else{m.x=m.tx;m.y=m.ty}   /* suaviza entre os pacotes */
  if(!mesmaCena(m))continue;
  const x=X(m.x),y=Y(m.y);if(x<-40||y<-40||x>r.width+40||y>r.height+40)continue;
  g.save();g.globalAlpha=idade>3000?(3500-idade)/500:1;const tam=Math.max(24,Math.min(70,S*.7))*m.s*(1+.05*Math.sin(now/260));
  icone(g,m.g,m.c,x,y,tam);rotulo(g,x+tam*.5,y+tam*.95,m.n,m.c);g.restore()}
 /* meu ponteiro (substitui o cursor do mouse enquanto ligado) */
 if(ME.on&&last){vivo=true;const tam=Math.max(24,Math.min(70,S*.7))*(+P.esc)*(1+.05*Math.sin(now/260));icone(g,P.ptr,minhaCor(),X(last.x),Y(last.y),tam)}
 /* pings */
 for(let i=PINGS.length-1;i>=0;i--){const p=PINGS[i],t=now-p.t0,dur=p.d*1000;if(t>dur){PINGS.splice(i,1);continue}vivo=true;
  const fade=t>dur-700?(dur-t)/700:1,x=X(p.x),y=Y(p.y),cor=p.c,esc=p.s;
  if(x<0||y<0||x>r.width||y>r.height){   // fora da tela: seta na borda apontando para o ping
   const cx=r.width/2,cy=r.height/2,a=Math.atan2(y-cy,x-cx),m=26,ex=Math.min(r.width-m,Math.max(m,x)),ey=Math.min(r.height-m,Math.max(m,y));
   g.save();g.globalAlpha=fade*(.65+.35*Math.sin(t/160));g.translate(ex,ey);g.rotate(a);g.fillStyle=cor;g.strokeStyle='#000';g.lineWidth=2;g.beginPath();g.moveTo(14,0);g.lineTo(-8,-10);g.lineTo(-8,10);g.closePath();g.stroke();g.fill();g.restore();
   g.save();g.globalAlpha=fade;rotulo(g,Math.min(r.width-50,Math.max(50,ex-Math.cos(a)*34)),Math.min(r.height-14,Math.max(14,ey-Math.sin(a)*34)),p.n,cor);g.restore();continue}
  g.save();g.globalAlpha=fade;g.strokeStyle=cor;
  for(let k=0;k<3;k++){const tt=t-k*380;if(tt>0&&tt<1500){const a=tt/1500;g.globalAlpha=fade*(1-a);g.lineWidth=1+3.5*(1-a);g.beginPath();g.arc(x,y,(.15+a*1.15)*S*esc,0,7);g.stroke()}}
  g.globalAlpha=fade;const sc=t<350?easeBack(t/350):1+.07*Math.sin(t/180),tam=Math.max(30,Math.min(90,S*.95))*esc*sc;
  icone(g,p.g,cor,x,y,tam);const e=EST[p.g]||EST.alvo;rotulo(g,x,y-e.hy*tam-12,p.n,cor);g.restore()}
 if(!vivo)g.clearRect(0,0,r.width,r.height);
 return vivo}
let LF=0;
function quadro(t){raf=0;const lim=PINGS.length?16:30;if(t-LF<lim){agenda();return}LF=t;if(pinta())agenda()}
function agenda(){if(!raf)raf=requestAnimationFrame(quadro)}

/* ---------- entradas: mouse/toque e teclado ---------- */
function liga(cv){
 cv.addEventListener('pointerdown',e=>{if(VT.fer!='ping'||e.button!==0||VT.espaco)return;e.stopImmediatePropagation();e.preventDefault();const p=vtPt(e);last={x:p.x,y:p.y};ping(p.x,p.y,e.shiftKey||P.forca)},true);
 cv.addEventListener('pointermove',e=>{const p=vtPt(e);last={x:p.x,y:p.y};if(P.sempre&&!ME.on&&(e.pointerType!='mouse'||!e.buttons))ligaPtr();if(ME.on)mandaPtr()});
 const sai=()=>{if(P.sempre&&!tecla)desligaPtr()};
 cv.addEventListener('pointerup',e=>{if(e.pointerType!='mouse')sai()});cv.addEventListener('pointercancel',sai);
 cv.addEventListener('pointerleave',()=>{last=P.sempre?last:null;if(!tecla)desligaPtr();else if(ME.on){}});
 cv.addEventListener('pointerenter',()=>{if(P.sempre&&!ME.on&&last)ligaPtr()})}
document.addEventListener('keydown',e=>{if(!VT.open||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,select,textarea'))return;const k=e.key.toLowerCase();
 if(k==P.kp){tecla=true;if(last)ligaPtr();else toast('👆 Passe o mouse sobre o mapa para mostrar o ponteiro')}
 else if(k==P.kz){if(last)ping(last.x,last.y,e.shiftKey||P.forca);else toast('📍 Passe o mouse sobre o mapa e aperte '+P.kz.toUpperCase())}});
document.addEventListener('keyup',e=>{if(e.key.toLowerCase()==P.kp){tecla=false;if(!P.sempre)desligaPtr()}});
addEventListener('blur',()=>{tecla=false;desligaPtr()});

/* ---------- configurações (janelinha) ---------- */
const opts=()=>Object.keys(EST).map(k=>`<option value="${k}">${EST[k].n}</option>`).join('');
function cfgHtml(){const gm=gmVT();return `<div class="vtpg-h"><b>👆 Ponteiro e ping</b><button type="button" data-pg="x" aria-label="Fechar">✕</button></div>
 <label><span class="vtpg-t">Ponteiro (segure <kbd>${P.kp.toUpperCase()}</kbd>)</span><select data-pg="ptr">${opts()}</select></label>
 <label><span class="vtpg-t">Ping (<kbd>${P.kz.toUpperCase()}</kbd> no cursor)</span><select data-pg="png">${opts()}</select></label>
 <label class="vtpg-r">Cor <input type="color" data-pg="cor" value="${P.cor}"><span><input type="checkbox" data-pg="auto"> automática</span></label>
 <label>Tamanho <input type="range" data-pg="esc" min=".5" max="2.5" step=".1"></label>
 <label>Duração do ping <input type="range" data-pg="dur" min="2" max="10" step="1"><span data-pg="durv"></span></label>
 <label class="vtpg-c"><input type="checkbox" data-pg="sempre"> Ponteiro sempre ligado (bom para toque/celular)</label>
 <label class="vtpg-c"><input type="checkbox" data-pg="mostra"> Ver o ponteiro dos outros</label>
 ${gm?'<label class="vtpg-c"><input type="checkbox" data-pg="forca"> Meu ping leva a vista de todos (ou segure Shift)</label>':'<label class="vtpg-c"><input type="checkbox" data-pg="aceita"> Aceitar o “olhem aqui” do mestre (move minha vista)</label>'}
 <label class="vtpg-r">Teclas <span>ponteiro <input data-pg="kp" maxlength="1" size="1"> ping <input data-pg="kz" maxlength="1" size="1"></span></label>
 <div class="vtpg-f"><button type="button" data-pg="teste">📍 Testar ping</button><button type="button" data-pg="reset">↺ Padrão</button></div>`}
function cfgSync(w){const q=k=>w.querySelector('[data-pg="'+k+'"]');
 ['ptr','png'].forEach(k=>q(k).value=P[k]);q('cor').value=/^#[0-9a-f]{6}$/i.test(P.cor)?P.cor:'#ff2bd6';q('auto').checked=!!P.auto;q('cor').disabled=!!P.auto;
 q('esc').value=P.esc;q('dur').value=P.dur;q('durv').textContent=P.dur+' s';['sempre','mostra'].forEach(k=>q(k).checked=!!P[k]);
 const f=q('forca'),a=q('aceita');if(f)f.checked=!!P.forca;if(a)a.checked=!!P.aceita;q('kp').value=P.kp;q('kz').value=P.kz}
function abreCfg(btn){let w=$('vtpgcfg');if(w){w.hidden=!w.hidden;if(w.hidden)return}
 else{w=document.createElement('div');w.id='vtpgcfg';$('vtt').appendChild(w)}
 w.innerHTML=cfgHtml();cfgSync(w);w.hidden=false;
 const b=btn.getBoundingClientRect(),W=Math.min(300,innerWidth-16);w.style.width=W+'px';
 w.style.left=Math.max(8,Math.min(innerWidth-W-8,b.left-W-10))+'px';w.style.top=Math.max(8,Math.min(innerHeight-w.offsetHeight-8,b.top-60))+'px';
 w.oninput=w.onchange=e=>{const t=e.target,k=t.dataset.pg;if(!k)return;
  if(t.type=='checkbox')P[k]=t.checked;else if(k=='esc'||k=='dur')P[k]=+t.value;else if(k=='kp'||k=='kz'){const v=(t.value||'').toLowerCase().slice(0,1);
    if(!v||!/^[a-z0-9]$/.test(v)||RESERV.includes(v)||(k=='kp'&&v==P.kz)||(k=='kz'&&v==P.kp)){t.value=P[k];if(v)toast('Tecla indisponível (já usada pela mesa).');return}P[k]=v}else P[k]=t.value;
  salva();cfgSync(w);};
 w.onclick=e=>{const k=e.target.dataset&&e.target.dataset.pg;if(k=='x')w.hidden=true;
  if(k=='teste'){const r=$('vtcv').getBoundingClientRect(),S=vtS();ping((r.width/2-VT.px)/S,(r.height/2-VT.py)/S,false)}
  if(k=='reset'){Object.assign(P,D);salva();w.innerHTML=cfgHtml();cfgSync(w)}}}
/* injeta: botão 👆 junto do zoom, ferramenta 📍 já vem do vtMontar */
const lig0=window.vtLigaCanvas;
window.vtLigaCanvas=function(cv){liga(cv);lig0(cv);
 const z=document.querySelector('#vtt .vtzoom');if(z&&!$('vtpgb')){const b=document.createElement('button');b.id='vtpgb';b.type='button';b.title='Ponteiro e ping (configurar)';
  b.innerHTML='<span class="vti">👆</span><span class="vtl"> Ponteiro</span>';b.addEventListener('click',()=>abreCfg(b));z.appendChild(b)}};
/* ao fechar a mesa, limpa tudo */
const fecha0=window.vtFechar;if(typeof fecha0=='function')window.vtFechar=function(){tecla=false;desligaPtr();for(const u in REM)delete REM[u];PINGS.length=0;const w=$('vtpgcfg');if(w)w.hidden=true;const o=$('vtpgov');if(o){const g=o.getContext('2d');g.clearRect(0,0,o.width,o.height)}return fecha0.apply(this,arguments)};
})();
