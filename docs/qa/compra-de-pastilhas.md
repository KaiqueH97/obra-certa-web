# Compra de pastilhas

## Alteração

Revestimento → Pastilhas agora permite margem de perda ajustável (10% como sugestão inicial), cobertura por caixa e preço por caixa ou por m². A compra considera caixas inteiras quando a cobertura é informada. Sem cobertura por caixa, o custo por m² continua sendo uma estimativa por área; preço por caixa exige a cobertura.

Um campo opcional recebe a cobertura útil da placa/tela completa em m², conforme o fabricante. A quantidade de placas é arredondada para cima sobre a área com perdas e não representa o conteúdo das caixas compradas. Não se usam as dimensões de cada pastilha pequena nem se deduz a cobertura a partir delas. Argamassa e rejunte não estão incluídos.

Fórmulas:

- Área estimada = soma das áreas × (1 + perda / 100).
- Placas estimadas = teto(área estimada / cobertura por placa).
- Caixas compradas = teto(área estimada / cobertura por caixa).
- Área comprada = caixas × cobertura por caixa.
- Custo = caixas × preço por caixa, ou área comprada × preço por m².

O salvamento mantém o nome Pastilhas e registra área, perda e coberturas junto à quantidade. Não exige alteração no Supabase. Cerâmicas mantêm seus campos próprios de dimensões de peças.

## Verificação manual

1. Selecione Revestimento → Pastilhas; informe 3 × 4 m, perda de 10%, cobertura por placa de 0,09 m² e cobertura por caixa de 1,5 m².
2. Escolha preço por caixa e informe R$ 100. Espere 13,20 m², 147 placas/telas estimadas, 9 caixas, 13,50 m² comprados e R$ 900.
3. Troque para preço por m²: o preço deve ficar vazio. Informe R$ 100 e confira custo de R$ 1.350.
4. Edite a perda para zero. O resultado deve desaparecer até recalcular; confira 12 m², 134 placas e 8 caixas.
5. Apague as duas coberturas: por m² deve calcular somente área/custo, sem inventar caixas ou placas. Por caixa deve pedir cobertura.
6. Tente cobertura zero, negativa ou texto com unidades. Deve exibir erro. Volte a valores válidos e salve em uma obra; confira custo e premissas.
7. Troque para Cerâmica/Azulejo: campos de placa desaparecem, cobertura e preço são limpos, dimensões de peças reaparecem. Volte para Pastilhas e confira campos limpos.
8. Repita em inglês, no celular, com texto ampliado e modo escuro. Confira rótulos, mensagens e navegação pelo teclado. A moeda permanece BRL.

Os números acima são exemplos aritméticos, não especificações de um produto. Use a embalagem do material efetivamente escolhido.

## Referência

O [catálogo técnico Atlas, linha Podium](https://api.aecweb.com.br/cls/catalogos/2702/24644/linha-podium.pdf) distingue área por placa, placas por caixa e área por caixa. O app solicita as coberturas do produto, sem adotar valores fixos do catálogo.
