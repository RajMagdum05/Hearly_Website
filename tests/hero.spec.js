import { expect, test } from '@playwright/test';

const hero = page => page.locator('[data-boundary="hero"]');
const play = page => page.getByRole('button', { name: /Try the demo|Restart demo|Replay demo|Next step/ });

async function reducedAnswer(page) {
  for (let i = 0; i < 5; i++) await play(page).click();
  await expect(hero(page)).toHaveAttribute('data-state', 'completed');
}

test('plays the cinematic lifecycle without device permissions or API requests', async ({ page }) => {
  const errors = [];
  const forbidden = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => {
    if (request.resourceType() === 'fetch' || request.resourceType() === 'xhr') forbidden.push(request.url());
  });
  await page.addInitScript(() => {
    window.__heroPermissionCalls = [];
    for (const method of ['getUserMedia', 'getDisplayMedia']) {
      if (navigator.mediaDevices) navigator.mediaDevices[method] = () => {
        window.__heroPermissionCalls.push(method);
        return Promise.reject(new Error('Device access is forbidden in the demo'));
      };
    }
  });
  await page.goto('/');
  await expect(hero(page)).toHaveAttribute('data-state', 'idle');
  await expect(page.getByRole('heading', { name: 'It’s a chance, not a duration.' })).toHaveCount(0);
  await play(page).click();
  await expect(hero(page)).toHaveAttribute('data-state', 'activating');
  await expect.poll(() => page.locator('.hh-keycap').first().evaluate(el => new DOMMatrix(getComputedStyle(el).transform).m42), { timeout: 2400, intervals: [40] }).toBeGreaterThan(3);
  await expect(hero(page)).toHaveAttribute('data-state', 'listening', { timeout: 4000 });
  await expect(page.locator('.hh-wave')).toHaveAttribute('data-listening', 'true');
  await expect(hero(page)).toHaveAttribute('data-state', 'processing');
  await expect(page.locator('.hh-context-ring')).toHaveCSS('opacity', '1');
  await expect(hero(page)).toHaveAttribute('data-state', 'responding');
  await expect(page.getByRole('heading', { name: 'It’s a chance, not a duration.' })).toBeVisible();
  await expect(hero(page)).toHaveAttribute('data-state', 'completed');
  expect(await page.evaluate(() => window.__heroPermissionCalls)).toEqual([]);
  expect(forbidden).toEqual([]);
  expect(errors).toEqual([]);
  await page.getByRole('button', { name: 'Dismiss response' }).click();
  await expect(hero(page)).toHaveAttribute('data-state', 'interrupted');
  await expect(play(page)).toBeFocused();
});

test('supports scoped keyboard activation, interruption and replay', async ({ page }) => {
  await page.goto('/');
  await play(page).focus();
  await page.keyboard.press('Alt+x');
  await expect(hero(page)).toHaveAttribute('data-state', 'activating');
  await page.keyboard.press('Escape');
  await expect(hero(page)).toHaveAttribute('data-state', 'interrupted');
  await expect(page.locator('.hh-toggle')).toHaveCSS('opacity', '0');
  await page.waitForTimeout(2800);
  await expect(hero(page)).toHaveAttribute('data-state', 'interrupted');
  await play(page).click();
  await expect(hero(page)).toHaveAttribute('data-state', 'activating');
  await page.getByRole('button', { name: /Stop/ }).click();
  await expect(hero(page)).toHaveAttribute('data-state', 'interrupted');
});

test('context switches cancel the previous run and produce appropriate answers', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await play(page).click();
  await page.getByRole('button', { name: 'Something for dinner' }).click();
  await expect(hero(page)).toHaveAttribute('data-state', 'idle');
  await reducedAnswer(page);
  await expect(page.getByRole('heading', { name: 'Turn oil and water into a sauce.' })).toBeVisible();
  await expect(page.locator('.hh-answer li')).toHaveCount(3);
  await page.getByRole('button', { name: 'A weekend away' }).click();
  await reducedAnswer(page);
  await expect(page.locator('.hh-comparison > div')).toHaveCount(2);
  await expect(page.locator('.hh-answer')).toContainText('7 minutes earlier');
});

test('reduced motion advances only on demand and remains still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const state of ['activating', 'listening', 'processing', 'responding', 'completed']) {
    await play(page).click();
    await expect(hero(page)).toHaveAttribute('data-state', state);
    await expect(page.getByTestId('hero-world')).toHaveCSS('transform', 'none');
  }
  await expect(page.locator('.hh-wave rect').first()).toHaveCSS('animation-name', 'none');
  await play(page).click();
  await expect(hero(page)).toHaveAttribute('data-state', 'activating');
  await page.waitForTimeout(1500);
  await expect(hero(page)).toHaveAttribute('data-state', 'activating');
});

test('cursor perspective is bounded and resets, with no touch tilt', async ({ page }, testInfo) => {
  await page.goto('/');
  const stage = page.getByTestId('hero-stage');
  await stage.scrollIntoViewIfNeeded();
  const box = await stage.boundingBox();
  const transform = () => page.getByTestId('hero-world').evaluate(el => {
    const m = new DOMMatrix(getComputedStyle(el).transform);
    return { pitch: Math.atan2(m.m23, m.m33) * 180 / Math.PI, yaw: Math.asin(-m.m13) * 180 / Math.PI };
  });
  await stage.dispatchEvent('pointermove', { pointerType: 'touch', clientX: box.x, clientY: box.y });
  expect(Math.abs((await transform()).yaw)).toBeLessThan(.1);
  if (testInfo.project.name === 'mobile') return;
  await page.mouse.move(box.x + box.width - 3, box.y + 5);
  await expect.poll(async () => Math.abs((await transform()).yaw)).toBeGreaterThan(3);
  const tilted = await transform();
  expect(Math.abs(tilted.yaw)).toBeLessThanOrEqual(7.1);
  expect(Math.abs(tilted.pitch)).toBeLessThanOrEqual(5.1);
  await page.mouse.move(0, 0);
  await expect.poll(async () => Math.abs((await transform()).yaw)).toBeLessThan(.1);
});

test('fits all contexts, offers touch targets and discloses the simulation', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const label of ['A day outside', 'Something for dinner', 'A weekend away']) {
    await page.getByRole('button', { name: label }).click();
    await reducedAnswer(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    const clipped = await page.locator('.hh-answer').evaluate(el => {
      const answer = el.getBoundingClientRect();
      const stage = el.closest('.hh-stage').getBoundingClientRect();
      return answer.bottom > stage.bottom + 1;
    });
    expect(clipped).toBe(false);
  }
  const small = await hero(page).locator('button:visible').evaluateAll(elements => elements.filter(el => el.getBoundingClientRect().height < 44 && el.tabIndex >= 0).map(el => el.textContent));
  expect(small).toEqual([]);
  await expect(hero(page)).toContainText('No microphone, screen capture or live AI');
  await expect(hero(page)).toContainText('Context highlighting is in development');
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.screenshot({ path: testInfo.outputPath('hero-completed.png'), fullPage: true });
});
