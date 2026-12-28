# Fortune Fell — demo e desenvolvimento

O endereço principal leva a `/jogar`, a última versão da demo de Fortune Fell para quem testa, sem ferramentas de avaliação. `/dev` abre a versão do autor e `/portal` traz os atalhos para jogar e baixar o ZIP. `tools/build_portal.py` gera as três páginas. A fila de desenvolvimento fica no repositório.

## Rodar o portal

Python 3.12 e Node 24, sem dependências adicionais:

```sh
python -m unittest discover -s tests -v
node --check public/app.js
python tools/build_portal.py
python -m http.server 8000 --directory site --bind 0.0.0.0
```

O servidor acima é para desenvolvimento local. Os arquivos gerados ficam em site/ e não são commitados.

## Publicar

1. Envie esta base para a branch main de rf-bcllr/fortunefell.
2. Em **Settings → Pages → Build and deployment**, selecione **GitHub Actions**. Se necessário, habilite Actions nas configurações do repositório.
3. Execute o workflow **Portal e GitHub Pages**, ou faça push em main.
4. Confira o job deploy e a URL retornada pelo ambiente github-pages. A URL esperada, caso o GitHub mantenha o padrão de projeto, é `https://rf-bcllr.github.io/fortunefell/`; ela só é considerada ativa após resposta verificada.

Pull requests executam os testes e disponibilizam o portal como artifact para download. Não recebem uma URL pública de preview. A publicação pública ocorre após integração em main. Não configure aprovação por um segundo usuário se as duas contas Codex usam o mesmo usuário GitHub: elas não são revisores independentes para o GitHub.

## Conteúdo

- data/tasks.json: fila única, responsável, prioridade, estado e evidência.
- data/releases.json: versões jogáveis importadas, em ordem da mais antiga à mais recente; a última é a demo principal.
- public/: somente material aprovado para acesso público, incluindo demos versionadas.
- tools/build_portal.py: valida dados, escapa textos e monta o portal.
- docs/COLABORACAO.md: coordenação das duas contas.
- docs/IMPORTAR_DEMO.md: importação da base original sem refazer o jogo.
- docs/CONTEXTO.md: referências recebidas e incertezas.

O site usa o último registro de `data/releases.json` para selecionar a demo. Alterações feitas numa conta só chegam à outra após commit/push e integração. Nenhum token é incluído no navegador e nenhum backend adicional é necessário.

## Downloads de assets

[Baixar pacote completo](https://github.com/rf-bcllr/fortunefell/raw/refs/heads/entrega-assets/entregas/fortune-fell-todos-assets-e-documentacao.zip) · [Pacote leve](https://github.com/rf-bcllr/fortunefell/raw/refs/heads/entrega-assets/entregas/fortune-fell-assets-e-instrucoes.zip)

As entregas de desenvolvimento ficam no repositório, junto da fila e das evidências de verificação.
