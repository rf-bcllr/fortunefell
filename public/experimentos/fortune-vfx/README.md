# Fortune Fell · Estudo de efeitos

Rode `python -m http.server 3200` nesta pasta e abra `http://localhost:3200`. Selecione Água, Fogo ou Magia e use **Ativar efeito** para comparar com a mesma captura sem a camada do estudo. O efeito respeita a preferência de movimento reduzido do navegador.

Uma única operação de desenho WebGL empilha a captura pixelada do contexto do jogo e o efeito procedural em 400 × 225. A água desloca texels da reflexão presente na captura com máscara da piscina, acrescentando anéis de chuva. O fogo usa um contorno oscilante em três tons junto às fontes quentes. A areia rosa usa uma curva polar em espiral e grãos com semente determinística. Os resultados são amostrados em coordenadas inteiras e ampliados com nearest.

O teste mantém as cenas estáticas para avaliar o efeito e a linguagem visual. A reflexão de Idhrí em movimento pertence à revisão Canvas 2D da demo. Uma integração WebGL teria que medir a transferência de uma faixa dinâmica do Canvas, ou reutilizar somente a textura do sprite e os dados de pose, evitando ler a tela de volta. Compare no mesmo hardware o custo de CPU, de GPU e de transferência, e teste água, magia e fogo juntos antes de substituir qualquer efeito aprovado.

- Anéis procedurais e técnicas de amostragem local consultadas em [GLSL Studies](https://github.com/gokayfem/glsl-studies/blob/f3d2025/liquids/lib/14_rain_rings_on_a_pond.glsl).
- Separação entre textura refletida e superfície consultada em [threejs-water](https://github.com/jeantimex/threejs-water). O estudo 2D implementa sua própria máscara, sem o simulador 3D.
- Tempo determinístico, camadas, curvas e estilo pixel consultados na [VFX.LAB](https://github.com/spellbound-labs/vfx.lab).
- O endereço do [post de dextune](https://x.com/dextune/status/2127228625493602521) retornou 403 neste ambiente.

O código dos efeitos e a composição foram escritos para este experimento. As capturas vêm de Fortune Fell e Three.js acompanha o projeto sob a licença em `vendor/LICENSE`. `verify.py` roda em Chromium e salva as capturas e os intervalos de apresentação. As métricas de SwiftShader caracterizam esta prova isolada e não medem o custo de integração com o jogo.
