# Compra de massas e texturas

## Escopo

Na superfície Revestimento, Massa Corrida, Textura tradicional, Textura Projetada e Monocapa passam a estimar peso e compra por embalagem. Cerâmica/Azulejo mantém seu cálculo próprio; Pastilhas continua no cálculo de área.

Não há coeficientes universais predefinidos. Copie os dados da ficha do produto para o acabamento escolhido:

- Consumo total: área × kg/m², incluindo todas as demãos.
- Rendimento acabado: área ÷ m²/embalagem × peso da embalagem. Não multiplicar novamente pelas demãos.
- Consumo por espessura: área × espessura total em cm × kg/m²/cm.

A margem adicional de 0 a 100% é aplicada uma vez ao peso. A compra é arredondada para embalagens inteiras; o custo em BRL é calculado pelo preço de cada embalagem. O peso informado é o líquido do produto comprado, sem água de mistura. Não se presume equivalência entre kg e litros. Selador, fundo e mão de obra devem ser orçados separadamente.

As premissas são salvas no campo de quantidade existente; não exige migração SQL. O cálculo não verifica limites de espessura, compatibilidade ou condições de aplicação de cada fabricante.

## Teste manual

1. Em Revestimento → Massa Corrida, informe área de 3 × 4 m, consumo total de 2 kg/m², embalagem de 20 kg e preço de R$ 80. Espere 24 kg, duas embalagens, 40 kg comprados e R$ 160.
2. Acrescente 10% de perda. O resultado anterior deve desaparecer; recalcule e confira 26,40 kg e as mesmas duas embalagens.
3. Troque para rendimento acabado: o coeficiente deve ficar vazio. Informe 15 m²/embalagem e perda zero. Espere 16 kg e uma embalagem de 20 kg.
4. Em Monocapa, escolha consumo por espessura: 18 kg/m²/cm, espessura de 1,5 cm, embalagem de 30 kg, área de 12 m², perda zero e preço de R$ 80. Espere 324 kg, 11 embalagens, 330 kg comprados e R$ 880. Valores são exemplos aritméticos, não uma especificação de aplicação.
5. Deixe coeficiente, embalagem ou espessura obrigatória vazios; tente zero, negativo e perda acima de 100%. Nenhum resultado deve ser gerado.
6. Troque material e confira a limpeza dos dados e preço. Escolha Cerâmica/Azulejo e confira seus campos próprios.
7. Alterne para inglês: confira campos, resultados e erros, mantendo BRL. Salve em uma obra e confira nome, custo e premissas na lista de materiais.
8. Confira navegação pelo teclado, texto ampliado, modo escuro e tela mobile. Os campos devem ter rótulos e permanecer legíveis.

## Referências do modelo de consumo

- [Suvinil Massa Corrida](https://loja.suvinil.com.br/produto/suvinil-massa-corrida): exemplo de rendimento acabado e embalagens em kg.
- [Monocapa base Quartzolit](https://www.quartzolit.weber/fachadas-convencionais-com-textura-acrilica-ou-mineral/monocapa-base-quartzolit): exemplo de consumo por área e espessura.

Os valores específicos desses produtos não são usados como padrão no aplicativo.
