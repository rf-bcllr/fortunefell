# ff-051: refazer os planos de Éhrein e Gileád, aumentar as fachadas das cortes e dar profundidade a Iomadh

Pedido do Rafa depois de jogar a v191 publicada. São três partes, e **desta vez é para fazer e implementar** (arte e código). Não publique: o Claude confere antes.

Base: branch `claude/hibrido-pincel` (21e573b), jogo em `entregas/v190-selecao/`. Branch nova `codex-a/ff-051`. A ff-050 (limpeza da fachada do palácio) segue separada; não misture.

Referências em `ff-051-referencias/`.

## Regras de pixel (valem para tudo)

- Arquivo em 2× do tamanho no jogo; cada pixel de arte é um bloco de 2 × 2, sem suavização. No jogo, 1 pixel de arte = 1 pixel de jogo, igual aos personagens.
- Pixel art limpa: contorno nítido, sem halo nem borda borrada, rampas curtas de cor, sem pixel solto. Linhas finas (cordas, mastros, grades) contínuas, de 1 a 2 pixels de arte, sem falhas.
- Sem alfa parcial, sem franja colorida, recorte sobre cor que não exista na peça. Nada esticado.

## 1. Refazer as quatro peças da ff-046

Ficaram com resolução ruim no jogo: bordas borradas, halos e desenho quebrado.

| Peça | Arquivo | Defeitos apontados |
|---|---|---|
| Profundidade de Éhrein (porto) | `hib/mid/eh.png` | contorno borrado e com halo claro nas muralhas e torres ao fundo (`defeito-contorno-porto-eh.png`); cordas do guarda-corpo do cais quebradas (`defeito-cordas-guarda-corpo.png`) |
| Muralha com ameias de Éhrein | `hib/spr/ameias_eh.png` | primeiro plano sem nitidez |
| Profundidade de Gileád | `hib/mid/gh.png` | mesma falta de nitidez |
| Cidade baixa de Gileád | `hib/near/baixa_gh.png` | primeiro plano sem nitidez |

Mesmo desenho, mesma composição, mesmo tamanho de arquivo, mesmas posições no manifesto. Só o acabamento melhora, com as regras acima.

## 2. Fachadas maiores para as cortes de Éhrein e de Gileád

Hoje, na rua de Éhrein (`eh`) e na de Gileád (`gh`), a fachada da corte (`royal_ehrein` / `royal_ehrein_2x`, 240 × 220 no jogo; `royal_gilead` / `royal_gilead_2x`, 240 × 229) é menor que a Sede do Conselho de Iomadh (`council_large`, 302 × 194). O Rafa quer as duas **tão imponentes quanto a de Iomadh**: maiores e mais largas na rua (veja as três capturas).

- Redesenhe cada fachada mais larga e mais maciça: cerca de 340 pixels de jogo de largura (arquivo 680 de largura), altura até o topo da tela sem cortar (cerca de 220 a 230 de jogo). Acrescente alas, torres e corpos laterais no mesmo estilo; não mude o caráter: Éhrein continua o castelo de pedra cinza-azulada com torres, ameias e estandartes do castelo; Gileád continua o templo-palácio lilás em degraus, com a ampulheta.
- A porta da corte fica onde está: mesmo ponto de entrada e a mesma colisão. O jogador entra pelo mesmo lugar.
- Implemente no código (`jogo-v190.js`: desenho em ~10372 e ~10386, `facadeKeys` ~16013, `assets` e `ASSET_SPEC` ~17313). Confira que a fachada maior não cobre NPCs, placas, estandartes de rua, portões vizinhos nem o arco-íris do portal; se cobrir, ajuste a posição do objeto de cenário, nunca a do NPC de missão.

## 3. Profundidade de Iomadh

A rua da Sede do Conselho (`ih`) não tem camada de profundidade, ao contrário de Éhrein (porto) e Gileád (templos). Crie `hib/mid/ih.png` e registre no manifesto como `ih.mid`, no mesmo esquema de `eh.mid` e `gh.mid` (parallax 0,72, apoiado no chão).

- Conteúdo: ruas e prédios de Iomadh ao fundo, na arquitetura da Sede (madeira escura e dourada, telhados de pagode, estandartes vermelhos com o olho) e o bosque de outono. Sem inventar símbolos novos.
- Mais clara e menos contrastada que o plano do jogo, para ler como distância; não pode competir com a Sede nem com os personagens.
- Peça larga o bastante para repetir sem emenda visível.

## Entrega

1. Arte e código na branch `codex-a/ff-051`.
2. Capturas no navegador de cada cena (`eh`, `gh`, `ih`), na rua em frente à corte, mais um recorte ampliado 3× de cada peça refeita, antes | depois.
3. Console sem erros novos (só os dois 404 conhecidos).
4. Não publique no Pages. O Claude confere e então pede a publicação.
