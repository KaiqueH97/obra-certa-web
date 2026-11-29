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

`check` também é executado pelo workflow `.github/workflows/qualidade.yml` em
pushes, pull requests e acionamento manual. Commits e pushes locais continuam
permitidos; exigir o resultado para merge depende das regras da branch no GitHub.

## Verificação automática no GitHub

O workflow usa a versão de Node definida em `.nvmrc`, instala pelo lockfile com
`npm ci` e executa `npm run check`. Quem usa nvm pode executar `nvm install` e
`nvm use` na raiz para usar a mesma versão localmente.

O job usa valores fictícios de Supabase, sem secrets, e não publica o build.
O endereço `https://supabase.invalid` não aponta para um projeto real. Os testes
continuam usando APIs simuladas. Esse build é exclusivo para verificação; builds
de produção precisam das variáveis reais do ambiente de hospedagem.

Após o push, abra a aba Actions e confira o workflow **Qualidade**, job
**Lint, testes e build**. Um novo push para a mesma referência e evento cancela
a execução anterior. O limite do job é de 20 minutos.

Para impedir merge com falha, configure esse check como obrigatório nas regras
da branch após a primeira execução. Essa configuração remota não é feita pelo
arquivo do workflow. Testes de banco e verificações manuais continuam separados.

As actions estão fixadas por SHA, com a versão indicada em comentário. Ao
atualizá-las, confira as releases oficiais de
[checkout](https://github.com/actions/checkout/releases) e
[setup-node](https://github.com/actions/setup-node/releases) e revise o novo SHA.

## Arquivos gerados pelo PWA

O ESLint ignora `public/sw.js`, `public/workbox-*.js`, `public/worker-*.js` e
`public/fallback-*.js`, que são saídas do build. O código-fonte em `worker/index.js`,
as configurações, os componentes e os testes continuam analisados. Os testes do
PWA também entram em `npm test`.

O build pode alterar arquivos gerados já versionados. Confira `git status` e
`git diff` antes de preparar o commit. Não edite manualmente esses artefatos.
