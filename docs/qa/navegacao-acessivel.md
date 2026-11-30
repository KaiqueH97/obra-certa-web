# Navegação acessível na área autenticada

## Alteração

O primeiro link permite pular os controles repetidos e mover o foco para o
conteúdo principal. Ele aparece ao receber foco e acompanha o idioma selecionado.
O destino aceita foco programático, mas não acrescenta uma parada à sequência de
Tab. Cabeçalho mobile e menus ficam fora do elemento `main`.

Os links dos menus indicam a seção atual com `aria-current="page"`, inclusive
“Projetos” nos detalhes de uma obra. As URLs e a proteção de sessão são preservadas.

## Validação manual

1. Entre no app no desktop. Recarregue a página e use Tab a partir do início:
   “Pular para o conteúdo” deve aparecer acima dos demais elementos.
2. Pressione Enter. Confira o contorno de foco na área de conteúdo. Pressione Tab:
   o foco deve seguir para um controle da página, sem percorrer o menu lateral.
3. Use Shift+Tab e Tab para navegar de volta aos controles anteriores; confirme
   que não há foco preso. O atalho deve se ocultar quando perder o foco.
4. Navegue entre Início, Projetos, Calculadora, Equipe e Perfil. Com leitor de
   tela, confira que o link da seção atual é anunciado como página atual.
5. Abra uma obra: Projetos deve continuar identificado como seção atual.
6. Troque para inglês e repita: o atalho deve dizer “Skip to content”. Não deve
   haver perda dos dados da página ao trocar o idioma.
7. Repita em largura mobile com teclado externo ou emulação responsiva. Confira
   que o menu inferior continua visível, que o lateral fica oculto e que conteúdo
   e foco não ficam cobertos pelo menu. Teste também a rolagem em uma página longa.

## Cobertura automatizada e limites

`npm run test:i18n` verifica a transferência de foco, a tradução do atalho e
`aria-current` após mudanças de rota, inclusive uma rota com prefixo semelhante
que não deve ativar Projetos. `npm run lint` e `npx tsc --noEmit` verificam o código.

Os testes usam DOM simulado: não comprovam posição visual, sequência nativa de
Tab, contraste ou anúncios reais de leitor de tela. O roteiro manual acima
continua necessário; esta etapa não encerra a auditoria de acessibilidade.
