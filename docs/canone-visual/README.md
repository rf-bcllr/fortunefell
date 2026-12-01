# Cânone visual das Ilhas da Fortuna

Transcrição de direção artística das pranchas enviadas pelo autor. As imagens aparecem na conversa, sem arquivos originais disponíveis neste ambiente. Anexar os originais sem reexportação assim que forem fornecidos. A prancha 04, de Iomadh, ainda não está no conjunto recebido.

| Prancha | Reino | Referência de produção |
|---|---|---|
| 01 | Myriadd | Estrela Polar. Mármore branco, bordado dourado de nós, linho fino e algodão-nuvem. Arquitetura celestial de arcadas, jardins e terraços suspensos. |
| 02 | Éhrein | Torre. Anil, ardósia, pedra úmida, madeira envelhecida, ferro oxidado, lã e couro. Fortificações costeiras reaproveitadas e vestes resistentes à chuva. |
| 03 | Gileád | Ampulheta. Pedra cinza-lavanda monumental, relevo esculpido, bronze envelhecido, tecidos estruturados e padrões geométricos de registro e memória. Linhagem materna. |
| 04 | Iomadh | Aguardando prancha. Orientação do autor para avaliar colunas de madeira com cabeças representando os povos, mantendo escala e encaixe. |
| 05 | Airgeád | Bigorna. Vermelho, basalto, obsidiana, ferro, bronze e cobre. Engenharia geotérmica, forjas cívicas e vestes técnicas. |
| 06 | Nemet | Folha. Arenito claro, ocre, cerâmica vitrificada, Mythril, bronze e tecidos leves de padrões geométricos. Cidade-torre e engenharia de água e energia pós-esgotamento da Mística. |
| 07 | Fiódhor | Três marcas de garras. Pedra escalonada, floresta integrada a trilhas, verde, fibras e terracota. Fiadhra e híbridos, com papel central do território e do pertencimento. |
| 08 | Morgwang | Onda branca. Azul, madrepérola, conchas, coral e tecidos translúcidos. Cidade submersa orgânica, Morghara e gelo avançando sobre o mar. |

## Primeira auditoria

- **Portões das pontes.** Mirante, cabeceiras e portas de ponte reutilizam `portalArch(k)`. O portão-base tinha a mesma alvenaria e o mesmo ornamento dourado em todos os reinos. A revisão inicial modifica a cantaria e os encaixes regionais dentro do sprite existente de 44 × 56. Conservar a abertura de passagem, o pé do sprite e os efeitos e estados da ponte.
- **Militares do Mirante.** Os IDs `army_<reino>_soldier_<variante>` e `army_<reino>_mage_<variante>` também podem ser usados como guardas em outros mapas. Mapear cada ocorrência antes de substituir. Conservar pose, escala, contorno e sequência de idle. Há variantes documentadas de 30 × 40 e uma exceção de Éhrein com quatro quadros de 40 × 48.
- **Seyrín.** A Torre usa `exp_oracle_idle` (quatro quadros 40 × 48) e os retratos `exp_portrait_oracle_{neutral,listening,reaction}` (128 × 128). Aplicar motivos escalonados, tramas geométricas, faixas de tecido e dourado envelhecido nas vestes já existentes. Preservar rosto, cabelo, poses, capuz e leitura da ampulheta. A arquitetura lavanda da Torre já é um ponto de continuidade.
- **Colunas de Iomadh.** Manter a estrutura e as dimensões. Identificar as cabeças e a ordem dos povos com a referência 04 antes de atribuir uma representação a cada figura.
