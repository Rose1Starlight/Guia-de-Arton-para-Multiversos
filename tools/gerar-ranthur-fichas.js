#!/usr/bin/env node
/* node tools/gerar-ranthur-fichas.js  -> js/data/ranthur-fichas.js (a partir de js/data/ranthur-texto.js) */
const fs=require('fs');eval(fs.readFileSync('js/data/ranthur-texto.js','utf8').replace('const ','globalThis.'));
const L=[];
for(const T of SDRTXT){let cur=null,pg=1;
 for(const s of T.s)for(const b of s.b){if(b[0]=='pg')pg=b[1];if(b[0]!='sb')continue;
  let [nome,nd]=b[1].split(' · ');
  b[2].forEach((r,i)=>{
   if(b[2][i+1]?.[0]=='Iniciativa'){cur={arco:T.n,nome:nome.startsWith('Ficha')?'?':nome,nd:(nd||'').replace('ND ',''),p:pg,t:r.join(' ').trim(),r:[]};L.push(cur);nome='Ficha'}
   else if(cur)cur.r.push(r)})}}
const SEM=[['Rugor Stonewill','14'],['Escravos do Salão','8'],['Escravos Vulneráveis','6']];for(const c of L)if(c.nome=='?')[c.nome,c.nd]=SEM.shift();
const out=L.map((c,i)=>{
 const a={id:9001+i,lv:'Jornada Heroica: O Segredo de Ranthur',n:c.nome,nd:c.nd,t:c.t,g:c.arco,p:c.p,ini:'',pc:'',sn:'',df:'',fo:'',re:'',vo:'',dx:'',pv:'',ds:'',pm:'',aq:[],hb:[],at:'',pe:'',eq:'',ts:'',rl:'Especial',rc:'baixa'};
 let h=null;
 for(const [k,v] of c.r){const s=(k+' '+v).trim();let m;
  if(k=='Iniciativa'){m=/^([+\-–]?\d+),?\s*Percepção\s*([+\-–]?\d+),?\s*(.*)$/.exec(v);if(m)[,a.ini,a.pc,a.sn]=m;else a.ini=v;h=['sn']}
  else if(k=='Defesa'){m=/^(\d+),?\s*Fort\s*([+\-–]?\d+),?\s*Ref\s*([+\-–]?\d+),?\s*Von\s*([+\-–]?\d+),?\s*(.*)$/.exec(v);if(m)[,a.df,a.fo,a.re,a.vo,a.dx]=m;else a.df=v;h=['dx']}
  else if(k=='Pontos de Vida'){a.pv=v;h=null}else if(k=='Deslocamento'){a.ds=v;h=null}else if(k=='Pontos de Mana'){a.pm=v;h=null}
  else if(/^(Corpo a Corpo|À Distância)/.test(k)){a.aq.push(s);h=['aq']}
  else if(/^For\b.*Des\b/.test(s)){a.at=s;h=null}
  else if(k=='Perícias'){a.pe=v;h=['pe']}else if(/^Equipamento/.test(k)){a.eq=v;h=['eq']}else if(/^Tesouro/.test(k)){a.ts=s.replace(/^Tesouro:?\s*/,'');h=['ts']}
  else if(k){const z=a.hb.at(-1);if(z&&!z[1]&&z[0].endsWith(',')){z[0]+=' '+k;z[1]=v}else a.hb.push([k,v]);h=['hb']}
  else if(!v)continue;
  else if(h?.[0]=='aq')a.aq[a.aq.length-1]+=' '+v;
  else if(h?.[0]=='hb')a.hb[a.hb.length-1][1]+=' '+v;
  else if(h)a[h[0]]=(a[h[0]]+' '+v).trim();
  else a.hb.push(['',v])}
 return a});
fs.writeFileSync('js/data/ranthur-fichas.js','/* FICHAS: O Segredo de Ranthur (Carlos Barbosa) — gerado por tools/gerar-ranthur-fichas.js, convertido do texto do PDF. */\nAMF.push(...'+JSON.stringify(out)+');\n');
console.log(out.map(a=>[a.id,a.n,a.nd,a.p,a.g.slice(0,7),a.t.slice(0,30),a.df&&a.pv?'':'INCOMPLETA'].join(';')).join('\n'));
