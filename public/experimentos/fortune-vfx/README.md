# Fortune Fell · estudo de efeitos 2D

A prova mostra água, fogo e a magia de areia rosa no estilo de efeitos desenhados para animação. A captura do jogo continua na grade de 400 × 225. O shader desenha as curvas numa resolução independente, com três opções até 1200 × 675. Use **Repetir** para reiniciar a sequência e **Ativar efeito** para comparar com a captura original.

## Técnica

- **Água** usa a máscara original de arquitetura para manter os reflexos dentro das piscinas. Elipses que se expandem, linhas de espuma e longas pinceladas brancas atravessam a superfície e a queda.
- **Fogo** usa uma silhueta curva com contorno escuro, três faixas de cor e brasas que sobem a velocidades diferentes.
- **Areia rosa** combina três crescentes cônicos, uma linha de luz em cada fita e grãos em órbita. A entrada, expansão e dissipação saem de funções do tempo.

O fundo é uma captura estática. O mesmo passe WebGL mantém o fundo amostrado em pixels e desenha os efeitos continuamente. As rotinas atuais de Fortune Fell continuam no Canvas 2D. A avaliação de desempenho do experimento cobre esses quadros estáticos.

## Referências

Os estudos de [GLSL Studies](https://github.com/gokayfem/glsl-studies), [threejs-water](https://github.com/jeantimex/threejs-water) e [VFX.LAB](https://github.com/spellbound-labs/vfx.lab) deram base à versão de shaders procedurais. A referência mais recente de [Nopia31 na BOOTH](https://nopia31.booth.pm/items/8562321) retornou 403 neste ambiente. Os três efeitos foram escritos para Fortune Fell a partir da direção visual pedida. Para usar o pacote de Nopia31, os termos do item precisam cobrir distribuição num jogo web e eventuais adaptações. O formato dos arquivos define se o caminho é exportar quadros RGBA ou portar a geometria, materiais e curvas.

## Executar e testar

Abra a página publicada ou sirva esta pasta por HTTP na porta 3200. `verify.py` abre a prova no Chromium, alterna a resolução, desativa cada efeito e registra captura, intervalo entre quadros e erros. As capturas usam Chromium com SwiftShader. Three.js acompanha sua licença em `vendor/LICENSE`.
