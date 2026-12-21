# Contrapiso e reboco por espessura

Atualização de 21/12/2026: Projetado e Argamassa Polimérica passaram a exigir
fornecimento explícito, conforme [revisão de argamassas](argamassas-genericas.md).
A opção Cimento agora aparece e é salva como Mistura para contrapiso.

## Escopo

Nos modos por volume ou consumo por espessura, contrapiso e reboco exigem
espessura em centímetros. Todas as áreas somadas usam essa mesma espessura: para camadas diferentes, fazer cálculos
separados. Margem de perda ajustável de 0 a 100%, padrão 0%.

- Volume com perda = área × (espessura em cm / 100) × (1 + perda / 100).
- Argamassa niveladora, Argamassa Autonivelante (contrapiso), Monocapa e Gesso
  (reboco): consumo em kg/m²/cm e peso do saco obrigatórios.
- Massa estimada = área × espessura em cm × consumo × (1 + perda / 100).
- Compra = arredondar massa / peso do saco para cima, corrigindo ruído binário.
- Custo para esses produtos = sacos inteiros × preço por saco.
- Misturas tradicionais, concreto usinado e Projetado no modo volume:
  volume da camada e preço por m³ da mistura completa. Não
  estima traço nem separa cimento, areia, água ou outros insumos. Em especial,
  a opção Cimento não significa volume ou sacos de cimento puro.

Consumo e limites de aplicação são específicos do produto. Se a ficha expressa
consumo por mm, multiplicar o coeficiente por 10 antes de usar kg/m²/cm.
Consumo por demão não serve como consumo por cm. Nenhum coeficiente técnico
é presumido pelo aplicativo. Projetado agora permite escolher mistura por volume ou produto industrializado.
Argamassa Polimérica usa consumo/rendimento e embalagem do produto, sem
conversão genérica de volume em massa.

Volume é exibido e salvo com três casas decimais; massa com duas. Volumes
menores que 0,001 m³ são recusados para não mostrar zero. Preço vazio mantém
custo zero. Trocar material/superfície limpa espessura, consumo, embalagem e
preço; mudar idioma preserva entradas. Editar campos invalida o resultado.

Sem migração SQL: quantidade salva inclui área, espessura, perda, volume e,
quando aplicável, consumo, sacos e peso comprado. Cálculos antigos permanecem.

## Teste manual

1. Contrapiso / Concreto Usinado: 4 × 5 m, 5 cm, perda 0, R$ 100/m³:
   1,000 m³, custo R$ 100. Com perda de 12,5%: 1,125 m³, R$ 112,50.
2. Contrapiso / Argamassa niveladora: 4 × 5 m, 1,5 cm, consumo 17 kg/m²/cm,
   saco de 20 kg, perda 0, R$ 30/saco: 510 kg estimados, 26 sacos,
   compra 520 kg, custo R$ 780. Estes são dados fictícios de teste.
3. No exemplo anterior, perda 10%: 561 kg, 29 sacos, compra 580 kg, R$ 870.
4. Repetir com Reboco / Monocapa ou Gesso usando os dados da ficha do produto.
5. Reboco / Tradicional: 1 × 1 m, 0,1 cm: 0,001 m³. Não deve mostrar sacos.
6. Espessura vazia/zero/negativa/texto, consumo inválido e saco zero bloqueiam.
7. Trocar material limpa campos; editar após calcular remove resultado anterior.
8. PT/EN, teclado, mobile 320 px, texto ampliado e temas claro/escuro.
9. Salvar na obra de teste: conferir premissas e custo de compra nos materiais.

## Automação

`npm run test:calculator` verifica fórmulas, unidades, precisão, margem,
arredondamento, entradas inválidas, tradução, invalidação e salvamento.
