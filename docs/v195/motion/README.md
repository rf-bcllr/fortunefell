# Idhrí e Llewlás · estudo de movimento sobre a v195

[Prévia animada](duo.gif) · [Em jogo](idle0.png) · [Passada](sprint.png)

Os rostos, os trajes e as poses de referência vêm da v195. Os ciclos combinam peças dessas poses, pernas articuladas, botas redesenhadas e quadros de pálpebras. A montagem usa a separação de planos e as articulações do pixel-sideview-char-anim e o princípio de âncora e piscada do Dotomata. O exportador próprio usa a grade nativa do jogo. Não há dependência dessas ferramentas no navegador.

As folhas PNG têm 12 colunas de células de 144 × 140 em escala 2×. O ponto entre os pés fica em (72,140). A numeração começa em zero. Quatro folhas de Idhrí seguem os estados de cabelo 0, v, o e ov. As duas ordens dos anéis compartilham ov como na v195.

| Células | Ação |
|---|---|
| 0–11 | Respiração |
| 12–15 | Piscada, com pausa de olhos fechados |
| 16–27 | Passo |
| 28–39 | Corrida |
| 40–47 | Subida e queda |
| 48–51 | Dano |
| 52–57 | Golpe |
| 58–61 | Investida |
| 62–73 | Nado e flutuação |
| 74–84 de Idhrí | Alcance, suspensão e subida na borda |
| 74–85 de Llewlás | Arremesso e recuperação |

O GIF mostra as folhas ampliadas. As capturas em Chromium usam poses controladas na Charneca. Os testes exercitam a renderização. Não cobrem uma partida completa.

## Reproduzir

Com Node, pngjs, Playwright, Chromium em /usr/bin/chromium e ImageMagick, inicie `python -m http.server 8895 --bind 127.0.0.1` na raiz do checkout. Em outro terminal na raiz, use uma pasta temporária para não sobrescrever arquivos.

```bash
ROOT=$PWD
GAME=$ROOT/public/demos/v195/myriadd
cd "$(mktemp -d)"
cp "$ROOT"/docs/v195/motion/*.cjs .
mkdir motion
node extract.cjs
for f in ff132/llewlas-2x.webp ff157/llewlas-corrida.webp ff155/llewlas-movimento.webp ff159/llewlas-recuperacao.png
do
  convert "$GAME/$f" "$(basename "$f").png"
done
node build.cjs
node verify.cjs
node chromium.cjs
node preview.cjs | ffmpeg -v error -f rawvideo -pix_fmt rgba -s 292x105 -r 20 -i - -filter_complex 'scale=876:315:flags=neighbor,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse=dither=none' duo.gif
```
