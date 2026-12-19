# Compra de resina para piso epóxi

## Escopo

Piso → Epóxi (Porcelanato Líquido) deixa de usar área com 10% fixos e exige dados do produto escolhido. Esta etapa estima apenas resina + endurecedor (A+B), comprados como kit completo em kg. A opção Pintura → Tinta Epóxi conserva o cálculo de pintura.

Modalidades:

- Consumo total: área × consumo em kg/m², incluindo todas as camadas do mesmo produto.
- Consumo por espessura: área × consumo em kg/m²/mm × espessura total em **mm** (não cm).

A perda adicional de 0 a 100% é aplicada uma vez. Peso estimado = consumo calculado × (1 + perda/100). Compra = teto(peso estimado ÷ peso do kit A+B). Custo = kits inteiros × preço de um kit completo. O peso comprado é kits × peso do kit. Nenhum consumo, espessura ou tamanho de kit é presumido. O peso estimado mínimo aceito é 0,01 kg para não exibir zero.

Consumo e embalagem devem se referir aos mesmos componentes. Não usar consumo da mistura com areia/cargas com peso de um kit que contém apenas A+B. Não somar areia, água ou solvente ao peso do kit, não converter litros em kg sem densidade e não usar só o peso de A. O aplicativo não define proporção de mistura, espessuras admissíveis ou especificação do sistema.

Primer, cargas, acabamento, preparo da base e mão de obra devem ser orçados separadamente. Para produtos, consumos ou configurações diferentes, fazer cálculos separados. Não representa um orçamento completo do sistema epóxi.

O material salvo se chama “Resina e endurecedor para piso epóxi” e registra área, consumo, espessura quando aplicável, perda, kits e peso comprado. A mudança não altera registros anteriores nem exige SQL.

## Teste manual

1. Piso → Epóxi: selecione consumo por espessura. Informe área de 3 × 4 m, consumo de 1,5 kg/m²/mm, espessura de 2 mm, kit de 10 kg e preço de R$ 300. Espere 36 kg estimados, 4 kits, 40 kg comprados e R$ 1.200.
2. Adicione 10% de perda: o resultado anterior deve desaparecer. Recalcule e confira 39,60 kg e os mesmos 4 kits.
3. Troque para consumo total: consumo e espessura devem ser limpos, com espessura oculta. Informe 3 kg/m², perda zero: espere 36 kg. O peso/preço do kit permanecem porque a unidade de compra não mudou.
4. Tente tipo vazio, consumo zero, espessura vazia, peso do kit zero, perda acima de 100% e preço inválido: deve exibir erro sem resultado salvável.
5. Salve em uma obra e confira nome específico, quantidade, custo e premissas. Trocar de material limpa campos e preço; trocar idioma mantém os dados.
6. Vá a Pintura → Tinta Epóxi e confirme que os campos de rendimento e litros permanecem próprios de pintura.
7. Confira PT/EN, BRL, teclado, celular, modo escuro e texto ampliado.

Os números são exemplos de aritmética, não recomendações de aplicação. Use o consumo A+B e os limites de espessura da ficha do produto para o sistema escolhido.

## Referência

A [ficha Sikafloor-264 da Sika](https://bra.sika.com/pt/construcao/pisos-industriais/revestimento-epoxi/auto-nivelante/sikafloor-264.html) apresenta diferentes sistemas, componentes e consumos. O cálculo não copia esses coeficientes como padrão e não soma os consumos de resina e cargas como se fossem um único kit.
