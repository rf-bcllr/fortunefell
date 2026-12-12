# Guardiões · refino visual da v166

- **Iomadh.** O tornado usa os 36 quadros originais do Pixel VFX. O pé do funil chega ao piso, a roda perde intensidade durante o vendaval e as faixas de poeira convergem para o funil. As máscaras espectrais preservam o desenho com translucidez contínua.
- **Gileád.** Plataformas suspensas desenhadas entre guardiões e personagens nas três arenas. A queda de areia da Caryaxis tem aviso mais leve e grãos no contato com o chão.
- **Éhrein.** Presilhas redesenhadas como atlas de 42 × 42 com placa, pino íntegro, dois danos e quebra. A chuva nasce na mesma abertura usada pela alvenaria. O raio passa atrás da armadura na entrada e termina na faixa original de impacto.

## Comparação

| Cena | v166 | Revisão |
| --- | --- | --- |
| Caryaxis e plataforma | [Captura](comparativos/caryaxis-antes.webp) | [Captura](comparativos/caryaxis-depois.webp) |
| Jörmadhra e plataforma | [Captura](comparativos/iomadh-plataforma-antes.webp) | [Captura](comparativos/iomadh-plataforma-depois.webp) |
| Jörmadhra em vendaval | [Captura](comparativos/jormadhra-antes.webp) | [Captura](comparativos/jormadhra-depois.webp) |
| Máscaras de Jörmadhra | [Captura](comparativos/mascaras-antes.webp) | [Captura](comparativos/mascaras-depois.webp) |
| Nwyasách e abertura | [Captura](comparativos/nwyasach-antes.webp) | [Captura](comparativos/nwyasach-depois.webp) |
| Núcleo revelado | [Captura](comparativos/nucleo-antes.webp) | [Captura](comparativos/nucleo-depois.webp) |

A [folha original das novas presilhas](presilhas-fonte.png) foi exportada em WebP sem perdas, em cinco quadros com canal alfa. O tornado, as plataformas e o fundo aprovado de Éhrein vêm da v166. O núcleo de Nwyasách usa a folha original da v166 graduada em anil e exportada sem perdas, com o canal alfa idêntico em todos os quadros. A mesma graduação foi aplicada à folha de reserva.

## Repetir a conferência

Sirva `public/` com `python -m http.server 3862 --directory public`. Execute `python entregas/ff-020/validar.py revisao` com Chromium e Playwright. O argumento `release` monta a referência da tag v166 e `2d` força os sprites. A sonda abre os três capítulos, confirma o pouso de Idhrí na plataforma, reproduz o vendaval, a quebra real da presilha, o aviso e o impacto em duas posições de câmera. Também verifica o atlas, a origem da chuva e erros de carregamento.

## Segunda revisão

- [Caryaxis](comparativos/revisao/caryaxis.webp) ocupa o centro livre da câmara. As plataformas de combate estão nos dois flancos e os degraus da saída continuam acessíveis.
- [Vendaval de Jörmadhra](comparativos/revisao/jormadhra.webp) abre espaço para o topo do funil, escurece a câmara durante o ataque e traz duas correntes de poeira convergindo ao chão.
- A [abertura maior](comparativos/revisao/ehrein.webp) substitui a presilha direita. [A segunda posição de câmera](comparativos/revisao/ehrein-camera.webp) mostra o raio saindo do mesmo ponto. Na [terceira fase](comparativos/revisao/fase-tres.webp), as pedras das abóbadas acompanham a ruína.
- [Quatro quadros do final](comparativos/revisao/finale.webp), da destruição de Nwyasách à queda da ilha. A fachada segue a entrada jogável na Charneca e Éhrein segue a vista do Mirante. O fechamento foi conferido em português com Idhrí e em inglês com Llewlás presente, até as cartas de resultados.
