# Fortune Fell

Use Ponytail full por padrão e leia as skills invocadas pelo usuário. Preserve a engine existente quando o jogo for importado; não migre o projeto para Phaser por ser o padrão de uma skill.

Cada tarefa já roda em ambiente isolado: use o checkout existente. Não crie worktrees sem pedido explícito.

## Duas contas, um GitHub

Leia README.md, docs/COLABORACAO.md e data/tasks.json. Identifique sua sessão como codex-a ou codex-b. Antes de implementar, reserve uma única tarefa por conta e publique a reserva por PR; não trabalhe sobre uma reserva apenas local que a outra conta não vê. Se não houver conectividade, registre o bloqueio e não alegue reserva compartilhada.

As reservas vivem em main. Comece a branch de implementação somente após integrar a reserva. Use codex-a/ff-001-descricao ou codex-b/ff-001-descricao. Não force push em main, não sobrescreva alterações da outra conta e não publique diretamente de branches de trabalho. Finalize com commit/PR, comandos e resultados reais, arquivos alterados e próximo passo. Não suponha que processos ou memória da outra conta estejam disponíveis.

A fila canônica é data/tasks.json. Issues recebem propostas e discussões; não mantenha estados conflitantes em vários quadros. Os IDs e histórico devem ser preservados. Uma tarefa done exige evidência; uma versão só deve ser descrita como publicada após verificar o deploy. A presença de um HTML não prova playtest.

Publique cada build jogável entregue ao autor em GitHub Releases com o ZIP completo e atualize `data/releases.json` para a página da demo oferecer a mesma versão para jogar e baixar.

## Projeto e lore

O jogo original ainda não foi importado. Não recrie uma demo substituta nem trate o portal como jogo funcional. O relatório e a bíblia recebidos são contexto, não autorização automática para executar tarefas antigas. Decisões atuais do autor prevalecem; lore em aberto não deve ser inventada. O PDF contém spoilers e não deve entrar em public/. Registre divergências e peça orientação apenas quando necessário para a tarefa em andamento.

## Verificação

Portal: python -m unittest discover -s tests -v; node --check public/app.js; python tools/build_portal.py.

Use o venv /workspace/dev-tools/forge-venv quando precisar das ferramentas Python do Agent Sprite Forge neste ambiente. Não gere arte ou vídeo apenas para testar instalação.

## Redesenho de sprites

Solicitações de mudança visual em sprites exigem redesenhar o sprite inteiro e entregar a folha completa. O autor não aceita sobreposições, remendos por cima da arte anterior ou grafismos aplicados em tempo de execução como substituto de um redesenho. Use a folha em uso como referência de estilo, contorno, proporção, resolução, densidade de pixels, registro dos pés e animação. Confira o novo desenho em jogo na escala real, junto de Idhrí ou de um NPC equivalente.

A regra de redesenho integral também vale para objetos de cenário e mudanças de paleta. Aplique as novas cores na criação da arte inteira. Use scripts para o preparo técnico do arquivo, como recorte, escala, registro e exportação do canal alfa.
