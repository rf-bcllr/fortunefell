# ff-043 — Repintar o fundo dos três santuários pelo guia (aprovado pelo Rafa em 19/12/2026)

Base: `claude/hibrido-pincel` depois do merge de ff-042 (recorte das 44 peças). Branch: `codex-a/ff-043`.
Leia antes: `guia-direcao-A/README.md` e `auditoria/SANTUARIOS.md` (com `auditoria/santuarios-guia-vs-jogo.png`).

## O que fazer
Para `gd` (Gileád), `id` (Iomadh) e `ed` (Éhrein):
1. **Repintar o fundo inteiro** no traço do guia de direção A: arcos, colunas, estandartes, estátuas, o mural do olho, as janelas de chuva. A arquitetura, os motivos e as posições são os da v190 — só o traço e o acabamento mudam. Nada de pixel da v190 pode sobrar visível atrás.
2. **Repintar chão e paredes sólidas** como pedra fosca, em blocos menores, com pincelada seca e luz suave, nos tons do painel correspondente do "Mosaico gouache" (Gileád lilás claro; Iomadh dourado-ocre quente; Éhrein azul-chuva fosco). Nada de "almofadas" brilhantes e saturadas. As caixas de colisão não mudam.
3. **Iomadh:** a árvore de outono no canto esquerdo da entrada destoa em traço, saturação e escala. Se ela existe na v190, repinte no traço do guia; se não existe, tire.
4. **Peças separadas**, no mesmo traço: portas, baús, plataformas suspensas por corrente, monumentos com estado, tudo que se move ou muda. Fora do mapa, no caminho `hib/ent/<mapa>/<tipo>@<x>,<y>.png` + `.json` com `ancora`.
5. Água, fogo e tochas ficam vazios (são VFX).

## Critério de pronto (eu confiro antes de integrar)
- Lado a lado com o painel do guia: mesma família de traço, paleta e valor; nada de pixel nítido junto de pincel.
- Recorte 1:1 no jogo nítido (sem borrão de upscale).
- Borda do alfa limpa a 4x sobre cinza e creme (sem franja azul/verde).
- Nenhum objeto desenhado duas vezes (pintado no mapa e também pelo código da v190).
- Me mande prints dos três santuários no jogo, entrada e sala do monumento.

Não mexa em código nem no manifesto.
