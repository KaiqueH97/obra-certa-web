# Áreas de toque e zoom — 02/12/2026

## Alterações

As telas com `work-theme` aplicam área mínima de `max(48px, 3rem)` a botões,
selects, resumos de painéis e links de ação marcados com `touch-target`.
Campos de texto possuem altura mínima equivalente. A área aumenta com a
preferência de letras, mantendo um piso de 48 px. Links dentro de parágrafos
não recebem uma caixa que quebre o fluxo do texto.

Na calculadora, medidas e ações quebram linha quando não cabem. Os controles de
adicionar/remover têm separação maior. O cadastro de obra permite quebra de linha
e redução da largura do campo. Materiais aceitam nomes longos e preço com largura
flexível. Paginações permitem quebra de linha.

Na página inicial pública, o conteúdo principal pode encolher e os resultados
da calculadora quebram linha, evitando rolagem horizontal com texto extragrande.

No mobile, a tela usa rolagem de documento para evitar que cabeçalho e menu
consumam toda a altura disponível. A navegação tem três colunas em larguras
menores que 480 px e cinco a partir daí, com espaço entre alvos. O menu usa
posicionamento sticky no rodapé, permanecendo no fluxo. No desktop, a área de
conteúdo mantém rolagem própria. O app não bloqueia zoom nem limita a escala do
viewport.

## Verificação realizada

- `npm run check`: lint, 632 testes e build aprovados. Após o ajuste adicional
  da página inicial, seus testes de tradução, lint e build passaram novamente.
- Chrome headless: 32 cenários nas páginas inicial, login, offline e 404,
  combinando larguras de 320/640 px, português/inglês e texto padrão/extragrande.
  Nenhum cenário apresentou rolagem horizontal do documento ou controles
  visíveis medidos abaixo de 48 × 48 px (botões, selects, summaries e links de ação).
- Essa medição usa viewport reduzido e preferência de texto; não substitui
  zoom real de 200%/400%, teste de toque em aparelho ou validação autenticada.

## Conferência manual

1. Usar 320, 375, 480 e 768 px, em português e inglês, com tamanho Padrão e
   Extragrande. Conferir também aparelho em paisagem.
2. No navegador desktop, testar zoom de 200% e 400%. Não substituir esse teste
   apenas por mudar a preferência de tamanho do texto.
3. Na calculadora, adicionar duas áreas, preencher medidas, remover uma área e
   calcular. Os campos e controles devem continuar acessíveis sem sobreposição.
4. Em Projetos, criar uma obra de teste com nome longo, editar e cancelar.
   Conferir Voltar, Abrir, Editar e Excluir, sem executar exclusão em dados reais.
5. Em uma obra, verificar nomes longos de materiais, preço, paginação, caixa e
   checklist. Conferir os últimos controles após rolar a página.
6. Conferir edição da equipe e abertura/fechamento de Tamanho do texto, sem
   impedir acesso à navegação ou ao conteúdo quando o cabeçalho cresce.
7. Percorrer controles com Tab/Shift+Tab e confirmar que o foco não fica
   encoberto. Testar com toque no celular: editar e excluir não devem se sobrepor.
8. Conferir página pública, 404 e offline no PWA instalado.

A alteração estabelece dimensões e reflow nos pontos revisados. Não certifica
reflow de todas as telas, tamanhos de texto ou dispositivos. Os testes de DOM
verificam comportamento; geometria e zoom exigem navegador real.
