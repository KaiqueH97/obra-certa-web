# Paredes de blocos e tijolos

## Escopo e fórmula

Parede → Bloco cerâmico, Bloco de concreto, Tijolo ecológico e Tijolinho maciço.
Drywall e Placa Cimentícia permanecem em área, com aviso sobre estimativa.

O usuário informa altura e comprimento reais da face na posição de assentamento
(cm), junta uniforme horizontal/vertical (mm) e perda de 0 a 100% (padrão 0%).
Nenhuma dimensão nem junta é presumida; junta zero precisa ser informada.

- Área modular = (altura / 100 + junta / 1000) × (comprimento / 100 + junta / 1000).
- Unidades = arredondar para cima [área de parede / área modular × (1 + perda / 100)].
- O arredondamento ocorre no total, corrigindo apenas ruído binário perto de inteiros.
- Custo = unidades inteiras × preço de uma peça, não preço de milheiro.

Referência de modulação: [fabricante CONSERV](https://www.conservblocosepavers.com.br/blog/quantos-blocos-por-metro-quadrado).
Face de 39 × 19 cm com junta de 10 mm representa módulo de 40 × 20 cm.
Não há coeficiente fixo de unidades/m² no cálculo privado.

## Limites

Estimativa geométrica para uma camada de peças, com junta igual nas duas direções.
Medidas modulares já incluindo juntas exigem junta zero para não contar novamente.
Sistemas com encaixe devem seguir as medidas e juntas especificadas pelo fabricante.
Não equivale a projeto de paginação/amarração nem dimensionamento estrutural.
Não inclui argamassa, canaletas, meios-blocos ou outras peças especiais.

As áreas informadas devem excluir portas e janelas: o app não desconta aberturas
automaticamente. Para parede dupla, cadastrar cada camada separadamente. A
simulação da página pública permanece ilustrativa, com seu coeficiente anterior.

Quantidade é exibida sem casas decimais. Trocar material/superfície limpa os campos
e preço; editar invalida o resultado; trocar idioma preserva entradas. Ao salvar,
quantidade registra área, face, junta e perda junto às unidades. Não exige SQL e
não recalcula registros antigos.

## Conferência manual

1. Parede / Bloco de concreto, 3 × 4 m; altura da face 19 cm; comprimento 39 cm;
   junta 10 mm; perda 0; preço R$ 2/unidade: 150 unidades, R$ 300.
2. Perda 10%: 165 unidades, R$ 330. Perda 5%: 158 unidades, R$ 316.
3. Face modular 20 × 40 cm, junta 0, perda 0: novamente 150 unidades.
4. Junta vazia deve bloquear; junta 0 deve ser aceita. Dimensões zero, negativas,
   texto com unidade, perda acima de 100 e valores fora dos limites devem bloquear.
5. Editar a junta/perda depois de calcular: resultado anterior desaparece.
6. Trocar para Drywall: remover campos de blocos e exibir estimativa de área.
   Voltar para blocos: dimensões e junta vazias, perda 0, preço vazio.
7. Alternar PT/EN e salvar em obra de teste: conferir unidades, premissas e custo.
8. Conferir teclado, mobile 320 px, texto ampliado e temas claro/escuro.

## Automação

`npm run test:calculator` cobre fórmulas, conversões, limites, arredondamento,
tradução, troca de material, invalidação e salvamento.
