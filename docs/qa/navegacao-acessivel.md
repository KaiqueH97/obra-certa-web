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


## Legibilidade do menu inferior — 01/12/2026

Nota: as cores abaixo foram posteriormente substituídas pela
[paleta de trabalho](./contraste-de-trabalho.md); a tabela registra a etapa anterior.

O menu mobile usa rótulos de 12 px (antes 10 px), com espaço para quebra de linha.
O item atual recebe fundo claro, texto escuro e sublinhado, além de `aria-current`.
Os links dividem a largura disponível, têm altura mínima de 56 px e contorno
interno azul ao receber foco pelo teclado.

Contrastes aproximados calculados a partir das cores OKLCH do Tailwind instalado,
convertidas para sRGB e luminância relativa:

| Elemento | Cores | Contraste |
| --- | --- | --- |
| Item ativo anterior | orange-600 / white | 3,59:1 |
| Item ativo atual | orange-800 / orange-50 | 6,93:1 |
| Item inativo atual | zinc-700 / white | 10,46:1 |
| Foco sobre item ativo | blue-800 / orange-50 | 8,33:1 |
| Foco sobre fundo branco | blue-800 / white | 8,84:1 |

A referência para texto comum é pelo menos 4,5:1, conforme a
[explicação do WCAG 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).
Os números avaliam as combinações de cores, não certificam toda a interface.

Conferir no navegador antes do commit:

1. Em larguras de 320, 375 e 768 px, verificar o menu apropriado ao breakpoint,
   sem rolagem horizontal nem sobreposição de rótulos, em português e inglês.
2. No mobile, conferir todos os cinco destinos, principalmente “Calculate”,
   e a marcação de Projetos dentro de uma obra.
3. Usar Tab para conferir o contorno de cada link e Enter para navegar.
4. Aumentar o zoom para 200% e conferir as quebras de linha e o acesso ao último
   controle da página, acima do menu fixo. Repetir no PWA instalado.
5. Conferir visualmente em celular sob iluminação externa. Essa verificação
   de uso real não foi realizada pelos testes de DOM.
