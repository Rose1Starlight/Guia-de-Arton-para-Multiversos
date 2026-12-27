if(!cur()&&FX.fichas[0])FX.ativa=FX.fichas[0].id;
mfFacetas();chips();list();drawCart();
{const h=location.hash.slice(1);go(['mercado','fichas','compendio','regras','campanhas','ameacas','deuses','calendario'].includes(h)?h:'inicio')}
