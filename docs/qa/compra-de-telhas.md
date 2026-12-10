# Telhados: área inclinada e compra

## Escopo

As opções de Telhado usam rendimento informado pelo usuário para o produto e a
inclinação escolhidos. Não há dimensões ou coeficientes fixos por tipo de telha.

O tipo de medição é obrigatório:
- Horizontal (planta): área inclinada = área horizontal × sqrt(1 + (inclinação % / 100)²).
- Na superfície inclinada: utiliza diretamente a área informada; não aplica inclinação novamente.

As medições são comprimento e largura de panos retangulares, incluindo beirais.
Todas as áreas somadas devem ter a mesma inclinação. Para panos com inclinações
diferentes, fazer cálculos separados. Formatos triangulares/irregulares não são
resolvidos automaticamente. A inclinação é percentual, não graus.

Referência para cobertura útil/recobrimentos conforme o produto:
[Guia técnico Brasilit](https://www.brasilit.com.br/sites/brasilit.com.br/files/produto/arquivos/Guia%20T%C3%A9cnico%20Brasilit%202025.pdf).
O app não verifica inclinação mínima/máxima permitida: conferir a ficha técnica.

## Compra e custo

- Margem adicional configurável de 0 a 100%, padrão 0%: substitui os antigos 10% automáticos.
- Necessidade = área inclinada × (1 + margem / 100).
- Rendimento: cobertura útil em m²/unidade de compra OU consumo em unidades de compra/m².
- Cobertura útil por unidade = rendimento, ou 1/rendimento no modo consumo.
- Compra = teto(necessidade / cobertura útil por unidade), com correção apenas de ruído binário.
- Unidade de compra: peça (telha/chapa) ou pacote inteiro.
- Custo = unidades inteiras × preço por unidade de compra.

Rendimento deve considerar sobreposições na inclinação especificada. Para pacotes,
usar o rendimento do pacote completo, não da peça. Não repetir perdas já incluídas
no rendimento. Não usar dimensões brutas no lugar de cobertura útil.

É estimativa por área: não define plano de cortes, distribuição/fiadas, estrutura,
fixadores, cumeeiras, rufos ou calhas. Compra não combina modelos/comprimentos de
chapas nem tamanhos de pacote. Preço vazio resulta em custo zero.

Trocar unidade de compra limpa rendimento e preço; trocar tipo de rendimento limpa
o rendimento; trocar tipo de medição limpa inclinação. Trocar material/superfície
reinicia todos os campos específicos e preço. Editar invalida o resultado;
alternar idioma preserva os dados.

Sem migração SQL: quantidade salva inclui área informada, tipo de medição,
inclinação quando aplicável, área inclinada, rendimento, margem, unidades e
cobertura útil comprada. Não recalcula registros antigos.

## Teste manual

Dados abaixo são exemplos aritméticos, não especificações de um produto.

1. Telhado / Telha de Fibrocimento, horizontal 3 × 4 m, inclinação 75%,
   cobertura útil 2 m²/peça, perda 0, R$ 50/peça: área inclinada 15 m²,
   compra 8 peças / 16 m² úteis, custo R$ 400.
2. Margem 10%: necessidade 16,50 m², compra 9 peças / 18 m² úteis, R$ 450.
3. Mudar para medição inclinada: campo inclinação desaparece. Com margem 0,
   necessidade volta a 12 m² e compra 6 peças.
4. Telha cerâmica: medição inclinada 12 m², consumo 16 peças/m², margem 0:
   192 peças. Não arredondar o consumo antes de multiplicar.
5. Shingle: medição inclinada 12 m², pacote com cobertura útil 3 m²:
   4 pacotes. Trocar unidade deve limpar rendimento e preço.
6. Medição não selecionada, inclinação horizontal vazia/negativa/texto, rendimento
   vazio/zero e perda acima de 100 devem bloquear.
7. Editar campos invalida resultado. Trocar material reinicia a configuração.
8. Alternar PT/EN, salvar em obra de teste e conferir premissas e custo.
9. Conferir teclado, mobile 320 px, texto ampliado e temas claro/escuro.

## Automação

`npm run test:calculator` cobre área inclinada, medição direta, cobertura/consumo,
peças/pacotes, arredondamento, limites, tradução, invalidação e salvamento.
