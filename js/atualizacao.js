/* Aviso de atualização: compara a versão desta página (<meta name="versao">) com o version.json publicado.
   Os dois são gerados por tools/stamp-versions.mjs a cada publicação. */
(function(){
 const atual=(document.querySelector('meta[name="versao"]')||{}).content;
 if(!atual||atual=='0'||!/^https?:$/.test(location.protocol))return;
 let caixa=null,adiada='',ultima=0;
 function mostra(v){
  if(caixa)return;
  caixa=document.createElement('div');
  caixa.id='aviso-att';caixa.setAttribute('role','status');
  caixa.innerHTML='<div><b>✨ O site foi atualizado!</b><span>Recarregue a página para usar a versão nova.</span></div><div class="att-b"><button type="button" class="att-sim">🔄 Recarregar</button><button type="button" class="att-nao">Depois</button></div>';
  caixa.querySelector('.att-sim').onclick=()=>location.reload();
  caixa.querySelector('.att-nao').onclick=()=>{adiada=v;caixa.remove();caixa=null};
  (document.fullscreenElement||document.body).appendChild(caixa);
 }
 async function confere(){
  if(document.hidden||Date.now()-ultima<30000)return;
  ultima=Date.now();
  try{
   const r=await fetch('version.json?t='+ultima,{cache:'no-store'});
   if(!r.ok)return;
   const {v}=await r.json();
   if(v&&v!=atual&&v!=adiada)mostra(v);
  }catch(e){/* sem internet: tenta de novo depois */}
 }
 const css=document.createElement('style');
 css.textContent='#aviso-att{position:fixed;left:50%;bottom:calc(16px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:2147483000;width:min(440px,calc(100vw - 24px));box-sizing:border-box;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;padding:14px 16px;border-radius:14px;background:var(--card);color:var(--ink);border:1px solid var(--ac);box-shadow:0 14px 40px #0008}#aviso-att span{display:block;font-size:.88em;color:var(--mut)}#aviso-att .att-b{display:flex;gap:8px;margin-left:auto}#aviso-att button{cursor:pointer;font:inherit;padding:8px 12px;border-radius:10px;border:1px solid var(--line);background:transparent;color:inherit}#aviso-att .att-sim{background:var(--ac);border-color:var(--ac);color:var(--on);font-weight:700}';
 document.head.appendChild(css);
 confere();
 setInterval(confere,5*60*1000);
 document.addEventListener('visibilitychange',confere);
 addEventListener('online',confere);
})();
