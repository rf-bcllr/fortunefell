# Prévia v2 de Nwyasách e ícones de efeitos

Na branch, abra `public/demos/v161/myriadd/jogo.html?previa=nwyasach3d-v2` por HTTP. Em Capítulos, selecione **Guardião de Éhrein · Nwyasách**. O parâmetro `sem3d=1` prevalece sobre a prévia.

- [Tabela de estados e poses apresentada antes da montagem](estados-nwyasach.md)
- [Comparativos a 1600×900 das três versões, com poses a 3×](comparativos.md)
- [Antes e depois do visor do Nwyasách](capturas/visor-antes-depois.png)
- [Tempestade na arena e comparativos](arena.md)
- [Cinco ícones na interface da v161](capturas/icones-hud.jpg)
- [Diagnóstico e scorecard](validacao.md)

## Alterações por arquivo

| Arquivo | Mudança |
|---|---|
| `myriadd/ff160/nwyasach3d-v2.js` | Antebraços com placas facetadas e mapeamento da arte atual, articulações distintas por ataque, efeitos junto aos punhos, peso e abertura das placas. O visor usa a textura do elmo. Correntes e efeitos usam lotes de instâncias e vetores reutilizados. |
| `myriadd/jogo.html` | Carrega a prévia por parâmetro. A rota normal usa o módulo original. |
| `myriadd/jogo-d6ca5ca280fb.js`, `myriadd/ff153/revisao.css` e `myriadd/ui/benefits` | Os ícones dos efeitos aparecem no HUD e nos avisos. A gota integra o indicador Molhado. A licença e os créditos ficam em `myriadd/ff159/licenca-icones.txt`. |
| `tools/guardioes-3d/cdp-luta.mjs` e `cdp-poses.mjs` | Suporte ao Chromium deste ambiente e ao parâmetro da prévia na folha de poses. |
| `entregas/ff-019/validar.py` e `montar.py` | Capturas comparáveis dos ataques e das fases, falhas simuladas de WebGL e medição do renderizador. |

O modelo usa o atlas fechado, o atlas aberto e a peça de braço superior já aprovados. As duas camadas Codixel continuam no shader. Os trechos complementares dos golpes são determinísticos e têm antecipação, aviso, pico no quadro da luta, sustentação e dissipação. Os ataques seguem com os avisos e acertos definidos na luta original.

| Nome mostrado no jogo | Desenho |
|---|---|
| Rain Check | Guarded Tower |
| Fed & Fortunate | Coins Pile |
| Head in the Clouds | Steam |
| Golden Hour | Heavy Timer |
| Wet | Water Drop |
