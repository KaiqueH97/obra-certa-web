# Compra de pisos e revestimentos cerâmicos

## Escopo

Piso → Porcelanato/Cerâmica e Revestimento → Cerâmica/Azulejo usam margem
configurável de 0 a 100% (sugestão inicial: 10%). Dimensões em cm são opcionais
e estimam peças necessárias, sem representar o conteúdo das caixas.

Cobertura por caixa usa m² da embalagem. Quando preenchida, arredonda a compra
para caixas inteiras. Preço por m² multiplica a área comprada; preço por caixa
multiplica o número de caixas e exige cobertura. Sem cobertura, preço por m²
continua usando a área com perda. Trocar a unidade do preço limpa o valor para
não reinterpretar preço por m² como preço por caixa.

Não inclui argamassa, rejunte ou um plano de cortes. Pastilhas, mantas, pisos
líquidos e outros sistemas continuam com estimativa por área e aviso explícito.
Trocar material/superfície limpa configurações específicas e preço. Mudar idioma
preserva os dados. Outras famílias mantêm suas regras de área anteriores.

Não exige migração: ao salvar, quantidade registra área com perda, peças quando
informadas e caixas/área comprada quando informadas; preço_total registra o custo
de compra. Registros anteriores não são recalculados.

## Validação manual

- Piso / Porcelanato, 3 × 4 m, margem 10%, caixa de 2 m²: necessidade 13,20 m²,
  compra de 7 caixas / 14 m². Preço de R$ 10/m²: R$ 140.
- Trocar para preço por caixa: valor deve ficar vazio. Informar R$ 100: R$ 700.
- Margem 0%: 6 caixas. Margem 12,5%: necessidade 13,50 m², 7 caixas.
- Repetir com Revestimento / Cerâmica/Azulejo.
- Cobertura zero/negativa/texto: bloquear. Preço por caixa sem cobertura: bloquear.
- Editar margem ou cobertura após calcular: resultado anterior deve desaparecer.
- Trocar para Epóxi: remover campos de peças/caixas e mostrar aviso de área.
  Voltar para cerâmica: dados específicos devem estar limpos, margem em 10%.
- Alternar PT/EN: traduzir opções, mensagens e resultado, preservando entradas.
- Salvar em uma obra de teste: conferir caixas, área comprada e custo na lista.
- Conferir em 320 px, texto ampliado, modo escuro e navegação por teclado.

## Testes automatizados

`npm run test:calculator` cobre fórmulas, entradas inválidas, limites, arredondamento
perto de múltiplos exatos, custo por unidade, salvamento, troca de material e idioma.
