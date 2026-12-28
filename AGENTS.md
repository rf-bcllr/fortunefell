# Fortune Fell

**Objetivo:** entregar melhorias jogáveis em Fortune Fell sem quebrar o que o autor já aprovou.
**Entrega:** mudança pronta no jogo, com commit ou PR, arquivos alterados, o que foi testado e o que ficou de fora.
**Aceite:** o pedido funciona no jogo em português e inglês; os testes passam; nada aprovado mudou sem pedido.

## Como trabalhar

- Siga até o aceite passar. Se algo falhar, encontre a causa, mude de abordagem e teste de novo. Obstáculo externo: registre e avance no que não depende dele.
- Pergunte só o que é decisão do autor: publicar, gastar, apagar algo irreversível, gosto, cânone ou escopo indefinido. No resto, escolha o caminho seguro e reversível e anote.
- Use o checkout existente e as skills que o autor invocar. A engine atual fica.

## Duas contas, um repositório

- A fila é `data/tasks.json`: veja nela o que a outra conta está fazendo e reserve a sua tarefa em `main` antes de implementar. Branches `codex-a/ff-000-descricao` e `codex-b/ff-000-descricao`.
- Não sobrescreva trabalho alheio nem force push em `main`. Preserve IDs e histórico. Detalhes em `docs/COLABORACAO.md`.
- Publicada é a versão conferida no ar. Cada build jogável vai a GitHub Releases com ZIP e entra em `data/releases.json`.

## Jogo e história

- A versão atual do jogo é a HD-2D, em `public/demos/v200/`.
- As decisões mais recentes do autor prevalecem; o que está em aberto na história não se inventa. A Bíblia tem spoilers e nunca entra em `public/`.

## Arte

- Mudança visual em sprite, cenário ou paleta é redesenho da peça inteira, com a folha completa. Sem remendo, sobreposição ou recolorir por código. Scripts servem para recorte, escala, registro e alfa.
- Aceite: mesmo estilo, contorno, proporção, resolução e apoio dos pés da arte em uso, conferido no jogo em escala real ao lado de Idhrí.

## Testes

`python -m unittest discover -s tests -v` · `node --check public/app.js` · `python tools/build_portal.py`
