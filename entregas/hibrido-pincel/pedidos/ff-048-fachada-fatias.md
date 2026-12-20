# ff-048: refazer em pixel art cada fatia da fachada (substitui a ff-047)

A ff-046 e a ff-047 redesenharam o palácio inteiro de uma vez, e o desenho mudou: vitral, símbolos e estandartes não batem com o aprovado. Agora não é para redesenhar nada. É para **converter em pixel art, uma por uma, as quatro fatias abaixo**, copiando o desenho de cada uma.

## As fatias (pasta `ff-048-fatias/desenho-aprovado/`)

Cortes da fachada aprovada (`entregas/hibrido-pincel/prototipo/hib/spr/fachada_myriadd.png`), nos mesmos pedaços que o jogo usa:

| Fatia | Arquivo de referência | Tamanho da referência | Entrega | Tamanho da entrega |
|---|---|---|---|---|
| Parte de cima | `1-topo.png` | 2304 × 1302 | `hib/spr/fachada_topo.png` | 3456 × 1953 |
| Térreo, esquerda (vitral, ampulheta, castelo) | `2-terreo-esquerda.png` | 766 × 898 | `hib/spr/fachada_esq.png` | 1149 × 1347 |
| Térreo, centro (estrela, olho, garras, portão) | `3-terreo-centro.png` | 770 × 898 | `hib/spr/fachada_centro.png` | 1155 × 1347 |
| Térreo, direita (folha, onda, bigorna) | `4-terreo-direita.png` | 768 × 898 | `hib/spr/fachada_dir.png` | 1152 × 1347 |

Regras:
- Cada entrega é **a mesma imagem da sua fatia**, no mesmo enquadramento: cada torre, janela, estandarte, símbolo e cada medalhão do vitral no mesmo lugar e na mesma ordem. Nada acrescentado, nada tirado, nada trocado.
- O vitral tem a estrela no centro e sete medalhões em volta: olho no alto; castelo e onda; ampulheta e garras; folha e bigorna embaixo. Confira um por um contra a referência.
- Os estandartes, da esquerda para a direita: ampulheta (roxo), castelo (azul-escuro), olho (laranja), estrela (branco, central), garras (verde), folha (amarelo), onda (azul), bigorna (vermelho).
- Só muda o acabamento: de pintura para pixel art no estilo do palácio atual do jogo (pasta `ff-048-fatias/estilo-pixel-do-jogo/`: mesmas fatias, desenho antigo, sem vitral).
- Pixel art em 3× exato: cada pixel de arte é um bloco de 3 × 3, sem suavização.
- As fatias encaixam sem costura: o que cruza uma divisa continua na mesma linha da fatia vizinha.
- Recorte sobre fundo de cor que não exista na peça; sem filtro. Zero pixels de alfa parcial, nenhuma franja colorida na borda.

## Entrega

Branch `codex-a/ff-048` a partir de `claude/hibrido-pincel`, arquivos em `entregas/v190-selecao/hib/spr/`. Sem mexer em código nem no manifesto. Entregue também uma prancha lado a lado (referência | pixel art) de cada fatia, para conferir o desenho.
