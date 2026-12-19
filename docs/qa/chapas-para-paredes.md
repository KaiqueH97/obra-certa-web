# Chapas para paredes

## Escopo

Parede → Drywall e Placa Cimentícia passam a calcular somente chapas, considerando lados revestidos, camadas por lado, cobertura de uma chapa e perda. A área de cada parede deve ser informada uma única vez, descontando aberturas. Não somar os dois lados nas medidas e também selecionar dois lados.

Lados, camadas e cobertura são obrigatórios, sem configuração construtiva presumida. A margem inicial é zero e pode ser ajustada de 0 a 100%. Camadas aceitam inteiros de 1 a 10 (limite operacional, não recomendação construtiva).

- Área de chapas = soma das áreas de parede × lados × camadas por lado × (1 + perda / 100).
- Compra = teto(área de chapas ÷ cobertura de uma chapa).
- Área comprada = quantidade comprada × cobertura.
- Custo em BRL = quantidade de chapas inteiras × preço de uma chapa.

Todas as áreas usam a mesma configuração. Para lados com tipos de chapa, tamanhos ou camadas diferentes, fazer cálculos separados de um lado. A estimativa por área não otimiza recortes nem define paginação. O projeto e a ficha técnica devem definir tipo de chapa, espessura e número de camadas. Perfis, parafusos, fitas, massas, isolamento, impermeabilização e mão de obra não estão incluídos.

O material é salvo como “Chapas para parede — Drywall” ou “Chapas para parede — Placa Cimentícia”, com as premissas no campo de quantidade existente. Não requer migração SQL. Forros e alvenaria mantêm seus cálculos próprios.

## Roteiro manual

1. Selecione Parede → Drywall. Informe 3 × 4 m, dois lados, uma camada por lado, cobertura de 2,88 m² por chapa e preço de R$ 50.
2. Confira 9 chapas, área de parede de 12 m², área de chapas de 24 m², compra de 25,92 m² e custo de R$ 450.
3. Troque para duas camadas: o resultado anterior deve desaparecer. Adicione perda de 10% e recalcule. Confira 52,80 m² de chapas, compra de 19 chapas e custo de R$ 950.
4. Deixe lados sem seleção; tente camada zero, fracionária e acima de 10, cobertura vazia/zero e perda acima de 100%. Deve mostrar erro e não permitir salvar resultado inválido.
5. Em Placa Cimentícia, use um lado, uma camada, cobertura de 3 m² e a mesma parede: espere 4 chapas. Os valores são exemplos aritméticos, não um projeto de parede.
6. Salve em uma obra e confira nome, quantidade, custo e premissas. Alterar o idioma não deve mudar o cálculo nem o payload.
7. Troque entre Drywall, Placa Cimentícia e Bloco cerâmico: configurações e preço devem ser limpos e os campos específicos devem mudar.
8. Confira inglês, teclado, celular, modo escuro e texto ampliado. A moeda continua BRL.

## Referências

- [Parede simples Placo](https://www.placo.com.br/solucoes/parede-simples): sistema com uma camada de placa em cada lado e componentes adicionais.
- [Parede de chapeamento duplo Knauf](https://knauf.com/pt-BR/s/sistema/parede-chapeamento-duplo-SY-W112_0203): duas camadas por lado.
- [Placa cimentícia Brasilit](https://www.brasilit.com.br/placa-cimenticia): consultar dados e instruções específicos do produto selecionado.
