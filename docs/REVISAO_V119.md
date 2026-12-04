# Fortune Fell v119: diálogos, tipografia e QA

Base: distribuição 31. Jogo em `fortune-fell-v119/myriadd/jogo.html` (servir por HTTP local).
Fonte das mudanças em `fonte-v119/`. Capturas de antes e depois em `capturas/`.

## O que mudou

### Diálogos (P0)
- **Balões:** as três variantes (fala, grito, surpresa) são desenhadas em SVG no tamanho real do texto, sem esticar nenhum contorno.
  - Fala: retângulo de cantos suaves.
  - Grito: pontas angulares em ritmo regular, maiores nos cantos.
  - Surpresa: festões arredondados do mesmo tamanho.
  - As três compartilham papel liso, contorno em tinta de 1,75 px, filete dourado interno, tipografia, rabicho e sombra. A emoção vem da forma e da animação de entrada: o grito treme e a surpresa cresce.
- **Rabicho** ligado ao corpo do balão, apontando para a cabeça de quem fala. Ele substitui o marcador solto de antes.
- **Tamanho do balão:** acompanha o texto, com largura mínima e máxima. Falas curtas não deixam mais grandes áreas vazias.
- **Carta de retrato:** cartão vetorial escuro, com filete dourado duplo, janela do retrato e selo do reino no topo. O selo usa os ícones de heráldica do jogo: estrela, ampulheta, olho e torre.
  - O retrato aparece inteiro, sem cortar a cabeça, e em escala inteira quando cabe, para a pixel art não borrar.
- **Nome** gravado na faixa inferior da própria carta, em Alegreya SC. Diminui um pouco antes de quebrar em duas linhas e nunca é cortado.
- **Escolhas:** a pergunta virou uma legenda discreta e as cartas recebem o foco. A virada aprovada das cartas não foi tocada.
- **Hub de serviço** (cofres, oficina): a roda de ícones deu lugar à mesma lista de cartas das escolhas, com ícone e rótulo legíveis, teclado e saída previsível.

### Tipografia
- Antes: quatro famílias carregadas da CDN do Google (Pixelify Sans, IM Fell English SC, Alegreya, Georgia).
- Agora: duas famílias locais, **Alegreya** (leitura) e **Alegreya SC** (nomes e títulos), licença OFL em `ui119/fontes/`.
  - Os nomes antigos de família apontam para os mesmos arquivos, então as regras legadas herdam a tipografia nova sem caça regra por regra.
  - Os dois carregamentos da CDN foram removidos; o jogo não depende mais de internet para as fontes.
  - Acentos dos nomes do universo (Idhrí, Írlyn, Érculla, Pódhraic, Éhrein, Fiódhor) conferidos na interface.

### Érculla
- A folha dela tinha cerca de 2.700 pixels semitransparentes por quadro (zero nos outros NPCs) e mais de 600 tons. Por isso as bordas pareciam esfumaçadas e serrilhadas ao lado de Pódhraic e Halberd.
- Correção a partir da própria folha, sem redesenho:
  - alfa binário;
  - paleta reduzida a 56 aglomerados;
  - versão 1× desenhada sem suavização.
- Design, cores, cabelo rosa, chaves e vestido preservados.
- Altura (80 px contra 76 de Pódhraic) mantida: reamostrar para encolher traria o borrado de volta.
- Nome exibido corrigido de "Ércula" para **Érculla**.

### Nimbus
- Dormindo no quarto de Írlyn, foi do travesseiro para o pé da cama (x 262 para 208): mais perto da entrada e longe de Írlyn (x 248) e da carruagem.
- Porta, colisões e sistema de visitas não foram mexidos.

## Testes executados
- **Mapas:** os 28 abrem, atualizam e desenham sem erro de console.
- **Diálogos:** fala normal, grito, surpresa, escolha narrativa e hub de serviço (cofre de Érculla) conferidos no jogo a 1280×720.
- **Botão de ação:** completar o texto com ele mostra as cartas sem escolher nenhuma; o resultado só muda num novo toque.
- **Salvamento:** salvar pelo menu de pausa, recarregar a página e "Continuar" preservam:
  - ouro;
  - marcadores de história;
  - nível da cama;
  - receita aprendida;
  - lugar do Nimbus.
- **Novo jogo:** prólogo pulado com Esc, corte carregada, objetivo exibido, sem erros.
- **Fontes:** as duas famílias locais carregam; nenhuma requisição à CDN.
- Os testes usaram o armazenamento do navegador de teste do app, não o seu.

## Não testado ou não feito nesta rodada
- Percurso completo da demo nas duas ordens (Gileád depois Iomadh e o inverso).
- Combate até os chefes.
- Cozinha, livro de receitas, benefícios e expiração: não houve tempo de revisar a interface, e o funcionamento não mudou.
- Controle físico e leitor de tela.
- Revisão das outras telas (pausa, configurações, HUD, oficina, chancelaria, notificações) no novo design system. Elas herdam só a tipografia nova.
- A Game Design Bible (90 MB) não pôde ser renderizada aqui: falta o leitor de PDF no ambiente. As decisões de heráldica e grafia seguem o que o jogo e as suas instruções já estabelecem.

## Componentes e padrões
- **Tokens** em `ui119/ui119.css`: famílias, tamanhos, cores de tinta, papel, ouro e noite, curvas e durações.
- **Balão:** um componente, três silhuetas geradas pelo mesmo código, mesma família visual.
- **Carta de retrato:** um componente para todos os NPCs, com selo do reino como variação controlada.
- **Taxonomia de interação:**
  - diálogo linear: carta e balão;
  - escolha narrativa: legenda e cartas;
  - hub de serviço: carta e lista compacta de cartas;
  - serviços especializados (oficina, cofre, chancelaria): telas próprias, com a mesma tipografia.
