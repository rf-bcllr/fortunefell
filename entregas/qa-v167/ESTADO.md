Última passagem: codex-a · 2026-12-12T23:48Z · SHA 7533468
Concluídos L01 a L10. Sessão L09 e L10, novo S2 1. Total S1 0 · S2 3 · S3 1. Próximo L11. Em ferramentas execute python base.py l09.py ou l10.py.
Servidor: python -m http.server 8766 --directory public/demos/v167 --bind 127.0.0.1
Em entregas/qa-v167, execute python ferramentas/l01.py com Playwright e /usr/bin/chromium. Para o palácio use python ferramentas/l02.py.

Branch compartilhado codex-a/ff-021-qa-v167. Atualize com git pull --rebase e publique a trava antes de testar. Retome após 3h de inatividade. Só QA, sem correções. Registre console e HTTP ≥400 em cada lote.


| Lote | Área | O que olhar | Estado |
|---|---|---|---|
| L01 | Título, opções, capítulos, salvar e carregar, PT/EN | Cada capítulo abre? O save sobrevive a recarregar a página? Ao trocar o idioma, algum texto fica sem tradução? | concluído · S1 0 · S2 1 · S3 1 |
| L02 | Audiência e Palácio de Myriadd, cofre, jardins | Prólogo, falas novas do Conselheiro e de Idhrí, pegar o arco, primeiro encontro com o Arauto da Fortuna | concluído · S1 0 · S2 0 · S3 0 |
| L03 | Exterior, Mirante, Terraços de Nuvem | Escolha de rota, plataformas, quedas, segredos | concluído · S1 0 · S2 0 · S3 0 |
| L04 | Gileád: Capital Mnemônica, Corte, Arquivos Reais, Campo dos Monumentos | Autorização da rainha, estante falsa, porta de contrapeso | concluído · S1 0 · S2 0 · S3 0 |
| L05 | Santuário da Fortuna Atemporal e Caryaxis 3D | Fases, núcleo, acertos e bloqueios; repetir com `?sem3d=1` | concluído · S1 0 · S2 0 · S3 0 |
| L06 | Iomadh: Praça do Povo, Sede do Conselho, Matas Altas, rio e moinho | Votação, Pódhraic, escolta, oração com o Arauto | concluído · S1 0 · S2 0 · S3 0 |
| L07 | Santuário da Fortuna Desvelada e Jörmadhra 3D | Máscaras, Vendaval, comparar com `?semtextura=1`, som | concluído · S1 0 · S2 0 · S3 0 |
| L08 | Éhrein: Charneca, Vila Murada, Corte, Clareira da Bruxa, Rei Oco | Registro arcaico, Llewlás, Lúgham e a balança | concluído · S1 0 · S2 1 · S3 0 |
| L09 | Santuário da Fortuna Irrestrita, Nwyasách 3D, queda de Éhrein, epílogo no Cofre Real | Fim da demo, resgates, harpa | concluído · S1 0 · S2 0 · S3 0 |
| L10 | Rota 2 completa: Myriadd → Iomadh → Gileád → Éhrein | Falas e flags que dependem da ordem; o Arauto nas duas ordens; nada travado | concluído · S1 0 · S2 0 · S3 0 |
| L11 | Varredura de texto com grep, PT e EN | Canon da seção 8, registro, nomes, frases cortadas, `${...}` sem valor, texto em EN igual ao PT | em andamento · codex-a · 2026-12-12T23:48Z |
| L12 | Varredura visual em 1280×720, 1600×900 e 1920×1080 | Escala inteira da pixel art, fontes, texto estourando balões e menus em PT e EN, HUD, foco por teclado | em andamento · codex-a · 2026-12-13T14:07Z |
| L13 | Desempenho | Tempo de quadro (média e p95) nas três lutas 3D e em dois mapas grandes; recursos que demoram | livre |
| L14 | Consolidação (só depois de L01 a L13) | Juntar achados duplicados, ordenar, escrever `RELATORIO.md`, propor tarefas | livre |
