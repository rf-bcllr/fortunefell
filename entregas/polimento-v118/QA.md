# Fortune Fell · auditoria visual

O ponto de partida foi a v118 com a revisão anterior da Chancelaria. A auditoria usou Chromium 156, resolução nativa de captura de 800 × 450 e viewport de 1280 × 720. O script visitou todos os 27 mapas presentes em `LEVELS` e varreu a câmera em incrementos de 368 × 200 pixels lógicos, com sobreposição. Capturou-se a geometria navegável e o primeiro enquadramento de cada mapa. A revisão visual abrangeu as nove folhas de contato e os recortes em resolução nativa das ocorrências relatadas abaixo.

## Cobertura

| Região | Áreas inspecionadas |
|---|---|
| Myriadd | Palácio, Tesouro, Oficina, Arredores, Jardim, Mirante, Terraços, quarto de Idhrí, Chancelaria e quarto de Írlyn. IDs `castle`, `vault`, `workshop`, `out`, `garden`, `mir`, `terr`, `royal_bed`, `chancery_room` e `irlyn_room`. |
| Gileád | Cidade, palácio, Arquivos, campo, santuário e torre do oráculo. IDs `gh`, `gc`, `ga`, `gm`, `gd` e `oracle_tower`. |
| Iomadh | Cidade, palácio, Mata Alta, santuário e rio. IDs `ih`, `ic`, `im`, `id` e `highwoods_river`. |
| Éhrein | Cidade, palácio, charneca, santuário, clareira e casa da bruxa. IDs `eh`, `ec`, `em`, `ed`, `witchclearing` e `witchhut`. |

O acesso por mapa usa `warp` do próprio jogo com um conjunto fixo de condições e anéis. Os testes de caminhada e salto usam as teclas reais em cinco mapas, Palácio, Jardim, campo de Gileád, Mata Alta e Charneca. Isso cobre apresentação, câmera em movimento e carregamento de cada área. Na build integrada, a porta do Palácio para o Jardim também foi acionada com a tecla E e chegou ao destino esperado em 1280 × 720 e 390 × 844. [Resultado da interação](qa/transicoes.json) Uma partida narrativa contínua, todas as combinações de salvamento, os desfechos de diálogos e todas as fases dos guardiões estão fora da cobertura registrada. Fontes externas podem cair no fallback durante o teste porque o túnel bloqueou o Google Fonts.

## Ocorrências

| Severidade | Mapa e categoria | Evidência e ação |
|---|---|---|
| P1 | Jardim de Myriadd · piscinas | O cenário refletia, porém Idhrí não aparecia porque os personagens são desenhados depois da composição da água. As duas piscinas passam a amostrar o sprite atual, com a mesma pose e orientação, antes da inversão e distorção. O recorte e a máscara de mármore permanecem ativos. [Comparação das duas piscinas](evidence/piscinas-comparacao.png) |
| P1 | Jardim de Myriadd · saídas d'água | Havia uma fresta entre o início da queda e a abertura. A origem subiu cinco pixels lógicos para trás do arco e o alcance foi prolongado em cinco pixels para manter a ponta inferior na posição anterior. [Comparação e oclusão](evidence/piscinas-comparacao.png) |
| P1 | Palácio de Myriadd · material | Na base, o mármore é mais plano do que os materiais regionais dos outros palácios. A intervenção substitui textura de parede, friso e degraus da área `castle` para tratar esse desnível de acabamento. [Comparação do Palácio](evidence/palacio-comparacao.jpg) |
| P1 | Santuário de Gileád · plataforma | Patamares com aparência de lâminas encaixadas receberam uma frente contínua de cantaria lavanda, borda superior e suportes visíveis. [Comparação dos santuários](evidence/plataformas-comparacao.jpg) |
| P1 | Santuário de Iomadh · plataforma | Cipós se confundiam com vegetação de fundo, e as bases tinham pouca espessura visual. Os patamares ganharam corpo de madeira com amarras nos pontos de sustentação. [Comparação dos santuários](evidence/plataformas-comparacao.jpg) |
| P2 | Santuário de Éhrein · plataforma | Os patamares na arena tinham desenho mais raso que a alvenaria. A face recebeu veios, borda desgastada e sombra inferior em azul-ardósia. [Comparação dos santuários](evidence/plataformas-comparacao.jpg) |
| P1 | Jardim e quarto de Írlyn · carruagem | O veículo de brinquedo recebeu uma versão inspirada na silhueta dourada do prólogo. A comparação mostra a nova carruagem em contextos já existentes, ao lado do mesmo boneco. [Comparação da carruagem](prologo-evidence/carruagem-comparacao.png) |
| P1 | Sete anéis · assets | Os sete aros e gemas têm versões a 128 × 128 pixels, redesenhadas com base no prólogo. O teste de carregamento confirmou as sete dimensões e ausência de erros. [Folha dos anéis redesenhados](prologo-evidence/aneis-redesenhados.png) · [Teste de carregamento](prologo-evidence/resultado.json) |
| P3 | Gileád e Iomadh · composição | Quando vários vãos ocupam o mesmo quadro de arena, a repetição de correntes e cipós chama atenção sobre murais. Caso isso reapareça no playtest, vale reduzir o contraste dos trechos mais distantes ou alternar o desgaste. [Enquadramentos de referência](evidence/plataformas-comparacao.jpg) |
| P3 | Gileád · Arquivos e cidade | Alguns enquadramentos têm áreas escuras grandes na borda superior. As silhuetas são coerentes com os recortes de primeiro plano e não escondem o piso ou as saídas nas capturas. Conferir essa leitura durante navegação livre em futuras revisões de câmera. [Arquivos na base](qa/antes-completo/frames/ga-0368-0159.jpg) |

A inspeção visual da base registrou 200 quadros e zero erros JavaScript. A captura de estado, objetos, geometria e custo de renderização está em [qa/antes-completo/index.json](qa/antes-completo/index.json).

## Como repetir

A partir da pasta de trabalho, com Chromium e Playwright disponíveis:

```sh
python qa/audit.py http://localhost:3198/preview/jogo.html antes-completo --detailed --compact
python qa/audit.py http://localhost:3199/preview/jogo.html depois-completo --detailed --compact
python qa/compare.py antes-completo depois-completo
```

As medições são amostras de duração de `render()` no Chromium desta máquina. Elas incluem custo local do Canvas, dependem do ambiente e não estabelecem FPS em hardware específico.

## Comparação técnica das duas varreduras

A base e a revisão renderizaram 200 quadros cada. Os 27 mapas mantiveram hashes de colisão, tabelas de spawn, entidades com a mesma posição e dimensões, destinos de saída e os mesmos enquadramentos de comparação. Não houve erros JavaScript ou falhas nas requisições locais após restaurar os dois arquivos-base da v118. A Chancelaria anterior segue como base do pacote. Os resultados dos anéis e da carruagem provêm de uma sonda separada e estão vinculados na tabela de ocorrências. [Resultado comparado](qa/comparacao.json)

| Cena | Mediana antes | Mediana depois | p95 antes | p95 depois |
|---|---:|---:|---:|---:|
| Palácio | 20,00 ms | 19,65 ms | 23,10 ms | 22,70 ms |
| Jardim | 65,70 ms | 66,55 ms | 75,90 ms | 77,80 ms |
| Santuário de Gileád | 21,70 ms | 21,55 ms | 30,60 ms | 26,30 ms |
| Santuário de Iomadh | 19,75 ms | 19,95 ms | 23,60 ms | 31,10 ms |
| Santuário de Éhrein | 17,55 ms | 18,00 ms | 20,80 ms | 22,10 ms |
| Rio da Mata Alta | 20,20 ms | 20,70 ms | 23,50 ms | 25,10 ms |

São 90 chamadas por cena e versão. O Jardim continua o caso mais caro. No santuário de Iomadh, uma segunda medição isolada não reproduziu a alta de p95 da varredura. Nessa medição, a mediana foi de 18,70 para 19,20 ms e o p95 foi de 23,90 para 23,10 ms. Uma sonda separada com câmera fixa na piscina e os dois arquivos-base presentes registrou medianas de 70,05–79,65 ms antes e 69,70–70,15 ms depois em três lotes. Essas medições não isolam a rasterização nem a cópia na GPU e variam com o enquadramento e a carga do navegador. A diferença observada justifica comparar alternativas de água com o mesmo cenário, especialmente em máquina mais representativa do jogador. [Sonda da piscina](evidence/agua-verificacao.json) · [Rechecagem de Iomadh](qa/iomadh-rechecagem.json)

Folhas de contato da revisão por região: [Myriadd](qa/depois-completo/contato-myriadd-1.jpg), [Gileád](qa/depois-completo/contato-gilead-1.jpg), [Iomadh](qa/depois-completo/contato-iomadh-1.jpg) e [Éhrein](qa/depois-completo/contato-ehrein-1.jpg).

O pacote jogável inclui as folhas de contato e as comparações principais. Os quadros individuais apontados pelos índices da auditoria estão na pasta de trabalho.

As quatro variações com anéis no quarto usam mechas redesenhadas e compostas sobre o mesmo enquadramento. A sonda abriu a cena original do quarto com zero, um e dois anéis nas duas ordens possíveis. [Mechas na cutscene em execução](prologo-evidence/mechas-no-jogo.png)

A progressão visual do cabelo foi conferida no sprite e na cutscene do boneco. Com um anel, os sprites existentes de Tempo e Percepção já traziam a mecha branca frontal. A cutscene passou a desenhar a mesma mecha. Com ambos os anéis, os 12 quadros em cada ordem de aquisição receberam +3 px lógicos no topo. A linha dos pés foi preservada. A sonda verificou 120 combinações de pose, direção e estado. Na cutscene de Percepção, os fios cobreados na parte inferior esquerda foram refeitos com faixas contínuas de cor para reduzir o granulado. [Sprite em jogo](prologo-evidence/topete-idhrí.png) · [Cinco estados na cutscene](prologo-evidence/mechas-no-jogo.png)
