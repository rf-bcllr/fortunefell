# Fortune Fell · Polimento visual da v118

Sirva esta pasta com `python -m http.server 3199` e abra `http://localhost:3199/preview/jogo.html`. Use uma seleção de capítulo ou um perfil de teste para chegar aos trechos revisados. A cópia inclui a atualização anterior da Chancelaria e da HUD.

## Alterações

- **Jardins de Myriadd.** As duas piscinas amostram o mesmo quadro de Idhrí usado no jogo, antes do espelhamento, da ondulação e da composição do mármore. As duas quedas começam atrás do topo do arco. [Comparação](evidence/piscinas-comparacao.png)
- **Palácio de Myriadd.** Mármore branco revisado em resolução 2×, veios suaves, degraus e friso com a estrela polar. A intervenção se limita ao interior do Palácio. [Comparação](evidence/palacio-comparacao.jpg)
- **Santuários.** Gileád recebeu pedra lavanda contínua e correntes com pontos de fixação. Iomadh recebeu vigas entalhadas e amarras que unem os cipós à base. Éhrein recebeu plataformas de pedra azul-ardósia com bordo gasto. [Comparação](evidence/plataformas-comparacao.jpg)
- **Prólogo e jogo.** A miniatura de sete rodas retoma a carruagem lendária junto ao boneco já aprovado. Sete sprites de anéis foram reconstruídos em 128 × 128 com a ilustração do prólogo como referência. A carruagem leva o boneco no cenário e nas duas cutscenes redesenhadas. Tempo e Percepção usam os novos sprites nas aparições existentes. Os demais PNGs ficam disponíveis para uso futuro. [Prancha dos assets](prologo-evidence/assets.png)

## Verificação

Consulte [QA.md](QA.md) para mapas, severidades, métricas, escopo e limitações. Os testes usam o Chromium do ambiente e os pontos de entrada de cada mapa. A auditoria inclui varredura da câmera, movimento por teclado e comparação de grades e objetos. A prova WebGL 2 de água, fogo e areia rosa é um experimento independente desta build.

## Patches independentes

A base é a v118 de Fortune Fell com a revisão da Chancelaria em `/workspace/experiments/chancelaria-terrenos/preview`. A partir de uma cópia dessa pasta, rode, na ordem, `python agua.py CAMINHO`, `python palacio.py CAMINHO`, `python plataformas.py CAMINHO`, `python prologo.py CAMINHO`, `python prologo-mundo.py CAMINHO` e `python prologo-cenas.py CAMINHO`. Os scripts `base71-*.js` ficam no pai da pasta jogável, como na release, e os scripts de jogo dentro de `preview`. A cópia entregue já vem com os patches aplicados.

## Skills e revisão

O roteador identificou o Canvas 2D próprio como engine da v118. **Create Game Assets** orientou extração, normalização e verificação das artes do Palácio e do prólogo. **Shader Programming** orientou a amostragem e o recorte da reflexão e o estudo GLSL separado. **Level Design** orientou a comparação de grades e âncoras. **Camera Systems** orientou a varredura por quadros sobrepostos. **Performance Optimization** orientou medições locais em três lotes. [Coleção consultada](https://github.com/gamedev-skills/awesome-gamedev-agent-skills)

Os subagentes trabalharam em arte do Palácio, plataformas regionais, referências e assets do prólogo e auditoria visual. Revisei os patches integrados e as comparações. A publicação desta revisão fica pendente de integração no repositório.
