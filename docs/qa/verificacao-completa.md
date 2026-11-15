# Verificação completa antes do commit

Execute na raiz do projeto, com as dependências instaladas:

```bash
npm run check
```

O comando executa, em sequência:

1. `npm run lint`: analisa o código e falha se houver erros ou avisos.
2. `npm test`: executa todos os arquivos `tests/*.test.mjs`, incluindo recuperação
   de senha. Limita a dois arquivos simultâneos para reduzir o consumo de memória.
3. `npm run build`: compila a aplicação e verifica os tipos com o Next.js.

Se uma etapa falhar, as seguintes não são executadas e o comando retorna erro.
Os comandos específicos, como `npm run test:projects` e
`npm run test:password-recovery`, continuam disponíveis durante o desenvolvimento.
Novos testes JavaScript devem usar o padrão `tests/nome.test.mjs` para entrar
automaticamente na verificação completa.

## Ambiente e alcance

Esta configuração foi validada com Node 24.13.1. O build utiliza as variáveis
de ambiente já exigidas pelo projeto. Não inclua `.env.local` no commit.

Os testes JavaScript simulam APIs. Testes PostgreSQL/Python (`test:rls`,
`test:dashboard-db`, `test:cash-db` e `test:materials-db`) continuam separados,
pois exigem seu ambiente de banco de testes. Os roteiros de teclado, leitor de
tela, mobile/PWA e integração real com Supabase continuam necessários.

`check` é uma verificação local; ele não configura GitHub Actions nem bloqueia
commits ou pushes automaticamente.

## Arquivos gerados pelo PWA

O ESLint ignora `public/sw.js`, `public/workbox-*.js`, `public/worker-*.js` e
`public/fallback-*.js`, que são saídas do build. O código-fonte em `worker/index.js`,
as configurações, os componentes e os testes continuam analisados. Os testes do
PWA também entram em `npm test`.

O build pode alterar arquivos gerados já versionados. Confira `git status` e
`git diff` antes de preparar o commit. Não edite manualmente esses artefatos.
