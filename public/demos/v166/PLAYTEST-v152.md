# Fortune Fell · Epílogo para playtest

Build de teste montada sobre a v151 do GitHub. Após concluir a demo, selecione **Ver estatísticas** e **Ver epílogo**. Avance a última fala de Írlyn para abrir o menu de saída da cena.

Írlyn aparece coroada no Cofre Real. O Nuvelho Dourado aparece se foi levado a Myriadd. O ganso e a harpa aparecem se estão no cofre. A melodia da harpa acompanha a cena sempre que o som do jogo está ligado. A mecha do boneco de Idhrí acompanha a ordem das ressonâncias.

Para jogar localmente, extraia o ZIP, abra um terminal na pasta extraída e execute `python -m http.server 3853 --directory fortune-fell-v152/myriadd`. Abra `http://localhost:3853/jogo.html` no navegador.

O arquivo de fontes contém o script de integração, os assets finais e as capturas. Execute `node g152src/build152.mjs <pasta-da-v151> <destino/fortune-fell-v152>` para reproduzir a build.
