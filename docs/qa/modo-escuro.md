# Modo escuro — 02/12/2026

## Comportamento

O seletor Aparência/Appearance oferece Claro/Light e Escuro/Dark junto das
preferências de idioma e texto. Claro continua sendo o padrão, independentemente
do tema do sistema operacional. A escolha fica neste navegador, sincroniza entre
abas e funciona na aba atual quando o armazenamento está bloqueado. Não altera
conta, dados, idioma, moeda ou tamanho do texto.

O tema é aplicado no documento, incluindo notificações e controles nativos.
As cores semânticas compartilhadas adaptam páginas públicas e privadas. A
preferência é restaurada após a hidratação; numa abertura completa pode aparecer
brevemente a paleta clara antes da restauração. Sem JavaScript, permanece clara.

Os testes verificam contraste mínimo de 7:1 entre os tokens de texto e superfície
nas duas paletas, incluindo notificações. Isso não certifica automaticamente
contraste de todo elemento renderizado, nem substitui avaliação em aparelho.

## Validação realizada

- `npm run check`: lint, 684 testes e build aprovados.
- Chrome headless: 16 cenários nas páginas inicial, login, offline e 404,
  em 320 e 1280 px, alternando claro/escuro. Tema, esquema de controles nativos
  e ausência de rolagem horizontal do documento confirmados.
- Inspeção visual da página inicial escura em desktop. Os cenários de navegador
  usaram português e texto padrão; inglês foi coberto nos testes de componente.
  Telas autenticadas, texto ampliado e PWA instalado seguem na conferência manual.

## Conferência manual

1. Em português e inglês, alternar Claro/Escuro por teclado e toque. Conferir
   rótulo, seleção, foco e campos nativos (inclusive data).
2. Recarregar e navegar entre páginas. Abrir outra aba e trocar o tema; ambas
   devem acompanhar. Trocar enquanto há um formulário preenchido não deve
   apagar os dados nem disparar envio.
3. Conferir login, cadastro, recuperação, página inicial, offline e 404, além
   de início, calculadora, projetos, equipe, perfil e detalhes de obra.
4. Em dados de teste, conferir erros, sucesso, carregamento, confirmação de
   exclusão, foco e estado selecionado. Verificar notificações e menus.
5. Usar largura de 320 px, texto Extragrande e zoom real de 200%/400%; conferir
   controles de aparência sem sobreposição e sem perder acesso ao conteúdo.
6. No PWA instalado, conferir a preferência após fechar/abrir e ao ficar offline.
   A cor da barra do navegador/manifesto permanece a cor institucional.
7. Conferir em celular sob luz solar e em ambiente escuro. Manter Claro
   disponível: a preferência escura não substitui legibilidade sob sol.
