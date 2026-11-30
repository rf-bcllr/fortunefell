# Balões de diálogo e algodão-nuvem na v118

O diálogo em mapa usa a posição em tela de quem fala. O tarô traz o retrato inteiro e uma legenda com o nome. Há três contornos de balão, para fala normal, surpresa e grito. Os dois últimos já aparecem no anúncio da queda da ponte. Quando a pergunta termina, as opções entram em sequência abaixo dela, com destaque na carta selecionada. Falas sem personagem visível usam um encaixe sem cauda. A narração de cutscene mantém o layout cinematográfico.

Nos Terraços, o campo deriva de um shader GLSL em uma faixa de 400 × 135 pixels, calculada com uma passagem WebGL e composta sobre o mundo. A camada usa quatro alturas de nuvens, com folhas fixadas às cristas e balanço próprio. A composição fica à frente da rocha, da água e do jogador. O efeito é inicializado ao entrar no mapa, reaproveita o resultado entre atualizações e congela com a preferência de movimento reduzido.

## Verificação

- Chromium em 1280 × 720 e 390 × 844. Conferidos os três contornos, o encaixe sobre o Conselheiro, o retorno à narração, o movimento reduzido e a navegação por setas, confirmação e clique em uma lista com cinco respostas.
- Shader com câmera fixa. Comparado um segundo de movimento a um quadro repetido. O teste encontrou 3.987 pixels alterados e igualdade no quadro repetido. A parte superior do cenário permaneceu transparente.
- A medição em Chromium com SwiftShader teve mediana semelhante com a camada ligada e desligada, perto de 300 ms por quadro, e picos maiores com a camada ativa. O teste usou renderização por software. O custo em GPU de um aparelho típico ainda precisa de medição.

Capturas no diretório ao lado. As falas das capturas foram acionadas pelo teste para apresentar os estados visuais.
