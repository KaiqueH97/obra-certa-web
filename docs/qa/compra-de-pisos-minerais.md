# Piso cimentício e pedras naturais

## Escopo

Piso → Cimentício e Pedras Naturais exigem modalidade de fornecimento e permitem perda de 0 a 100%, inicial zero. Não se presume mais 10% fixos.

| Modalidade | Quantidade | Preço |
| --- | --- | --- |
| Peça/placa avulsa | Teto da área com perda dividida pela cobertura de uma peça | Por peça |
| Embalagem fechada | Teto da área com perda dividida pela cobertura de uma caixa/pallet | Por embalagem |
| Por m² | Área × (1 + perda/100), sem arredondamento de peças | Por m² |
| Moldado no local, apenas Cimentício | Área × espessura em cm / 100 × (1 + perda/100) | Por m³ da mistura completa |

Para peças/embalagens, a área para compra é quantidade inteira × cobertura. Informe cobertura do fornecedor; para peças retangulares pode ser calculada como comprimento × largura em metros. Pedras irregulares exigem rendimento do fornecedor. O app não otimiza cortes de chapas, não presume juntas e não converte peso em área.

Para piso moldado, a espessura deve ser uniforme e definida no projeto. O resultado não é volume de cimento puro e não fornece traço, água ou sacos. Produtos industrializados vendidos em sacos precisam de consumo específico para orçamento; o modo moldado aqui é uma estimativa geométrica de mistura completa. Não calcula estrutura ou base do piso.

Assentamento, base, rejunte, proteção e mão de obra são separados. Cada cálculo usa um tamanho/material; para padrões compostos ou espessuras diferentes, separar os cálculos.

O salvamento conserva premissas de fornecimento, cobertura ou espessura e perda. Piso moldado é salvo como “Mistura para piso cimentício moldado”. Não requer SQL. Textos em PT/EN e moeda BRL.

## Teste manual

1. Cimentício → Peça/placa avulsa: 3 × 4 m, cobertura de 0,36 m², perda de 10% e R$ 50 por peça. Espere 37 peças, 13,32 m² para compra e R$ 1.850.
2. Troque para embalagem: resultado, preço e configurações devem ser limpos. Com cobertura de 2,5 m², perda de 10% e R$ 100, espere 6 embalagens, 15 m² e R$ 600.
3. Troque para m²: sem cobertura, área de 12 m² com perda de 10% e preço de R$ 100 gera 13,20 m² e R$ 1.320, sem inventar caixas.
4. Cimentício moldado: mesma área, espessura de 5 cm, perda de 10% e preço de R$ 400/m³ gera 0,660 m³ e R$ 264. São exemplos aritméticos, não recomendações de espessura ou traço.
5. Pedras Naturais deve oferecer peças, embalagens e m², sem opção moldada. Confira salvamento de nome, quantidade, preço e cobertura na obra.
6. Tente formato vazio, cobertura zero, espessura inválida e perda acima de 100%. Não deve gerar resultado. Editar campos invalida o resultado; trocar material/formato limpa configurações e preço.
7. Confira inglês, teclado, celular, modo escuro e texto ampliado. Confirme principalmente a diferença entre preço por peça, embalagem, m² e m³.

## Referência

[Castelatto — orientações e dúvidas de assentamento](https://castelatto.com.br/sobre-a-castelatto/faq/) destaca planejamento, paginação e dados do produto. A modalidade de peças usa cobertura informada pelo fornecedor; não adota dimensões ou perdas universais.
