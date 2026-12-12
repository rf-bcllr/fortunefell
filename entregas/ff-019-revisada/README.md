# Nwyasách na v161-revisada

Abra `public/demos/v161-revisada/myriadd/jogo.html` por HTTP. Selecione **Capítulos → Éhrein → Guardião de Éhrein · Nwyasách**. O parâmetro `?sem3d=1` força o sprite 2D.

[Folha com a release e a integração lado a lado](fases-antes-e-depois.jpg)

| Arquivo em `public/demos/v161-revisada/myriadd` | Alteração |
|---|---|
| `ff160/nwyasach3d.js` | Poses da nova versão, visor com textura do elmo, peça de braço superior e sombras de junção do Codixel. O modelo carrega ao entrar na luta e devolve a renderização ao sprite se o WebGL falhar. |
| `guardians/guardians-caryaxis.js` | Expõe a força horizontal que Nwyasách já aplica para o eclipse acompanhar o mesmo cálculo na última fase. |
| `jogo-d6ca5ca280fb.js` | Ruptura na segunda presilha, chuva e raios na abertura, eclipse direcional, cache dos quadros da alvenaria e regra de Stormspawn compartilhada com Charnecas e Clareira. |
| `ff160/nwyasach-abobada.png` | Quadros inteiros da abóbada antes e depois da ruptura, com encaixe no piso. |
| `jogo.html` | Atualiza as referências de cache dos arquivos usados pela luta. |

O Guardião mantém 96 PV. A arena e as duas áreas externas têm 30% de chance de gerar um Stormspawn quando o raio atinge chão livre e limite de dois ativos. A geometria jogável do piso e das plataformas continua a da tag.

## Validação

Chromium em 1600×900, com comparação das presilhas, da fenda, do puxão e do núcleo. A passagem pelo seletor de capítulos abriu Nwyasách e Caryaxis. O núcleo da Caryaxis continua com 4 PV. A atualização do Dash Tunado e o Aprendiz de ferreiro continuam na base.

O [teste da arena](validar-arena.py) cobre o sorteio, o limite, o acerto e o aviso dos raios, os dois sentidos do eclipse e o reinício. Em três casos separados, o sprite apareceu com `?sem3d=1`, com WebGL indisponível e após perda de contexto. As capturas e os testes de arena terminaram sem erros de console.

| Cenário fixo, SwiftShader, 60 amostras | Release | Integração |
|---|---:|---:|
| Quadro completo médio | 116,66 ms | 116,66 ms |
| CPU do renderizador de Nwyasách, média | 1,36 ms | 0,94 ms |
| CPU do renderizador de Nwyasách, p95 | 2,20 ms | 1,80 ms |

A montagem reduz recalcular a cor das juntas e deixa a abóbada pronta no cache. O ambiente renderizou por software. A meta de 60 fps em GPU física segue pendente. A origem da lentidão relatada na luta da Caryaxis segue em aberto.

[Medição da release](desempenho-antes.json) · [Medição da integração](desempenho-depois.json)

## Prova de textura

A [folha do antebraço](folha-antebraco.png) usa dez vistas do próprio modelo. O [pacote da prova](prova-antebraco.zip) inclui os PNGs individuais, a âncora com a arte frontal original, o prompt para o Gemini e o script local de projeção. A primeira rodada usa três vistas para avaliar a continuidade do antebraço no puxão e na varrida, na escala do jogo. O teste sintético percorreu as dez vistas em cerca de 1,4 s, sem chamadas pagas. O resultado artístico aguarda as vistas laterais pintadas.

Do pacote `threejs-game-skills`, o Graphics Builder ajuda a comparar forma, material e iluminação, o VFX Builder ajuda a conferir a leitura dos golpes e o Debug Profiler ajuda a isolar custos. Para prototipar nova geometria, `text-to-cad` serve quando cortes e chanfros precisarem ser exportados em GLB. A instalação proposta usa somente `cad[build123d]` em um ambiente virtual do projeto, com `CAD_TELEMETRY=0`, `DO_NOT_TRACK=1` e `CAD_UPDATE_CHECK=0`. O jogo carregaria só o GLB.
