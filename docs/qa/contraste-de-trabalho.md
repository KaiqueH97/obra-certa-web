# Paleta de alto contraste para as telas de trabalho

## Escopo

A paleta `work-*`, em `app/globals.css`, atende à meta de contraste de 7:1
entre os textos escuros e as superfícies claras catalogadas. As cores são
sRGB explícitas para permitir medição reproduzível, sem depender da versão da
paleta padrão do Tailwind.

Aplicada a dashboard, calculadora, projetos, detalhes da obra, equipe, perfil,
menus e componentes compartilhados de seleção, carregamento, confirmação e
cotação. Login, cadastro, recuperação, página pública e avisos do navegador
não fazem parte desta revisão. Componentes compartilhados podem aparecer também
nessas telas, mas isso não significa que as telas públicas foram auditadas.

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
verificação da fórmula. O teste lê o CSS real, calcula luminância relativa sRGB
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
