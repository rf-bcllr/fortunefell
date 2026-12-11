# Fortune Fell v148: imagens geradas

Todas as medidas estão em **pixels do jogo (1×)**. Um tile mede 16 × 16 px e Idhrí parado mede 22 × 39 px. Cada arte entra em duas versões: a 2×, desenhada à metade do tamanho, e a 1×, de referência.

## Como as imagens entram no jogo

O ChatGPT devolve 1536 × 1024 px sem uma grade de pixel fixa. O tratamento foi este, sem nunca ampliar:

1. **Alfa:** corte em 128.
2. **Recorte:** pela área opaca.
3. **Redução:** por média de área até a largura final do 2× e do 1×.
4. **Paleta:** quantização em 32 cores.
5. **Limpeza:** pixels soltos removidos (tolerância 20).
6. **Contorno:** o contorno externo é engrossado para 2 px na versão 2× (1 px do jogo), por dentro, na cor escura mais comum da própria borda. Partes com menos de 6 px de espessura, como cordas e cabos, ficam como estão. Depois disso, entre 80% e 96% da borda de cada arte tem 2 px; a ponte nativa do jogo tem 98% e o detalhe de Idhrí, 89%.

As imagens brutas ficam fora do pacote.

## Regras usadas em todos os pedidos

- **Tela:** 1536 × 1024 px, fundo transparente, vista lateral a 0°.
- **Pixel art:** bordas duras, sem antisserrilhado, no máximo 32 cores.
- **Proibido:** texto e elementos de cena (céu, chão, água).
- **Luz:** de cima à esquerda.
- **Contorno:** roxo-escuro, igual ao das artes do jogo.

## 1. Nuvelhos (Terraços e Exterior do Palácio)

**Arquivos:** `ff148/nuvelho-pastando_2x.png` (352 × 70: 4 quadros de 88 × 70, ou 44 × 35 no jogo) e `ff148/nuvelho-flutuando_2x.png` (336 × 68: 4 quadros de 84 × 68, ou 42 × 34 no jogo).

**Pedido:** folha de 4 colunas × 2 linhas a partir das referências enviadas: um bezerro de lã de nuvem, dócil, que come as folhas do algodão-nuvem. Linha 1, pastando, de perfil. Linha 2, flutuando. O fundo escuro da folha foi removido por preenchimento a partir das bordas. O 1º quadro de cada linha saiu diferente dos outros e não é usado.

**No jogo:**
- **Pastando:** ciclo de cabeça baixa, cabeça levantada e mastigação, com fases diferentes para não andarem juntos. Nos Terraços, dois ficam na primeira ilha, entre a camponesa e o menino. Eles comentam os bichos depois da fala de sempre. No Exterior do Palácio são quatro, todos em plataformas sem inimigos: um à esquerda do primeiro portão, dois no alto do pilar de pedra e um no degrau depois do cipreste.
- **Saltando:** a cada 12 s, três nuvelhos saltam do mar de nuvens da frente dos Terraços como peixes, com os quadros de flutuar (subindo, no alto, caindo).
- Os Terraços ficaram sem os soldados e a maga decorativos. O coreto passou para o patamar de pedra, junto da maga.

## 2. Armazéns depois do fim dos Terraços

**Arquivos:** `ff148/armazens-danificados_2x.png` e `ff148/armazens-consertados_2x.png`, ambos com 368 × 234 (184 × 117 no jogo) e o mesmo enquadramento.

**Pedido A (danificado):** dois armazéns geminados no mesmo mármore branco e dourado do depósito. O telhado da direita tem um rombo com vigas expostas e uma lona amarrada por cordas. Escorrem filetes de água, e os fardos de algodão-nuvem estão molhados e acinzentados.

**Pedido B (consertado):** edição da mesma imagem, mantendo cada elemento no lugar. Muda só isto: o telhado fica inteiro, igual ao da esquerda, sem lona e sem água, e o algodão-nuvem volta a ficar branco-lilás (#FFF4F8, #F2D4E4, #C9A9C9) em redes douradas.

**No jogo:** a ilha nova repete a peça pintada da última ilha, 20 tiles adiante (tiles 88–99). O vão de 8 tiles não dá para pular: o pulo alcança uns 84 px e o vão tem 128. Uma ponte de nuvem cobre o vão. Por enquanto os armazéns aparecem inteiros (a arte consertada) e são desenhados atrás do terreno, com a base escondida na grama. A arte danificada fica guardada para a fase do Nuvelho de Ouro.

## 3. Ponte grande depois da cachoeira (carta "As margens do rio")

**Arquivos:** `ff148/ponte-mata-alta-quebrada_2x.png` e `ff148/ponte-mata-alta-obra_2x.png`, ambos com 492 × 237 (246 × 118,5 no jogo) e o mesmo enquadramento.

**Pedido A (quebrada):** ponte de pedra com arcos, longa, vista de lado, com corrimão de madeira laranja e musgo. Só aparece a metade de cá: termina numa ponta quebrada, com pedras soltas. A ideia é dar a entender que há rio demais até a outra margem.

**Pedido B (em obra):** a mesma imagem, com andaimes de toras amarradas na ponta quebrada (uma tábua alta e duas passarelas) e uma faixa de pano com o olho de Iomadh.

**No jogo:** o mapa do rio ganhou 22 tiles depois da cachoeira. Três degraus sobem da margem até o tabuleiro, na linha 17, para os arcos ficarem à vista. O tabuleiro aguenta Idhrí até a quebra, e ali uma parede impede que ele caia. Na ponta, Idhrí comenta uma vez por visita. A fala muda se a carta foi atendida. Com a carta atendida, o guarda de Iomadh fica na ponte, logo antes do andaime, e agradece uma vez.

## 4. Iomadh: barraca, coreto e poço (item 6)

Tamanhos no jogo: barraca 80 × 80, coreto 192 × 160 e poço 64 × 80, com o dobro de detalhe na versão 2×. A barraca (`ff148/barraca-iomadh_2x.png`, 160 × 160) e o coreto (`ff148/coreto-iomadh_2x.png`, 384 × 320) entram como versão 2× das artes atuais: a arte de 1× continua valendo para posição e colisão, e a tela desenha a de 2×. O poço segue com a arte atual.

- **Barraca:** toldo listrado roxo (#6A3F8F) e dourado (#ECB54A), balcão de madeira e pano roxo com o olho de Iomadh.
- **Coreto:** octogonal, com colunas brancas, telhas laranja (#C26A30, #F0AD74), pináculo dourado e medalhão com o olho de Iomadh.
- **Poço:** de pedra, com teto de telhas laranja, sarilho, corda e balde.

## 5. Barreiras diante dos portões dos reinos (item 8)

Cavalete de madeira em X, com corrente e placa sem texto, só com o brasão pintado. Mede 64 × 48 px.

- **Gileád:** violeta (#794492), com ampulheta.
- **Iomadh:** laranja (#A24B27), com olho.
- **Éhrein:** azul (#444B88).

## 6. Trabalhadores da ponte (carta "As margens do rio")

**Arquivos:** `ff148/trabalhador-dvernara_2x.png` (116 × 58), `ff148/trabalhador-morghara_2x.png` (84 × 98) e `ff148/trabalhador-fiadhra_2x.png` (124 × 90). Cada folha tem dois quadros lado a lado.

**Pedido:** foram enviados como referência cinco NPCs do jogo ampliados 3×. A folha pedida tem 1536 × 1024 px e 3 colunas × 2 linhas, com 1 pixel do jogo = 8 × 8 px; a linha 2 é o segundo quadro.
- **Dvernara mulher, 33 px de pé:** de costas para a câmera, ajoelhada, martelando uma tábua.
- **Morghara homem, 39 px:** pele azulada, olhos dourados, focinho curto e barbatanas no lugar das orelhas, sem escamas, chifres ou cauda. De perfil, puxando uma corda mão sobre mão.
- **Fiadhra rinoceronte, 40 px com o chifre:** de costas, com um bloco de pedra no ombro, dobrando os joelhos.

**Tratamento:** os dois quadros de cada um são alinhados pelos pés e usam a mesma paleta. Escala: o Morghara tem 39 px, como Idhrí e os NPCs adultos; o rinoceronte tem a mesma altura de corpo, com a pedra acima; a Dvernara ajoelhada tem 29 px.

**No jogo:** só aparecem com a carta atendida. A Dvernara fica na tábua alta e o rinoceronte e o Morghara, na passarela do meio; a passarela baixa fica fora da câmera. O ritmo de trabalho é de 0,6 s, 1 s e 1,2 s por ciclo, com fases diferentes.

## 7. Respiração de Idhrí (item 13)

Antes, a metade de cima descia 1 px inteiro e o sprite parecia encolher. Agora o quadro de respiração repete a silhueta de 1× do quadro parado. Só na versão 2× de detalhe a cabeça e os ombros descem 1 px de detalhe (meio pixel do jogo), com os pés parados.

## 8. Nuvelho de Ouro e cofre novo

**Arquivos:** `ff148/cofre-sala-acesa_2x.png` e `ff148/cofre-sala-apagada_2x.png` (800 × 448, mesmo enquadramento), `ff148/cofre-cama-nuvelho_2x.png` (4 quadros de 136 × 91: dormindo A/B, acordado A/B), `ff148/cofre-balde-agua_2x.png` (24 × 22), `ff148/cofre-balde-nuvens_2x.png` (26 × 29), `ff148/nuvelho-ouro-a_2x.png` (4 quadros de 114 × 100: parado A/B, flutuando A/B), `ff148/nuvelho-ouro-b_2x.png` (4 quadros de 122 × 106: investida A/B, golpe, pouso) e `ff148/nuvelho-ouro-derrota_2x.png` (4 quadros de 110 × 102: tonto A/B, rede A/B).

**Resolução:** estas artes foram reduzidas só por média de área, sem quantizar, como as artes originais do jogo (sala do cofre, Nimbus, sacos do Tesouro). A sala apagada é feita em código a partir da acesa.

**No jogo:**
- **Cofre:** o nicho central fica sob o emblema, com o altar pintado. Myrdhórin flutua sobre ele; ao retirá-lo, a sala passa à arte apagada e as tochas soltam fumaça. Os sacos do Tesouro ficam no chão à esquerda (x 100, 124 e 148) e o Nimbus, em x 236.
- **Carta:** "A audiência interrompida" passa a ser a missão "O Nuvelho de Ouro". Ela só chega quando Idhrí já tem a flecha de Tempo. Ler a carta derruba os telhados dos armazéns e põe o Nuvelho na ilha nova dos Terraços.
- **Luta:** flechas comuns e golpes não o ferem. A flecha de Tempo o derruba e o segura no chão; só então o golpe acerta. Três golpes. Ele investe duas vezes, sobe flutuando por uns 3 s e pousa.
- **Fim:** rede, um soldado de Myriadd e a escolha entre executá-lo ou levá-lo ao palácio. Qualquer escolha cumpre a missão (+6 de aprovação em Myriadd).
- **No palácio:** ele dorme numa cama de algodão-nuvem no cofre, com os dois baldes ao lado, e acorda quando Idhrí chega perto. Afagá-lo rende 10 moedas ao Tesouro Real, uma vez a cada volta de viagem.

## 9. Escadas dos Arquivos de Gileád

**Arquivos:** `ff148/escada-movel-arquivo_2x.png` (127 × 249), `ff148/escada-espiral-arquivo_2x.png` (85 × 279) e `ff148/passarela-arquivo_2x.png` (287 × 255), desenhadas à metade do tamanho no jogo.

**Pedido:** mobiliário de biblioteca antiga para a sala dos Arquivos, enviado ao ChatGPT junto com uma captura da sala sem escadas. As três peças vêm da mesma imagem:
- **A, escada móvel:** madeira, com rodinhas e gancho num trilho de bronze.
- **B, escada em espiral:** estreita, com corrimão de bronze e uma ampulheta no alto do poste.
- **C, passarela:** tábuas penduradas no teto por cordões trançados violeta e bronze.

A madeira repete a cor ameixa das estantes (#4A1C5A, #6E2F6A, #8F4466). O bronze é fosco, sem dourado, e o contraste é baixo, para que as estantes continuem sendo o destaque. A orientação veio da bíblia: pedra cinza-lavanda, bronze envelhecido, cordões de registro e ampulhetas.

**Tratamento:** o alfa é cortado em 200, a peça é recortada e reduzida por média de área, sem quantização. A escada móvel ficou 5% menor que o tamanho exato do lance, a pedido.

**No jogo:**
- **A:** vai do chão à ponta esquerda da galeria de baixo (y 234). Idhrí sobe com "cima" junto ao pé e desce com "baixo" junto ao topo.
- **B:** fica na ponta direita da galeria de baixo, cujo piso foi estendido até x 432 para caber a base. "Subir a escada", no pé, leva Idhrí ao alto da torre do meio (y 129), com um escurecimento curto da tela. "Descer a escada", no alto, o traz de volta.
- **C:** liga o alto da torre do meio à galeria do alto (y 96). É uma rampa que Idhrí atravessa andando e só aparece com a carta "A passarela da ala noroeste" atendida.
- **O que saiu:** os degraus soltos antigos, os dois patamares avulsos e as escadarias de mármore da versão anterior.

## 10. Retratos de Érculla e do Arauto da Fortuna

- **Érculla:** escala do retrato de 1.1 para 0.92, para a cabeça ficar do tamanho da dos outros bustos.
- **Arauto da Fortuna:** escala de 1.3 para 1.26 e o busto desce 9 pixels na carta, para a auréola caber melhor na moldura. O retrato neutro passou a usar o mesmo desenho do enigmático, então o personagem não muda mais de rosto entre as falas.
- Prévia na moldura dourada do jogo: `previas/retratos-erculla-arauto.png`.

## 11. Fumaça das tochas do cofre

Quando Idhrí pega o arco e as duas tochas do cofre se apagam, sai de cada uma um fio de fumaça cinza, que sobe, oscila, se alarga e some em cerca de 10 segundos. Só acontece nessa primeira cena. Prévia: `previas/fumaca-tochas-cofre.gif`.

## 12. Plataformas do jardim do palácio (v149, aguardando aprovação)

- **Degraus da Percepção:** os dois retalhos de pedra cinza de 32 px viraram degraus de mísula de 48 px. A arte foi recortada da própria arte do balcão do jardim (laje de mármore, friso de ouro e mísula com a flor-de-lis), sem desenho novo. Eles ficam em escada até o balcão: o primeiro em x 1392, y 288, e o segundo em x 1444, y 256, já fora da sombra do balcão.
- **Plataforma do Tempo:** virou uma laje do mesmo mármore, com o medalhão de sol do balcão de cima e um pingente de ouro. Ela sobe e desce num vaivém suave de cerca de 9,5 s, em vez de cair, sumir e reaparecer. Continua parando quando congelada ou quando Idhrí está em cima.
- **Prévias:** `previas/degraus-jardim-v149.png` (as duas peças ampliadas) e `previas/jardim-v149.png` (no jogo).
- **Arquivos:** `ff148/jardim-degrau-misula_2x.png` e `ff148/jardim-laje-tempo_2x.png`.

## 13. Escada móvel dos Arquivos (v149)

Idhrí sobe degrau a degrau, um degrau a cada 12 px. Cada passo dura 9 quadros, com um leve impulso, pé alternado e um som curto de madeira. Entre um degrau e outro há uma pausa de 2 quadros. Antes ela deslizava parada pela diagonal. Prévia: `previas/escada-arquivos-v149.png`.

## 14. Outras mudanças da v149 (sem arte nova)

- **Marcas sobre os personagens:**
  - A exclamação de "fala nova" saiu.
  - Uma estrela dourada marca o alvo do objetivo principal: o pedestal de Myrdhórin, o Mirante, Lúgham, a Bruxa, Seyrín, Pódhraic, a rainha e A'Maídhe. A marca segue o texto do painel de objetivo.
  - As marcas de pedido continuam.
- **Nuvelho de Ouro como caçada:**
  - Entra na lista como "Caçada ao Nuvelho de Ouro", com o ícone de trompa, e mostra a legenda "Nova caçada" ao chegar a carta.
  - Na luta toca o tema de batalha de Myriadd (`boss_myriadd`), que existia mas nunca tocava.
  - O nome aparece em tela.
  - Sons de carga, investida, pouso e golpe.
  - Efeitos: faíscas de ouro, rastro de lã, poeira no pouso, explosão dourada nos golpes, pausa curta no impacto e flocos dourados no ar.
- **Llewlas:** ataca o inimigo que ameaça Idhrí (até 130 px dela) mesmo com ela parada. Ele mede a distância até a borda do corpo do inimigo, o que importa no Rei Oco, que é largo, e golpeia a cada 40 quadros (30 contra estátuas). No teste, com Idhrí parada, tirou 15 pontos do Rei Oco em 10 s.
- **Cutscene do Mirante:** pó dourado e rosado subindo, com brilho, e a vinheta das outras cutscenes.
- **Skill experience-engine:**
  - Instalada em `~/.claude/skills/experience-engine` depois da leitura do conteúdo (só texto, sem scripts executados).
  - Desafio elástico no Rei Oco: quem morre na luta o reencontra com 30% do dano já causado (até 18 de 60), com legenda avisando.
  - Informação no Nuvelho: no segundo ricochete de flecha comum, uma legenda lembra a flecha do Tempo.
- **Diálogos presos:** a varredura automática falou duas vezes com cada personagem de todos os mapas, em dois momentos do jogo, e nenhuma conversa travou. É preciso saber quais personagens ficaram presos.

## 15. Arquivos de Gileád como hub (v149)

- Saiu a plataforma invisível da Percepção (x 592, y 112) que vencia o vão entre a torre das estátuas e a galeria do alto. A ala noroeste agora só se alcança pela passarela reconstruída da carta "A passarela da ala noroeste".
- O mapa deixou de ser de combate, como os interiores do palácio: Idhrí guarda o arco, não há mira, flechas nem o mostrador dos anéis. A estante falsa continua abrindo pelo progresso da história, sem depender do arco.

## 16. Novelos de lã dourada no cofre (v149)

- **Arte:** gerada no ChatGPT tendo como referência os sacos do tesouro e a lã do Nuvelho, depois reduzida a 57×39 (desenhada a 28×19 no jogo). São dois novelos de lã-nuvem com fita roxa. Arquivo: `ff148/cofre-novelos_2x.png`.
- **Regra:** os sacos continuam contando o ouro do tesouro, como antes. Os novelos contam só a lã colhida do Nuvelho de Ouro e ficam entre o nicho do arco e a cama dele: 1 monte na 1ª colheita, 2 na 3ª e o 3º, em cima dos dois, na 6ª. As colheitas feitas antes desta versão não entram na conta.
- **Prévia:** `previas/novelos-cofre-v149.png`.

## 17. Capítulo de teste do Nuvelho (v149)

O menu "Capítulos para avaliação" ganhou "Caçada ao Nuvelho de Ouro". Ele aparece depois dos Terraços de Nuvem, porque o menu ordena os capítulos por lugar. Idhrí começa nos Terraços, antes da ponte de nuvem dos armazéns, com o arco, a flecha do Tempo e a carta do Nuvelho já recebida. Ao morrer, volta a esse ponto.
