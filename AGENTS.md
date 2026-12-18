# Fortune Fell

Plataforma 2D de rolagem lateral com demo web. A versão jogável atual está em Releases e em `data/releases.json`. Decisões recentes do autor valem mais que este arquivo e que a Bíblia.

## Como cada tarefa é escrita e fechada

Toda tarefa em `data/tasks.json` tem quatro campos: objetivo (o que precisa ser verdade no fim), entrega (arquivos, PR, release), limites (o que não pode mudar) e verificação (o comando ou a captura que prova o resultado). Se a verificação faltar, defina uma antes de começar e escreva na tarefa.

Trabalhe até a verificação passar: rode, olhe o resultado no Chromium (captura e, se houver movimento, vídeo), corrija e rode de novo. Se uma parte travar, entregue o resto e escreva exatamente o que faltou e por quê.

Uma tarefa só vira `done` com evidência no campo `evidence`: commit, PR, comandos rodados e caminhos das capturas. Uma versão só é "publicada" depois de abrir o deploy e jogar.

## Duas contas, um GitHub

Identifique a sessão como codex-a ou codex-b. Reserve uma tarefa por vez em `data/tasks.json` com um PR para main; comece a branch `codex-a/ff-NNN-descricao` só depois da reserva integrada. Não faça force push em main, não sobrescreva trabalho da outra conta e não publique de branch de trabalho.

## Limites fixos

- Não invente lore. Nomes, epítetos e grafias seguem o canon atual; só Éhrein fala português arcaico.
- Mapas ligam lugares de forma física: cada porta chega a um lugar que faz sentido dos dois lados.
- O PDF da Bíblia tem spoilers e não entra em `public/`.
- Fontes: Alegreya e Alegreya SC. Pixel art nunca é esticada; só escala inteira.
- Mudança visual em sprite, objeto de cenário ou paleta é redesenho da folha inteira, não remendo por cima nem efeito em tempo de execução. Scripts servem para o preparo técnico (recorte, registro dos pés, alfa, exportação).

## Verificação

Portal: `python -m unittest discover -s tests -v`, `node --check public/app.js`, `python tools/build_portal.py`.

Jogo: capture no Chromium cada tela tocada, na escala real, ao lado da Idhrí ou de um NPC equivalente, e anexe as capturas à evidência.

## Entrega

Feche com o PR, os comandos e resultados reais, os arquivos alterados e o próximo passo. Cada build jogável entregue ao autor vai para GitHub Releases com o ZIP completo e entra em `data/releases.json`.
