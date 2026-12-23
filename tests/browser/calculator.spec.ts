import AxeBuilder from '@axe-core/playwright';
import { test, expect, type Page } from '@playwright/test';

async function openCalculator(page: Page, locale: string, theme: string, size: string) {
  const user = {
    id: '11111111-1111-4111-8111-111111111111',
    aud: 'authenticated', role: 'authenticated', email: 'teste@example.test',
    app_metadata: {}, user_metadata: {}, created_at: '2026-01-01T00:00:00Z',
  };
  const session = {
    access_token: 'browser-calculator-fixture', refresh_token: 'fixture-refresh',
    token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user,
  };
  await page.context().addCookies([{
    name: 'sb-127-auth-token',
    value: 'base64-' + Buffer.from(JSON.stringify(session)).toString('base64url'),
    url: 'http://127.0.0.1:3177', sameSite: 'Lax',
  }]);
  await page.addInitScript(({ locale, theme, size }) => {
    localStorage.setItem('obra-certa:locale', locale);
    localStorage.setItem('obra-certa:theme', theme);
    localStorage.setItem('obra-certa:text-size', size);
  }, { locale, theme, size });
  await page.context().route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin === 'http://127.0.0.1:3177') return route.continue();
    if (url.origin === 'http://127.0.0.1:3178' && url.pathname === '/auth/v1/user') {
      return route.fulfill({ json: user });
    }
    if (url.origin === 'http://127.0.0.1:3178' && url.pathname === '/rest/v1/projetos') {
      return route.fulfill({ json: [{ id: 42, titulo: 'Obra de teste' }], headers: { 'content-range': '0-0/1', 'access-control-expose-headers': 'content-range' } });
    }
    return route.abort();
  });
  const response = await page.goto('/calcular');
  expect(response?.status()).toBe(200);
  await expect(page).toHaveURL(/\/calcular$/);
  await expect(page.locator('#superficie')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', locale);
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
  await expect(page.locator('html')).toHaveAttribute('data-text-size', size);
}

async function fill(page: Page, fields: Record<string, string>) {
  for (const [id, value] of Object.entries(fields)) await page.locator('#' + id).fill(value);
}

for (const locale of ['pt-BR', 'en']) {
  for (const theme of ['light', 'dark']) {
    test(`calculadora: cálculo, acessibilidade e gravação — ${locale}, ${theme}`, async ({ page }, testInfo) => {
      const errors: string[] = [];
      page.on('pageerror', error => errors.push(error.message));
      await openCalculator(page, locale, theme, testInfo.project.name === 'mobile' ? 'extra-large' : 'standard');
      const english = locale === 'en';
      await expect(page.getByRole('heading', { level: 2, name: english ? 'Waiting for measurements' : 'Aguardando Medições' })).toBeVisible();
      const calculate = page.getByRole('button', { name: english ? 'Calculate total' : 'Calcular Total', exact: true });
      await page.locator('#superficie').selectOption('piso');
      await page.locator('#material').selectOption('Epóxi (Porcelanato Líquido)');
      await fill(page, { 'altura-1': '3', 'largura-1': '4' });
      await page.locator('#tipo-epoxi').selectOption('espessura');
      await fill(page, { 'consumo-epoxi': english ? '1.5' : '1,5', 'espessura-epoxi': '2', 'peso-kit-epoxi': '10', 'preco-metro': '300' });
      // Acionamento real pelo teclado, também no viewport móvel.
      await calculate.focus();
      await page.keyboard.press('Enter');
      await expect(page.getByText(english ? 'Purchase: 4 kits' : 'Compra: 4 kits', { exact: true })).toBeVisible();
      await expect(page.getByText(english ? /R\$\s*1,200\.00/ : /R\$\s*1\.200,00/)).toBeVisible();
      await page.locator('#perda-epoxi').fill('10');
      await expect(page.locator('#projeto-calculo')).toHaveCount(0);
      await calculate.click();
      await expect(page.locator('#projeto-calculo')).toBeEnabled();
      await page.locator('#projeto-calculo').selectOption('42');
      await page.evaluate(() => document.fonts.ready);
      const results = await new AxeBuilder({ page })
        .options({ rules: { 'color-contrast-enhanced': { enabled: true } } }).analyze();
      await testInfo.attach('axe-calculator', { body: JSON.stringify(results, null, 2), contentType: 'application/json' });
      expect.soft(results.violations).toEqual([]);
      const layout = await page.evaluate(() => ({
        width: innerWidth, content: document.documentElement.scrollWidth,
        smallTargets: [...document.querySelectorAll<HTMLElement>('button, input, select, a.touch-target')]
          .filter(el => el.getClientRects().length > 0)
          .filter(el => { const r = el.getBoundingClientRect(); return r.width < 47.5 || r.height < 47.5; })
          .map(el => el.outerHTML),
      }));
      expect.soft(layout.content).toBeLessThanOrEqual(layout.width + 1);
      expect.soft(layout.smallTargets).toEqual([]);
      const writes: Record<string, unknown>[] = [];
      await page.route('http://127.0.0.1:3178/rest/v1/materiais_projeto*', async route => {
        expect(route.request().method()).toBe('POST');
        const [row] = route.request().postDataJSON();
        writes.push(row);
        await route.fulfill({ status: 201, json: { id: 73, ...row } });
      });
      await page.getByRole('button', { name: english ? 'Save material to project' : 'Salvar Material na Obra', exact: true }).click();
      await expect(page.locator('#superficie')).toHaveValue('');
      expect(writes).toHaveLength(1);
      expect(writes[0]).toMatchObject({ projeto_id: 42, nome: 'Resina e endurecedor para piso epóxi', preco_total: 1200 });
      expect(writes[0].quantidade).toContain('4 kits de 10 kg');
      expect(writes[0].quantidade).toContain('espessura: 2 mm');
      expect(errors).toEqual([]);
    });
  }
}

test('reboco: troca de modalidade limpa resultado; falha de gravação preserva cálculo', async ({ page }) => {
  await openCalculator(page, 'pt-BR', 'light', 'standard');
  await page.locator('#superficie').selectOption('reboco');
  await page.locator('#material').selectOption('Projetado');
  await fill(page, { 'altura-1': '3', 'largura-1': '4' });
  await page.locator('#modo-argamassa').selectOption('volume');
  await fill(page, { 'espessura-camada': '1,5', 'preco-metro': '400' });
  await page.getByRole('button', { name: 'Calcular Total', exact: true }).click();
  await expect(page.locator('#projeto-calculo')).toBeEnabled();
  await page.locator('#modo-argamassa').selectOption('produto');
  await expect(page.locator('#projeto-calculo')).toHaveCount(0);
  await expect(page.locator('#preco-metro')).toHaveValue('');
  await expect(page.locator('#espessura-camada')).toHaveCount(0);
  await page.locator('#tipo-revestimento').selectOption('consumo_espessura');
  await fill(page, { 'valor-revestimento': '17', 'espessura-revestimento': '1,5', 'peso-revestimento': '20', 'preco-metro': '50' });
  await page.getByRole('button', { name: 'Calcular Total', exact: true }).click();
  await expect(page.getByText('Compra: 16 embalagens', { exact: true })).toBeVisible();
  await page.locator('#projeto-calculo').selectOption('42');
  let writes = 0;
  await page.route('http://127.0.0.1:3178/rest/v1/materiais_projeto*', route => {
    writes++;
    return route.fulfill({ status: 403, json: { code: '42501', message: 'Teste: gravação recusada' } });
  });
  const save = page.getByRole('button', { name: 'Salvar Material na Obra', exact: true });
  await save.click();
  await expect(page.getByText('Você não tem permissão para realizar essa operação.', { exact: false })).toBeVisible();
  await expect(save).toBeEnabled();
  await expect(page.locator('#projeto-calculo')).toHaveValue('42');
  await expect(page.locator('#preco-metro')).toHaveValue('50');
  await expect(page.getByText('Compra: 16 embalagens', { exact: true })).toBeVisible();
  expect(writes).toBe(1);
});

test('calculadora continua protegida sem sessão', async ({ page }) => {
  await page.goto('/calcular');
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.locator('#superficie')).toHaveCount(0);
});
