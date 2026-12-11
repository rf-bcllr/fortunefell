# Guardiões em 3D com camada Codixel

Este guia registra como o Nwyasách virou um modelo 3D na v161, e como repetir o mesmo processo com a Caryaxis e a Jörmadhra. Foi escrito para quem vai continuar o trabalho, pessoa ou agente (Codex).

A referência pronta é `myriadd/ff160/nwyasach3d.js`. Para cada guardião novo, copie esse arquivo e troque só as partes marcadas como "por guardião" na seção 9.

## 1. A ideia em uma frase

Os guardiões continuam sendo desenhados pela luta 2D (`guardians/guardians.js`). Só o **corpo** é trocado por um modelo 3D simples, que carrega a **própria arte 2D projetada de frente** nas peças. O modelo é renderizado no tamanho exato do pixel do jogo e passa por duas camadas do **Codixel** na placa de vídeo, para voltar a ser pixel art.

O que isso dá: volume, luz e movimento de articulação (braços, placas, inclinação), sem redesenhar a arte e sem mexer na lógica da luta.

## 2. Regras que não mudam

- Nada é esticado. O modelo usa 1 unidade = 1 pixel do jogo, e a imagem final é desenhada em coordenadas inteiras.
- A arte nova só entra no jogo depois que o autor aprova uma prévia.
- Peças que a arte 2D não mostra (o braço de cima, escondido sob as ombreiras, por exemplo) são geradas no **Nano Banana**, pelo Chrome do autor. Use prompt preciso, com medidas em pixels do jogo (seção 6). Arquivo baixado só entra no projeto com a permissão do autor e depois de revisado.
- Publicar só com OK explícito do autor, a cada vez.
- A lógica da luta (dano, alvos, ataques, colisão) não é tocada. O 3D só lê o estado do chefe.
- Se o WebGL falhar, o guardião volta ao sprite 2D sozinho.

## 3. Arquitetura (arquivo `ff160/nwyasach3d.js`)

```
guardians.js (luta 2D)            nwyasach3d.js
  FFGuardians.create(e, api) ───► embrulha o chefe do tipo 'e'
  chefe.draw(ctx)            ───► 1. lê o estado do chefe e calcula a pose (step/apply)
                                  2. renderiza o modelo 3D num alvo de render (HalfFloat + profundidade)
                                  3. passe Codixel no shader (paleta + limpeza + contorno)
                                  4. intercepta ctx.drawImage do sprite do corpo e desenha
                                     o canvas WebGL no lugar, alinhado pela base
```

**Gancho.** O arquivo embrulha `window.FFGuardians.create`. Quando o chefe é do tipo certo (`'g'` Caryaxis, `'i'` Jörmadhra, `'e'` Nwyasách), embrulha também o `draw` dele. Durante esse `draw`:

- `ctx.drawImage` é interceptado. Quando a imagem é o sprite do corpo (para o Nwyasách, `/atlas(-open)?.webp`), desenha-se o canvas 3D no lugar.
- Métodos que desenham partes agora feitas em 3D são silenciados só antes do corpo. No Nwyasách é o `chainSegment` das presilhas; as correntes dos ataques continuam 2D.

**Alinhamento.** Com a origem do modelo na base central da arte, a posição do canvas 3D é:

```
x = dx + (largura da arte)/2 − (W−1)/2 − 0,5
y = dy + (altura da arte) − (H − BASE)
```

Aqui `dx`, `dy` são os argumentos originais do `drawImage` do sprite. Assim, qualquer deslocamento que o jogo aplica (tremor, `strain`) continua valendo.

**Câmera.** Perspectiva com FOV 16°, de frente, à distância `(H/2)/tan(8°)`. Nessa distância, o plano z = 0 fica com exatamente 1 unidade = 1 pixel. A perspectiva fraca dá volume sem desalinhar a arte.

**Tempo.** A pose avança por `chefe.tick` (60 por segundo), nunca pelo relógio. Se o jogo pausa, o guardião pausa junto. Com o mesmo tick, a imagem anterior é reaproveitada.

## 4. Montar o modelo a partir da arte

1. **Origem e unidades.** Origem no centro da base da arte. `x = artX − largura/2`, `y = altura − artY`.
2. **Peças.** Use geometria simples, nas proporções da arte:
   - `ExtrudeGeometry` para placas e tronco;
   - `LatheGeometry` para saias e bases;
   - `Cylinder` e `Sphere` para membros e juntas;
   - `Box` para mãos e dedos.

   Cada articulação é um `Group` pai (ombro → braço → cotovelo → antebraço → mão).
3. **Pose de descanso = pose da arte.** Ponha o modelo exatamente na pose desenhada antes de projetar.
4. **Projeção da arte.** Com o modelo em descanso e `updateMatrixWorld(true)`, percorra as malhas. Cada vértice recebe `uv = ((x + largura/2)/largura, y/altura)`, na posição de mundo do descanso. Depois disso a textura acompanha a peça quando ela gira.
5. **Material da arte:**

   ```js
   new MeshLambertMaterial({ map, emissiveMap: map, emissive: (0.42, 0.42, 0.46), alphaTest: 0.5 })
   ```

   - O `alphaTest` recorta cada peça pela silhueta do próprio desenho, então nada do volume 3D vaza para fora. Era isso que fazia a "sombra escura" em volta nas primeiras versões.
   - O emissivo mantém o desenho legível sob a luz 3D.
   - Use a textura crua da arte, com transparência. Não dilate as bordas.
6. **Estados alternativos da arte** (como `atlas-open`, o peito vazio) viram um segundo material, projetado igual, na peça que fica por baixo. Por exemplo, as placas do peito recolhem e revelam o tronco com `atlas-open`.
7. **Luz:**
   - Hemisférica 1.1 (`0x9aaaff` / `0x2a1f36`);
   - lua direcional 2.4 vinda de cima à esquerda, com sombra 512×512;
   - contraluz quente 1.2;
   - luz pontual do núcleo, ligada só quando faz sentido.

## 5. As duas camadas Codixel (shader, sem ler pixels de volta)

**Por que no shader.** A primeira versão lia os pixels da placa de vídeo (`readRenderTargetPixels`) e rodava o `P.cleanup` em JavaScript. Custava ~21 ms por quadro, mais que o quadro inteiro. No shader cai para ~1,5 ms, com o jogo a 60 fps. Não volte para a leitura na CPU.

**Paleta.** Na carga, `P.quantize` (Codixel) tira 24 cores das imagens da arte (fechada e aberta, empilhadas), mais os roxos do brilho. Uma tabela de 32×32×32 (5 bits por canal) guarda a cor de paleta mais próxima. Ela vira uma `DataTexture` de 1024×32. O shader converte a cor linear para sRGB, arredonda e consulta a tabela.

**Camada 1: limpeza** (igual ao `P.cleanup`):

- um pixel sem nenhum vizinho em 4 direções some;
- um pixel cuja cor não se repete em nenhum dos 8 vizinhos adota a cor da maioria dos vizinhos, se a diferença de cor for ≤ 60.

**Camada 2: contorno de emenda.**

- O alvo de render tem `DepthTexture`. Onde um pixel de **braço** fica mais de 6 unidades à frente de um vizinho, ele vira a cor mais escura da paleta. É o mesmo traço que o desenhista usa para separar volumes, e disfarça as emendas entre peças.
- Só as peças móveis recebem contorno. Elas são marcadas com `opacity 0.9` e `blending: NoBlending`, e o shader reconhece o alfa 0.9. Sem o `NoBlending`, o three força alfa 1 em material opaco.
- Não aplique o contorno no corpo todo: ele cria linhas que a arte não tem (na cintura, por exemplo).
- Não use `P.selout` nem um contorno externo: a arte já tem o dela, e ele engrossava a silhueta.

## 6. Peças que a arte não mostra (Nano Banana)

Quando uma pose revela uma parte escondida na arte, gere essa peça sozinha. No Nwyasách foi o braço de cima: sem ele, o antebraço ficava solto no ar durante o golpe.

1. No Gemini (Chrome do autor), anexe a arte ampliada 4× (`*-4x.png`, sem filtro) como referência.
2. Peça **um objeto só**, centrado, reto, de frente, em fundo magenta liso `#FF00FF`. Dê a forma em pixels do jogo e diga o que **não** desenhar. O prompt que funcionou:

   > Square 1:1 image, solid flat magenta #FF00FF background. ONLY ONE object, centered: the UPPER ARM of this same guardian, perfectly STRAIGHT and VERTICAL (not bent), seen from the front, from just under the shoulder pauldron down to and including the round elbow cop at the bottom. Shape: an armoured tube about 3 times taller than wide (top a bit wider than bottom), made of 3 overlapping horizontal indigo plate bands with thin gold trim, then the round domed elbow cop (gold rim, small gold boss) at the bottom. The object fills about 80% of the image height. No pauldron, no forearm, no hand, no chain, no other parts, no text. Same pixel-art style, palette, dark violet outline and upper-left light as the reference.

   O primeiro pedido, com duas peças e medidas exatas, voltou como uma folha cheia de peças. Pedir uma peça por vez funciona melhor.
3. Reduza **no navegador**, antes de baixar:
   - recorte pela caixa do que não é magenta;
   - tire a média de cada bloco até a altura alvo em pixels do jogo (o braço ficou com 24×52);
   - bloco com mais magenta que cor vira transparente.

   Baixe só o PNG pequeno, com a permissão do autor.
4. Revise o arquivo (formato, tamanho, aparência a 8×). Salve como `ff160/<guardiao>-<peca>.png`.
5. No modelo, a peça usa material próprio, projetado de frente **no espaço local do membro**: `uv = ((x + L/2)/L, 1 + y/A)`. Assim ela gira com o braço. A tabela de paleta do Codixel encaixa as cores dela nas da arte.

## 7. Ligar a pose ao estado da luta

Cada quadro, `step()` lê o chefe e escolhe uma **pose alvo**:

```
{ up[2], sw[2], pitch, tilt, crouch, lean, glow }
```

`up` é o ângulo do braço a partir de pendurado; `sw` é o giro do antebraço (0 = para cima, π = para baixo).

- Quando a chave `fase|modo|efeito` muda, a pose atual vira o ponto de partida. A nova é misturada em `blend` quadros, o que dá transições suaves sem máquina de estados complicada.
- Respostas curtas (impacto) usam `blend` de 4–8 quadros; voltas pesadas, 20–30.
- Eventos (punhos no chão) chamam efeitos que a luta 2D já tem: `chefe.impact(x, y)` e `chefe.burst(x, y, n, cores)`. Não invente tremor de câmera: a luta já faz o dela.

Tabela usada no Nwyasách:

| Estado da luta | Pose |
|---|---|
| `warning` de `fall`/`fury`/`pull` | preparo: mãos sobem acima da cabeça, tronco para trás, brilho sobe |
| `attack` de `fall`/`fury` | golpe: braços varrem por fora e os punhos cravam no chão em 7 quadros; segura até o fim do ataque |
| `attack` de `pull` | duas pancadas, nos quadros 48 e 72 (os mesmos dos impactos da luta) |
| `warning`/`attack` de `sweep` | o braço do lado da onda desce rente ao chão |
| `portals`/`hands` | braços erguidos, brilho alto |
| fase 1 (fenda) | inclina para o lado da puxada, com força proporcional a `exert` |
| fase 2 | placas recolhem (24 quadros) e mostram o peito vazio; poeira roxa entra no buraco |
| `flash > 0` | a armadura pisca (emissivo) |
| `wait` | volta pesada ao descanso (30 quadros) |

## 8. Como testar

Ferramentas em `tools/guardioes-3d/`, com Node 22 e Chrome headless (CDP):

- `cdp-luta.mjs <saída> <porta> <tag> [LxA]` abre o jogo, vai ao capítulo do guardião e passa pelos ataques, fotografando avisos e golpes. Depois força as fases 1 e 2 (`openFissure()`, `breakPlate()`). No fim, lista os erros do console.
- `cdp-poses.mjs <saída> <porta> <tag>` monta um chefe de mentira, com só os campos que o módulo lê, e salva o canvas do modelo a 3× em cada pose. É o melhor jeito de achar recortes.

Desempenho: com o jogo na frente, meça o intervalo entre quadros (`requestAnimationFrame`, 240 quadros) e o tempo do `draw` do chefe. Na v161 deu 17,0 ms de quadro médio e 1,9 ms de `draw` (com as duas camadas). Uma aba em segundo plano não roda `requestAnimationFrame`.

Checklist antes de mostrar ao autor:

- capturas lado a lado com o sprite 2D original, na mesma pose (tamanho e posição precisam bater);
- todas as fases e todos os ataques;
- zero erros no console;
- 60 fps;
- `?sem3d=1` volta ao 2D.

## 9. O que muda para cada guardião

Copie `nwyasach3d.js` para `<guardiao>3d.js` e troque:

1. `e.kind === 'e'` pelo tipo do guardião.
2. A expressão `ART`: quais imagens são o corpo e serão substituídas.
3. `W`, `H`, `BASE`: o tamanho do canvas, para caber o guardião e a maior pose.
4. As peças do modelo e a pose de descanso, tiradas da arte montada (`guardioes-arte-original/montados/*-montado.png`).
5. As imagens projetadas e as da paleta.
6. A tabela de estados → poses (seção 7), lida da função do guardião em `guardians.js`.
7. Os métodos 2D silenciados durante o `draw`, se o 3D assumir alguma parte.

### Caryaxis (`'g'`, `caryaxis()` em `guardians.js`, linha ~331)

- Imagens: `base`, `crown`, `past`, `past-front`, `present`, `present-side`, `future`, `future-front`, `cary-cap`, `cary-plinth`, `cary-cradle`, `glass-empty`, `cary-sands`, `cary-fill`, `cary-stream`, `cary-broken`, `atlas-time-stop`.
- Já é um conjunto de peças (três cariátides do tempo, base, coroa, ampulheta). A ampulheta já usa Three.js no jogo.
- Bom candidato a 3D: as estátuas giram levemente, respiram e se erguem antes da areia cair. O estado `cary-broken` vira peças que caem com física simples.
- Cuidado: a parede lilás atrás é terreno, não fundo. O guardião precisa de contraste próprio (luz de contorno).

### Jörmadhra (`'i'`, `jormadhra()` em `guardians.js`, linha ~657)

- Imagens: `hydra`, `hydra-motion`, as cinco máscaras (`dwynara`, `dvernara`, `aelvara`, `fiadhra`, `morghara`), `jor-neck`, `mask-fx`, `jor-bolts`.
- Pescoços como cadeia de segmentos (curva com ossos). As máscaras ficam com opacidade 1: elas apareciam semitransparentes no desenho montado.
- Ataque `lunge`: o pescoço estica na direção do alvo. Rotação de máscaras a cada `rotate`.
- Peças que a arte não mostra (a parte de trás dos pescoços, as juntas) saem do Nano Banana, como na seção 6.
