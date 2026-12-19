# ff-044 — Repintar os cômodos inteiros em pincel, sem buracos (Rafa, 19/12/2026)

Prioridade: logo depois de fechar ff-042; antes de ff-043 (santuários).
Base: `claude/hibrido-pincel` (a9abe3d ou mais novo). Branch: `codex-a/ff-044`.
Referência obrigatória: `guia-direcao-A/Três salas do palácio em guache.png` (e o README da pasta).

## O erro a corrigir
- `hib/mapas/chancery_room.png`, `royal_kitchen.png`, `royal_bed.png`, `irlyn_room.png` (e confira `workshop`, `vault`, `oracle_tower`) estão com **buracos transparentes** onde ficavam mesa, estantes, fogão, cama etc. Ninguém pediu isso: esses cômodos foram pintados inteiros, com os móveis juntos. Os buracos aparecem no jogo.
- O traço continua o da v190 (ornamento fino, contorno, detalhe de pixel). Não é pincel.

## O que fazer
1. Repintar cada cômodo **inteiro, num quadro só, com os móveis pintados juntos**, no traço do guia "Três salas do palácio": guache, manchas grandes, pinceladas visíveis, luz quente, sem contorno escuro, sem aspecto de pixel ampliado.
2. Mesma câmera, mesmo enquadramento, mesmos móveis nos mesmos lugares e tamanhos, mesmas portas e janelas da v190. Só o estilo muda.
3. **Nenhum buraco.** Móvel parado fica pintado no cenário. Só vira peça separada o que se move ou muda de estado no jogo (porta que abre, baú que abre, item que some). Fogo e água: lareira/fogão desenhados normalmente; só a chama em si fica de fora (é VFX).
4. Não use as peças de `hib/moveis/` como fonte; elas saíram dos recortes errados.

## Critério de pronto
- Lado a lado com o "Três salas do palácio": mesma família de traço, cor e valor.
- Alfa 100% opaco dentro da sala (nenhum pixel transparente no miolo).
- Nitidez 1:1 sem borrão; sem franja.
- Prints de cada cômodo no jogo.

Não mexa em código nem no manifesto: eu desligo o desenho dos móveis separados quando o cômodo pintado estiver ativo.
