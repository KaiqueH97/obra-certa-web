# Validação das confirmações do caixa

Criar um lançamento agora exige retorno completo, ID numérico positivo e seguro,
vínculo com a obra, data válida e correspondência com tipo, valor, descrição e
profissional enviados. Recebimentos sem profissional exigem funcionario_id nulo.
A projeção da gravação inclui projeto_id e tem tipo separado da listagem, pois
não retorna a relação funcionarios. Excluir exige o ID selecionado.

Resposta incompatível não limpa o formulário, não anuncia sucesso e não dispara
releitura dos totais. A tela exige recarga antes de novo envio: a operação pode
já ter ocorrido no banco. A verificação não substitui RLS.

## Verificação manual

1. Em uma obra de teste, registre recebimento de 20,50 e confira a confirmação,
   limpeza do formulário e atualização do total em reais.
2. Registre pagamento a um profissional de teste. Confira nome, valor e saldo.
3. Exclua um lançamento de teste pela confirmação e confira os totais.
4. Troque português/inglês com um rascunho preenchido e durante uma gravação lenta;
   confira a preservação dos dados e os avisos no idioma atual.
5. Em caso de resultado incerto, recarregue e confira a lista antes de tentar
   novamente. Não altere dados reais para simular respostas inconsistentes.

## Testes locais

`npm run test:cash` verifica retorno completo, data válida (inclusive ano
bissexto) e divergências nos campos enviados, incluindo profissional de pagamento.
`npm run test:deletions` verifica preservação do rascunho, bloqueio de repetição,
ausência de sucesso/releitura indevida e tradução do aviso. Também mantém os fluxos
válidos de recebimento, pagamento e exclusão. As APIs são simuladas.

Não há SQL nem conversão de moeda nesta etapa. A criação de materiais pela
calculadora e a geração de tipos do schema continuam pendentes.
