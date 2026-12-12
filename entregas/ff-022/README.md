# Preceitos nas ressonâncias

Para gerar o jogo com os textos canônicos a partir da v167, na raiz do repositório execute:

    python entregas/ff-022/preceitos.py /tmp/ff-preceitos
    python -m http.server 8767 --bind 127.0.0.1 --directory /tmp/ff-preceitos

Abra /myriadd/jogo.html. Em outro terminal, rode `python entregas/ff-022/testar.py` com Playwright e Chromium. As capturas registram as duas cenas em PT e EN. A prova usa a camada cinematográfica. O canvas de reserva divide a frase pelo menor comprimento máximo das duas linhas. O tempo de exibição após a transição inicial passou de 212 a 418 quadros para acomodar os textos completos.

Incorporar o resultado na próxima distribuição. A v167 de referência fica intacta para FF-021.
