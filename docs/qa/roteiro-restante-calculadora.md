# Roteiro restante da calculadora

Atualizado em 19/12/2026, após a implementação de resina e endurecedor para piso epóxi.

## Quantas etapas faltam?

Para concluir a revisão dos materiais atualmente oferecidos, o planejamento é de **2 etapas restantes: 1 de cálculos e 1 de validação final**. São grupos de trabalho, não dois bugs nem uma promessa de dois commits. O escopo pode mudar conforme formatos de venda e regras de produtos forem confirmados.

| Etapa | Escopo ainda pendente | Situação atual e resultado esperado |
| --- | --- | --- |
| 1 | Rebocos e contrapisos ainda genéricos | Projetado e Argamassa Polimérica continuam apenas com volume; revisar consumo e embalagem por produto. Esclarecer “Cimento” e misturas tradicionais, sem tratar volume da mistura como cimento puro nem presumir traço universal. |
| 2 | Validação final e manutenção | Executar fluxos de cálculo/salvamento e regressão no navegador; conferir PT/EN, BRL, teclado, celular, zoom, texto ampliado, temas e axe-core. Revisar organização dos campos e regras para reduzir duplicação onde necessário. |

## Já cobertos nesta sequência

Resina e endurecedor A+B para piso epóxi (kits em kg), cimentício e pedras naturais (peças, embalagens ou m²; volume de mistura para cimentício moldado), vinílico e emborrachado (caixas ou manta por metro linear), cerâmicas, pastilhas, laminado, tinta, espessura de contrapiso/reboco (com sacos para os produtos já especificados), blocos/tijolos, impermeabilizantes, telhas, forros, concreto para lajes, massas/texturas e chapas de drywall/cimentícias para paredes.

“Coberto” significa uma estimativa com as premissas documentadas, não dimensionamento integral de um sistema construtivo. Por exemplo, chapas não incluem a estrutura da parede e concreto da laje não inclui aço ou formas. Esses complementos são novas funcionalidades, fora desta contagem. Para pisos flexíveis, compra em rolos fechados, mínimos de venda, placas avulsas e borracha moldada no local também ficam fora das modalidades implementadas.

## Validação da etapa de piso epóxi

Os testes automatizados de cálculo e interação fazem parte desta entrega. A conferência manual no navegador está descrita em `compra-de-piso-epoxi.md` e não deve ser marcada como concluída antes da execução. Novas falhas encontradas durante testes podem gerar correções adicionais.
