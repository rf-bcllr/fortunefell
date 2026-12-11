# Tempestade na arena de Nwyasách

Abra a v161 com `?previa=nwyasach3d-v2` e escolha **Guardião de Éhrein · Nwyasách** em **Capítulos**. Acrescente `&sem3d=1` para ver a mesma arena com o sprite 2D.

| Alvenaria inteira | Após romper as duas presilhas |
|---|---|
| [Abrir captura](capturas/arena/01-inteira.jpg) | [Abrir captura](capturas/arena/02-ruptura.jpg) |

[Aviso no chão](capturas/arena/03-aviso.jpg) · [Impacto](capturas/arena/04-impacto.jpg) · [Impacto em 2D](capturas/arena/impacto-2d.jpg) · [Dois Stormspawn](capturas/arena/05-stormspawn.jpg)

- A segunda presilha abre a lateral direita da abóbada. O vão permanece se as presilhas se refizerem e reinicia a cada tentativa.
- A chuva marca o trecho exposto. O raio fixa a posição no chão por 54 passos e cai entre os golpes. A fase da fenda libera impactos fora da puxada.
- Arena, Charnecas e Clareira usam o mesmo sorteio. Um raio que não acerta Idhrí e atinge chão livre tem **30% de chance** de gerar um Stormspawn, até **dois ativos**. O limite afeta o surgimento. Raios continuam ameaçando Idhrí quando já há dois.
- A colisão do piso e das plataformas é a da v161. Depois da vitória, os inimigos e projéteis gerados pela tempestade da arena são retirados.

O módulo de alvenaria foi criado para Fortune Fell em duas versões completas, usando o Santuário de Éhrein da v161 como referência visual. O atlas transparente mede 672×426, com dois quadros de 336×426 que avançam sob o piso. O raio e o aviso reutilizam a arte das Charnecas.

Validação no Chromium em 1600×900, com o modelo 3D e com o sprite 2D. O teste usa a sequência original das presilhas e verifica a janela do primeiro raio, dano, esquiva, piso livre, limite, passagem de fase, reinício e sorteio nas duas áreas externas.

## Eclipse e acabamento das emendas

O eclipse acompanha a força horizontal aplicada a Idhrí na última fase e volta ao centro quando ela cessa. As linhas de atração seguem a mesma direção.

A base da abóbada se sobrepõe ao piso. A limpeza da borda com Codixel preserva o desenho dos blocos e a poeira de ruptura sai dos pontos quebrados. No Guardião 3D, as sombras de contato das placas usam tons da paleta original conforme a profundidade.

[Antes e depois da arena e o eclipse nos dois sentidos](capturas/gravidade/arena-e-eclipse.jpg) · [Juntas dos braços nas poses de mãos e puxão](capturas/gravidade/articulacoes.png)

Em 1600×900, os testes cobrem os dois sentidos do puxão, repouso, pausa, dano e a tempestade com os dois renderizadores. A comparação das articulações usa as mesmas poses 3D antes e depois, em renderização por software.
