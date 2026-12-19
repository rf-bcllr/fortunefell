# ff-046 — Refazer no pixel da v190 as peças aprovadas (Rafa, 19/12/2026)

**A versão pintada foi abandonada.** Cancela ff-042, ff-043, ff-044 e ff-045: não continue nenhum deles.
A base agora é a v190: `entregas/v190-selecao/` (branch `claude/hibrido-pincel`). Branch nova: `codex-a/ff-046`.

## O que refazer, em pixel art no mesmo estilo da v190
Use as peças atuais só como referência de **ideia e composição**; o traço tem que ser o pixel da v190 (mesma resolução de pixel, mesma paleta e contorno dos cenários da v190, nada liso, nada de pincel, nada de upscale borrado).
1. Fachada do palácio de Myriadd com os estandartes dos reinos e o vitral dos emblemas — referência `entregas/hibrido-pincel/prototipo/hib/spr/fachada_myriadd.png`. Símbolos exatos dos estandartes (ampulheta, torre, olho, garra, folha, onda, bigorna, estrela).
2. Camada de profundidade da vila murada de Éhrein (ruas e porto por trás) — referência `.../hib/mid/eh.png`.
3. Camada de profundidade da capital de Gileád (cidade ao fundo) — referência `.../hib/mid/gh.png`.
4. Muralha com ameias de Éhrein — referência `.../hib/spr/ameias_eh.png`.
5. Cidade baixa na frente de Gileád — referência `.../hib/near/baixa_gh.png` (a ideia ficou boa, a execução não: refaça com mais cuidado).

## Regras
- Mesmos tamanhos, posições e encaixes das peças atuais (o jogo já sabe onde desenhar cada uma).
- Recorte limpo, sem franja de cor de fundo; transparência só fora do desenho.
- Antes de entregar, compare lado a lado com um cenário da v190 vizinho: tem que parecer feito junto.
- Coloque cada peça em `entregas/v190-selecao/hib/` no mesmo caminho relativo; não mexa em código nem no manifesto.
