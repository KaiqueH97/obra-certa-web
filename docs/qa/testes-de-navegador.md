# Testes de navegador e acessibilidade

## Executar no Linux

```bash
npm ci
npx playwright install --with-deps chromium
npm run test:browser
```

A instalação de dependências de sistema pode solicitar a senha do administrador.
Depois da primeira instalação, basta executar `npm run test:browser`.
O comando cria um build de produção e inicia/encerra seu próprio servidor em
`127.0.0.1:3177`. Não execute junto de outro build ou servidor deste workspace;
a porta deve estar livre. Não precisa iniciar `npm run dev`.

O build usa URL/chave fictícias de Supabase, sobrescrevendo as variáveis locais
somente no processo de teste. O navegador bloqueia chamadas externas. Não usa
contas reais, não envia formulários ao banco e não altera configurações remotas.
Depois, refaça `npm run build` antes de usar `npm start` com seu ambiente real.
O build do PWA pode modificar `public/sw.js`; não inclua esse artefato no commit
desta suíte. O registro automático do PWA é desabilitado somente no build de teste
(`PLAYWRIGHT_TEST=1`). Service workers ficam bloqueados para evitar cache;
isso não testa instalação/offline real do PWA.

## Cobertura inicial

- Inicial, login, cadastro, recuperação, página offline e 404.
- Português/inglês × claro/escuro × desktop (1280 px, texto padrão) e mobile
  (320 px, texto extragrande): 48 cenários.
- Mais dois testes de interação, um por viewport: tema e painel de texto por
  teclado, idioma, preservação do e-mail digitado e preferências após recarga.
- Axe-core analisa o documento com o painel de tamanho aberto, regras padrão
  e `color-contrast-enhanced` habilitada. Não há exclusões de elementos ou
  supressão de violações.
- Verifica status HTTP, hidratação das preferências, erros JavaScript, largura
  do documento e área mínima de 48 × 48 px dos controles de ação medidos.

O escopo não inclui autenticação real, telas privadas, estados de todos os
formulários, Firefox/WebKit, zoom real, PWA instalado ou leitor de tela. Texto
extragrande e viewport estreito não substituem zoom do navegador. Ausência de
violações automáticas não certifica conformidade WCAG/AAA. Resultados `incomplete`
do axe precisam de revisão humana; ficam no JSON do relatório.

## Validação desta etapa — 02/12/2026

Lint aprovado, 684 testes existentes aprovados e 50 testes de navegador
aprovados com build de produção. Após ajustar o registro do PWA no ambiente de
teste, os três testes específicos de cache também passaram. A rodada completa
do navegador não encontrou violações axe nem falhas nas medições de layout.
O workflow foi atualizado; sua execução remota será conferida após o push.

## Relatórios e CI

```bash
npm run test:browser:report
```

Cada análise anexa o resultado completo do axe. Falhas guardam screenshot e
trace. `playwright-report/` e `test-results/` não são versionados. No GitHub,
o workflow Qualidade executa a suíte após lint/testes/build e publica esses
relatórios por sete dias no artefato `acessibilidade-playwright`.

`npm run check` continua executando lint, testes de unidade/componente e build;
os testes de navegador são um comando separado e uma etapa obrigatória do job.

Referência: [Playwright — Accessibility testing](https://playwright.dev/docs/accessibility-testing).
