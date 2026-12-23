# Calculadora no navegador

## Execução

```bash
npm run test:calculator
npm run test:browser
```

O segundo comando gera o build de produção e executa Chromium, com relatórios em
`playwright-report/`. É necessário ter instalado o navegador do Playwright.
Não execute outro build ou servidor nas portas 3177/3178 durante a suíte.

## Ambiente isolado

O Playwright inicia um serviço de autenticação fictício em `127.0.0.1:3178`.
O proxy continua validando a sessão pelo Auth; não existe desvio de autenticação
no código do aplicativo. O cookie e o usuário são fixtures, sem credenciais reais.
As leituras de obras e gravações de materiais são interceptadas no navegador;
requisições externas são bloqueadas nos fluxos autenticados.
O serviço local aceita apenas a credencial de fixture e não fornece um banco.

O build de teste recebe URL local e chave fictícia. Antes de iniciar o aplicativo
normalmente com `npm start`, gere novamente o build com a configuração habitual.
Não versione alterações geradas pelo build em `public/sw.js`.

## Cobertura automatizada

- Desktop e celular de 320 px, PT/EN, claro/escuro; texto extragrande no celular.
- Piso epóxi com consumo por espessura, vírgula/ponto decimal, kits inteiros,
  preço em BRL e premissas enviadas ao salvar.
- Acionamento do cálculo pelo teclado; edição invalida o resultado anterior.
- axe-core em toda a página privada com resultado e seletor de obras,
  incluindo `color-contrast-enhanced`, sem exclusões de regras.
- Ausência de rolagem horizontal da página e controles com pelo menos 48 × 48 px.
- Salvamento confirmado limpa formulário; recusa de permissão preserva cálculo,
  preço e projeto selecionado.
- Reboco projetado: troca de volume para produto limpa campos e preço incompatíveis.
- Acesso sem sessão redireciona ao login.

Os testes de navegador usam exemplos de epóxi e reboco. Os demais materiais
continuam cobertos pelos testes de regras e interação em JSDOM; isso não equivale
a percorrer todas as modalidades em Chromium.

## Correção identificada

O axe-core encontrou salto de H1 para H3 no título do resultado. Os títulos
“Aguardando Medições” e “Resultado Final” agora usam H2, mantendo o estilo visual.
A suíte verifica essa hierarquia para impedir regressão.

## Conferência manual ainda necessária

- [ ] Zoom real do navegador a 200% e 400%, navegando até resultado e salvar.
- [ ] Celular físico e teclado virtual: campos e botões permanecem alcançáveis.
- [ ] Leitor de tela: rótulos, resultado, erro e confirmação de salvamento.
- [ ] Gravação em ambiente de homologação com Supabase real e usuário de teste.
- [ ] Demais modalidades de materiais, conforme seus roteiros em `docs/qa/`.

Viewport estreito e texto ampliado não simulam zoom real. A suíte não certifica
conformidade WCAG AAA, não valida as políticas do Supabase remoto e não testa
Firefox/WebKit. Resultados `incomplete` do axe ficam no relatório para revisão.

## Validação automatizada — conferida em 23/12/2026

- Lint aprovado (`npm run lint`).
- 337 testes de cálculo/interação aprovados (`npm run test:calculator`).
- 50 testes públicos aprovados na execução completa que identificou o salto de títulos.
- Após a correção, os 12 testes da calculadora passaram em nova execução com build
  de produção (`npm run test:browser -- tests/browser/calculator.spec.ts`).
- Sem violações axe nos oito cenários de resultado (idioma × tema × viewport),
  nem falhas nas verificações de largura e tamanho dos controles desses cenários.

As duas suítes de navegador foram aprovadas em execuções separadas. O checklist
manual acima continua pendente; o serviço remoto do Supabase não foi acessado.
