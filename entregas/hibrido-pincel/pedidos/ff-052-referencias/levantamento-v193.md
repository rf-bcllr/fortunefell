# Levantamento de arte: v193 publicada

Feito em 2026-12-20, na v193 publicada no Pages, sem mexer em nada do jogo. Lista completa, imagem por imagem: [inventario-imagens.json](dados/inventario-imagens.json).

## Resumo

O jogo carrega **1.069 imagens**, em três padrões que não combinam entre si:

| Padrão | Imagens | Como é |
|---|---|---|
| A: pixel limpo | 310 (29%) | até 128 cores, cores chapadas, sem degradê. É o padrão dos tiles, portas, portais, objetos pequenos, estandartes. |
| B: pixel ruidoso | 330 (31%) | jeito de pixel, mas com centenas de cores e degradês: quase todos os NPCs, retratos e o exército. |
| C: pintura em alta resolução | 429 (40%) | milhares de cores, degradês suaves e bordas semitransparentes: fachadas, salas, terrenos, árvores, peças das levas ff120 a ff187. |

32 famílias misturam o padrão A com o C dentro delas mesmas.

## Os problemas que mais aparecem na tela

1. **Duas densidades de pixel na mesma cena.** As peças "2×" (tronos, tapeçaria, Sede do Conselho, pavilhão e barraca de Iomadh, coreto, árvores, rosas, terrenos do jardim e do exterior) são desenhadas com metade do tamanho de pixel da Idhrí e dos NPCs. Ficam mais detalhadas e suaves que os personagens na frente delas.
2. **Peças esticadas de forma desigual.** No exterior do palácio, as ilhas de terreno aparecem com escalas diferentes na largura e na altura (0,59 × 0,41; 0,88 × 0,47; 0,42 × 0,65). A borda do terraço chega a 2,29× na altura. Isso deforma o desenho.
3. **Pintura com borda semitransparente sobre pixel duro.** Famílias como Iomadh (45 peças), ff177, ff120, palácio e mirante têm quase todos os pixels de borda semitransparentes. Encostadas em tiles de pixel limpo, viram halo e contorno borrado.
4. **NPCs e retratos no meio-termo.** 126 dos 139 retratos e todo o exército são pixel ruidoso. Não combinam nem com os tiles nem com os cenários pintados.

## Cenas com mais mistura (do que foi registrado ao percorrer as 29 cenas)

- **Exterior do palácio e jardim:** tiles A, árvores, coreto e rosas C em meia escala, terrenos esticados.
- **Terraços de nuvem:** borda esticada a 2,29×, rolos de algodão C em meia escala.
- **Clareira da bruxa:** pedras e urze A junto de ossos, armadura e placa C em meia escala.
- **Rua de Iomadh:** casas A ao lado da Sede do Conselho, pavilhão e barraca C em meia escala.
- **Castelo, salas da corte e arquivo:** paredes e tronos C em meia escala com personagens B na frente.

## Famílias (4 imagens ou mais)

| Família | Imagens | A pixel limpo | B pixel ruidoso | C pintura alta res. |
|---|---|---|---|---|
| embutida no código: portrait | 139 | 4 | 126 | 9 |
| embutida no código: iomadh | 45 | 0 | 0 | 45 |
| ff181 | 41 | 1 | 5 | 35 |
| embutida no código: banner | 35 | 25 | 9 | 1 |
| embutida no código: exp | 34 | 4 | 12 | 18 |
| embutida no código: army | 33 | 0 | 33 | 0 |
| ff148 | 32 | 18 | 3 | 11 |
| ff180 | 31 | 1 | 2 | 28 |
| ff187 | 25 | 25 | 0 | 0 |
| embutida no código: bg | 22 | 11 | 8 | 3 |
| embutida no código: palace | 18 | 2 | 1 | 15 |
| ff177 | 18 | 0 | 0 | 18 |
| terrenos/polimento-prologo | 17 | 0 | 0 | 17 |
| embutida no código: enemy | 14 | 10 | 3 | 1 |
| embutida no código: i | 13 | 7 | 0 | 6 |
| embutida no código: door | 12 | 9 | 3 | 0 |
| terrenos/regionais | 12 | 0 | 0 | 12 |
| ff178 | 12 | 0 | 3 | 9 |
| embutida no código: portal | 11 | 11 | 0 | 0 |
| embutida no código: tiles | 11 | 10 | 1 | 0 |
| terrenos/canone-gilead | 11 | 5 | 2 | 4 |
| ff120 | 11 | 0 | 0 | 11 |
| embutida no código: myriadd | 10 | 5 | 0 | 5 |
| palacio | 10 | 0 | 0 | 10 |
| embutida no código: hall28 | 9 | 2 | 2 | 5 |
| embutida no código: tapestry | 9 | 9 | 0 | 0 |
| embutida no código: canon | 9 | 0 | 9 | 0 |
| embutida no código: archive | 8 | 2 | 2 | 4 |
| embutida no código: bgate | 8 | 8 | 0 | 0 |
| embutida no código: scene | 8 | 8 | 0 | 0 |
| ff160 | 8 | 0 | 1 | 7 |
| ff122 | 8 | 0 | 0 | 8 |
| ff150 | 8 | 2 | 3 | 3 |
| embutida no código: inys | 7 | 3 | 3 | 1 |
| embutida no código: royal | 7 | 1 | 2 | 4 |
| embutida no código: throne | 7 | 1 | 0 | 6 |
| embutida no código: irlyn | 7 | 0 | 0 | 7 |
| terrenos/prologo | 7 | 0 | 0 | 7 |
| embutida no código: e | 6 | 2 | 0 | 4 |
| embutida no código: g | 6 | 3 | 0 | 3 |
| embutida no código: house | 6 | 3 | 3 | 0 |
| embutida no código: idhri | 6 | 1 | 5 | 0 |
| embutida no código: wheel | 6 | 6 | 0 | 0 |
| ff182 | 6 | 2 | 0 | 4 |
| embutida no código: gilead | 5 | 0 | 4 | 1 |
| embutida no código: mirante | 5 | 1 | 0 | 4 |
| embutida no código: sign | 5 | 3 | 0 | 2 |
| embutida no código: witch | 5 | 0 | 2 | 3 |
| ff185 | 5 | 0 | 0 | 5 |
| ff153 | 5 | 0 | 0 | 5 |
| embutida no código: shelf | 4 | 4 | 0 | 0 |
| embutida no código: sky | 4 | 0 | 1 | 3 |
| embutida no código: well | 4 | 4 | 0 | 0 |
| embutida no código: pixelfx | 4 | 1 | 3 | 0 |
| ff186 | 4 | 1 | 0 | 3 |
| guardians | 4 | 2 | 0 | 2 |
| ff126 | 4 | 0 | 0 | 4 |
| ff158 | 4 | 0 | 0 | 4 |
| ressonancia | 4 | 0 | 0 | 4 |
| hib/spr | 4 | 1 | 3 | 0 |

## O que não foi feito

- Pranchas visuais por cena (antes da pausa, só os números).
- Tiles e NPCs que o jogo monta em memória não entraram na medição por cena; entraram só na contagem por imagem.
