# Protótipo híbrido: cenários em pincel, personagens em pixel art

Direção validada pelo autor em 18/12/2026:
- **Em pincel (guache):** cenários, props, objetos, cutscenes e retratos.
- **Em pixel art bem animada:** jogador, NPCs e inimigos.
- **Guardiões:** ficam como estão por enquanto.

O plano completo está em `PLANO-PINCEL-JOGO-TODO.md`. As tarefas de código do Codex estão em `TAREFAS-CODEX.md`.

## Rodar

```bash
cd entregas/hibrido-pincel/prototipo
python3 -m http.server 8795
```

Abra `http://localhost:8795/jogo.html`. Os controles de teste:
- **M** abre o menu de mapas por reino.
- **V** alterna entre o fundo pintado e o original.
- `?original` na URL desliga o pincel.
- No console, `window.__ff` expõe `G`, `LEVELS`, `warp`, `Art` e `near`.

## Como o pincel entra no jogo

- **`hibrido.js`** cria `window.HIB`. Hoje as listas `FILES`, `MIDS`, `OVERS`, `NEARS`, mapas e sprites estão escritas à mão.
  - `HIB.map(id)`: o mapa inteiro repintado, em `hib/mapas/<id>.png`, a 2x do tamanho lógico (16 px por tile vira 32). Quando existe, o jogo não desenha as camadas de pixel do chão.
  - `HIB.drawMid`: ruas de fundo monocromáticas, em paralaxe e presas ao chão.
  - `HIB.drawOver`: peças maiores por cima do mapa, como os castelos ampliados.
  - `HIB.drawNear`: primeiro plano pintado em faixa contínua.
  - `HIB.sprite('portao_<mapa>')`: o portão de autorização como peça separada, desenhado só enquanto `solid()`.
  - `HIB.sprite('fachada_myriadd')`: a fachada do palácio nos jardins.
- **`jogo-v190.js`** é a v190 com ganchos `window.HIB?.…`. Procure `HIB` no arquivo.

## Mapas já pintados

- **Completos:** `gh`, `eh`.
- **Mapa inteiro, ainda sem primeiro plano pintado:** `garden`, `castle`.

## Ferramentas (`ferramentas/`)

Python 3 com Pillow e numpy:

| Arquivo | O que faz |
|---|---|
| `corta_mapa.py` | Corta o mapa-fonte em pedaços para repintar. |
| `junta_mapa.py` | Junta os pedaços medindo o encaixe com o original. |
| `tira_portao.py` | Recorta o portão cozido no mapa como sprite. |
| `junta_fachada.py` | Junta peças repintadas de uma arte grande. |
| `baixa.py` / `encadeia.py` | Montam faixas contínuas de primeiro plano. |
| `ruas.py` | Monta as ruas de fundo. |
