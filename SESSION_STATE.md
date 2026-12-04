# Auditoria de produção

Base pública 0dd6baa. Branch de playtest codex-a/production-audit. A demo está em public/demos/v118-polimento/myriadd/jogo.html. O lote corrige mira horizontal no controle, botão central disparando o arco, captura de ponteiro cancelada e comandos pendentes ao perder o foco. O idioma do documento acompanha a preferência do jogo.

Validação em Chromium no Jardim com Playwright. Executar python -m http.server 3221 --directory public e, em outro terminal, python tools/qa/input_smoke.py. O teste injeta estado de analógico e eventos de ponteiro. Falta testar com controle físico.

## Backlog da vertical slice

1. P1. Percorrer Gileád e Iomadh nas duas ordens, salvar entre reinos, conferir a convergência em Éhrein sem teleporte.
2. P1. Conferir o que cada interlocutor sabe nas cenas das pontes e do conselho nas duas línguas. Bíblia interna v0.9, pp. 9–11, 26–27 e 32.
3. P2. Conferir suportes de correntes e estandartes no enquadramento jogável. Atlas cultural pp. 14–17 e pranchas 35–38.
4. P2. Medir áudio e transições entre salas. Conferir animações e registro dos pés segundo pp. 29–31.

A revisão anterior dos balões, escolhas e coluna de Iomadh está na base. Suas capturas estão em entregas/interface-dialogo e entregas/canone-visual. O PDF de uso interno contém spoilers.

## Segundo checkpoint — cabeceiras

Na última ponte, tentar atravessar com uma ressonância agora abre uma fala de Idhrí indicando o santuário que falta. A travessia exige Tempo e Percepção. No resumo do personagem, o contador identifica ressonâncias em PT/EN. Em Chromium, tools/qa/bridge_routes.py exerceu a interação da entidade nas duas ordens, confirmou o texto no balão e a entrada em Éhrein com os dois poderes. Os quatro casos começam com estado preparado na cabeceira. O trajeto contínuo e o carregamento entre reinos continuam pendentes.

## Validação dos penhascos

O teste anterior posicionava Idhrí na cabeceira. A fala acrescentada para esse estado foi retirada. Em tools/qa/bridge_jumps.py, Idhrí começa no piso de aproximação e corre e salta pela física normal. Quatro pontos de impulso por reino, incluindo salto tardio. Com apenas o poder do outro reino, a subida máxima medida foi 50 px para desníveis de 112 px (Gileád) e 144 px (Iomadh). Nenhuma aterrissagem no penhasco. O teste separado da interação final continua cobrindo as duas ordens. Ainda falta atravessar os puzzles com disparos e concluir os percursos contínuos.

## Retomada pelo menu

O save agora registra a última ressonância selecionada. Com Ouro equipado, Q restaura a escolha anterior após fechar e reabrir o jogo. Saves anteriores usam a ressonância equipada ou a última adquirida como fallback. tools/qa/resume_routes.py prepara as duas ordens, aciona o salvamento ao entrar no Mirante e recarrega a página. Quatro casos em Chromium verificaram Continuar, mapa, ordem, poderes, Ouro, destino no objetivo e alternância por Q. Ainda falta uma travessia contínua dos puzzles desde os santuários.

## Travessia das duas cabeceiras

tools/qa/bridge_climbs.py passou nas duas ordens em Chromium. O teste prepara os poderes e a ponte destruída e posiciona Idhrí no chão antes do abismo. A partir daí o motor processa cada disparo, impacto, salto, aterrissagem, aproximação, diálogo e travessia até o mapa eh. Em Iomadh os dois degraus responderam à Percepção; em Gileád os dois blocos foram congelados separadamente no curso da queda. A chegada à cabeceira e a entrada em Éhrein ocorreram sem reposicionar Idhrí. Este teste cobre o segmento final depois dos santuários. O percurso desde a entrada dos santuários, incluindo seus Guardiões, continua pendente.

## Salvamento durante a recompensa

A cena de vitória agora grava o ponto pós-Guardião, a primeira rota e o poder assim que Myrdhórin ressoa, antes da animação. tools/qa/guardian_reward.py chama o evento de vitória, avança o diálogo, recarrega durante a animação e usa Continuar. Em Chromium, as duas retomadas preservaram sala, coordenadas de checkpoint, vitória, reino e ressonância. A luta em si segue pendente.

## Polimento visual em cinco lotes

Base 7002177. Os 15 pares de capturas e as mudanças por cena estão em entregas/polimento-visual/LEIA-ME.md. Capturas em Chromium desktop a 960×540, com entrada direta nas cenas e estados de animação preparados. O build de playtest inclui o JavaScript e CSS desses cinco lotes.

## Ciclo visual após 5e0b9d4

Lote 1 encerrado sem redesenho. Nos lotes 2 a 5: contorno externo das salas ilustradas, impacto de Tempo nos blocos móveis, aviso de interação e silhueta durante invulnerabilidade. Comparações 20 a 23 em entregas/polimento-visual. Validação em cena no Chromium desktop, sem percurso de gameplay.

## Revisão visual das cartas
Título, menus e diálogo compartilham acabamento de tarô e contraste da seleção. Comparativos em entregas/interface-dialogo/revisao-cartas/. Build atualizado em entregas/playtest-controles/.

## Composição da Mata Alta
Inspeção das entradas dos 27 mapas em Chromium. A bifurcação da Mata Alta recebeu um carvalho e galhos criados com ImageGen a partir da direção visual de Iomadh. Quatro pares de enquadramentos em entregas/composicao-mapas.

## Mata Alta, moinho e sprites dos santuários
Com imagens de outra origem, dez mapas falhavam antes de desenhar os atores. A leitura opcional de pixels tem fallback para brilho emissivo, limites de sprites, interiores e retratos. Regressão em tools/qa/map_sprite_render.py.
Na Mata Alta, o vão passa entre as raízes e cinco galhos usam o topo da colisão. Idhrí anuncia a busca na entrada, recusa a porta e retoma o objetivo após a conversa no moinho. Retiradas as placas de entrada dos três santuários.
Carruagem redesenhada no jardim e quarto. Balões com contorno único. Capturas em entregas/mata-e-santuarios/cenas.jpg.

## Respiração com anéis e ressonância
O alinhamento do segundo quadro parado usa os deslocamentos medidos nas cinco folhas de Idhrí. A leitura de pixels durante o desenho falhava com os dois anéis nos arquivos locais e interrompia a chuva no mesmo quadro.
Regressão em Chromium com origem restrita, 27 mapas, cinco combinações e dois quadros parados. As duas recompensas passaram no teste de retomada pelo save. As cenas usam a arte da própria arena.
Carruagem no jardim e no quarto a 38 px lógicos de altura, com reforço subpixel do contorno. Capturas em entregas/ressonancia.

## Ércula no cofre de Myriadd
Sprite de quatro quadros e retrato de corte de Ércula. O restante do elenco usa a arte anterior. Nome bilíngue do Arauto da Fortuna preservado.

## FF-013 · Cozinha Real e aposentos
Após a audiência, a escada do palácio dá acesso à cozinha e ao quarto de Idhrí. Receitas regionais no Arquivo, no mercado de Iomadh e no porto de Éhrein podem ser levadas a Brygdel. Halberd oferece as melhorias físicas de nível II. As receitas, os níveis, as visitas de Nimbus e os tempos ativos acompanham o save.
O retorno de outro reino alterna Nimbus entre o ombro de Brygdel, o jardim, a cama de Írlyn e a de Idhrí. A cama ocupada de Idhrí impede renovar o descanso. Em cada posição, Idhrí comenta ao examinar o filhote.
Parâmetros e capturas em entregas/palacio-real. Para reconstruir o ZIP, execute python tools/build_palace_playtest.py.
