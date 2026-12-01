# Paleta de alto contraste para as telas de trabalho

## Escopo

A paleta `work-*`, em `app/globals.css`, atende à meta de contraste de 7:1
entre os textos escuros e as superfícies claras catalogadas. As cores são
sRGB explícitas para permitir medição reproduzível, sem depender da versão da
paleta padrão do Tailwind.

Aplicada a dashboard, calculadora, projetos, detalhes da obra, equipe, perfil,
menus e componentes compartilhados de seleção, carregamento, confirmação e
cotação. A etapa seguinte estende a paleta a login, cadastro, solicitação de
recuperação e redefinição de senha. A extensão seguinte cobre a página pública de apresentação, offline/404 e
notificações toast. Avisos nativos do navegador e o preenchimento automático
continuam dependentes do navegador; esta cobertura não é certificação AAA.

| Uso | Utilitários | Contraste aproximado |
| --- | --- | --- |
| Texto principal | text-work-ink / bg-work-surface | 17,72:1 |
| Texto auxiliar e placeholder | text-work-muted / bg-work-surface | 10,44:1 |
| Seleção laranja | text-work-accent / bg-work-accent-soft | 8,83:1 |
| Ação positiva | text-work-surface / bg-work-positive | 9,72:1 |
| Ação destrutiva | text-work-surface / bg-work-negative | 10,02:1 |

`work-info` identifica informações; cada cor de estado possui uma superfície
`*-soft`. Não aplicar texto escuro sobre fundo escuro, transparência ou opacidade
nesses pares. Usar texto `work-surface` sobre fundos escuros. O menu lateral usa
texto claro e seleção com fundo claro e texto escuro. As telas de trabalho
fixam `color-scheme: light` e a cor de texto raiz, evitando herdar texto claro
do modo escuro do sistema sobre cartões claros.

Hover de botões coloridos usa `work-ink`. Controles desabilitados mantêm cores
opacas e o atributo `disabled`; deixam de depender do desbotamento. Os contornos
de foco dos componentes revisados também passam a usar a paleta compartilhada.

## Validação automática

```bash
node --test tests/work-contrast.test.mjs
npm run check
```

São 42 combinações de seis cores escuras e sete superfícies claras, mais uma
verificação da fórmula e quatro verificações do tema real de notificações. O teste lê o CSS real, calcula luminância relativa sRGB
e exige pelo menos 7:1 sem arredondar. A razão é a mesma ao inverter texto/fundo.
A suíte entra automaticamente em `npm test` e no workflow do GitHub.

Isso protege a paleta contra regressões, mas não mede o CSS computado de cada
estado da aplicação. Um uso errado dos tokens ainda precisa ser detectado na
revisão visual. Não representa certificação AAA do aplicativo.

## Verificação manual antes de considerar a frente concluída

- Abrir as telas acima em português e inglês, com o sistema em modo claro e
  escuro. Conferir placeholders, resultados, textos de apoio e seleções.
- No DevTools, medir pares computados também nos estados hover, foco, erro e
  desabilitado. Verificar se não há fundo herdado ou transparência inesperada.
- Usar teclado e zoom de 200%; conferir mobile, desktop e PWA instalado.
- Percorrer criação, edição e exclusão de obra, material, tarefa e lançamento,
  sem executar exclusões de dados reais apenas para testar.
- Conferir a leitura em um celular real à sombra e sob iluminação solar,
  especialmente valores do caixa e medidas da calculadora. Registrar modelo,
  brilho da tela e dificuldade observada. Contraste matemático não garante
  legibilidade sob reflexos e iluminação externa.

Tamanho das fontes, áreas de toque, contraste de bordas, leitores de tela e
as telas fora do escopo continuam exigindo avaliação própria.

Referência: [WCAG 1.4.6 — contraste aprimorado](https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced.html).


## Extensão às telas de acesso

Login, cadastro, recuperação e redefinição de senha usam a mesma paleta, incluindo
mensagens inline de erro, confirmação e carregamento. Campos têm fundo explícito,
placeholder escuro e borda contrastante. O tamanho dos campos é de pelo menos
1rem (o login mantém 1.125rem). As telas fixam esquema claro, mesmo quando o
sistema está em modo escuro. Links de navegação ficam sublinhados, sem depender
apenas da cor, e botões de envio possuem contorno de foco explícito.

Roteiro complementar, com conta de teste:

1. Abrir `/login`, `/cadastro`, `/recuperar` e um link válido de redefinição em
   português e inglês. Conferir também link expirado, erros e confirmações.
2. Com o sistema em modo escuro, conferir campos preenchidos e vazios,
   placeholders e preenchimento automático do navegador.
3. Navegar com Tab/Shift+Tab, conferindo foco e sublinhado dos links; ativar
   os controles pelo teclado.
4. Durante o envio, conferir que botões continuam legíveis e bloqueados.
5. Conferir em largura de 320 px e com zoom de 200%, incluindo o seletor de idioma.
6. Repetir a leitura em celular real sob iluminação externa.

Validação automatizada: suíte de contraste, testes de autenticação, cadastro,
recuperação/redefinição e idiomas, mais lint e TypeScript. O DOM simulado não
valida layout, autofill ou contraste computado no navegador.


## Página pública, offline/404 e notificações

A página pública utiliza a paleta nos textos, simulador, links e botões. Seus
campos têm borda e placeholder escuros; os links e botões têm foco explícito.
A pulsação decorativa e o aumento do botão ao passar o mouse respeitam a
preferência de movimento reduzido. Offline e 404 usam esquema claro e cores
explícitas, incluindo o seletor de idioma, mesmo com o sistema em modo escuro.

O tema global das notificações fica em `lib/toast-theme.ts`: texto escuro sobre
branco, fonte de 1rem, quebra de palavras longas e ícones de estado contrastantes.
A paleta CSS usa `@theme static` para emitir as variáveis referenciadas nos
estilos das notificações, inclusive em produção. Não duplicar valores hexadecimais
em chamadas de `toast`; o monitor de conexão e o simulador herdam o tema global.
O aviso offline mantém duração infinita e o mesmo ID ao trocar idioma. A
reconexão continua substituindo apenas esse aviso, sem remover os demais.

Conferência manual complementar:

1. Na página pública, conferir medidas válidas e inválidas do simulador em
   português e inglês. Acionar salvar para conferir a notificação traduzida.
2. Em 320 px e zoom de 200%, conferir simulador e notificações longas sem corte
   horizontal. Percorrer os links e botões com Tab e Enter.
3. Ativar movimento reduzido no sistema: a pulsação e o aumento do botão da
   página pública não devem ocorrer.
4. Abrir uma URL inexistente e conferir 404, seletor e link de retorno.
5. Com o PWA previamente carregado, ficar offline e navegar para uma página
   indisponível. Conferir o fallback, o aviso persistente e a troca de idioma.
6. Reconectar: apenas o aviso de conexão deve ser substituído. Conferir também
   notificações de erro, sucesso e carregamento em uma conta de teste.
7. Repetir com tema escuro do sistema e no celular sob iluminação externa.

A suíte de idiomas/PWA verifica identidade, duração e atualização dos avisos;
a suíte de contraste mede texto e ícones a partir do tema configurado. Ainda é
necessário medir estilos computados e verificar anúncios com leitor de tela.
