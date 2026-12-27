/* =====================================================================
   USOS POR CENA / DIA / AVENTURA — cria o contador ao achar a frase no texto do poder.
   c.pw = id do poder · c.per = período · p.usoOff = o jogador apagou o contador (não recria)
   ===================================================================== */
function usoDetecta(p){const d=String(p.d||'').toLowerCase().replace(/\s+/g,' ');
 let m=d.match(/um número de vezes por (cena|dia|aventura) igual (?:ao|à|a) su[ao] (inteligência|sabedoria|carisma|força|destreza|constituição)/);
 if(m)return {per:m[1],f:`max(1,${SEL_ATR[m[2]]})`};
 m=d.match(/\b(uma|duas|três) vez(?:es)? por (cena|dia|aventura)\b(?! (?:por|para cada|contra) )/);
 return m?{per:m[2],f:String({uma:1,duas:2,'três':3}[m[1]])}:null}
function usosSync(f){const L=contLista(f);let mud=false;
 for(let i=L.length-1;i>=0;i--){const c=L[i];if(c.pw&&!f.pod.some(p=>p.id==c.pw)){L.splice(i,1);mud=true}}
 f.pod.forEach(p=>{if(p.usoOff||(p.gc&&p.gc.length&&!L.some(c=>c.pw==p.id&&p.gc.some(g=>g.c==c.id)))||L.some(c=>c.pw==p.id))return;
  const u=usoDetecta(p);if(!u)return;const max=selConta(f,u.f),c={id:uid(),n:p.n+' ('+u.per+')',v:max,max,f:u.f,pw:p.id,per:u.per};
  L.push(c);p.gc=[{c:c.id,q:1}];mud=true});
 if(mud)save()}
const usosBotoes=f=>contLista(f).some(c=>c.per)?`<div class="row">${['cena','dia','aventura'].map(x=>`<button type="button" class="mini" data-uso="${x}">↺ ${x=='dia'?'Novo dia':'Nova '+x}</button>`).join(' ')}</div>`:'';
document.addEventListener('click',e=>{const el=e.target.closest('[data-uso]');if(!el||!el.closest('#v-fichas'))return;const f=cur();if(!f)return;
 const q=el.dataset.uso,vale={cena:['cena'],dia:['cena','dia'],aventura:['cena','dia','aventura']}[q];
 contSync(f);contLista(f).forEach(c=>{if(vale.includes(c.per))c.v=num(c.max)});save();contAtualiza(f);toast('Usos recuperados ('+q+')')});
