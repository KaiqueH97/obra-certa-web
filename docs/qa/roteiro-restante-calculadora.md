# Roteiro restante da calculadora

Atualizado em 23/12/2026, após validar a regressão da calculadora no navegador.

## Quantas etapas faltam?

Para concluir a revisão dos materiais atualmente oferecidos, o planejamento é de **1 etapa em fechamento: validação final e manutenção**. Essa etapa pode gerar mais de um commit se os testes revelarem falhas. O escopo pode mudar conforme formatos de venda e regras de produtos forem confirmados.

| Etapa | Escopo ainda pendente | Situação atual e resultado esperado |
| --- | --- | --- |
| 1 | Validação final e manutenção | Suíte Chromium adicionada para epóxi e reboco: cálculo/salvamento simulado, PT/EN, BRL, teclado, viewport móvel, texto ampliado, temas e axe-core. Pendem zoom real, celular físico, leitor de tela, Supabase de homologação e conferência manual das demais modalidades; ver `calculadora-no-navegador.md`. |

## Já cobertos nesta sequência

Reboco projetado (mistura ou produto), argamassa polimérica de reboco (produto), identificação explícita de misturas para contrapiso/reboco, resina e endurecedor A+B para piso epóxi (kits em kg), cimentício e pedras naturais (peças, embalagens ou m²; volume de mistura para cimentício moldado), vinílico e emborrachado (caixas ou manta por metro linear), cerâmicas, pastilhas, laminado, tinta, espessura de contrapiso/reboco (com sacos para os produtos já especificados), blocos/tijolos, impermeabilizantes, telhas, forros, concreto para lajes, massas/texturas e chapas de drywall/cimentícias para paredes.

“Coberto” significa uma estimativa com as premissas documentadas, não dimensionamento integral de um sistema construtivo. Por exemplo, chapas não incluem a estrutura da parede e concreto da laje não inclui aço ou formas. Esses complementos são novas funcionalidades, fora desta contagem. Para pisos flexíveis, compra em rolos fechados, mínimos de venda, placas avulsas e borracha moldada no local também ficam fora das modalidades implementadas.

## Validação da etapa de argamassas

Os testes automatizados de cálculo e interação fazem parte desta entrega. A conferência manual no navegador está descrita em `argamassas-genericas.md` e não deve ser marcada como concluída antes da execução. Novas falhas encontradas durante testes podem gerar correções adicionais.
