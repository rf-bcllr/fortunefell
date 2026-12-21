# Caderno de teste sobre a v194

A pausa abre o Códice e o Bestiário. Use esquerda e direita para trocar de livro, cima e baixo para virar as páginas e Esc para fechar. O livro também aceita clique e toque.

Há 66 verbetes de mundo, quatro receitas da cozinha e 17 fichas de adversários. As fontes são a Bíblia v1.4, capítulos públicos 1–4, e os dados da demo. Os Arquivos de Gileád oferecem uma coleção de consulta sobre as outras ilhas. O aviso é agrupado nessa visita. O jogo salva uma citação adicional por verbete no idioma em que foi ouvida. A identificação usa nomes, títulos e expressões da fala. O jogador pode ouvir informações que não correspondem a esses termos. Derrotas comuns anteriores à instalação não têm histórico por espécie.

## Verificação em Chromium

Na raiz do checkout, execute `python -m http.server 8895 --bind 127.0.0.1`. Com Node, Playwright e /usr/bin/chromium disponíveis, em outro terminal rode os scripts a partir de docs/v195. Para preservar as capturas versionadas, copie os arquivos .cjs e cameras194.json para uma pasta temporária e execute lá.

- `node topics.cjs` percorre 16 interações de cinco NPCs e detecta falas encadeadas.
- `node real.cjs` usa as duas primeiras conversas da criança na praça de Iomadh, com avanço por Enter e avisos reais.
- `node journal.cjs` simula combate e falas de teste em Éhrein, incluindo repetição e atualização.
- `node archives.cjs` testa os Arquivos, quebra de estátua e leitura do salvamento após recarregar.
- `node all194.cjs` compara dimensões e coordenadas de câmera nos 29 mapas com cameras194.json. A conferência é de renderização e não percorre todas as missões.

A luz usa sombras de contato em cantos e sob objetos, névoa entre planos e contribuição das luminárias. As cartas substituem as rodas de serviços, preservando as escolhas narrativas comuns.
