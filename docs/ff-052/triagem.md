# FF-052 · Triagem das fontes

O CSV conserva as 1.069 chaves da lista original. Em Chromium, o inventário foi cruzado com Art.imgs e Art.spec. Foram comparados largura, altura e SHA-256 dos pixels RGBA decodificados, inclusive os das imagens embutidas. As dimensões do CSV são as da coleta antes de substituir as fatias do palácio. Uma captura de vários recortes não prova que o arquivo seja uma animação.

| Grupo | Chaves | Tratamento |
|---|---:|---|
| Concluído | 8 | Duas cortes e suas reservas, quatro partes do palácio |
| Reservar para Gemini | 262 | Quadros, atlas e possíveis spritesheets por metadados, categoria ou nome. Confirmar casos ambíguos antes de editar |
| Verificar recortes | 20 | Vários retângulos observados. Separar recortes de terreno de folhas de sprites |
| Duplicata | 13 | Reutilizar resultado da matriz respeitando os nomes originais |
| Comparar matriz 2× | 34 | Nome correspondente e dimensões duplas. Verificar desenho antes de substituir |
| Testar reexportação | 166 | Dimensão grande ou nome de alta resolução. Não aprovar só pelo tamanho |
| Retrato | 178 | Agrupar fontes compatíveis, manter expressões e identidade |
| Avaliar detalhe | 388 | Verificar escala real, paleta e necessidade de novo desenho |

Há 1.052 conteúdos distintos. Das 17 repetições, quatro estão em grupos reservados. As 566 imagens nas duas últimas linhas são candidatas à avaliação manual, não uma contagem confirmada de redesenhos. Dimensões e cores não identificam desenhos deformados ou um original de maior qualidade fora da lista.

## Fachadas

O controle da FF-052 usa a revisão de main 5e1a1cf como base. Em Myriadd a v193 repetia pixels 3×. Foram recuperadas as fontes anteriores à redução da FF-048, reunidas em 2304 × 2200, tratadas com uma paleta comum pelo Codixel e cortadas novamente em 2×. A remontagem foi comparada pixel a pixel. Veja a câmera adicional do portão em [antes](antes/palacio-garden.png) e [depois](depois/palacio-garden.png).

As duas cortes usam a composição da referência de estilo FF-052. Cada fachada foi centralizada e espelhada pelo eixo do portão, com paleta própria. Conferência de simetria e alfa no PNG e captura no Chromium em [Éhrein](depois/eh.png) e [Gileád](depois/gh.png). A arte não foi publicada.
