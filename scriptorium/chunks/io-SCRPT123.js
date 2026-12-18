/* Scriptorium — importar e exportar livros, cadernos e pergaminhos.
   Formato: arquivo .json ("scriptorium-livros"), sem perda: capa, papel, tinta, páginas, selos e as imagens
   (que já ficam dentro do livro). Importar sempre cria livros NOVOS; nunca sobrescreve os que já existem. */
import{c as loc,d as notify,i as store}from"./chunk-NXG3B123.js";

const FORMATO="scriptorium-livros",VERSAO=1,TIPOS=["book","notebook","scroll"];
const MAX_ARQUIVO=60*1024*1024; /* 60 MB por arquivo */
const L=k=>loc("SCRIPTORIUM.Library."+k);

const eObj=v=>!!v&&typeof v==="object"&&!Array.isArray(v);
/* tira chaves perigosas (__proto__ etc.) de qualquer profundidade */
function limpa(v){
 if(Array.isArray(v))return v.map(limpa);
 if(eObj(v)){const o={};for(const k of Object.keys(v)){if(k==="__proto__"||k==="constructor"||k==="prototype")continue;o[k]=limpa(v[k])}return o}
 return v}

/* ---------- exportar ---------- */
const slug=t=>String(t||"livro").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase().slice(0,48)||"livro";
const hoje=()=>{const d=new Date(),p=n=>String(n).padStart(2,"0");return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate())};

function baixar(nome,texto){
 const blob=new Blob([texto],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download=nome;a.style.display="none";document.body.appendChild(a);a.click();
 setTimeout(()=>{a.remove();URL.revokeObjectURL(url)},4000)}

async function carregaLivro(id){
 const f=await store.full(id);if(!f||!f.book)return null;
 const b=JSON.parse(JSON.stringify(f.book));delete b.id;return b}

/* ids: lista de ids de livros. Devolve quantos foram exportados. */
export async function exportar(ids,{nomeArquivo}={}){
 const livros=[];
 for(const id of ids){try{const b=await carregaLivro(id);if(b)livros.push(b)}catch(e){console.warn("scriptorium export",id,e)}}
 if(!livros.length){notify(L("ExportNone"),"warn");return 0}
 const pacote={format:FORMATO,version:VERSAO,exportedAt:new Date().toISOString(),app:"Guia de Arton — Scriptorium",books:livros};
 const nome=nomeArquivo||(livros.length===1?"scriptorium-"+slug(livros[0].name):"scriptorium-biblioteca-"+hoje())+".json";
 baixar(nome.endsWith(".json")?nome:nome+".json",JSON.stringify(pacote));
 notify(livros.length===1?L("ExportOne").replace("{n}",livros[0].name||""):L("ExportMany").replace("{n}",String(livros.length)));
 return livros.length}

/* ---------- importar ---------- */
function normaliza(b){
 if(!eObj(b)||!Array.isArray(b.pages))return null;
 b=limpa(b);
 const o={...b};
 delete o.id;delete o.rev;delete o.updatedAt;
 o.kind=TIPOS.includes(o.kind)?o.kind:"book";
 o.name=typeof o.name==="string"?o.name.slice(0,200):"";
 if(!eObj(o.cover))delete o.cover;
 if(!eObj(o.paper))delete o.paper;
 else if(o.paper.seed!=null&&typeof o.paper.seed!=="number")delete o.paper.seed;
 if(typeof o.typography!=="string")delete o.typography;
 o.pages=o.pages.map(p=>eObj(p)?p:{});
 if(!o.pages.length)delete o.pages;
 return o}

function extrai(dados){
 if(eObj(dados)&&dados.format===FORMATO&&Array.isArray(dados.books))return dados.books;
 if(Array.isArray(dados))return dados;                 /* lista de livros solta */
 if(eObj(dados)&&Array.isArray(dados.pages))return [dados]; /* um livro solto */
 if(eObj(dados)&&Array.isArray(dados.books))return dados.books;
 return null}

/* files: FileList/Array. Devolve {ok, falhas:[{arquivo,motivo}]} */
export async function importar(files){
 let ok=0;const falhas=[];
 for(const f of [...files]){
  try{
   if(f.size>MAX_ARQUIVO)throw new Error(L("ImportBig"));
   let dados;try{dados=JSON.parse(await f.text())}catch(e){throw new Error(L("ImportBad"))}
   const lista=extrai(dados);if(!lista||!lista.length)throw new Error(L("ImportBad"));
   for(const bruto of lista){
    const b=normaliza(bruto);
    if(!b){falhas.push({arquivo:f.name,motivo:L("ImportBad")});continue}
    try{await store.create(b);ok++}catch(e){falhas.push({arquivo:f.name+(b.name?" — "+b.name:""),motivo:String(e&&e.message||e)})}}
  }catch(e){falhas.push({arquivo:f.name,motivo:String(e&&e.message||e)})}}
 if(ok)notify(L("ImportDone").replace("{n}",String(ok)));
 if(falhas.length)notify(L("ImportFail").replace("{n}",String(falhas.length))+" "+falhas.slice(0,2).map(x=>x.arquivo+": "+x.motivo).join(" · "),"warn");
 return {ok,falhas}}

/* abre o seletor de arquivos (vários .json de uma vez) */
export function escolherEImportar(){
 return new Promise(res=>{
  const inp=document.createElement("input");inp.type="file";inp.multiple=true;
  inp.accept=".json,application/json,.scriptorium,text/plain";inp.style.display="none";document.body.appendChild(inp);
  let feito=false;
  const fim=r=>{if(feito)return;feito=true;setTimeout(()=>inp.remove(),0);res(r)};
  inp.addEventListener("change",async()=>{if(!inp.files||!inp.files.length)return fim(null);fim(await importar(inp.files))});
  inp.addEventListener("cancel",()=>fim(null));
  inp.click()})}
