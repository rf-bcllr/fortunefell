# Validação da prévia

## Capturas e renderizador

- Playwright e CDP em Chromium, 1600×900. Há 22 estados comparáveis no sprite 2D, no 3D de origem e na prévia. As poses isoladas foram exportadas a 3× em PNG.
- `cdp-luta.mjs` percorreu o capítulo com a lógica ativa e registrou avisos e golpes. `cdp-poses.mjs` exportou seis poses adicionais. O console ficou com zero erros nesses testes.
- [`sem3d=1`](capturas/none.jpg), [profundidade indisponível](capturas/no-depth.jpg), [meia precisão indisponível](capturas/no-half.jpg) e [WebGL indisponível](capturas/no-webgl.jpg) voltaram ao sprite durante a luta. Bootstrap e jogo abriram em todos os casos.
- O teste dos ícones conferiu as quatro notificações e suas versões no HUD, o marcador de Molhado e os nomes em inglês já usados pelo jogo. [Captura](capturas/icones-hud.jpg)

| Medida isolada em Chromium, cenário de portais | v161 | Prévia |
|---|---:|---:|
| Custo de CPU por atualização do 3D, média | 1,33 ms | 1,19 ms |
| Custo de CPU do 3D, percentil 95 | 2,70 ms | 2,80 ms |
| Quadro completo no renderizador por software, média | 136,8 ms | 114,7 ms |
| Chamadas de desenho na amostra | — | 50 |
| Triângulos na amostra | — | 11.114 |

[Diagnóstico da v161](capturas/old-diagnostico.json) · [Diagnóstico da prévia](capturas/preview-diagnostico.json). A máquina de teste usa renderização por software. A meta de 60 fps com GPU física segue sem validação. Safari, Firefox e celular também ficaram fora desta rodada.

## Scorecard visual

Notas de 0 a 3 com a escala do Three.js AAA Graphics Builder, avaliadas no mesmo conjunto de capturas da luta.

| Categoria | 3D da v161 | Prévia | Evidência |
|---|---:|---:|---|
| Direção de arte | 2,5 | 2,5 | A projeção conserva os azuis da armadura, o ouro da faixa e o contorno escuro nas três fases. |
| Idhrí | 2,5 | 2,5 | A escala do jogador continua legível ao lado do guardião e sob as mãos de sombra. |
| Guardião e ameaças | 2 | 2,5 | A varrida conduz com um braço. A fúria alterna a mão dominante conforme a faixa. |
| Interações da arena | 2 | 2 | Presilhas, fenda e alvo do núcleo aparecem nas mesmas posições de jogo nos três painéis. |
| Cenário | 2,5 | 2,5 | As colunas, o piso e a arquitetura ao fundo mantêm a leitura de profundidade da arena. |
| Materiais | 2 | 2,5 | As quinas do antebraço seguram a borda do dourado mesmo quando o braço roda. |
| Luz e renderização | 2 | 2 | Eclipse e luz lateral separam a silhueta do fundo. O traço do visor vem da textura do elmo. |
| VFX e movimento | 2 | 2,5 | Varrida horizontal, trilhas verticais na queda e pulsos convergentes no puxão seguem os quadros da luta. |
| HUD | 2,5 | 2,5 | Nome, HP e objetivos da luta seguem legíveis. Os cinco ícones de benefícios usam as áreas atuais do HUD. |
| Desempenho verificado | 2 | 2 | Dois perfis comparáveis, contagem da prévia e quatro cenários de retorno ao sprite. A medição de GPU física segue pendente. |
| Média | 2,20 | 2,35 | |

A abertura das placas ainda revela uma linha de emenda em alguns quadros próximos ao núcleo. A projeção frontal fica mais evidente nas mãos erguidas.
