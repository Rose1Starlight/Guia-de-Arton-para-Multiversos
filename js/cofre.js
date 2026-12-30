/* Carregador do cofre: 6 cliques no canto superior esquerdo → senha → libera conteúdo opcional cifrado. */
(function(){
 var ARQ='prazeres/cofre.js',SK='arton_cf_s',n=0,t=0,aberto=false,busy=false;
 var b64=function(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
 function carregar(){return new Promise(function(ok,er){
  if(window.__COFRE)return ok(window.__COFRE);
  var s=document.createElement('script');s.src=ARQ+'?t='+Date.now();
  s.onload=function(){s.remove();window.__COFRE?ok(window.__COFRE):er()};s.onerror=function(){s.remove();er()};document.head.append(s)})}
 async function decifrar(pw){
  var P=await carregar(),enc=new TextEncoder(),
   base=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveKey']),
   k=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64(P.s),iterations:P.i,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt']),
   r=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(P.n)},k,b64(P.c));
  return JSON.parse(new TextDecoder().decode(r))}
 function aplicar(o){
  if(aberto)return;aberto=true;
  var st=document.createElement('style');st.textContent=o.css;document.head.append(st);
  window.__SXPKG=o.data;
  var s=document.createElement('script');s.textContent=o.js;document.head.append(s);s.remove();
  try{if(typeof sxRefresh=='function')sxRefresh()}catch(e){}}
 window.__cofreEsquecer=function(){try{localStorage.removeItem(SK)}catch(e){}};
 window.__cofreTrancar=function(){try{sessionStorage.removeItem(SK)}catch(e){}window.__cofreEsquecer();location.reload()};
 async function tentar(pw,silencioso){
  try{var o=await decifrar(pw);try{sessionStorage.setItem(SK,pw)}catch(e){}try{localStorage.setItem(SK,pw)}catch(e){}aplicar(o);return true}
  catch(e){if(silencioso){try{sessionStorage.removeItem(SK)}catch(x){}window.__cofreEsquecer()}return false}}
 window.__cofrePedir=function(depois){pedir(depois)};
 function pedir(depois){
  if(busy||aberto)return;busy=true;
  var css=document.createElement('style');
  css.textContent='.cf-m{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.7);display:flex;align-items:flex-start;justify-content:center;padding:max(16px,env(safe-area-inset-top)) 16px 16px;padding-top:12vh;overflow:auto}.cf-b button{min-height:44px;padding:0 16px}.cf-b{background:var(--card,#1d1b22);color:var(--tx,#eee);border:1px solid rgba(255,255,255,.2);border-radius:12px;padding:16px;width:100%;max-width:320px;display:flex;flex-direction:column;gap:10px}.cf-b input{width:100%;padding:9px;border-radius:8px;border:1px solid rgba(255,255,255,.3);background:rgba(0,0,0,.25);color:inherit;font-size:16px}.cf-b small{min-height:1.2em;color:#ff7a90}.cf-r{display:flex;gap:8px;justify-content:flex-end}';
  var d=document.createElement('div');d.className='cf-m';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');
  d.innerHTML='<form class="cf-b" autocomplete="off"><label for="cf-p">Senha</label><input id="cf-p" type="password" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go"><small></small><div class="cf-r"><button type="button" class="mini" id="cf-x">Cancelar</button><button type="submit" class="mini">Entrar</button></div></form>';
  document.head.append(css);document.body.append(d);
  var f=d.querySelector('form'),i=d.querySelector('input'),m=d.querySelector('small'),ocupado=false;
  var fim=function(){d.remove();css.remove();busy=false};
  d.querySelector('#cf-x').onclick=fim;d.addEventListener('pointerdown',function(e){if(e.target===d)fim()});d.addEventListener('keydown',function(e){if(e.key=='Escape')fim()});
  f.onsubmit=async function(e){e.preventDefault();if(ocupado)return;ocupado=true;m.style.color='inherit';m.textContent='Verificando…';
   var v=i.value.trim(),ok=await tentar(v,false)||await tentar(v.toLowerCase().replace(/\S+/g,function(w){return w=='de'?w:w[0].toUpperCase()+w.slice(1)}),false);ocupado=false;
   if(ok){fim();try{if(typeof toast=='function')toast('🔓 Aberto. Veja na aba Regras.')}catch(x){}
    if(typeof depois=='function')depois()}
   else{m.style.color='#ff7a90';m.textContent='Senha incorreta.';i.select()}};
  i.focus()}
 window.addEventListener('pointerdown',function(e){
  if(aberto||busy||(e.pointerType=='mouse'&&e.button!==0))return;
  var v=window.visualViewport,sc=v&&v.scale||1,x=(e.clientX-(v?v.offsetLeft:0))*sc,y=(e.clientY-(v?v.offsetTop:0))*sc,agora=Date.now();
  if(x<72&&y<72){n=(agora-t<2000)?n+1:1;t=agora;if(n==1)carregar().catch(function(){});if(n>=6){n=0;try{navigator.vibrate&&navigator.vibrate(15)}catch(z){}pedir()}}else n=0},true);
 try{var g=sessionStorage.getItem(SK)||localStorage.getItem(SK);if(g)tentar(g,true)}catch(e){}
})();
