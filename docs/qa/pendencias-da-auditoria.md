# Pendências confirmadas — atualização de 02/12/2026

Revisão direcionada do código atual, após paginação de obras e equipe. Não é
uma nova certificação de segurança nem uma revisão das configurações remotas.

| Prioridade | Evidência | Próxima correção |
| --- | --- | --- |
| Validação manual | Tradução das telas, avisos e PWA implementada. | Executar o [roteiro de idiomas](./idiomas.md) no celular, com leitor de tela e no PWA instalado. |
| Média | Detalhes de obra: campos e botões receberam nomes acessíveis na tradução; ainda há estilos de texto claro que exigem verificação visual. | Revisar associação de labels, nomes de botões, foco e contraste medido em estados normal/desabilitado, nas duas línguas. |
| Baixa | Tipos ainda são escritos manualmente; os fluxos revisados abaixo já validam respostas em execução. | Gerar tipos do schema real e revisar divergências com o banco, preservando as validações em execução. |

RLS, autenticação e gravações têm correções e testes anteriores. Esta revisão não
confirma novas brechas nessas camadas; futuras alterações devem preservar as
políticas e as verificações já implementadas. Os testes locais simulam as APIs;
os roteiros manuais continuam necessários no ambiente conectado ao Supabase.

## Correção desta etapa

A exclusão direta de lançamentos do caixa foi substituída por confirmação local
com valor, efeito sobre o saldo, foco e tradução. Veja o
[roteiro de exclusão do caixa](./exclusao-do-caixa.md). A próxima frente de
performance continua sendo a paginação das abas com totais agregados no banco.

## Seletor de obras da calculadora

Busca no servidor e páginas de 20 obras substituem a leitura integral da lista.
A seleção fica preservada fora da página e consultas antigas são canceladas.
Veja o [roteiro de busca de obras](./busca-de-obras-na-calculadora.md).

## Seletor de profissionais do caixa

A equipe passa a ser consultada apenas ao escolher pagamento, em páginas de 20
com busca no servidor e seleção preservada. Veja o
[roteiro de busca de profissionais](./busca-de-profissionais-no-caixa.md).
A próxima etapa é paginar as abas da obra com totais calculados no banco.

## Paginação de tarefas

O checklist agora consulta 20 tarefas por página, ordenadas pelas mais recentes,
com leitura e falhas independentes do carregamento principal da obra. Criação e
conclusão confirmadas atualizam a página e o total; falha nessa releitura permite
tentar novamente sem repetir a gravação. Roteiro:
[paginação de tarefas](./paginacao-de-tarefas.md).

A paginação de materiais foi concluída na etapa abaixo.

## Paginação do caixa

A RPC `pagina_caixa` retorna até 20 lançamentos, contagem e totais de entradas e
pagamentos da obra em uma única consulta sob RLS. Falhas da RPC não viram saldo
zero; confirmação de gravação é separada da releitura. Aplicar a migration antes
do frontend conforme o [roteiro do caixa](./paginacao-do-caixa.md).

Na etapa seguinte, materiais também passaram a ter paginação e custo agregado;
a cotação completa passou a ser carregada sob demanda.

## Paginação de materiais e cotação completa

Materiais agora consultam páginas de 20 itens com custo integral agregado no
banco. Alterar preço, nome, quantidade ou excluir relê a página e o total após
confirmação. Falhas não exibem custo ou lucro zerado.

A cotação consulta todos os nomes e quantidades em uma RPC separada, somente
após solicitar. O usuário abre o WhatsApp pelo link preparado, ou copia o texto
completo. Não há mais leitura integral de materiais na abertura da obra.
Aplicação da migration e QA: [paginação de materiais](./paginacao-de-materiais.md).

Os indicadores fixos e o botão sem ação foram tratados na etapa abaixo.

## Indicadores das obras

Removidos status “Em andamento”, percentual “0%” e localização “Local a definir”,
pois não vinham de dados cadastrados. A data real de criação aparece nas duas
telas, inclusive no mobile. Os totais reais do dashboard permanecem.

O botão “Gerar Relatório” foi retirado por não ter implementação. Um relatório
geral e um acompanhamento de progresso físico continuam funcionalidades futuras,
dependentes de definição de conteúdo e regras; tarefas concluídas não equivalem
automaticamente à conclusão física da obra. Roteiro:
[indicadores das obras](./indicadores-das-obras.md).

## Acessibilidade da edição de materiais

O formulário agora recebe foco no nome ao abrir; cancelar ou pressionar Escape
devolve foco ao botão Editar. Enter envia o formulário e a gravação pendente
bloqueia cancelamento/reenvio. Nome, quantidade e custo têm labels associados.
Botões de ação ganharam área mínima de 44 px e foco visível; os de obras
anunciam o nome do registro. Roteiro:
[edição acessível de materiais](./acessibilidade-edicao-materiais.md).

A revisão global de contraste e leitor de tela permanece pendente. Esta etapa
não certifica conformidade do aplicativo inteiro. O fluxo de obras foi tratado
na etapa abaixo.


## Acessibilidade da edição e exclusão de obras

A edição usa formulário com label visível e envio por Enter. Cancelar ou Escape
devolvem foco à ação da mesma obra; salvar confirmado devolve foco ao Editar.
A confirmação de exclusão recebe foco em Cancelar, identifica a obra e associa
a descrição da perda dos dados. Gravações pendentes continuam bloqueando
cancelamento e reenvio. Após excluir e reler, o foco vai ao título da lista.

Testes locais cobrem os fluxos com Supabase simulado. A validação real de teclado,
leitor de tela e apresentação mobile permanece manual conforme o
[roteiro de edição e exclusão de obras](./acessibilidade-edicao-obras.md).

## Acessibilidade do formulário do caixa

Tipo de lançamento, descrição e valor têm rótulos visíveis associados aos
controles, preservados após preenchimento e traduzidos para inglês. O formulário
recebeu foco de teclado mais evidente e placeholders mais escuros. Valores
continuam em BRL. A associação dos rótulos foi verificada no teste existente de
lançamento com troca de idioma. Veja o
[roteiro do formulário do caixa](./acessibilidade-formulario-caixa.md).

A medição global de contraste e a validação real com leitor de tela permanecem
pendentes; esta alteração não certifica conformidade do aplicativo inteiro.

## Navegação acessível entre seções da obra

O seletor mobile agora informa a seleção por `aria-pressed` e associa os botões
às regiões nomeadas de Orçamento, Caixa e Tarefas. O foco do teclado ficou
explícito e as cores dos textos foram escurecidas. O desktop mantém as três
colunas visíveis; a troca de seção mantém rascunhos sem novas requisições.
Roteiro: [navegação entre seções](./navegacao-secoes-obra.md).

A validação real dos breakpoints, leitor de tela e contraste continua pendente.

## Validação da leitura de obras

A lista de obras agora rejeita título não textual, proprietário vazio ou não
textual e data de criação ausente ou não interpretável. A tela usa o erro com
retry existente, sem renderizar registros parciais. IDs e contagem continuam
validados pela paginação comum. Veja o
[roteiro de validação da lista](./validacao-lista-obras.md).

Esta etapa cobre a leitura da lista. Gerar tipos a partir do schema real e revisar
as demais fronteiras, incluindo respostas de gravação, continua pendente.

## Validação da confirmação de gravações de obras

Criação e edição da lista de obras agora validam a linha retornada antes de
anunciar sucesso. A criação confere o proprietário do envio; a edição confere
ID e proprietário originais; a exclusão confere o ID selecionado. Respostas
inconsistentes mantêm o formulário e exigem recarga, pois a gravação pode ter
ocorrido no servidor. Roteiro:
[validação das gravações de obras](./validacao-gravacoes-obras.md).

O executor aceita validação específica opcional. A aplicação dessa validação nas
demais entidades e a geração de tipos do schema continuam pendentes.

## Validação dos dados da equipe

A leitura e a confirmação de criação/edição validam ID, nome, cargo e diária na
projeção consultada. Cargo e diária nulos continuam aceitos. Edição e exclusão
exigem o ID selecionado. Respostas de gravação incompatíveis preservam o
formulário e bloqueiam reenvio até recarga; leitura inválida oferece retry.
Roteiro: [validação da equipe](./validacao-equipe.md).

O proprietário não faz parte dessa projeção; RLS continua responsável pelo
isolamento. A validação das gravações de materiais, tarefas e caixa e a geração
de tipos do schema permanecem pendentes.

## Validação das confirmações de tarefas

Criação e alteração do checklist agora validam a linha retornada e o vínculo com
a obra. Alterações também exigem o ID selecionado e o estado de conclusão
solicitado. Respostas inconsistentes preservam o rascunho e exigem recarga antes
de novo envio. A leitura compartilha o validador e aceita conclusão nula,
conforme o schema. Roteiro: [validação das tarefas](./validacao-tarefas.md).

A validação das gravações de materiais e caixa e a geração de tipos do schema
continuam pendentes.

## Validação da edição, preço e exclusão de materiais

Gravações nos detalhes da obra validam a projeção retornada e o ID/vínculo com a
obra. Salvar preço exige o valor enviado; excluir exige o ID selecionado. Resposta
incompatível não anuncia sucesso nem relê totais e exige recarga. A leitura
compartilha o validador, preservando preço nulo permitido pelo schema. Roteiro:
[validação das gravações de materiais](./validacao-gravacoes-materiais.md).

Permanecem pendentes a criação pela calculadora, as gravações do caixa e a geração
de tipos do schema real.

## Validação das confirmações do caixa

Criação de lançamento agora confere obra, tipo, valor, descrição, profissional e
data retornados antes de limpar o formulário e anunciar sucesso. A projeção de
gravação inclui projeto_id e usa um tipo separado da listagem. Exclusão exige
o ID selecionado. Resultado incompatível exige recarga sem repetir o envio.
Roteiro: [validação das gravações do caixa](./validacao-gravacoes-caixa.md).

Permanecem pendentes a criação de materiais pela calculadora, os tipos gerados do
schema e as validações manuais de acessibilidade já documentadas.

## Validação da criação de materiais pela calculadora

O salvamento solicita e valida a projeção completa, conferindo obra, nome,
quantidade e preço enviados antes de limpar a estimativa. Custo zero continua
aceito. Resposta inconsistente preserva o cálculo e exige recarga antes de novo
envio. Roteiro: [validação do material calculado](./validacao-material-calculado.md).

Os fluxos de gravação revisados nas etapas acima possuem validações específicas.
Isso não substitui RLS nem encerra a auditoria: tipos gerados do schema real e
verificações manuais de acessibilidade e do ambiente integrado seguem pendentes.

## Verificação completa de qualidade

`npm run check` executa lint, todos os testes JavaScript da raiz de `tests/` e
build, interrompendo na primeira etapa que falhar. A recuperação de senha passa
a fazer parte da execução geral e ganha comando específico. O lint falha também
em avisos, ignorando apenas os artefatos conhecidos do PWA; o código-fonte do
worker permanece analisado. Roteiro: [verificação completa](./verificacao-completa.md).

Os testes PostgreSQL e os roteiros manuais permanecem separados. A execução em
CI foi adicionada na etapa abaixo.

## Verificação automática no GitHub

O workflow Qualidade executa `npm ci` e `npm run check` em pushes e pull requests,
usando Node definido em `.nvmrc` e valores fictícios de Supabase. Possui permissão
de leitura do repositório, limite de tempo e cancelamento de execuções antigas.
Não publica o build. Configurar o check como obrigatório para merge depende das
regras remotas da branch. Veja o [roteiro de verificação](./verificacao-completa.md).

## Testes de banco no GitHub

O workflow agora também executa as quatro suítes PostgreSQL (RLS, dashboard,
caixa e materiais), em job independente com PostgreSQL 16. Cada suíte utiliza
um banco descartável via socket Unix; não são necessárias credenciais nem
alterações no Supabase remoto. O job falha quando uma suíte falha.

`npm run check` mantém seu alcance de lint, testes JavaScript e build. A
reprodução local dos testes de banco e a conferência dos dois jobs após o push
estão no [roteiro de verificação](./verificacao-completa.md). Tipos gerados do
schema real e verificações manuais de acessibilidade e integração seguem pendentes.


## Navegação por teclado e identificação da seção atual

O layout autenticado oferece um link “Pular para o conteúdo” / “Skip to content”
como primeiro controle, visível ao receber foco. Sua ativação move o foco para
`main`, que agora contém apenas o conteúdo da página, deixando os menus fora
desse marco semântico. Os links desktop e mobile usam `aria-current="page"`
para identificar a seção selecionada, incluindo detalhes de uma obra. A
comparação da rota respeita o limite do segmento, sem confundir prefixos.

Testes automatizados cobrem foco, tradução e atualização da seção ativa. O
[roteiro de navegação acessível](./navegacao-acessivel.md) complementa com teclado,
leitor de tela e layout responsivo. A revisão de contraste e os demais roteiros
manuais permanecem pendentes.


## Contraste e legibilidade do menu mobile

O menu inferior recebeu rótulos maiores, cores de maior contraste, sublinhado
na seção ativa e contorno de foco explícito. A comparação das cores e as
verificações em telas estreitas e zoom estão no
[roteiro de navegação acessível](./navegacao-acessivel.md).
A medição cobre o menu inferior; contraste dos demais componentes, leitor de
tela e uso em celular/PWA continuam exigindo validação manual.


## Rótulos permanentes na edição da equipe

Nome, cargo e diária do profissional agora têm rótulos visíveis e associados
aos campos na edição, em português e inglês. A disposição permite quebra das
colunas e os campos têm altura mínima de 44 px. O
[roteiro de validação da equipe](./validacao-equipe.md) inclui clique nos rótulos,
preservação do rascunho ao trocar idioma e conferência em telas estreitas.
A revisão dos demais formulários e as verificações visuais continuam pendentes.


## Padronização de contraste das telas de trabalho

As telas autenticadas e seus componentes de trabalho usam a paleta semântica
`work-*`. Os 42 pares claro/escuro catalogados têm contraste mínimo de 7:1,
verificado automaticamente. Textos auxiliares, placeholders, botões e seleção
mobile foram migrados, incluindo os pares anteriormente abaixo da meta AAA.

Veja o [escopo e roteiro de contraste](./contraste-de-trabalho.md). As medições
anteriores de cores substituídas são históricas. Ainda faltam validação de CSS
computado e uso em celular sob iluminação externa; não há declaração de
conformidade AAA completa. As telas públicas não foram incluídas nesta etapa.


## Contraste das telas de acesso

Login, cadastro, recuperação e redefinição de senha passam a compartilhar a
paleta de alto contraste. Campos recebem fundo, placeholder e borda explícitos;
links são sublinhados e os botões preservam legibilidade durante o envio.
O [roteiro de contraste](./contraste-de-trabalho.md) foi atualizado com estados
de erro, confirmação, modo escuro do sistema e autofill. A página de apresentação,
offline/404 e notificações toast continuam fora desta revisão, além dos testes
manuais já registrados.


## Contraste da página pública, offline/404 e notificações

A paleta compartilhada agora cobre essas superfícies. Notificações usam um tema
global com texto escuro sobre branco e ícones contrastantes; o monitor de rede
preserva duração, IDs e troca de idioma. A página pública também respeita movimento
reduzido nas animações decorativas e possui foco explícito nos controles.

O [roteiro de contraste](./contraste-de-trabalho.md) registra a verificação de
produção das variáveis CSS e os testes manuais de PWA, zoom, idiomas e iluminação
externa. As exclusões de escopo das etapas anteriores acima são históricas;
validação visual, leitor de tela e uso real no canteiro continuam pendentes.


## Preferência de tamanho do texto

Padrão, Grande (+20%) e Extragrande (+40%) estão disponíveis junto ao seletor de
idioma, com persistência no aparelho e sincronização entre abas. O layout do
sistema reserva espaço para o menu mobile e permite rolagem do menu lateral.
O [roteiro de tamanho do texto](./tamanho-do-texto.md) cobre persistência,
idiomas, formulários, zoom e telas estreitas. A inspeção visual de todas as telas
com a escala ampliada continua pendente.


## Áreas de toque e reorganização com zoom

Botões e links de ação revisados têm área mínima de 48 px, ampliada com a fonte.
Calculadora, criação de obra, materiais e paginações permitem mais quebras de
linha. A navegação mobile usa grade com espaçamento e a página pode rolar inteira
para preservar acesso em alturas pequenas. Veja o
[roteiro de toque e zoom](./toque-e-zoom.md). Validação manual das telas privadas
com zoom, teclado e dados reais de teste continua necessária.

## Modo escuro

Seletor de aparência em português/inglês, preferência local sincronizada entre
abas e paleta escura compartilhada com notificações. Testes cobrem restauração,
armazenamento bloqueado, preservação de formulário e contraste das duas paletas.
Conferência visual em telas autenticadas, aparelho e PWA segue o roteiro em
[modo-escuro.md](./modo-escuro.md).

## Testes de navegador com Playwright e axe-core

Suíte inicial das seis páginas públicas, dois idiomas, dois temas e duas
configurações de viewport/texto, com medição de layout, áreas de toque e análise
de acessibilidade do DOM renderizado. O workflow Qualidade passa a executá-la e
guardar relatórios. Execução, escopo e limitações estão em
[testes-de-navegador.md](./testes-de-navegador.md). Telas autenticadas, leitor de
tela e PWA instalado continuam pendentes de validação específica.

## Configurações concentradas no perfil

Idioma, tamanho do texto e aparência saíram dos menus internos e foram agrupados
no perfil. As telas públicas oferecem um painel recolhido Configurações. A fonte
é aplicada globalmente mesmo sem os controles montados. Defaults e escolhas
salvas são preservados. Roteiro: [configurações no perfil](./configuracoes-no-perfil.md).
