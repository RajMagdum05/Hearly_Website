import { expect, test } from '@playwright/test';

const examples = [
  ['Everyday curiosity', 'Why do puddles reflect the sky?', 'Visual explanation'],
  ['Documents', 'Your return options', 'Plain-language summary'],
  ['Creativity', 'Blue Hour', 'A suggested rewrite'],
  ['Professional work', 'The handoff checklist', 'An action to take'],
  ['Learning', 'Seedlings leaning toward the window', 'Step-by-step explanation'],
  ['Technical questions', 'Why is storage still full?', 'A quick diagnosis'],
];

test('changes contexts and response formats while Hearly stays in place', async ({ page }) => {
  await page.goto('/');
  const explorer = page.locator('#story-example');
  const capsule = explorer.locator('.story-persistent');
  const original = await capsule.elementHandle();
  for (const [label, title, format] of examples) {
    const control = page.getByRole('button', { name: label, exact: true });
    await control.click();
    await expect(control).toHaveAttribute('aria-pressed', 'true');
    await expect(explorer.getByRole('heading', { name: title })).toBeVisible();
    await expect(explorer.getByText(format, { exact: false }).first()).toBeVisible();
  }
  expect(await capsule.evaluate((el, first) => el === first, original)).toBe(true);
  await page.getByRole('button', { name: 'Everyday curiosity' }).click();
  await expect(explorer.getByRole('img', { name: /Light reaches a puddle/ })).toBeVisible();
  await expect(explorer.getByText(/in development/i)).toBeVisible();
  await original.dispose();
});

test('offers keyboard FAQ controls and honest download details', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const faq = page.locator('#faq');
  const privacy = faq.locator('summary').filter({ hasText: 'Does the website listen or see my screen?' });
  await privacy.focus();
  await page.keyboard.press('Enter');
  await expect(faq.getByText(/the demos make no microphone/i)).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(faq.getByText(/the demos make no microphone/i)).toBeHidden();
  const download = page.locator('#download');
  await expect(download.getByText(/once the public installer is confirmed/i)).toBeVisible();
  await expect(download.getByRole('link', { name: /download for windows/i })).toHaveCount(0);
  await download.getByRole('link', { name: 'Explore the demo' }).click();
  await expect(page).toHaveURL(/#product$/);
});

test('serves brand assets and fonts locally and resolves all fragment links', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Ask naturally/);
  const hrefs = await page.locator('a[href^="#"]').evaluateAll(links => links.map(link => link.hash));
  for (const href of new Set(hrefs)) await expect(page.locator(href)).toHaveCount(1);
  const assets = await page.locator('link[rel="icon"], link[as="font"]').evaluateAll(links => links.map(link => link.href));
  for (const url of assets) expect((await request.get(url)).ok()).toBe(true);
  const fonts = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter(font => font.status === 'loaded').map(font => font.family);
  });
  expect(fonts).toContain('Instrument Sans');
  expect(fonts).toContain('Instrument Serif');
  expect(fonts).toContain('Geist Mono');
  await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(245, 244, 237)');
  for (const label of ['A day outside', 'Something for dinner', 'A weekend away']) {
    await page.getByRole('button', { name: label }).click();
    await expect.poll(() => page.locator('.hh-scene-photo').evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
  }
});

test('separates and recombines explanation layers with a readable fallback', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const diagram = page.locator('#story-layer-view');
  await expect(diagram).toHaveAttribute('data-renderer', 'css');
  await expect(diagram).toHaveAttribute('data-expanded', 'false');
  const expand = page.getByRole('button', { name: 'Separate the layers' });
  await expand.focus();
  await page.keyboard.press('Enter');
  await expect(diagram).toHaveAttribute('data-expanded', 'true');
  await page.getByRole('button', { name: 'Visual communication', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'overlays are in development' })).toBeVisible();
  await page.getByRole('button', { name: 'Bring layers together' }).click();
  await expect(diagram).toHaveAttribute('data-expanded', 'false');
  await expect(diagram.locator('canvas')).toHaveCount(0);
});

test('keeps the scripted scene usable when WebGL is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    const create = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...options) {
      return type === 'webgl2' ? null : create.call(this, type, ...options);
    };
  });
  await page.goto('/');
  const diagram = page.locator('#story-layer-view');
  await diagram.scrollIntoViewIfNeeded();
  await expect(diagram).toHaveAttribute('data-renderer', 'css');
  await expect(page.getByTestId('hero-world').locator('canvas')).toHaveCount(0);
  await page.getByRole('button', { name: 'Try the demo' }).click();
  await expect(page.getByRole('heading', { name: 'It’s a chance, not a duration.' })).toBeVisible({ timeout: 8000 });
});
