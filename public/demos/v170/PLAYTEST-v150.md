# Fortune Fell v150 · playtest das duas adições

A montagem usa o ZIP da release v149 de rf-bcllr/fortunefell e mantém seus arquivos separados da saída. A fonte g148src não veio na release. O módulo ui150.js implementa o caminho dos feijões e bobo150.js registra o personagem da corte. O script de montagem aplica duas trocas exatas no JavaScript base e uma no HTML.

Extraia a versão de playtest. Para rodar pelo mesmo caminho validado no Chromium, abra um terminal na pasta extraída:

```sh
python -m http.server 3850 --directory fortune-fell-v150/myriadd
```

Abra http://localhost:3850/jogo.html no navegador.

## Remontar a partir da v149

```sh
node g150src/build150.mjs /caminho/fortune-fell-v149 /caminho/fortune-fell-v150
node --check /caminho/fortune-fell-v150/myriadd/jogo-d6ca5ca280fb.js
```

O argumento opcional `--feijoes` monta o primeiro lote isolado. O áudio incluído tem onze segundos e usa uma linha original em ré menor, cordas sintetizadas e cauda estéreo. Harpa no mundo usa a voluta e a caixa arredondada da cutscene. O arco, o cofre e as viagens preservam seu fluxo normal.

## Verificação

Os scripts qa/testar-feijoes.py e qa/testar-bobo.py usam Playwright com Chromium em localhost:3850. A luta é encerrada pelo caminho real de derrota do chefe após posicionar o jogador via ganchos de QA. A suíte percorre da queda ao cofre, testa recargas e confirma que a melodia começa por proximidade. O bobo é abordado com o comando normal de interação e testado em português e inglês. A verificação desta entrega cobre as duas adições.

A revisão visual da v150 usa o ganso aprovado no ninho, com dois quadros de repouso. O feijoeiro da clareira entra por trás da camada de terra, e o topo da nuvem usa uma arte inteira com base assentada junto à plataforma.
