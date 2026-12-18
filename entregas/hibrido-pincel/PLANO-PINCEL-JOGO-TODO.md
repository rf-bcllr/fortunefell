# Fortune Fell: plano para levar o pincel ao jogo todo

Direção validada em 18/12/2026:
- **Em pincel (guache):** cenários, props, assets e objetos; cutscenes; retratos de personagem; a carruagem de 7 rodas.
- **Em pixel art muito bem animada:** jogador, NPCs e inimigos.
- **Guardiões:** ficam como estão, até a sua decisão.

## Quem faz o quê

| Frente | Ferramenta | Faz | Eu confiro |
|---|---|---|---|
| **A. Cenários** | ChatGPT, 3 abas em paralelo | Repinta cada mapa em pedaços de 1536×1024 sobre o mapa original. Também faz o primeiro plano pintado, as ruas de fundo e as fachadas. | Junto os pedaços e meço o encaixe com o original. Recorto portões e fachadas como peças soltas. Testo no protótipo. |
| **B. Sprites animados** | Nano Banana (Gemini), numa aba nova | Folhas de animação em pixel art a partir do sprite atual, como referência de estilo, tamanho e pés: idle com atividade, walk ou run quando houver. | Limpo o fundo e registro os pés (sem crescer nem deslizar). Monto a folha e testo ao lado da Idhrí. |
| **C. Retratos** | ChatGPT (estilo) e Nano Banana (variações) | Um retrato-base por personagem no estilo da Érculla. Depois as expressões: neutro, sorrindo, surpreso, triste, bravo e as específicas de cada um. | Mesmo enquadramento, tamanho e fundo, mesmo recorte do diálogo. |
| **D. Código** | Codex, no GitHub, em branch própria | Carregador genérico do pincel para todos os mapas (manifesto em vez de casos soltos). Sistema de atividades e caminhos dos NPCs. Cutscenes com quadros pintados. Troca dos retratos com expressões. | Reviso o PR e testo no protótipo. |
| **E. Cutscenes** | ChatGPT | Quadros pintados das cenas (pelo roteiro existente, sem inventar lore). | Testo no jogo. |

As frentes A, B e C geram imagem ao mesmo tempo. O Codex trabalha no código em paralelo. Eu fico na orquestração, na montagem e na verificação de tudo no jogo.

## Inventário (29 mapas, cerca de 40 NPCs, 11 inimigos)

**Mapas**

| Região | Mapas |
|---|---|
| Myriadd | Exterior do Palácio `out`, Salão `castle`, Jardins `garden`, Mirante `mir`, Cofre `vault`, Oficina `workshop`, Cozinha `royal_kitchen`, Quarto Real `royal_bed`, Chancelaria `chancery_room`, Quarto de Írlyn `irlyn_room`, Torre do Oráculo `oracle_tower`, Nuvem `bean_cloud` |
| Gileád | `gh`, `gc`, `ga` (Arquivo Real) |
| Iomadh | `ih`, `ic` |
| Éhrein | `eh`, `ec` |
| Caminhos | `terr`, `gm`, `im`, `em`, `highwoods_river`, `witchclearing`, `witchhut` |
| Santuários | `gd`, `id`, `ed` |

**Já pintados:**
- `gh` e `eh`, completos.
- `garden`, no jogo.
- Fachada do palácio, com as bandeiras na ordem do Mirante; está sendo refinada em alta resolução.
- `castle`, com os pedaços já unidos.

**Inimigos:** boar, crow, sentinel, moth, echo, beetle, thorn, plant, dog, stormcrow, hollow.

**NPCs com pedido seu**

| NPC | Animação |
|---|---|
| Soldado da 1ª cena (`mir`) | Run cycle |
| Súdito (`petitioner`) | Walk cycle |
| Pódhraic (`highwoods_river`) | Corrida ao sair da ponte |
| Menininha em Iomadh | Brincando com borboleta |
| Aprendiz do Arquivo Real (`ga`) | Lendo pergaminho ou varrendo |
| Pescador (`eh`) | Montando a rede, tirando peixes |
| Mensageiro em Éhrein | Mexendo na bolsa e nas cartas |

**Demais NPCs:** cada um ganha uma atividade em loop de 8 a 12 quadros, por exemplo:
- guarda checando a lança;
- jardineiro podando;
- ferreiro batendo o martelo;
- conselheiros conversando;
- sacerdote acendendo vela.

As listas por NPC vêm para a sua aprovação antes de gerar.

## Ondas

1. **Myriadd:**
   - Cenários: `out`, `castle`, `mir` e interiores.
   - Sprites piloto: soldado (run) e súdito (walk).
   - Retratos piloto: 3 personagens com 5 expressões.
   - Codex: manifesto, atividades e caminhos.
2. **Cidades:**
   - Gileád (`gc`, `ga`), Iomadh (`ih`, `ic`) e Éhrein (`ec`).
   - NPCs dessas cidades: pescador, menininha, aprendiz, mensageiro.
   - Os retratos delas.
3. **Caminhos:** `terr`, `gm`, `im`, `em`, `highwoods_river` (com a corrida de Pódhraic), `witchclearing`, `witchhut`, e os inimigos.
4. **Santuários e cutscenes:** `gd`, `id`, `ed` e as cutscenes pintadas.

Cada onda fecha com uma rodada de jogo no protótipo e prints para você aprovar.

## Regras que valem para todas as frentes

- **Cenários e enquadramento:** câmera, mapas, chão, portas e jogabilidade não mudam. Os prédios-chave podem crescer sem serem cortados. Primeiro plano pintado rico. Ruas de fundo monocromáticas onde fizer sentido.
- **Sprites:** a folha é redesenhada inteira, nunca remendada. Mais quadros sem crescer nem deslizar.
- **Texto e lore:** nada de lore inventado. Só Éhrein fala português arcaico. Fontes Alegreya e Alegreya SC.
- **Codex:**
  - Reserva a tarefa em `data/tasks.json` por PR.
  - Trabalha em `codex-a/ff-0NN-…`.
  - Nunca escreve direto em `main`.
