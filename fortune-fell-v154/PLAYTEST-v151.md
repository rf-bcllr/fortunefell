# Fortune Fell v151 · prévia local

Montagem sobre a tag v150, commit dc7d54f. Na pasta extraída, sirva o jogo com:

```sh
python -m http.server 3852 --directory fortune-fell-v151/myriadd
```

Abra http://localhost:3852/jogo.html.

## Fontes e decisões

- O encerramento preserva as cartas e ganha a página de estatísticas. Os totais vêm dos baús reais com identificador único, das receitas descobertas na partida e dos pedidos registrados. São 13 baús, 3 receitas descobríveis e 8 pedidos.
- O encontro com o Rei Oco passa a ser gravado quando o combate é anunciado. Saves com vitória registrada já contam o encontro. Uma partida antiga que apenas viu o chefe pode aparecer como “Sem encontro registrado”.
- O convite de Be'Nadhyr entra após o retorno de Pódhraic. Aceitar dá +5, recusar dá −3 e adiar não altera aprovação. O resultado é gravado uma única vez. O convite substitui o pedido dos Ecos, e o assunto permanece no repertório da rainha Niobhán. Aprovação de Gileád já obtida em saves da v150 é preservada.
- A cortesã comenta a aparência da Oráculo como rumor. As falas e o objetivo usam o título da personagem. A copa do feijoeiro foi reexportada em 182 × 200 pixels lógicos. O caule atravessa a borda inferior da câmera, deixando a base fora do enquadramento. A nuvem está centralizada horizontalmente, com a colisão alinhada à arte.
- A arte ilustrada do convite usa a folha branca e a cor amarela do stylescape de Nemet. O PDF final v1.4 excede o limite de transferência do ambiente. Nenhuma data, local ou detalhe adicional da coroação foi inventado.

```sh
node g151src/build151.mjs /caminho/fortune-fell-v150 /caminho/fortune-fell-v151 --previa-arte
```

A flag inclui a arte ilustrada na montagem de revisão. Execute `python qa/v151/testar-v151.py` com o servidor local ativo para repetir a validação no Chromium.
