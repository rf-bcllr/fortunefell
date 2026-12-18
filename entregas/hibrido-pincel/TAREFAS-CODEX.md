# Tarefas de código para o Codex: rollout do pincel

Base: branch `claude/hibrido-pincel`, pasta `entregas/hibrido-pincel/prototipo/`.

Regras para todas as tarefas:
- Siga o `AGENTS.md`: reserve a tarefa em `data/tasks.json` por PR e trabalhe em `codex-a/ff-0NN-…`, a partir desta branch.
- Não mude câmera, colisão, mapas, portas nem jogabilidade.
- Não invente lore. Fontes só Alegreya e Alegreya SC.
- Toda arte nova vem pronta da direção (Claude, ChatGPT ou Nano Banana). O código não desenha nem remenda arte em tempo de execução.
- Verifique no navegador. Entregue prints antes e depois, mais os comandos usados.

## H1: manifesto do pincel (fazer primeiro)

Troque as listas fixas de `hibrido.js` (`FILES`, `MIDS`, `OVERS`, `NEARS`, mapas e sprites) por um manifesto `hib/manifesto.json`, por mapa:

```json
{ "gh": { "mapa": "hib/mapas/gh.png", "mid": {"src": "hib/mid/gh.png", "par": 0.72, "ground": 212},
          "over": {"src": "hib/over/castelo_gh.png", "x": 1896, "y": -64},
          "near": {"src": "hib/near/baixa_gh.png", "par": 1.15, "top": 202},
          "portao": "hib/spr/portao_gh.png", "camadas": ["gh_bg0","gh_bg1","gh_bg2"] } }
```

- **Carregamento:** só os arquivos do mapa atual, mais os vizinhos pelas portas. Hoje tudo carrega no início, cerca de 60 MB.
- **Ausências:** um mapa sem entrada no manifesto usa o original sem erro.
- **Casos especiais:** o portão continua desenhado só enquanto `solid()`. A fachada dos jardins (`fachada_myriadd`) vira campo `fachada` com âncora na porta `to:'castle'`.

**Aceite:** `gh`, `eh`, `garden` e `castle` ficam idênticos aos de antes, conferido por print no mesmo ponto de câmera. Adicionar um mapa novo exige só o PNG e uma entrada no manifesto.

## H2: atividades e caminhos de NPC

Hoje os NPCs têm idle de 2 quadros. Crie um formato de folha por NPC, `hib/npc/<id>.png` com `<id>.json`:

```json
{ "w": 48, "h": 48, "pes": [24, 46],
  "anims": { "idle": {"q": [0,1,2,3,4,5,6,7], "ms": 120, "loop": true},
             "atividade": {"q": [8,9,10,11,12,13,14,15,16,17], "ms": 110, "loop": true},
             "andar": {"q": [18,19,20,21,22,23,24,25], "ms": 90} } }
```

- **Registro e escala:** registro pelos pés (`pes`), sem crescer nem deslizar. Desenho a 2x com o mesmo tamanho em tela do sprite atual.
- **Comportamento:** a máquina de estados alterna idle e atividade com pausas aleatórias de semente fixa. Ao falar, o NPC para e olha para a Idhrí.
- **Caminhos:** walk e run com waypoints definidos no JSON do mapa, sem colisão nova.
  - O soldado da 1ª cena (`mir`, `soldier`) entra correndo.
  - O súdito (`petitioner`) anda.
  - O Pódhraic (`highwoods_river`) sai correndo da ponte. Use os gatilhos de evento existentes.
- **Ausências:** um NPC sem folha nova usa o sprite atual.

**Aceite:** uma folha de teste (pode ser placeholder de cor chapada, fora do jogo final) roda no soldado e no súdito. Os pés ficam fixos no chão ao longo de todo o loop, conferido por overlay de contato.

## H3: retratos com expressões

- Retratos em `hib/retratos/<id>_<expressao>.png`, com enquadramento e tamanho fixos (padrão da `retratos/ercula*`).
- As falas aceitam uma expressão por linha. Sem expressão, usa `neutro`. Arquivo ausente cai no `neutro` e depois no retrato antigo.

**Aceite:** um diálogo existente troca de expressão entre falas sem tremer o layout.

## H4: cutscenes pintadas

- O player de cutscene aceita quadros pintados (`hib/cut/<cena>/NN.webp`) com pan e zoom lentos, fade entre quadros e legenda pelo texto já existente.
- As cenas atuais em pixel art continuam funcionando quando não houver quadros pintados.

**Aceite:** uma cena roda com 3 quadros de teste, pula com a tecla de pular e volta ao jogo no mesmo estado.

## H5: captura dos mapas-fonte

Os mapas sem PNG-fonte são: `mir`, `ga`, `gm`, `im`, `em`, `gd`, `id`, `ed`, `witchclearing`, `highwoods_river`, `witchhut`, `bean_cloud`.

Crie um modo de captura (`?captura=<id>`) que renderiza o mapa inteiro a 2x, sem HUD, sem personagens e sem paralaxe, e baixa o PNG. O formato é o mesmo de `jogo/mapas/*.png` usado pelas ferramentas.

**Aceite:** a captura de `gh` bate pixel a pixel com o mapa-fonte atual de `gh`.

---

# Rodada 2 (18/12/2026): mapa pintado limpo, objetos e água separados

Regras novas, valem para todos os mapas a partir daqui:

- **Nada que se move, muda de estado ou sai de cena fica pintado dentro do mapa.** Isso inclui entidades, baús, nuvens, elevadores, o carrinho de 7 rodas, varandas e estátuas. O mapa vem vazio ali, e cada objeto é uma peça pintada separada que a própria entidade desenha.
- **Água, quedas d'água, tochas e fogo nunca são pintados.** A área fica transparente no mapa, e o código existente (ou VFX futuro) desenha por trás.
- **Proibido remendar arte com código.** Nada de recolorir, corrigir cor, preencher furo ou apagar por pintura. Se a arte saiu errada, gere de novo. Script só faz preparo técnico: recorte por cor-chave, escala, registro, junção com rampa e canal alfa.
- **Cor-chave:** `#0000FF` puro, porque nenhum elemento dos jardins usa azul saturado. Não use magenta, que come o violeta de Gileád, nem lilás-claro, que come as rosas brancas e rosas.

Unidades: "mundo" é 1 px de jogo (tile `TS` = 16). Os mapas pintados são 2x, então `garden.png` mede 7040×960 para um mundo de 3520×480.

## H6: modo máscara (`?mascara=<id>`)

Gera, a partir dos dados do próprio jogo, o que deve ficar vazio no mapa pintado. Nada é estimado à mão.

1. **Base:** renderize o mapa estático a 2x como no H5 (sem HUD, sem personagens, sem paralaxe), sobre `#0000FF`.
2. **Entidades:** para cada entidade dos tipos `gardenTimeCloud`, `toyCoach`, `stash`, `gardenBalcony`, `gardenStoneLift`, `hplat`, `gardenMemorial` e `gate`:
   - Desenhe `e.draw(ctx)` num canvas offscreen 2x com `G.cam = {x:0, y:0}`.
   - A caixa opaca (alfa > 8) dilatada 4 px vira `#0000FF` na base.
   - Para quem se move, pinte a união de todas as posições do ciclo:
     - `gardenTimeCloud`: `cx = x + sin(age·0.013)·18`, então varra `cx` de `x−18` a `x+18` de 1 em 1.
     - `gardenStoneLift` / `mplat`: o percurso inteiro.
     - `toyCoach`: só a posição inicial.
3. **Água:** chame `drawMyriaddWater`, `drawMyriaddSpillways` e `drawFountains` num canvas offscreen 2x, transparente, com `G.tick` fixo. Todo pixel com alfa > 0, dilatado 2 px, vira `#0000FF`. Inclui as bacias e os jatos dos chafarizes.
4. **Saídas:**
   - `hib/guias/<id>_guia.png`: base com tudo isso em azul.
   - `hib/guias/<id>_mascara.png`: branco onde é vazio, preto no resto.
   - `hib/guias/<id>_objetos.json`: `[{tipo, x, y, caixa2x:[x0,y0,x1,y1]}]`.

Referência para conferir, medida por mim no jogo em caixas de mundo 1x (alfa > 8, `cx = x`):

| tipo @ x,y | caixa x0,y0 – x1,y1 |
|---|---|
| gardenBalcony @1504,224 | 1505,204 – 1598,251 |
| gardenBalcony @1264,176 | 1266,156 – 1356,202 |
| gardenBalcony @1140,112 | 1142,92 – 1232,138 |
| stash @1552,224 | 1532,199 – 1571,224 |
| stash @1175,112 | 1155,87 – 1194,112 |
| gardenTimeCloud @1432,201 | 1368,194 – 1495,218 (com vaivém: 1350 – 1513) |
| gardenStoneLift @1215,112 | 1217,117 – 1260,132 |
| toyCoach @1240,320 | 1180,282 – 1227,319 |
| gardenMemorial @872 / 1640 / 2408 / 2992, y 320 | 848,240–895,319 · 1621,241–1658,319 · 2388,300–2427,319 · 2972,243–3011,319 |

**Aceite:** a caixa 2x de cada objeto em `_objetos.json` é exatamente o dobro da tabela, ±1 px. Um rascunho do guia dos jardins já está em `mapas-fonte/garden2/guia_sem_agua.png`: as entidades estão marcadas à mão, e a água das pontes saiu incompleta. Substitua-o pelo guia do modo máscara.

## H7: ferramenta de junção `ferramentas/junta_pincel.py`

Substitui `junta_mapa.py`, que corrigia cor e preenchia furos, coisa agora proibida.

- **Entrada:**
  - `meta.json` com `W`, `H`, `cw`, `ch` e `xs`. Para os jardins: `W` 7040, `H` 960, `cw` 1440, `ch` 960, `xs` [0, 1120, 2240, 3360, 4480, 5600].
  - A pasta com `<id>_<i>.png`, cada um gerado a 1536×1024 e reduzido com LANCZOS para `cw`×`ch`.
- **Registro:**
  - Desloque cada pedaço por (dx, dy) em [−14, 14] px, de 2 em 2, maximizando a correlação das bordas (gradiente) com o guia na mesma janela, sem contar a área azul.
  - Correlação abaixo de 0,75: o pedaço é recusado e precisa ser gerado de novo.
- **Mistura:** rampa linear em 15% de `cw` nas sobreposições.
- **Alfa:** vem só da pintura, com `d = distância RGB até (0,0,255)` e `a = clamp((d − 60) / 60, 0, 1)`.
  - Nunca da silhueta do pixel art: isso deu a borda serrilhada e os furos nas rosas.
  - Sem despill, sem correção de cor e sem preencher buraco.
- **Saída:** PNG RGBA mais um relatório JSON com corr, dx e dy por pedaço, e a contagem de pixels com `0 < a < 1`.

**Aceite:** sobre fundo verde `#00FF00`, nenhuma rosa ou folha dos jardins mostra verde por dentro (conferir 6 recortes de 400×200 nas roseiras em frente à fachada, x 2600–3700). Borda sem degrau de 2 px.

## H8: peças pintadas das entidades

- **Arquivos:** `hib/ent/<mapa>/<tipo>@<x>,<y>[_<estado>].png`, a 2x, mais `…json` com `{"ancora":[ax,ay]}`. A âncora é o pixel da peça que cai em `(e.x, e.y)` do mundo ×2.
- **Desenho:** com `HIB.on` e a peça existindo, a entidade desenha `drawImage(peça, e.x − ax/2 − cam.x, e.y − ay/2 − cam.y, w/2, h/2)` com suavização ligada. Sem a peça, desenha o pixel atual.
- **Estados:** o `stash` usa os estados `fechado` e `aberto`.
- **Colisão:** `solid()` não muda.

Arte a gerar, em guache, no estilo da fachada (`prototipo/hib/spr/fachada_myriadd.png`):

- **Fundo e escala:** sobre `#0000FF` liso, sem sombra no chão nem brilho no fundo. Cada peça a 2x do tamanho da caixa da tabela do H6, com ±4% de tolerância. A largura da plataforma (o topo pisável) bate com a caixa, para os pés pousarem no lugar certo.
- **Varandas e jardins suspensos (`gardenBalcony`, 3 peças):** cada uma desenhada para o lugar exato onde fica na fachada. Use `fachada_myriadd.png` como referência.
  - A fachada vai de `px` a `px + 1152` no mundo, ancorada na porta do castelo (ver gancho em `jogo-v190.js`, perto da linha 11513).
  - Descubra o que fica atrás de cada varanda (banner, vitral, janela) e desenhe a varanda abraçando ou emoldurando esse elemento: mísulas apoiadas nas pilastras vizinhas, floreiras que contornam o banner, sem cobrir o emblema.
  - O topo pisável é plano e da largura da caixa. A peça não pode tapar mais que 15% da área de nenhum emblema de banner nem do vitral.
- **Baús (`stash`):** fechado e aberto, com o mesmo contorno de base e a mesma âncora.
- **Nuvem do tempo (`gardenTimeCloud`):** nuvem pintada de 256×50 px, com topo plano pisável. Nada de duas bordas ou de faixa dourada no meio parecendo uma segunda nuvem, que é a queixa atual.
- **Carrinho de 7 rodas (`toyCoach`):** sai de cena durante o jogo. A peça vai a 2x da caixa (96×76 px), e as 7 rodas ficam visíveis e contáveis.
- **Elevador de pedra (`gardenStoneLift`)** e **estátuas (`gardenMemorial`, 4):** a 2x da caixa.

**Aceite:** com as peças ligadas, nada aparece duas vezes nos jardins. Conferir prints em cam.x 1131, 1251 e 2400, mais a nuvem nos dois extremos do vaivém. O baú abre e troca para `aberto`.

## H9: repintura dos jardins (arte)

1. **Guia:** gere o guia pelo H6 e corte-o em 6 pedaços (`xs` acima, 1440×960 cada), escalados para 1536×1024.
2. **Geração:** para cada pedaço, gere a 1536×1024 usando como referências o guia, o mapa pintado atual (`prototipo/hib/mapas/garden.png`, mesmo recorte; serve de referência de estilo, não de recorte) e a fachada.
   - **Pedido:** mesmo enquadramento, cada forma na mesma posição e tamanho do guia, em guache nítido, e tudo que é `#0000FF` no guia continua `#0000FF` liso.
   - Isso vale para a água das cisternas e chafarizes, as quedas d'água e o lugar de cada objeto.
   - O chão pisável fica na mesma altura de pixel do guia.
3. **Junção:** junte com `junta_pincel.py` e instale em `prototipo/hib/mapas/garden.png`.
4. **Água:** a água atual (`drawMyriaddWater`, `drawMyriaddSpillways`, `drawFountains`) tem de aparecer pelos vãos transparentes do mapa. Se alguma delas for desenhada antes do mapa e ficar escondida, ajuste a ordem de desenho, só para os vãos.

**Aceite:**
- Nenhum azul nem franja azul acima de 2 px fica visível no jogo. Conferir por varredura de pixels com `b > 200 && r < 40 && g < 40` em prints de câmera a cada 400 px.
- O chão bate com a colisão, ±2 px, nos mesmos pontos.
- Não há grama dupla: o `drawMyriaddForeground` já foi desligado com mapa pintado (`jogo-v190.js`, função `drawMyriaddForeground`, primeira linha).

---

# H10: pincel em todos os mapas (a demo é o jogo inteiro de hoje)

Tudo que está pronto no jogo hoje entra na demo. Feche um mapa de cada vez, na ordem em que o jogador os vê. Um mapa só conta como pronto quando passa em todos os aceites abaixo.

## Pipeline por mapa

Sempre o mesmo, com código e arte feitos por você:

1. **Fonte:** captura `?captura=<id>` (H5), se o mapa ainda não tiver PNG-fonte.
2. **Máscara:** `?mascara=<id>` (H6). O guia em `#0000FF` cobre objetos, água, quedas, tochas e fogo.
   - Se o mapa tiver azul saturado em alguma peça, troque a chave por outra cor que não aparece naquele mapa e registre no `meta.json`.
   - Nunca use magenta perto de violeta, nem verde perto de folhagem.
3. **Arte do mapa:** pedaços de 1536×1024 sobre o guia, no estilo da fachada e de `eh`, seguindo H9.2: mesmas posições, chão na mesma altura e vazios em cor-chave.
4. **Junção:** `junta_pincel.py` (H7).
5. **Peças:** as entidades do mapa ganham peças pintadas (H8). As varandas e afins são desenhadas para o ponto exato onde ficam.
6. **Profundidade (padrão Éhrein):**
   - **Ruas de fundo:** parallax monocromático em névoa, `mid` no manifesto, onde fizer sentido.
   - **Primeiro plano:** pintado rico, `near`, nunca silhueta chapada nem faixa repetida com corte visível.
   - **Prédios-chave:** podem crescer sem serem cortados. Só os castelos de Éhrein e de Gileád aumentam.
7. **Desligar o pixel duplicado:** toda função de desenho em pixel que repete o que o mapa pintado já traz para de desenhar quando `HIB.map(id)` existe. É o mesmo padrão já usado em `drawGrassLip` e `drawMyriaddForeground`. Nada pode aparecer duas vezes.

## Ordem

1. `mir` (Mirante, abertura)
2. `out`
3. `castle`
4. `garden` (H9)
5. `terr`
6. Salas de Myriadd: `vault`, `workshop`, `royal_kitchen`, `royal_bed`, `chancery_room`, `irlyn_room`, `oracle_tower`, `bean_cloud`
7. Gileád: `gh`, `gc`, `ga`
8. `gm`
9. Iomadh: `ih`, `ic`, depois `im`
10. Éhrein: `eh`, `ec`, depois `em`
11. `highwoods_river`, `witchclearing`, `witchhut`
12. Santuários: `gd`, `id`, `ed`

Os mapas já pintados (`eh`, `gh`, `castle`, `garden`) foram juntados com o `junta_mapa.py` antigo, que recortava pela silhueta do pixel art e corrigia cor. Refaça-os por este pipeline quando chegar a vez deles. Antes de refazer, compare: se a arte atual passa em todos os aceites, só refaça o recorte.

## Aceite de cada mapa

Prints em câmera a cada 400 px, do início ao fim do mapa, antes e depois:

- **Recorte:** sobre `#00FF00`, nenhum furo dentro de flores, folhas ou tecidos, e nenhuma borda em degrau de 2 px.
- **Chave:** nenhum pixel visível com `b > 200 && r < 40 && g < 40`, ou o equivalente da cor-chave do mapa.
- **Nada duplicado:** cada objeto, grama, nuvem, plataforma ou banner aparece uma vez só.
- **Água e fogo:** desenhados só pelo código, através do vão do mapa.
- **Colisão:** chão, plataformas e portas batem com a colisão, ±2 px. Câmera e jogabilidade iguais.
- **Cores dos reinos:** iguais às do Mirante. Gileád violeta, Éhrein índigo, Iomadh laranja, Fiódhor verde, Nemet amarelo, Morgwang azul, Airgeád vermelho (nunca marrom nem vinho), Myriadd branco.
- **Registro:** um print por mapa no PR, em `docs/pincel/<id>.png`.

Um PR por mapa, ou por grupo de salas pequenas, para `claude/hibrido-pincel`. Se uma imagem gerada sair errada, gere de novo. Não remende com código.

---

# Rodada 3 (18/12/2026): Codex termina sozinho

## Regras do Rafa

- **Autonomia.** Rafa mandou seguir sem pedir autorização a cada passo.
  - Integre você mesmo os seus PRs em `claude/hibrido-pincel` quando o CI e os aceites passarem.
  - As reservas em `main` seguem o acesso que o Rafa já liberou.
  - Só pare se um aceite for impossível de cumprir, e diga qual.
- **Meta para hoje:** Rafa volta da academia e vai jogar a versão nova. Ela precisa estar em `claude/hibrido-pincel`, jogável, com cenários, objetos e props em pincel. Jogador, NPCs e inimigos continuam em pixel art.
- **VFX fica como na v190.** Água, quedas, chafarizes, tochas, fogo, partículas e brilhos continuam desenhados pelo código atual.
  - Não pinte esses efeitos no mapa.
  - Não remova nem altere o código deles.
  - O mapa pintado só deixa o vão transparente onde eles aparecem.
  - VFX novo é tarefa do Claude, mais tarde.

## Só estilo, nunca design (regra principal)

O redesenho muda só o traço e o acabamento para guache. A forma, a silhueta, as proporções, as cores, as quantidades e os detalhes de cada coisa continuam os do jogo atual.

- **Referência obrigatória de cada peça:** o asset atual do jogo, recortado do PNG-fonte ou da captura H5. Ele vai como a primeira imagem do pedido de geração, com a instrução "redesenhe ESTE objeto em guache, mesmo desenho".
- **Exemplo de reprovação: a carruagem de 7 rodas.** O design é `prototipo/terrenos/polimento-prologo/carruagem-sete-rodas.png` e `prototipo/ff177/toy*.png`.
  - Uma carruagem que não segue esse desenho está reprovada.
  - Refaça a partir dessas imagens: mesma caixa, mesma cor, as 7 rodas nas mesmas posições.
- **Aceite de design de cada peça:**
  - Recorte lado a lado: atual em pixel e nova em pincel, na mesma escala.
  - A silhueta precisa coincidir em pelo menos 85% (IoU dos alfas, depois do registro).
  - Mesma paleta de reino e mesma contagem de elementos (rodas, janelas, arcos, estandartes).
  - O print lado a lado vai no PR.
- **Mudança de design** só quando o atual estiver errado, e só dentro do cânone.
  - Fontes: a Bíblia de Game Design v1.4, que está na release `biblia-v1.4` do repositório (`Fortune_Fell_Game_Design_Bible_v1_4.pdf`), e `docs/canone-visual/` com `entregas/canone-visual/`.
  - Consulte a Bíblia antes de desenhar qualquer coisa de um reino, de um guardião ou de um lugar com nome.
  - Não invente lore, símbolos nem arquitetura.
- Grafias canônicas: Mhóira, Idhrí, Myrdhórin, Éhrein, Gileád, Iomadh, Airgeád, Fiódhor, Nemet, Morgwang, Írlyn, Pódhraic, Myriadd, Midhra, Llewlás, Nwyasách.

## H11: ciclos de movimento de NPC (já feito pelo Claude, só manter)

- Arquivos:
  - `hib/spr/soldado_corrida_2x.png` (o soldado entra correndo na audiência)
  - `hib/spr/sudito_caminhada_2x.png`
  - `hib/spr/sudita_caminhada_2x.png`
- Formato: 8 quadros de 80×96 de detalhe sobre a célula lógica de 40×48, registrados em `_comum.sprites` no manifesto.
- Código: bloco "ciclos de movimento dos NPCs" no fim de `jogo-v190.js` e o gancho `window.npcMoveSprite` no desenho final de NPC (`FA_wrapEntity`). O quadro avança pela distância percorrida, só enquanto existe `walkTo`.
- Ao mexer no manifesto ou no `HIB.on`, confira que os três continuam animando em `castle` durante `audience()`.
- **Regressão do H1, se ainda existir:** o idle de 8 quadros do Idhrí e o `_comum` têm de valer em todos os mapas com o pincel ligado, inclusive nos que ainda não têm entrada no manifesto (ex.: `mir`).

## Ordem até o fim

1. **H8:** peças de entidade de `garden`, com o design atual (carruagem, baús, nuvem, elevador, estátuas, varandas).
2. **H9:** `garden` repintado.
3. **H10:** os mapas na ordem do H10.
   - Prioridade de hoje: `mir`, `out`, `castle`, `garden`, `terr` e as salas de Myriadd jogáveis.
   - Depois, Gileád, Iomadh, Éhrein, as estradas e os santuários.
4. **Ao fim de cada mapa:**
   - Integre o PR.
   - Atualize `prototipo/jogo.html`, com o cache-bust das versões.
   - Atualize `entregas/hibrido-pincel/PROGRESSO.md` com uma linha por mapa: pronto ou não, e o link do print.
5. **Prompts de imagem curtos:**
   - Primeiro, a referência do jogo atual.
   - Depois, a referência de estilo: a fachada de Myriadd ou a vila de `eh`.
   - Depois, "mesmo desenho, mesmo enquadramento, só o estilo guache".
   - Fundo em cor-chave pura, ausente da peça.
6. **Imagem errada:** gere de novo. Nunca corrija arte com código.
