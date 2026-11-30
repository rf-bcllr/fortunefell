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

## Sequência e revisão

A areia rosa usa um ciclo de 2,70 s. O anel no piso avisa onde a magia vai abrir. Um brilho curto marca o golpe, seguido pelas fitas em expansão. Ao final, os grãos desaceleram e a área fica limpa. A prova usa um passe reutilizável, com até 15 grãos procedurais na magia e 4 brasas por chama. O modo de movimento reduzido mantém o anel de aviso estático. Pausar suspende a renderização contínua.

A [skill Create Game VFX de MengTo](https://github.com/MengTo/Skills/blob/main/agent-skills/game-development/create-game-vfx/SKILL.md) informou a separação entre aviso, golpe e rastro. A [skill Effekseer VFX](https://github.com/kanaworksai-hue/effekseer-vfx-skill) orientou a revisão por quadros e o uso de borda escura, corpo saturado e brilho breve. O ensaio foi renderizado no Chromium com Three.js. [Aviso, golpe e dissipação](evidence/magia-sequencia.jpg)

[AetherFX](https://github.com/holokat/AetherFX) é candidato para gerar flipbooks licenciados em MIT, que podem entrar no Canvas 2D com os avisos de licença correspondentes. Seu runtime nativo entrega buffers ao renderizador e exigiria integração adicional. [Wombo](https://github.com/acatovic/ai-game-studio) é uma referência para gerar animações, folhas de sprites e áudio.

O vídeo da BOOTH também retornou 403 neste ambiente. [Vídeo de referência](https://www.youtube.com/watch?v=s90sPJzlaCc)

`verify-timeline.py` verifica pausa, retomada, repetição rápida sem canvas adicional, movimento reduzido, qualidade mínima e limpeza da imagem ao fim da magia. A prova usa um efeito ativo sobre uma cena estática. O desempenho com vários efeitos simultâneos no jogo continua por medir.
