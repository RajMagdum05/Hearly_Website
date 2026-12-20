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
  expect(fonts).toContain('Geist');
  expect(fonts).toContain('Geist Mono');
});
