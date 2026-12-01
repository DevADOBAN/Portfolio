import { test, expect } from '@playwright/test';

test.describe('Portfólio', () => {
  test('carrega sem erros de JavaScript', async ({ page }) => {
    const erros: string[] = [];
    page.on('pageerror', (e) => erros.push(e.message));
    await page.goto('./');
    await expect(page).toHaveTitle(/David Anderson/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('David Anderson');
    expect(erros).toEqual([]);
  });

  test('tem estrutura acessível: um h1, imagens com alt e link para pular conteúdo', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('h1')).toHaveCount(1);
    const semAlt = await page.locator('img:not([alt])').count();
    expect(semAlt).toBe(0);
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Pular para o conteúdo' })).toBeFocused();
  });

  test('fundo interativo do hero inicializa (WebAssembly ou TypeScript)', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('#heroCanvas')).toHaveAttribute('data-engine', /^(wasm|ts)$/);
  });

  test('currículo em PDF está disponível', async ({ page, request }) => {
    await page.goto('./');
    const href = await page.locator('a[download]').first().getAttribute('href');
    expect(href).toBeTruthy();
    const resp = await request.get(new URL(href!, page.url()).href);
    expect(resp.status()).toBe(200);
    expect(resp.headers()['content-type']).toContain('pdf');
  });

  test('filtro da stack destaca só a categoria escolhida', async ({ page }) => {
    await page.goto('./');
    await page.getByRole('tab', { name: 'Back-end' }).click();
    await expect(page.locator('.skill', { hasText: 'Rust' })).not.toHaveClass(/dimmed/);
    await expect(page.locator('.skill', { hasText: 'PHP' })).not.toHaveClass(/dimmed/);
    await expect(page.locator('.skill', { hasText: 'React' })).toHaveClass(/dimmed/);
  });

  test('stack lista as ferramentas do dia a dia', async ({ page }) => {
    await page.goto('./');
    for (const nome of ['Node.js', 'Rust', 'PHP', 'Postman', 'Grafana', 'DBeaver', 'Leitura de logs']) {
      await expect(page.locator('#skillsGrid').getByText(nome, { exact: true })).toBeVisible();
    }
  });

  test('filtro de repositórios por linguagem', async ({ page }) => {
    await page.goto('./');
    const botao = page.locator('#repoFilters button[data-lang="JavaScript"]');
    test.skip((await botao.count()) === 0, 'sem repositórios JavaScript nos dados');
    await botao.click();
    const visiveis = page.locator('#repoList .repo:visible');
    expect(await visiveis.count()).toBeGreaterThan(0);
    for (const lang of await visiveis.evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.lang))) {
      expect(lang).toBe('JavaScript');
    }
  });

  test('paleta de comandos navega até a seção', async ({ page, isMobile }) => {
    await page.goto('./');
    if (isMobile) await page.getByRole('button', { name: 'Abrir menu' }).click();
    await page.locator('[data-open-palette]:visible').first().click();
    const dialog = page.getByRole('dialog', { name: 'Paleta de comandos' });
    await expect(dialog).toBeVisible();
    await page.getByRole('combobox', { name: 'Buscar comando' }).fill('stack');
    await page.keyboard.press('Enter');
    await expect(dialog).toBeHidden();
    await expect(page.locator('#stack')).toBeInViewport();
  });
});

test.describe('Animações', () => {
  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    test(`fundo do hero se move (movimento: ${reducedMotion})`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion });
      await page.goto('./');
      const canvas = page.locator('#heroCanvas');
      await expect(canvas).toHaveAttribute('data-engine', /.+/);
      const antes = await canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL());
      await page.waitForTimeout(800);
      const depois = await canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL());
      expect(depois).not.toBe(antes);
    });
  }

  test('com "reduzir movimento" nada fica piscando', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./');
    const infinitas = await page.evaluate(() =>
      document.getAnimations().filter((a) => a.effect?.getTiming().iterations === Infinity).length);
    expect(infinitas).toBe(0);
  });
});

test.describe('Desktop', () => {
  test.skip(({ isMobile }) => isMobile, 'só desktop');

  test('atalho Ctrl+K abre a paleta', async ({ page }) => {
    await page.goto('./');
    await page.keyboard.press('Control+k');
    await expect(page.getByRole('dialog', { name: 'Paleta de comandos' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: 'Paleta de comandos' })).toBeHidden();
  });

  test('link da navbar leva à seção e fica ativo', async ({ page }) => {
    await page.goto('./');
    await page.locator('nav[aria-label="Principal"]').getByRole('link', { name: 'Projetos' }).click();
    await expect(page.locator('#projetos')).toBeInViewport();
    await expect(page.locator('.nav-link[href="#projetos"]')).toHaveClass(/active/);
  });
});

test.describe('Celular', () => {
  test.skip(({ isMobile }) => !isMobile, 'só celular');

  test('menu abre e fecha ao escolher um link', async ({ page }) => {
    await page.goto('./');
    const botao = page.getByRole('button', { name: 'Abrir menu' });
    await botao.click();
    const menu = page.locator('#mobileMenu');
    await expect(menu).toBeVisible();
    await menu.getByRole('link', { name: 'Contato' }).click();
    await expect(menu).toBeHidden();
    await expect(page.locator('#contato')).toBeInViewport();
  });

  test('sem rolagem horizontal', async ({ page }) => {
    await page.goto('./');
    const sobra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(sobra).toBeLessThanOrEqual(0);
  });
});
