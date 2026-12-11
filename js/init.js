if(!cur()&&FX.fichas[0])FX.ativa=FX.fichas[0].id;
chips();list();drawCart();
{const h=location.hash.slice(1);go(['fichas','compendio','regras','campanhas','ameacas'].includes(h)?h:'mercado')}
