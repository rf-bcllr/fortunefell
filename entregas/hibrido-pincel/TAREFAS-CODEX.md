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
