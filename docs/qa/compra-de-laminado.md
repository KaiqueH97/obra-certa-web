# Compra de piso laminado

## Escopo e cálculo

Piso → Laminado passa de uma área com 10% fixos para perda ajustável entre 0 e 100%, cobertura opcional por caixa e preço por caixa ou por m². O valor inicial de 10% é uma sugestão que deve ser ajustada ao produto, planta e sentido de instalação.

- Área estimada = soma das áreas × (1 + perda / 100).
- Caixas = arredondamento para cima de área estimada ÷ cobertura por caixa.
- Área comprada = caixas × cobertura por caixa.
- Custo por caixa = caixas × preço; custo por m² = área comprada × preço.

Sem cobertura de embalagem, não se calcula quantidade de caixas e o preço por m² considera apenas a área estimada. Preço por caixa exige cobertura. A cobertura não é arredondada antes do cálculo; a área apresentada usa duas casas decimais.

Não se estima quantidade de réguas a partir das dimensões. Manta, rodapés, perfis, adesivos e mão de obra são custos separados. Vinílico e outros materiais mantêm suas regras atuais.

O salvamento registra área, perda e cobertura no campo de quantidade existente. Não requer SQL.

## Teste manual

1. Selecione Piso → Laminado e informe área de 3 × 4 m, perda de 7%, cobertura por caixa de 2,5 m² e preço por caixa de R$ 100.
2. Confira 12,84 m² estimados, 6 caixas, 15 m² comprados e R$ 600. Os números são exemplos aritméticos, não uma recomendação universal de perda.
3. Troque para preço por m². O preço deve ficar vazio. Informe R$ 100 e confira R$ 1.500, pois o custo usa a área comprada.
4. Edite a perda para zero: o resultado anterior deve desaparecer. Recalcule e confira 12 m² estimados e 5 caixas de 2,5 m².
5. Apague a cobertura: por m² deve calcular somente área/custo, sem caixas. Por caixa deve pedir cobertura.
6. Tente perda negativa, acima de 100%, cobertura zero e texto com unidades: deve exibir erro sem permitir salvar resultado inválido.
7. Salve um cálculo válido em uma obra e confira nome Laminado, custo, caixas, área comprada, perda e cobertura.
8. Troque para Vinílico e depois volte: cobertura e preço devem estar limpos. Em Cerâmica, confira que os campos de dimensões de peças continuam disponíveis.
9. Repita em inglês, com teclado, tela mobile, texto ampliado e modo escuro. Confira rótulos e ajuda; a moeda permanece BRL.

## Referências

O [manual de instalação Durafloor](https://durafloor-prd-images-bucket.s3.amazonaws.com/2024/01/Durafloor-Manual-de-Instalacao-Laminado-2023-atualizado.pdf) relaciona as perdas ao sentido de instalação e à planta. A [página do produto na Casa Dexco](https://www.casadexco.com.br/piso-laminado-nature-freijo-puro-durafloor-0-7x18-7x134cm-158594) exemplifica compra mínima por caixa com cobertura em m². O app solicita os dados do produto escolhido, sem fixar a cobertura desses exemplos.
