# ff-052: toda a arte do jogo num único padrão 2×

Pedido do Rafa. O jogo (v193, em `main`) mistura três padrões de arte e duas densidades de pixel; o levantamento está em `ff-052-referencias/levantamento-v193.md`, e a lista de todas as 1.069 imagens em `ff-052-referencias/inventario-imagens.json`. O Rafa decidiu: **tudo passa para o padrão 2×**, com o estilo de `ff-052-referencias/estilo-alvo.webp`.

Este pedido e a pasta `ff-052-referencias` estão na branch `claude/hibrido-pincel`. Trabalhe numa branch nova `codex-a/ff-052` a partir de `main`. **Não publique no Pages.** O Rafa aprova antes.

## O padrão

- **Densidade:** 1 pixel de arte = metade do pixel atual da Idhrí. Cada peça fica com o dobro do detalhe na largura e na altura, ocupando na tela exatamente o mesmo espaço que ocupa hoje.
- **Resolução de desenho:** confira se o canvas do jogo renderiza internamente em 1600 × 900 (o dobro de 800 × 450) em qualquer tela. Se não renderizar, ajuste para que a arte 2× apareça nítida, sem borrar nem perder pixel. Sem isso, o padrão 2× não funciona.
- **Escala inteira e igual nos dois eixos:** nenhuma peça desenhada com escala quebrada ou diferente na largura e na altura. Hoje há peças assim, como as ilhas do exterior do palácio (0,59 × 0,41) e a borda do terraço (2,29× na altura).
- **Estilo (o da `estilo-alvo.webp`):** contorno escuro forte e contínuo em toda forma; cada material com 2 ou 3 tons chapados; sem degradê, sem musgo, sem rachadura, sem ruído, sem textura fina.
- **Bordas duras:** nenhum pixel semitransparente, sem halo nem franja. Recorte sobre cor que não exista na peça.
- **Cores:** as de cada reino, como estão hoje. A única exceção decidida: em Éhrein a pedra é cinza puxado para o azul e a cor do reino é anil (não lilás).

## O que não muda

Câmera, mapas, colisões, posições, tamanho de cada coisa na tela, desenho de cada peça (silhueta, janelas, portas, símbolos, estandartes, vitrais), número de quadros e tempo de cada animação. É só densidade de pixel e acabamento. Não invente símbolos nem elementos novos.

## Como trabalhar

1. **Use a peça atual como referência exata.** Para cada imagem, parta do arquivo que o jogo usa hoje, cortado do jeito que o jogo monta. Não redesenhe de memória nem a partir de descrição.
2. **Animação:** cada quadro da Idhrí, dos NPCs e dos inimigos refeito em 2× com o boneco idêntico entre quadros, sem crescer nem deslizar.
3. **Tudo de uma vez, numa entrega só.** Sem piloto e sem parar no meio: todas as imagens da lista, todos os mapas, todos os personagens, NPCs, retratos, inimigos e o exército.
4. **Lista de controle:** crie `entregas/hibrido-pincel/pedidos/ff-052-controle.md` com uma linha por imagem do `inventario-imagens.json` (chave, arquivo, feito ou não). Marque cada uma ao terminar, para nada se perder. Se a sessão acabar antes do fim, faça commit do que já está pronto com a lista atualizada; na volta, continue de onde parou pela lista.

## Entrega

- Arte e código na branch `codex-a/ff-052`, com a lista de controle completa.
- Capturas do jogo, em 1× sem ampliar, de cada um dos 29 mapas, da mesma posição de câmera, antes | depois.
- Console sem erros novos.
- Não publique.
