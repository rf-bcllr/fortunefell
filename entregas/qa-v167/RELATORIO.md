# Fortune Fell · QA da v167

## Resumo
- 14 lotes, três problemas reproduzidos e nenhum S1 confirmado.
- Os 19 capítulos abriram. Dois santuários aparecem sob Myriadd.
- O checkpoint restaurou o arco após a fala de coleta.
- As duas ordens de reinos chegaram à Corte de Éhrein com o conselheiro esperado.
- Os três guardiões chegaram à vitória em provas instrumentadas.
- Os quatro estados de resgate chegaram ao epílogo e voltaram ao título.
- A harpa acompanha a gansa mesmo após recarregar. A trilha do epílogo toca em todos os casos.
- O autor aprovou a ordem das falas do Arauto. Preservar L10-01.
- Jörmadhra teve o maior tempo entre quadros em SwiftShader. Repetir em GPU física.
- A v167 permaneceu intacta. As alterações editoriais da FF-022 são para outra distribuição.

## Achados
| Severidade | Área | Reprodução e evidência | Tarefa |
|---|---|---|---|
| S1 | Todas | Nenhuma ocorrência comprovada | — |
| S2 | Interface | [L01-01](lotes/L01.md) · Abra Myriadd nos capítulos. Os santuários de Gileád e Iomadh aparecem ali, ausentes nos seus próprios filtros. | FF-023 |
| S2 | Narrativa | [L08-01](lotes/L08.md) · Aceite a caçada na Clareira. Llewlás alterna entre “lhe” e “segui”. | FF-024 |
| S3 | Jogabilidade | [L01-02](lotes/L01.md) · Pressione Esc em Opções ou Capítulos. O submenu permanece aberto. | FF-025 |

## Limites
Os testes usaram Chromium, atalhos, aproximações por coordenadas, interações e contatos simulados. A cobertura inclui progressão lógica e checkpoints, sem uma partida manual contínua. Não foram validados todos os saltos, mira, dificuldade, todas as escolhas, mixagem de áudio, GPU física ou dispositivos móveis. A varredura textual cobre pares literais e a de interface cobre telas de amostra. [Métodos e evidências](lotes/) · [Medições](lotes/L13.md) · [Scripts](ferramentas/).
