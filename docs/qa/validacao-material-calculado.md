# Validação do salvamento pela calculadora

Salvar Material na Obra agora solicita a projeção completa do material e valida
ID, obra, nome, quantidade e preço antes de anunciar sucesso e limpar o cálculo.
O validador de formato é compartilhado com a lista de materiais; nome, quantidade
e preço também precisam corresponder ao envio. Custo zero continua permitido.

Resposta incompleta ou incompatível preserva a estimativa e exige recarga antes
de novo envio. A gravação pode já ter ocorrido no servidor: confira a lista de
materiais da obra antes de tentar novamente. Essa verificação não substitui RLS.

## Verificação manual

1. Calcule um material, selecione uma obra de teste e salve. Confira uma única
   notificação de sucesso e a limpeza da estimativa após confirmação.
2. Abra os materiais dessa obra e confira nome, quantidade, preço e total.
3. Repita sem informar preço: custo zero deve ser aceito.
4. Confira o fluxo em inglês, preservando BRL e os textos cadastrados em português.
5. Com rede lenta, tente repetir o clique. O envio deve continuar bloqueado.
6. Se aparecer resultado incerto, recarregue e confira a obra antes de repetir.
   Não altere dados reais para simular retornos inválidos.

## Testes locais

`npm run test:calculator` cobre retorno somente com ID, campos inválidos, outra
obra, quantidade/preço divergentes, preservação da estimativa e bloqueio de
reenvio. Também verifica confirmação válida com preço e com custo zero, além
dos cálculos e da busca de obras já cobertos. As APIs são simuladas.

Não há SQL nesta etapa. Geração dos tipos do schema e verificações manuais de
acessibilidade continuam pendentes.
