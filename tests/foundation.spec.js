import { expect, test } from '@playwright/test';

test.describe('Hearly foundation shell', () => {
  test('renders title, brand mark, boundaries, and no login controls', async ({ page }) => {
    const consoleErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto('/');

    await expect(page).toHaveTitle('Hearly — A More Natural Way to Understand with AI');
    await expect(page.getByRole('heading', { level: 1, name: 'Intelligence, more naturally.' })).toBeVisible();
    await expect(page.locator('[data-boundary="hero"]')).toBeVisible();
    await expect(page.locator('[data-boundary="story"]')).toBeVisible();
    await expect(page.locator('#download')).toBeVisible();

    // No horizontal overflow at any configured viewport
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflow).toBe(false);

    // No website login/auth UI
    await expect(page.getByRole('link', { name: /log ?in|sign ?in/i })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /log ?in|sign ?in/i })).toHaveCount(0);

    // Header brand SVG loads cleanly
    const brandImg = page.locator('header .brand-mark');
    await expect(brandImg).toBeVisible();
    const naturalWidth = await brandImg.evaluate((img) => img.naturalWidth);
    expect(naturalWidth).toBeGreaterThan(0);

    expect(consoleErrors).toEqual([]);
  });

  test('supports keyboard focus and mobile touch target height', async ({ page }) => {
    await page.goto('/');

    // First Tab lands on skip link
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();

    // All nav links and buttons meet >= 44px height
    const smallTargets = await page.evaluate(() => {
      return [...document.querySelectorAll('header a, main a.button')]
        .map((el) => ({ text: el.textContent?.trim(), h: el.getBoundingClientRect().height }))
        .filter((item) => item.h < 44);
    });
    expect(smallTargets).toEqual([]);
  });
});
