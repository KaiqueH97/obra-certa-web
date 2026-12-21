# Rebocos genéricos e nomes de misturas

## Comportamento

Reboco → Projetado exige escolha entre:

- Produto industrializado: consumo total em kg/m², rendimento acabado em m²/embalagem ou consumo por espessura em kg/m²/cm, peso da embalagem e perda adicional.
- Mistura completa: espessura em cm, perda e preço por m³ da mistura. Não estima cimento puro ou quantidade de sacos.

Reboco → Argamassa Polimérica oferece somente produto industrializado. O nome da família não define um consumo universal ou uma densidade para converter volume em peso. Use a ficha técnica para revestimento, sem importar coeficientes de assentamento ou impermeabilização. A opção homônima de Impermeabilização mantém suas próprias regras.

O cálculo industrializado reutiliza as regras de massas/texturas: soma área, aplica o consumo informado e a perda uma vez, arredonda embalagens para cima e calcula custo por embalagem inteira. Consumo total já inclui as camadas e não multiplica espessura. Para consumo por mm, converter o coeficiente para kg/m²/cm multiplicando por 10. Peso da embalagem é o do produto comprado, sem água de mistura; rendimento e peso devem corresponder à mesma embalagem.

Trocar modo limpa consumo, embalagem, espessura, perda e preço. Trocar material ou superfície também limpa o modo. Os nomes salvos identificam “Argamassa para reboco — Projetado”, “Argamassa para reboco — Argamassa Polimérica” ou “Mistura para reboco projetado”.

A opção interna Cimento de Contrapiso agora aparece como “Mistura para contrapiso” e salva com esse nome. Reboco tradicional salva como “Mistura para reboco tradicional”. Os dois continuam estimando volume de mistura completa, sem traço universal. Concreto Usinado e produtos já calculados por sacos conservam suas regras. Nenhuma migração SQL ou alteração de registros anteriores é necessária.

## Teste manual

1. Reboco → Projetado, área 3 × 4 m: sem escolher fornecimento, calcular deve exibir erro.
2. Escolha mistura completa, espessura 1,5 cm, perda 10% e preço R$ 400/m³: espere 0,198 m³ e R$ 79,20, com nome de mistura projetada.
3. Troque para produto: resultado e preço devem desaparecer. Escolha consumo por espessura, 17 kg/m²/cm, 1,5 cm, embalagem 20 kg, perda zero e preço R$ 50. Espere 306 kg, 16 embalagens, 320 kg comprados e R$ 800. Salve e confira nome, premissas e custo.
4. Em Argamassa Polimérica, confirme que não existe modo por volume. Consumo total 2 kg/m² na mesma área, embalagem 20 kg e perda zero deve gerar 24 kg e 2 embalagens, sem exigir espessura.
5. Teste rendimento acabado: 15 m² por embalagem de 20 kg para 12 m² gera 16 kg estimados e 1 embalagem.
6. Tente valores vazios, zero, negativos e perda acima de 100%; confira erro. Trocar material deve limpar modo, campos e preço.
7. Contrapiso → Mistura para contrapiso: 12 m², espessura 5 cm, perda zero e R$ 400/m³ devem gerar 0,600 m³ e R$ 240. Salvar deve registrar mistura, não cimento puro.
8. Confira PT/EN, BRL, teclado, mobile, texto ampliado e modo escuro. Verifique também os cálculos já existentes de Gesso, Monocapa e Argamassa niveladora.

Os valores são exemplos aritméticos e não recomendações de aplicação. Primer/chapisco, preparação, telas, acabamentos e mão de obra continuam separados.

## Referência

[SikaWall-101 Reboco Pronto](https://bra.sika.com/pt/construcao/building-finishing/reboco/sikawall-101-rebocopronto.html) distingue consumo de revestimento e assentamento e especifica embalagem e espessura. O app não preenche esses dados automaticamente.
