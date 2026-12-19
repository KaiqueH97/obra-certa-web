# Compra de vinílico e emborrachado

## Escopo

Piso → Vinílico e Emborrachado exigem um formato de compra: réguas/placas por caixa ou manta por metro linear. Não existe mais acréscimo fixo de 10% para esses materiais.

### Caixas

Informe a cobertura da caixa em m² e a perda de 0 a 100% (inicial zero, ajustar conforme paginação). Compra = teto(área × (1 + perda/100) ÷ cobertura). O preço é por caixa e o custo usa caixas inteiras. A cobertura é obrigatória.

### Manta por metro linear

Cada área deve ser um retângulo completo, sem descontar obstáculos ou aberturas internos. Comprimento acompanha as faixas; largura atravessa as faixas. A orientação é a informada pelo usuário, sem rotação automática ou reutilização de retalhos entre áreas.

Informe largura comprada, largura útil (após refiles/sobreposições definidos no plano de instalação) e sobra total nas duas pontas de cada faixa, em cm. A largura útil deve ser positiva e não exceder a comprada. A sobra exige um número explícito de 0 a 1000 cm; esse teto é operacional, não recomendação técnica.

Para cada retângulo:

- Faixas = teto(largura da área ÷ largura útil da manta).
- Comprimento por faixa = comprimento da área + sobra total em cm / 100, arredondado para cima ao centímetro.
- Metragem linear = soma de faixas × comprimento por faixa.
- Área comprada = metragem linear × largura comprada.
- Custo = metragem linear × preço por metro linear da manta na largura comprada.

A margem percentual das caixas não é aplicada às mantas. O resultado mostra as faixas de cada retângulo. Confirmar plano de cortes, estampas, sentido, emendas e disponibilidade dos comprimentos com instalador/fornecedor. Não dimensiona rolos fechados, mínimos de venda ou incrementos maiores que 1 cm. Um produto vendido apenas em rolos fechados requer orçamento específico.

Não inclui adesivos, preparação da base, solda, rodapés ou mão de obra. Placas avulsas e borracha moldada no local não são formatos contemplados. O cálculo se aplica aos produtos vendidos nas duas modalidades indicadas.

## Teste manual

1. Vinílico, caixa: área de 3 × 4 m, cobertura de 2,5 m², perda de 10% e preço de R$ 100. Confira 6 caixas, 15 m² comprados e R$ 600.
2. Troque para manta: resultado, configurações e preço devem ser limpos. Use área de 3 × 5 m, largura comprada/útil de 2 m, sobra total de 10 cm e preço de R$ 100 por metro linear. Confira 3 faixas de 3,10 m, total de 9,30 m lineares, 18,60 m² e R$ 930.
3. Com área de 3 × 4 m e sobra zero, largura útil 2 m gera 2 faixas e 6 m lineares. Reduzir a largura útil para 1,90 m gera 3 faixas e 9 m lineares. A área sozinha não basta para dimensionar a compra.
4. Inverta para comprimento 4 m e largura 3 m, largura útil 2 m: espere 2 faixas de 4 m. Confirme orientação real antes de escolher medidas.
5. Adicione duas áreas de 3 × 1 m, largura útil 2 m e sobra zero: espere uma faixa para cada área, 6 m lineares no total, sem reaproveitar a sobra lateral.
6. Tente formato vazio, cobertura zero, largura útil maior que a comprada, sobra vazia/negativa e preço inválido. O resultado deve ser bloqueado.
7. Repita em Emborrachado. Alterar material ou formato limpa os campos e o preço; editar medida invalida resultado. Salve e confira custo, formato e premissas na obra.
8. Confira inglês, teclado, celular, zoom, texto ampliado e modo escuro. BRL permanece como moeda. Não há migração SQL.

## Referências

- [Tarkett: formatos e paginação](https://tarkett.com.br/blog/paginacao-de-piso/).
- [Tarkett: instalação de manta vinílica](https://tarkett.com.br/blog/dicas-de-reforma-como-realizar-a-instalacao-da-manta-vinilica/).

As referências fundamentam a distinção de formatos e a necessidade do plano de instalação. Nenhuma largura ou perda específica de fabricante é fixada no aplicativo.
