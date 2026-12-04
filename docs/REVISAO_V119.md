# Fortune Fell v119: diálogos, tipografia e QA

Base: distribuição 31. Jogo em `fortune-fell-v119/myriadd/jogo.html` (servir por HTTP local).
Fonte das mudanças em `fonte-v119/`. Capturas de antes e depois em `capturas/`.

## O que mudou

### Diálogos (P0)
- **Só dois balões:** fala e grito. A antiga "surpresa" agora usa o balão de fala; nenhuma fala do jogo foi apagada.
- **Acabamento:** fundo noturno, filete dourado fino, texto em creme e sombra suave, seguindo as referências enviadas. Nada é imagem esticada: o contorno é SVG recalculado no tamanho real do texto.
  - **Fala:** retângulo de cantos suaves, com um filete interno discreto na cor do reino de quem fala.
  - **Grito:** pontas finas ligadas por arcos côncavos, nos quatro cantos e em poucos pontos dos lados, em posições fixas. Texto em itálico e uma entrada com tranco curto.
- **Rabicho** longo, ligado ao corpo, apontando para a cabeça de quem fala.
- **Continuação:** três pontos dourados na horizontal, dentro do balão, no canto inferior direito.
- **Sem aspas.**
- **Carta de retrato:** tamanho único para todos os NPCs. Tem moldura dourada fina, estrelas de canto e o selo do reino num medalhão inteiro no topo, sem corte (estrela, ampulheta, olho, torre). O retrato usa o mesmo enquadramento para todos.
- **Nome** numa plaqueta escura com filete dourado, sobre a borda inferior da carta, em Alegreya SC.
  - A plaqueta tem a mesma altura em todas as cartas.
  - O nome ocupa até duas linhas equilibradas e só diminui até 76%.
  - Conferido em todos os 60 NPCs, sem corte, a 1280×720 e a 640×360. A menor letra é de 14 px na tela grande e de 11 px na pequena; antes chegava a 8 px e nove nomes eram cortados.
- **Escolhas:** a pergunta fica centrada, em itálico, entre dois filetes, sobre uma faixa escura que garante leitura em cenários claros. As opções são linhas escuras com filete dourado; a opção em foco fica clara, como na referência. A virada aprovada das cartas foi mantida.
- **Hub de serviço** (cofre de Érculla, oficina):
  - um anel em arco sob quem atende, com os ícones dentro da faixa;
  - a ação em foco cresce e brilha, e só o nome dela aparece, no centro do arco;
  - quando o personagem está perto da base da tela, o anel sobe o necessário para não sair dela.

### Acabamento de interação
- **Contraste medido:**
  - texto do balão: 13,6:1;
  - nome na plaqueta: 12,3:1;
  - opção em foco: 9,2:1;
  - opção visitada: 6,5:1;
  - ícones do anel: 8,0:1.
- **Área de toque:** as ações do anel têm área de toque de 44 px, mesmo com ícones menores. As opções têm 51 px de altura.
- **Retorno ao pressionar:** opções e ícones encolhem para 96%. Com movimento reduzido, nada se mexe.
- **Largura das opções:** sempre a largura da coluna, sejam elas curtas ou longas.
- **Raios concêntricos:** o raio de cada filete interno é o raio externo menos o afastamento, na carta e na plaqueta.

### Layout (revisão de espaçamento e alinhamento)
- **Escolhas:**
  - a pergunta e as opções agora começam e terminam nas mesmas bordas (antes havia 5 px e 9 px de diferença);
  - 9 px entre opções e 21 px entre a pergunta e a primeira opção, para a pergunta ler como cabeçalho do grupo;
  - cada opção cresce com o próprio texto; antes, em telas pequenas, uma opção de duas linhas vazava da caixa.
- **Falas curtas:** o balão tem no mínimo metade da altura da carta e um terço da largura útil, com o texto centrado. "Sim, Majestade." não vira mais uma tira fina ao lado de uma carta grande.
- **Hub de serviço:** o rótulo da ação em foco quebra em até duas linhas dentro da abertura do anel.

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
- **Diálogos:** conferidos no jogo a 1280×720:
  - fala com rabicho apontando para Érculla;
  - grito;
  - pedido de surpresa (abre como fala);
  - escolha narrativa;
  - hub real do cofre de Érculla, com troca de foco pelo teclado.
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
- **Tokens** em `ui119/ui119.css`: famílias, tamanhos, cores (tinta, papel, ouro, noite, fundo do balão, filete), curvas e durações.
- **Balão:** um componente com dois tons (fala, grito), gerados pelo mesmo código e do mesmo material.
- **Carta de retrato:** um componente para todos os NPCs. A única variação é o selo e a cor de fundo do reino.
- **Taxonomia de interação:**
  - diálogo linear: carta e balão;
  - escolha narrativa: pergunta entre filetes e opções em linha;
  - hub de serviço: anel com ícones e rótulo da ação em foco;
  - serviços especializados (oficina, cofre, chancelaria): telas próprias, com a mesma tipografia.
