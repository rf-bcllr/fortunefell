# Revisão v118 (sobre a v117)

Demo: `public/demos/v118-revisao/myriadd/jogo.html`.

## Textos
- 38 falas corrigidas no registro: fora de Éhrein, português normal (sem "vós", "quereis", "dai"). Idhrí fala normal mesmo em Éhrein. Éhrein ficou mais consistente no tom medieval.
- 6 falas enriquecidas só com o que o jogo já afirma (pontes seladas, ofício de cada povo, o ataque), em português e inglês: Guardião das pontes, mercador Dvernara, mercadora Aelvara, moradora Fiadhra, representante Morghara, cortesã de Myriadd.

## Tileset de mármore
- **Palácio:** pedra lilás, friso de estrelas e losangos no teto e moldura de linha dourada no chão.
- **Mirante:** a mesma pedra, com o friso de estrelas no chão (o Mirante não tem teto).
- **Resolução:** depois da redução, uma nitidez leve (máscara de 1 px) mantém a pedra e os frisos definidos no jogo.
- Tudo só reduzido a partir da arte enviada.
- **Piso alinhado:** a peça de pedra tem 128 px de altura (4 tiles); as juntas caem a menos de 2 px das linhas de tile, então todo piso começa numa fiada inteira.
- **Sem espelho e sem corte abrupto:** a pedra foi remontada a partir das juntas da própria arte. Cada fiada fica entre duas juntas horizontais que atravessam o painel e é formada encadeando os blocos entre juntas verticais inteiras, então toda emenda cai numa junta. A largura da peça (900 px na fonte) foi escolhida para nenhuma fiada terminar numa lasca (menor sobra: 159 px).
- **Frisos sem emenda visível:** o de estrelas usa dois períodos exatos (273 px cada) a partir de x=56; o de linha dourada usa 629 px a partir de x=107. Nos dois, a diferença na emenda é igual à de duas colunas vizinhas da arte.
- Antes o Palácio misturava três tons por trecho de coluna; agora é um material só.
- A escadaria do cofre é uma arte pintada à parte e não foi alterada.

## Interface
- **Diálogo:** o texto aparece a ~45 letras por segundo, com pausa curta em vírgulas e maior em pontos (antes: 60 por segundo, sem pausa). Nova opção na pausa: "Velocidade do texto" (calma, normal, rápida), salva entre sessões. Depois que a fala termina, há uma trava de 8 quadros contra pular sem querer.
- **Escolhas do diálogo:** as cartas ficam alinhadas; a escolhida avança e ganha um filete dourado, como carta puxada da mão.
- **Chancelaria:** as solicitações aparecem como cartas abertas sobre a mesa: papel, selo do reino, remetente, título, trecho e carimbo de estado (Nova, Lida, Em andamento, Atendida, Descartada, Expirada). As ações ficam numa linha separada.
- **Carta aberta:** folha inteira com remetente, destinatário, texto, assinatura e um livro-caixa (custo, Tesouro, aprovação, ou o progresso da missão). Corrige um bug: o botão "Decidir depois" saía da tela.
- **Oficina:** grade regular, sem cartas sobrepostas; a saída ocupa a vaga livre e não estoura a tela.
- **Tesouro:** fichas numa linha e ações em grade, com rótulos de uma linha.
- **Prólogo:** a dica "Esc: pular" ficou maior e legível.

## Acabamento
- **Impacto:** pausa de 3 quadros ao quebrar estátuas e de 2 ao levar dano, e vibração do controle (desliga junto com "Tremor de tela").
- **Palácio:** feixes de luz das janelas e poeira em suspensão, discretos.
- **Oficina:** brasas subindo da boca da forja.
- **Jardins:** pétalas de glicínia no ar.
- **Música:** as faixas trocam com crossfade de 1,4 s, sem a queda de volume de antes, e cada faixa volta de onde parou.

## Correções de jogo
- **Pedidos aceitos:** com um pedido em andamento, o NPC oferece um menu: "Perguntar sobre o pedido" (ou "Entregar o pedido", quando os requisitos estão cumpridos), "Conversar sobre outras coisas" e "Encerrar conversa". Antes, o NPC só falava do pedido. A oficina de Halberd já funcionava assim e não mudou.
- **Respiração de Idhrí:** na folha da Percepção, o quadro de respiração estava 8 px (2×) à esquerda do quadro parado, e o corpo pulava a cada respiração; no estado Percepção+Tempo o desvio era de 2 px. O quadro de respiração agora é alinhado ao quadro parado em todos os estados.
- **Plataformas reveladas e móveis:** uma plataforma de 4 tiles (64 px) desenhada com o bloco de 48 px mostrava um bloco inteiro e metade de outro. Agora a pedra é desenhada com as duas pontas do bloco e o miolo repetido até a largura exata. Vale para a clareira da Bruxa e para as plataformas de 2 tiles dos santuários.
- **Textos:** nova varredura de vícios de escrita de IA (travessão dramático, "não é X, é Y", "mais do que", "jornada", "tapeçaria", "de fato", e equivalentes em inglês) nos 1.400 textos do jogo. Nenhum caso a corrigir; os dois "journey" das falas de Írlyn ficaram, por serem naturais na voz de criança.

## Luz e atmosfera
- **Luminárias** (tochas, candelabros, lustres, lampiões e lareiras): a chama oscila de forma irregular, com pequenas quedas, e o brilho acompanha.
- **Halo leve** em volta de cada chama, suave e fraco.
- **Poças de luz:** em interiores e em Éhrein, uma poça quente no chão logo abaixo de cada chama, com a borda em dither de ruído quase azul para não formar faixas.
- **Brilho emissivo:** nos mapas escuros (Éhrein, santuários e cabana da Bruxa), as janelas acesas e o ouro do próprio cenário brilham de leve. A máscara é calculada uma vez por mapa.
- **Névoa em camadas:** em Éhrein e na Charneca, uma bruma de fundo entre as colinas e outra rente aos pés, com paralaxe e deriva lenta. No Campo dos Monumentos, a mesma bruma em lilás e mais rala, para os Ecos continuarem visíveis.
- **Calor sobre a forja:** distorção de no máximo 1 pixel acima da boca da forja.
- **Sombras de contato:** já existiam no jogo (macias, encolhem com o pulo) e foram mantidas.
- **Custo:** no pior mapa (corte de Éhrein) o quadro foi de 2,9 para 5,4 ms; nos demais, menos de 1 ms a mais. O limite para 60 fps é 16 ms.

## Verificações
- Os 27 mapas abrem e desenham sem erro de console.
- Chancelaria, carta aberta, Oficina, Tesouro, diálogo e pausa conferidos no navegador.
- Efeitos medidos por comparação de quadros: Palácio ~7% dos pixels (+5 tons em média), Oficina e Jardim poucos pontos.
- Troca de trilha conferida sem queda de volume.
- Não verificados: jogo completo do início ao fim, vibração num controle real, audição da música.

## Fica para depois
- Primeira entrada em `em` e `witchclearing` adiciona ~1 s de tela preta (decodificação de imagens). Acontece sob o fade; pré-decodificar tudo custaria ~316 MB de memória.
- Idhrí só tem arte para até 2 anéis; um terceiro anel precisa de arte nova.
- Loop sem emenda das faixas em MP3 exigiria decodificar cada faixa inteira na memória.

## Fonte das mudanças
Módulo `acabamento-v118` no fim de `myriadd/jogo-d6ca5ca280fb.js` (instalado por último na corrente de `installFinalArt`), crossfade no fim de `base71-fdc3bb0b3428.js`. `window.__ff.v118` expõe contadores dos efeitos para teste.
