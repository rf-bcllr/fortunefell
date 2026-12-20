# ff-049: limpar o acabamento da fachada (ff-048)

A fachada da ff-048 está aprovada no desenho e na resolução. O que falta é o acabamento: a conversão guardou a textura de pincel da pintura, e a pedra, os telhados e os panos dos estandartes estão cheios de pixels soltos e de cores quase iguais lado a lado. Os personagens e o resto da cena usam áreas de cor mais lisas. A fachada tem de ficar com esse mesmo acabamento.

## O que fazer

Repinte as quatro fatias da ff-048 (`entregas/v190-selecao/hib/spr/fachada_topo.png`, `fachada_esq.png`, `fachada_centro.png`, `fachada_dir.png`) como pixel art limpa:

- **Mesmo desenho, mesmo enquadramento, mesmo tamanho.** Cada torre, janela, estandarte, símbolo e medalhão do vitral fica no mesmo lugar. Use a ff-048 e as pranchas dela como referência.
- **Rampas curtas por material:** pedra rosada em 4 tons, telhado roxo em 4, ouro em 4, vidro amarelo das janelas em 3, cada pano de estandarte em 3 ou 4, vitral com as cores dele. Nada de dezenas de tons parecidos.
- **Áreas chapadas:** pedra lisa entre as juntas, com a junta e a sombra marcadas por linha de pixel, não por ruído. Telhas como fileiras regulares.
- **Sem pixel solto:** cada marca tem 2 pixels de arte ou mais. Ruído de pincel sai inteiro.
- **Luz consistente:** a luz vem de cima e da esquerda, como no resto do palácio.
- Continua em 3× exato (bloco de 3 × 3 por pixel de arte), sem alfa parcial e sem franja na borda. As fatias encaixam sem costura.

## Entrega

Branch `codex-a/ff-049`, a partir de `main`. Substitua os quatro arquivos nos mesmos caminhos (o código já os carrega). Inclua uma prancha antes | depois de cada fatia, em tamanho de jogo (1 pixel de arte = 1 pixel) e ampliada 3×. Não publique ainda: o Claude confere primeiro.
