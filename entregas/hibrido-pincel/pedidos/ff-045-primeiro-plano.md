# ff-045 — Primeiro plano de árvores em pincel, inteiro e apoiado no chão (Rafa, 19/12/2026)

Depois de ff-044 (cômodos). Branch `codex-a/ff-045`.
Referência obrigatória: `guia-direcao-A/` (Mosaico gouache; Quatro Reinos).

## O erro
Os primeiros planos de árvore (`hib/near/im.png`, `out.png`, `ih.png`, `garden.png`, `mir.png`, `em.png`, `gm.png`, `id.png`, `witchclearing.png`) foram desligados do jogo em 19/12 porque:
- estão no traço pixel, não em pincel;
- `id.png` e `witchclearing.png` têm a copa cortada na borda de cima do arquivo;
- a faixa é presa no topo da tela, não no chão: com a câmera subindo/descendo, árvores e pedestais flutuam.

## O que fazer
1. Repintar cada primeiro plano no traço do guia (guache, manchas grandes, sem contorno escuro), com as mesmas árvores/objetos da v190 nos mesmos lugares.
2. Cada árvore **inteira**: copa completa dentro do arquivo, com margem transparente acima; nada encostado na borda.
3. A base de cada elemento sai da borda de baixo do arquivo (enraizado fora da tela), para nunca parecer flutuar.
4. Me diga, para cada arquivo, a linha do chão (em px do arquivo) para eu ancorar no chão do mapa em vez do topo da tela.

Não mexa em código nem no manifesto.
