# Fortune Fell · Playtest v154

Base pública: tag [v153](https://github.com/rf-bcllr/fortunefell/releases/tag/v153),
commit `417fe6ad9990b5f4ab1e0728529e92e3c3312f42`.

Abra `myriadd/jogo.html` pelo servidor local da pasta, por exemplo com
`python -m http.server 8000`. No navegador, use `http://localhost:8000/myriadd/jogo.html`.

## Iron Grip

Aproxime-se de uma borda no ar. Quando as mãos de Idhrí firmarem, aperte
pulo, cima ou a direção da plataforma para subir. Baixo ou a direção oposta
soltam a borda. A janela base dura 0,40 s. Halberd vende duas melhorias
de 25 e 45 pepitas, que a estendem para 0,65 s e 0,90 s.

Os três quadros de alcançar, pendurar e subir usam as cinco folhas de cabelo
da demo. Molhado mantém a altura e o alcance dos pulos e acelera quedas ao sair
de uma borda. Continua suspendendo Andando nas Nuvens.

## Arte e áudio

As tochas centrais do Cofre Real apagam ao pegar Myrdhórin. As duas versões da
sala usam 1120 × 448 px sobre 560 × 224 unidades de jogo. A fumaça usa o asset
`nature/fortune-incense-mist` do PixelFX, MIT. O sprite de Érculla e a bandeja
de ovos reaproveitam as folhas do repositório.

Na memória do Rei Oco, a chuva e o reflexo nas cordas acompanham a harpa.
No epílogo, os pontos de poeira aparecem no alcance das lanternas. O final
passa pelas escolhas e pelas estatísticas antes do epílogo, com um botão
Continuar em cada página.

## Fontes

`g154src` contém o build incremental, as fontes dos exports e os novos
arquivos de jogo.
