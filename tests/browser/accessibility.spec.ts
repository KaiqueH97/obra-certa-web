import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';

// Não usa contas, dados de produção nem chamadas externas. PWA tem suíte própria.
test.beforeEach(async ({ context }) => {
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    return url.origin === 'http://127.0.0.1:3177' ? route.continue() : route.abort();
  });
});

const paths = ['/', '/login', '/cadastro', '/recuperar', '/~offline', '/pagina-inexistente'];
for (const locale of ['pt-BR', 'en']) {
  for (const theme of ['light', 'dark']) {
    for (const path of paths) {
      test(`${path} — ${locale}, ${theme}: acessibilidade e layout`, async ({ page }, testInfo) => {
        const size = testInfo.project.name === 'mobile' ? 'extra-large' : 'standard';
        await page.addInitScript(({ locale, theme, size }) => {
          localStorage.setItem('obra-certa:locale', locale);
          localStorage.setItem('obra-certa:theme', theme);
          localStorage.setItem('obra-certa:text-size', size);
        }, { locale, theme, size });
        const errors: string[] = [];
        page.on('pageerror', error => errors.push(error.message));
        const response = await page.goto(path);
        expect(response?.status()).toBe(path === '/pagina-inexistente' ? 404 : 200);
        await expect(page.locator('html')).toHaveAttribute('lang', locale);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await expect(page.locator('html')).toHaveAttribute('data-text-size', size);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        await expect(page.getByRole('combobox')).toHaveCount(0);
        // Abre também os controles normalmente ocultos antes da análise.
        await page.locator('summary').filter({ hasText: locale === 'en' ? /^Settings$/ : /^Configurações$/ }).click();
        await page.locator('summary').filter({ hasText: locale === 'en' ? /^Text size$/ : /^Tamanho do texto$/ }).click();
        await expect(page.getByRole('button', { name: locale === 'en' ? 'Extra large' : 'Extragrande', exact: true })).toBeVisible();
        const results = await new AxeBuilder({ page })
          .options({ rules: { 'color-contrast-enhanced': { enabled: true } } })
          .analyze();
        await testInfo.attach('axe-results', { body: JSON.stringify(results, null, 2), contentType: 'application/json' });
        expect(results.violations).toEqual([]);
        const layout = await page.evaluate(() => ({
          width: innerWidth,
          content: document.documentElement.scrollWidth,
          smallTargets: [...document.querySelectorAll<HTMLElement>('button, select, summary, a.touch-target')]
            .filter(element => element.getClientRects().length > 0)
            .filter(element => { const rect = element.getBoundingClientRect(); return rect.width < 47.5 || rect.height < 47.5; })
            .map(element => element.outerHTML),
        }));
        expect(layout.content).toBeLessThanOrEqual(layout.width + 1);
        expect(layout.smallTargets).toEqual([]);
        expect(errors).toEqual([]);
      });
    }
  }
}

test('preferências por teclado preservam rascunho e sobrevivem à recarga', async ({ page }) => {
  await page.goto('/login');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  const settings = page.locator('summary').filter({ hasText: /^Configurações$/ });
  await settings.focus();
  await page.keyboard.press('Enter');
  const email = page.getByLabel('E-mail', { exact: true });
  await email.fill('rascunho@example.test');
  const appearance = page.getByRole('combobox', { name: 'Aparência' });
  await appearance.focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(appearance).toBeFocused();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('combobox', { name: 'Idioma' }).selectOption('en');
  await page.locator('summary').filter({ hasText: /^Text size$/ }).focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Standard', exact: true })).toBeFocused();
  await page.getByRole('button', { name: 'Extra large', exact: true }).click();
  await expect(page.getByLabel('Email', { exact: true })).toHaveValue('rascunho@example.test');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('data-text-size', 'extra-large');
});
