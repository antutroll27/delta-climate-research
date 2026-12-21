import { expect, test } from '@playwright/test';

/* The blog is LIGHT by default, whatever the OS prefers; the reader's choice is kept under the blog-only
   localStorage key and survives ClientRouter navigation both ways, while the rest of the site stays dark.
   Needs a published post: with none, /blog/ is the dark coming-soon page and has no switch, so the test skips. */
test.use({ colorScheme: 'dark', viewport: { width: 1440, height: 900 } });

const LIGHT = 'rgb(239, 242, 242)';
const DARK = 'rgb(5, 6, 6)';

test('light by default, and a chosen theme is remembered across navigation', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('delta:loaded', '1'));
  await page.goto('/blog/');
  const sw = page.locator('[data-theme-switch]');
  test.skip((await sw.count()) === 0, 'no published post: /blog/ is the coming-soon page');

  const attr = () => page.evaluate(() => document.documentElement.getAttribute('data-blog-theme'));
  const bg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const stored = () => page.evaluate(() => localStorage.getItem('blog-theme'));

  // default: light, with an OS that asks for dark and nothing stored
  expect(await attr()).toBeNull();
  expect(await bg()).toBe(LIGHT);
  await expect(sw).toHaveAccessibleName(/dark mode/i);
  await expect(sw).toHaveAttribute('aria-pressed', 'false');

  // keyboard: Tab to the switch and press Enter
  await sw.focus();
  await page.keyboard.press('Enter');
  expect(await attr()).toBe('dark');
  expect(await bg()).toBe(DARK);
  expect(await stored()).toBe('dark');
  await expect(sw).toHaveAttribute('aria-pressed', 'true');

  // a full reload keeps it, with no light frame first (the attribute is set before the body paints)
  await page.reload();
  expect(await attr()).toBe('dark');

  // soft navigation off the blog: the rest of the site is untouched ...
  await page.locator('#site-nav a[href="/team"]').click();
  await page.waitForURL(/\/team\/?$/);
  expect(await attr()).toBeNull();
  expect(await bg()).toBe(DARK);

  // ... and coming back restores the reader's choice
  await page.goBack();
  await page.waitForURL(/\/blog\/?$/);
  await expect.poll(attr).toBe('dark');
  await expect(page.locator('[data-theme-switch]')).toHaveAttribute('aria-pressed', 'true');

  // back to light, and again across a navigation
  await page.locator('[data-theme-switch]').click();
  expect(await attr()).toBeNull();
  expect(await stored()).toBe('light');
  await page.locator('#site-nav a[href="/team"]').click();
  await page.waitForURL(/\/team\/?$/);
  await page.goBack();
  await page.waitForURL(/\/blog\/?$/);
  await expect.poll(() => page.locator('main.blog').count()).toBe(1);
  expect(await attr()).toBeNull();
  expect(await bg()).toBe(LIGHT);
});
