# Estimativa e compra de tinta

## Regras

A superfície Pintura exige rendimento em m² e volume em litros da mesma
embalagem, conforme ficha técnica. Não inclui água de diluição. O material
selecionado não define coeficientes fixos: o usuário informa o produto utilizado.

- Acabado: embalagens teóricas = área / rendimento acabado. Não multiplica demãos.
- Por demão: embalagens teóricas = área × demãos / rendimento por demão.
- Litros estimados = embalagens teóricas × volume da embalagem.
- Compra = arredondar embalagens teóricas para cima, corrigindo ruído binário.
- Custo = embalagens inteiras × preço por embalagem; preço vazio mantém custo zero.

Sem margem adicional automática. Não otimiza combinações de tamanhos de lata.
Preparação, fundo e acabamento são lançamentos separados. O rendimento varia
com o produto, superfície e aplicação. Estimativas abaixo de 0,01 L ou acima
dos limites numéricos são recusadas para não apresentar zero ou infinito.

Rendimento acabado é o padrão. Alterar os campos invalida o resultado;
trocar material/superfície limpa a configuração e o preço. Trocar idioma preserva
os dados. Não exige SQL: quantidade salva registra litros estimados, embalagens,
volume comprado, área e premissas de rendimento. Registros anteriores permanecem.

## Teste manual

1. Pintura / Tinta Acrílica; área 5 × 10 m; rendimento acabado 40 m²;
   embalagem 3,6 L; preço R$ 100: 4,50 L estimados, 2 embalagens, compra 7,20 L,
   custo R$ 200.
2. Mudar para rendimento por demão, informar 3 demãos: 13,50 L estimados,
   4 embalagens, compra 14,40 L, custo R$ 400.
3. Voltar para acabado: campo demãos desaparece, cálculo volta a 2 embalagens.
4. Rendimento vazio/zero/negativo/texto e demãos fracionárias: bloquear cálculo.
5. Editar dados depois de calcular: remover o resultado anterior.
6. Alternar PT/EN: traduzir campos, erros e resultado sem perder entradas.
7. Salvar em obra de teste: conferir quantidade, premissas e custo nos materiais.
8. Trocar material: campos específicos e preço devem ficar vazios.
9. Conferir teclado, mobile 320 px, texto ampliado e temas claro/escuro.

## Automação

`npm run test:calculator` cobre fórmulas, limites, embalagens inteiras,
preço, validação, alternância de rendimento, idioma, invalidação e salvamento.
