# Fortune Fell v153 · build de teste

Extraia o ZIP. Na pasta que contém `fortune-fell-v153`, execute `python -m http.server 3856 --directory fortune-fell-v153` e abra `http://localhost:3856/myriadd/jogo.html`.

Em **Capítulos para avaliação**, **Cofre Real cheio** mostra os resgates, os objetos no quinto estágio e Myrdhórin no pedestal. A gansa no cofre concede um ovo por visita a Myriadd. Na nuvem, interaja com a gansa para ouvir Idhrí e com a harpa para abrir a cena uma vez. Na conclusão da demo, escolhas, estatísticas e epílogo avançam em sequência. Avance a fala de Írlyn para revelar as opções de saída.

Molhado dura um minuto de jogo, renova na reentrada e fica permanente sob a chuva ao ar livre em Éhrein (`∞`). Cidades e palácios pausam os temporizadores. Os indicadores têm descrições ao passar o mouse ou receber foco.

O Stormspawn tem 28% de chance de aparecer após um raio que atinge chão vazio, limitado a dois por mapa. A chance provisória fica em `g153src/stormspawn153.js`. Na forma elétrica ele é imune a flechas e dá choque em quem o atinge corpo a corpo. Na forma de nuvem, congele-o com Tempo ou transforme-o em ouro para quebrá-lo. O sprite tem 12 quadros a 2×, com faíscas concentradas ao redor do corpo.

A montagem usa a v152. Execute `node g153src/build153.mjs <fortune-fell-v152> <destino/fortune-fell-v153>` com o material de fontes.
