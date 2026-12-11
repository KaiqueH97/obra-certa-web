# Concreto para lajes

## Escopo

As opções de Laje deixam de retornar área + 10% como quantidade de material.
O resultado agora é exclusivamente uma estimativa de concreto em m³:

- Laje Maciça: área × espessura uniforme em cm / 100.
- Concreto armado, Lajota cerâmica, Pré-moldada (treliçada), EPS (Isopor):
  área × consumo de concreto in loco por m² especificado no projeto/fornecedor.
- O consumo pode ser informado em m³/m² ou L/m²; litros são divididos por 1.000.
- Margem adicional entre 0 e 100%, padrão 0%, aplicada ao volume.
- Custo = volume com margem × preço do concreto por m³; preço vazio mantém zero.

Não há coeficiente, espessura, resistência ou traço presumidos. A opção genérica
Concreto armado exige consumo de projeto; apenas Laje Maciça usa espessura.
Em lajes com vazios, a altura total ou somente a capa não substituem o consumo
de concreto. Referência de fabricante para consumo por sistema:
[manual Puma/Armatrel](https://puma.com.br/wp-content/uploads/2022/06/00-Manual-de-fabricacao-1.pdf).

## Limites e apresentação

Não dimensiona a estrutura nem estima EPS, lajotas, vigotas, aço, formas ou
escoramento. Usar dados do projeto estrutural. Medir área líquida, descontando
aberturas; separar trechos com espessuras/consumos diferentes. Vigas e outros
elementos ainda não incluídos precisam de quantitativo separado.
Não repetir perdas já consideradas no consumo.

Volume é exibido com três casas decimais. O custo é calculado antes do arredondamento
de exibição. Volume líquido inferior a 0,001 m³ é recusado para não mostrar zero.
Não aplica mínimo comercial, arredondamento de pedido, frete ou bombeamento.
A estimativa de custo não representa orçamento de fornecimento completo.

Ao salvar, nome será "Concreto para laje — [sistema]", mesmo se o seletor usar
EPS ou Lajota cerâmica. Quantidade registra sistema, área, espessura/consumo,
volume sem perda e margem. Sem migração SQL; registros antigos não são alterados.

Trocar m³/m² por L/m² limpa consumo. Trocar material/superfície reinicia os campos
específicos e preço. Editar invalida o resultado; PT/EN preserva os dados.

## Teste manual

Exemplos aritméticos, não recomendações de projeto:

1. Laje Maciça: 3 × 4 m; espessura 10 cm; margem 0; preço R$ 400/m³:
   volume 1,200 m³, custo R$ 480. Margem 5%: 1,260 m³, R$ 504.
2. EPS (Isopor): mesma área, consumo 0,06 m³/m², margem 0:
   0,720 m³, R$ 288. Trocar para L/m² limpa consumo; informar 60 reproduz o resultado.
3. EPS/Lajota/Treliçada/Concreto armado devem exigir consumo; não exibir campo de espessura.
4. Valor vazio/zero/negativo/texto ou margem fora de 0–100 bloqueiam o cálculo.
5. Editar margem remove o resultado anterior; trocar sistema limpa configuração.
6. Alternar PT/EN: nome do resultado, unidades e erros traduzidos; entradas preservadas.
7. Salvar na obra de teste: verificar nome "Concreto para laje — ...", volume,
   premissas e preço; o volume nunca deve aparecer como quantidade de EPS.
8. Conferir teclado, mobile 320 px, texto ampliado e temas claro/escuro.

## Automação

`npm run test:calculator` cobre volume maciço, quatro sistemas por coeficiente,
conversão L/m³, limites, perda, custo, tradução e salvamento identificado como concreto.
