/* =====================================================================
   ORDEM ALFABÉTICA — ignora acentos e maiúsculas; números em ordem natural (2 antes de 10).
   Carregado depois dos dados e antes de tudo: o catálogo já nasce ordenado A–Z,
   então qualquer lista (compêndio, catálogo da ficha, listas suspensas) herda a ordem.
   ===================================================================== */
const AZO={sensitivity:'base',numeric:true};
const AZ=(a,b)=>String(a??'').localeCompare(String(b??''),'pt',AZO);
['pod','mag','cls','rac','ori','par'].forEach(k=>{const a=CATALOGO[k];if(Array.isArray(a))a.sort((x,y)=>AZ(x.n,y.n))});
