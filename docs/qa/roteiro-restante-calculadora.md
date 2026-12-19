# Roteiro restante da calculadora

Atualizado em 19/12/2026, após a implementação de chapas para paredes.

## Quantas etapas faltam?

Para concluir a revisão dos materiais atualmente oferecidos, o planejamento é de **5 etapas restantes: 4 de cálculos e 1 de validação final**. São grupos de trabalho, não cinco bugs nem uma promessa de cinco commits. O escopo pode mudar conforme formatos de venda e regras de produtos forem confirmados.

| Etapa | Escopo ainda pendente | Situação atual e resultado esperado |
| --- | --- | --- |
| 1 | Piso vinílico e emborrachado | Hoje usam área com 10% fixos. Distinguir réguas/placas de mantas, permitir perda ajustável e calcular compra conforme embalagem ou plano de cortes. Para rolos, área dividida por largura sozinha não garante compra suficiente. |
| 2 | Piso cimentício e pedras naturais | Hoje usam área com 10% fixos. Distinguir peças/placas de aplicações moldadas; usar medidas, cobertura e unidade de venda do produto. Não presumir que todo piso cimentício é vendido em caixas. |
| 3 | Piso epóxi (porcelanato líquido) | Hoje usa área com 10% fixos. Exigir consumo/rendimento específico do sistema e embalagem/kit, conforme espessura e aplicação. Não confundir com tinta epóxi da superfície Pintura. |
| 4 | Rebocos e contrapisos ainda genéricos | Projetado e Argamassa Polimérica continuam apenas com volume; revisar consumo e embalagem por produto. Esclarecer “Cimento” e misturas tradicionais, sem tratar volume da mistura como cimento puro nem presumir traço universal. |
| 5 | Validação final e manutenção | Executar fluxos de cálculo/salvamento e regressão no navegador; conferir PT/EN, BRL, teclado, celular, zoom, texto ampliado, temas e axe-core. Revisar organização dos campos e regras para reduzir duplicação onde necessário. |

## Já cobertos nesta sequência

Cerâmicas, pastilhas, laminado, tinta, espessura de contrapiso/reboco (com sacos para os produtos já especificados), blocos/tijolos, impermeabilizantes, telhas, forros, concreto para lajes, massas/texturas e chapas de drywall/cimentícias para paredes.

“Coberto” significa uma estimativa com as premissas documentadas, não dimensionamento integral de um sistema construtivo. Por exemplo, chapas não incluem a estrutura da parede e concreto da laje não inclui aço ou formas. Esses complementos são novas funcionalidades, fora desta contagem.

## Validação da etapa de chapas

Os testes automatizados de cálculo e interação fazem parte desta entrega. A conferência manual no navegador está descrita em `chapas-para-paredes.md` e não deve ser marcada como concluída antes da execução. Novas falhas encontradas durante testes podem gerar correções adicionais.
