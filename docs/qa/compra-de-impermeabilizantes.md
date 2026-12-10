# Compra de impermeabilizantes

## Escopo

Impermeabilização → Manta Asfáltica usa cobertura útil por rolo em m².
Manta Líquida, Argamassa Polimérica e Emulsão Asfáltica usam consumo total
em kg/m² ou L/m² e conteúdo da embalagem na mesma unidade.

Não há coeficiente técnico presumido. O usuário informa a especificação para a
aplicação desejada. O consumo total deve contemplar todas as demãos; não é
rendimento em m²/embalagem e não é consumo de uma única demão. Para kits,
o conteúdo deve corresponder ao produto completo referido pelo consumo.

A cobertura útil da manta já deve descontar sobreposições e recortes previstos.
Não usar área bruta do rolo. Nenhum percentual universal de sobreposição é
aplicado: depende do produto e da disposição das faixas.

Referências de fabricante:
- [Viaplus 1000](https://www.viapol.com.br/produtos/viaplus-1000/): consumo conforme aplicação.
- [Torodin](https://www.viapol.com.br/produtos/torodin/): consumo considera sobreposições e perdas.

## Fórmulas

Margem adicional de 0 a 100%, padrão 0%; substitui os antigos 10% automáticos.
Não repetir perdas já incluídas na cobertura/consumo.

- Manta: área com margem = área × (1 + perda / 100).
- Rolos = teto(área com margem / cobertura útil por rolo).
- Cobertura útil comprada = rolos × cobertura útil por rolo; não é área bruta.
- Produto aplicado: quantidade = área × consumo total × (1 + perda / 100).
- Embalagens = teto(quantidade / conteúdo da embalagem).
- Compra = embalagens × conteúdo; custo = embalagens/rolos inteiros × preço por embalagem/rolo.

O arredondamento remove apenas ruído binário perto de inteiros. Não converte
kg em litros nem combina tamanhos de embalagem. Preço vazio produz custo zero.
Quantidades abaixo de 0,01 ou fora dos limites numéricos são recusadas.

As áreas devem incluir rodapés/subidas, informados nas medições. Primer, telas,
reforços, colagem, proteção mecânica e outros componentes não estão incluídos.
Trocar unidade limpa consumo, conteúdo e preço. Trocar material/superfície limpa
a configuração. Trocar idioma mantém os dados; editar invalida a estimativa.

Sem SQL: salva quantidade, compra e premissas no campo textual existente e custo
em preco_total. Não altera registros anteriores nem o cálculo de pintura.

## Teste manual

Dados abaixo são exemplos aritméticos, não recomendações de aplicação.

1. Argamassa Polimérica, 3 × 4 m, consumo total 3 kg/m², embalagem 18 kg,
   perda 0, R$ 100/embalagem: 36 kg, 2 embalagens, R$ 200.
2. Perda 10%: 39,60 kg, 3 embalagens, compra 54 kg, R$ 300.
3. Manta Líquida, unidade L, consumo total 0,5 L/m², embalagem 5 L:
   6 L, 2 embalagens, compra 10 L. Trocar kg/L limpa valores e preço.
4. Manta Asfáltica, 12 m², cobertura útil de 8 m²/rolo, perda 0,
   R$ 100/rolo: 2 rolos, cobertura útil comprada 16 m², R$ 200.
5. Valores vazios, zero, negativos ou texto inválido bloqueiam o cálculo.
6. Editar margem invalida o resultado; trocar material limpa campos.
7. Alternar PT/EN, salvar em obra de teste e conferir compra, premissas e custo.
8. Conferir teclado, mobile 320 px, letras ampliadas e temas claro/escuro.

## Automação

`npm run test:calculator` verifica consumo total, unidades, cobertura útil,
embalagens inteiras, limites, troca de unidade/material, tradução e salvamento.
