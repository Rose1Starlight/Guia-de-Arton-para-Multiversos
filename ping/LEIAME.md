# 📍 Ponteiro e Ping (VTT)

Adaptação para o site do módulo Foundry **"PnP - Pointer and Pings!"** (Moerill, farling42, p4535992, samulopez, Shr1mps).
Os ícones em `assets/` vêm desse módulo — confira a licença do repositório original antes de publicar: https://github.com/p4535992/foundryvtt-pointer

Código: `js/vtt-ping.js`, `css/vtt-ping.css`. Nada muda no Supabase (usa o broadcast do Realtime, eventos `ptr` e `png`).

- **Ponteiro:** segure **X** sobre o mapa; os outros veem seu cursor com nome e cor.
- **Ping:** **Z** no cursor, ferramenta **📍 Ping** (clique) ou botão direito → **Ping aqui**.
- **Mestre:** **Shift+Z** / Shift+clique / botão direito → **Levar a vista dos jogadores até aqui**.
- **👆 (barra da direita):** estilo do ponteiro e do ping (7 desenhos), cor, tamanho, duração, teclas, ponteiro sempre ligado (celular), aceitar o "olhem aqui" do mestre.
- Ping fora da tela aparece como seta na borda. Ping só aparece para quem está vendo a mesma cena.
