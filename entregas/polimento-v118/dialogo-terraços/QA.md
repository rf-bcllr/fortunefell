# Balões de diálogo e algodão-nuvem na v118

O balão de pergaminho acompanha a posição de quem fala. O retrato aparece inteiro dentro do tarô, com o nome na base. Surpresa e grito têm silhuetas próprias. Os dois estados já aparecem no anúncio da queda da ponte. Nas escolhas, a pergunta fica sobre as cartas, que entram em sequência. Mouse, teclado e controle compartilham o estado de seleção. A carta selecionada muda de cor e avança alguns pixels. Falas sem personagem visível usam um encaixe sem cauda. A narração de cutscene mantém o layout cinematográfico.

O arquivo `dialogue-tarot.png` foi gerado para este projeto. A moldura foi recortada e exportada em RGBA a 192 × 288. Os retratos existentes são encaixados em tempo de execução pela área que contém pixels visíveis. Texto e seleções ficam no HTML.

O algodão-nuvem usa GLSL em uma passagem WebGL de 400 × 132 pixels. A camada é composta após as plataformas e Idhrí, a uma cota baixa em coordenadas do mapa. As cristas ondulam e têm pequenas folhas fixas à sua superfície. A faixa é inicializada apenas quando aparece nos Terraços, reaproveita o quadro entre atualizações e congela com a preferência de movimento reduzido.

## Verificação

- Chromium em 1280 × 720 e 390 × 844. Conferidos os três estados de fala, o encaixe sobre o Conselheiro, o retorno à narração, o movimento reduzido e a seleção por setas, confirmação e clique em uma lista com cinco respostas.
- O teste de câmera deslocou o enquadramento em 20 pixels e encontrou os mesmos pixels da camada nas mesmas coordenadas do mundo. Um segundo de animação alterou 6.367 pixels com a câmera fixa. No enquadramento alto, o campo ficou abaixo da área visível.
- Os testes com SwiftShader mostraram picos no tempo de quadro com a camada ativa. O teste usou renderização por software. O custo em GPU de um aparelho típico ainda precisa de medição.
- A URL de instalação da skill Game HUD do Tieline retornou HTTP 403. Foram usadas as skills Game UI/UX, Create Game Assets e Create Game VFX.

As capturas ao lado registram os estados no jogo. As falas de exemplo foram acionadas pelo teste.
