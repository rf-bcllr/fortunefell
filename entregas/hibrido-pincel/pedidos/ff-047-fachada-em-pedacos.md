# ff-047: fachada do Palácio de Myriadd em pedaços

Pedido do Rafa: refazer a fachada da ff-046 em pedaços, do mesmo jeito que o jogo monta o palácio hoje. As outras quatro peças da ff-046 ficam como estão.

## Como o jogo monta o palácio hoje (v190)

Área total no mundo: 1152 × 1100 px. São quatro pedaços:

| Pedaço | Arquivo novo | Posição no mundo (x, y) | Tamanho no mundo | Resolução da imagem |
|---|---|---|---|---|
| Parte de cima: torres, telhados, pináculos | `hib/spr/fachada_topo.png` | 0, 0 | 1152 × 651 | 3456 × 1953 (3×) |
| Térreo, esquerda | `hib/spr/fachada_esq.png` | 0, 651 | 383 × 449 | 1149 × 1347 (3×) |
| Térreo, centro (portão) | `hib/spr/fachada_centro.png` | 383, 651 | 385 × 449 | 1155 × 1347 (3×) |
| Térreo, direita | `hib/spr/fachada_dir.png` | 768, 651 | 384 × 449 | 1152 × 1347 (3×) |

- Cada pedaço em 3× exato: um pixel de arte vira um bloco de 3 × 3, sem suavização.
- Os pedaços têm de encaixar sem emenda visível: arcos, cornijas, estandartes e janelas que cruzam a divisa continuam no pedaço vizinho, na mesma linha.
- O desenho é o da ff-046: os sete estandartes, o vitral, o portão. Só corta e ganha detalhe; não muda.

## Defeito a corrigir

A silhueta da ff-046 tem franja avermelhada nas bordas (torres da esquerda e da direita, pináculos). Nas bordas, uns 20 % dos pixels opacos colados ao transparente são vermelhos. Recorte de novo sobre fundo de cor que não exista na peça; nada de filtro.

## Critério de aceite

1. Quatro PNGs com transparência, nas resoluções da tabela.
2. Zero pixels de alfa parcial; nenhum pixel avermelhado na borda.
3. Montados nas posições da tabela, formam a fachada inteira sem degrau nem costura.
4. Branch `codex-a/ff-047`, a partir de `codex-a/ff-046`. Sem mexer em código nem no manifesto.
