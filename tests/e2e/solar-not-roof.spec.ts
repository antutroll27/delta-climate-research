// tests/e2e/solar-not-roof.spec.ts — the optional `not_roof` key of a rooftop-solar file, on the REAL Hyderabad files that carry it
// (Amendment 1: Jubilee Hills 2708, the club grounds; Gachibowli-IIIT 2038, a hockey pitch). The card says so and prints no figure; the best-roofs
// list, the download and the printed roof count are over real roofs. Expected values are read from the files themselves.
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { expect, test, type Page } from '@playwright/test';
import { openV2 } from './obos-v2-helpers';

const openSolar = (page: Page): Promise<void> => page.locator('.nav-item[data-section="solar"]').click({ position: { x: 30, y: 22 } });
const pvOf = (area: string): { kwp: number[]; kwh: number[]; not_roof?: number[] } =>
  JSON.parse(readFileSync(fileURLToPath(new URL(`../../public/heat-map/data/pv-${area}.json`, import.meta.url)), 'utf8'));
const LINE = 'Not counted: this outline is open ground or water, not a roof.';

const CANOPY_DATE: Record<string, string> = { 'jubilee-hills': 'June 2019 and February 2020', 'gachibowli-iiit': 'June 2019', 'hussain-sagar': 'February 2020' };
for (const [area, idx] of [['jubilee-hills', 2708], ['gachibowli-iiit', 2038], ['hussain-sagar', 1694]] as const) {
  test(`@v2 a polygon the ${area} solar file lists as not a roof: one plain line on the card, no figure, never in the list or the download, and the roof count is the real roofs`, async ({ page }) => {
    test.setTimeout(180_000);
    page.setDefaultTimeout(30_000);
    const pv = pvOf(area);
    expect(pv.not_roof, `${area}: the file lists it`).toEqual([idx]);
    expect([pv.kwp[idx], pv.kwh[idx]], 'with kwp and kwh of 0').toEqual([0, 0]);
    const roofs = pv.kwp.length - pv.not_roof!.length;
    await page.addInitScript(() => { window.print = () => undefined; });
    await openV2(page, `/heat-map/in/hyderabad/${area}/`);
    await openSolar(page);
    await expect(page.locator('#solList tr[data-idx]').first()).toBeVisible({ timeout: 60_000 });

    /* the roof count, wherever the pane states one, is over real roofs */
    await expect(page.locator('#solPaneSum')).toContainText(`across ${roofs.toLocaleString('en-US')} mapped roofs (1 outline is left out because it is not a roof)`);
    await expect(page.locator('#solPaneSum')).not.toContainText('real roofs');
    /* the area's shade sentence: its own percentage and the strict floor, never the bare GWh after the average-roof figure */
    await expect(page.locator('#solPaneSum')).toContainText(/Across the whole area, shade costs about [\d.]+ GWh a year, \d+% of what these roofs would make without it, or at least [\d.]+ GWh under a strict roof mask\./);
    await expect(page.locator('#solPaneFloor')).toContainText(/On the average roof, shade takes [\d.]+% of the yield, at least [\d.]+% under a strict roof mask\. Across the whole area, shade costs about/);
    await expect(page.locator('#solPaneBig')).toContainText(`of ${roofs.toLocaleString('en-US')} roofs`);
    /* the best-roofs list never carries it */
    const ids = await page.locator('#solList tr[data-idx]').evaluateAll((rows) => rows.map((r) => Number((r as HTMLElement).dataset.idx)));
    expect(ids).toHaveLength(10);
    expect(ids).not.toContain(idx);
    /* the download leaves it out: one row per real roof, plus the header */
    const dl = page.waitForEvent('download');
    await page.locator('#solCsv').click();
    const lines = (await readFile((await (await dl).path()) as string, 'utf8')).trim().split('\n');
    expect(lines.length - 1, 'one row per real roof').toBe(roofs);
    expect(lines.slice(1).some((l) => l.split(',')[0] === String(idx)), 'no row for the polygon').toBe(false);

    /* the basis text printed in the download and the brief is the plain one, not the laboratory's record */
    const csv = lines.join('\n');
    expect(csv).toContain('Screening estimate. Sunlight is NASA POWER satellite data for 2020 to 2024.');
    expect(csv).toContain(`Trees are as seen in satellite images from ${CANOPY_DATE[area]}`);
    expect(csv).not.toMatch(/A1 mask|shading record|3 m MAE/);
    await page.locator('#solList tr[data-idx]').first().click();
    await expect(page.locator('#bcSolNote')).toContainText(`Trees are as seen in satellite images from ${CANOPY_DATE[area]}; trees cut or planted since are not counted.`);
    await page.locator('#bcBrief').click();
    await expect(page.locator('#brBasis')).toContainText('Screening estimate. Sunlight is NASA POWER satellite data for 2020 to 2024.');
    expect(await page.locator('#brBasis').innerText()).not.toMatch(/A1 mask|shading record|3 m MAE/);
    await page.locator('#brClose').click();
    await expect(page.locator('#solBrief')).toBeHidden();

    /* its card: the line, and nothing else of the solar block. The page has no row for it (it is never ranked), so one is added to the list's own delegate. */
    await page.evaluate((i) => {
      const tr = document.createElement('tr'); tr.dataset.idx = String(i); tr.id = 'testNotRoofRow'; tr.tabIndex = 0;
      document.querySelector('#solList')!.appendChild(tr);
    }, idx);
    await page.locator('#testNotRoofRow').dispatchEvent('click');
    await expect(page.locator('#bcSol')).toBeVisible();
    await expect(page.locator('#bcSolNotRoof')).toBeVisible();
    await expect(page.locator('#bcSolNotRoof')).toHaveText(LINE);
    for (const sel of ['#bcSolKwp', '#bcSolKwh', '#bcSolLoss', '#bcSolFloor', '#bcSolRaised', '#bcSolTier', '#bcSolNote', '#bcSure', '#bcBrief']) {
      await expect(page.locator(sel), `${sel} is not shown for a not-roof`).toBeHidden();
    }
    expect(await page.locator('#bcSol').innerText(), 'no figure anywhere in the block').not.toMatch(/kWp|kWh|MWp|\d%/);
    /* the next real roof gets its own figures back */
    await page.locator('#solList tr[data-idx]').first().click();
    await expect(page.locator('#bcSolNotRoof')).toBeHidden();
    await expect(page.locator('#bcSolKwp')).toBeVisible();
    await expect(page.locator('#bcSolKwp')).toContainText('kWp');
    await expect(page.locator('#bcBrief')).toBeVisible();
  });
}

/* F1 (final review): the phone peek's `.bc-sol { display: block }` must not show solar figures for an area with no solar file. Measured 16 Dec: the
   `hidden` attribute wins (Tailwind's base layer), both on a direct load and after an in-place switch. Kept as a regression check. A roof is chosen
   through the list's own delegate (a map tap is a pixel hunt on this canvas), with a row added by the test, since an area with no file has none. */
test.describe('phone 390x844', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const quiet = async (page: Page): Promise<void> => { await page.addInitScript(() => { try { sessionStorage.setItem('obos:entry-note-seen', '1'); sessionStorage.setItem('obos:rotate-nudge-dismissed', '1'); } catch { /* none */ } }); };
  const pickAnyRoof = async (page: Page, idx: number): Promise<void> => {
    await page.evaluate((i) => { const tr = document.createElement('tr'); tr.dataset.idx = String(i); tr.tabIndex = 0; document.querySelector('#solList')!.appendChild(tr); tr.dispatchEvent(new MouseEvent('click', { bubbles: true })); }, idx);
    await expect(page.locator('#bcard')).toBeVisible({ timeout: 30_000 });
  };
  const solarVisible = (page: Page): Promise<boolean> => page.evaluate(() => {
    const vis = (e: Element | null): boolean => e !== null && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
    return vis(document.querySelector('#bcSol')) || vis(document.querySelector('#bcSolKwp'));
  });

  test('@v2 a roof card on a Hyderabad area whose solar file is missing shows no solar block on a phone, on a direct load', async ({ page }) => {
    test.setTimeout(180_000);
    page.setDefaultTimeout(30_000);
    await quiet(page);
    await page.route('**/heat-map/data/pv-gachibowli-iiit.json', (r) => r.fulfill({ status: 404, body: 'no' }));
    await openV2(page, '/heat-map/in/hyderabad/gachibowli-iiit/');
    await pickAnyRoof(page, 100);
    await expect(page.locator('#bcard')).toHaveAttribute('data-peek', '1');
    await expect(page.locator('#bcSol')).toBeHidden();
    expect(await solarVisible(page)).toBe(false);
  });

  test('@v2 a roof card on Bengaluru, which ships no solar file, shows no solar block on a phone, on a direct load', async ({ page }) => {
    test.setTimeout(180_000);
    page.setDefaultTimeout(30_000);
    await quiet(page);
    await openV2(page, '/heat-map/in/bengaluru/mg-road/');
    await pickAnyRoof(page, 100);
    await expect(page.locator('#bcard')).toHaveAttribute('data-peek', '1');
    await expect(page.locator('#bcSol')).toBeHidden();
    expect(await solarVisible(page)).toBe(false);
  });

  test('@v2 a roof card after an in-place switch to an area whose solar file did not load shows no stale solar block on a phone', async ({ page }) => {
    test.setTimeout(180_000);
    page.setDefaultTimeout(30_000);
    const [first, second] = ['jubilee-hills', 'gachibowli-iiit'];
    await quiet(page);
    await page.route(`**/heat-map/data/pv-${second}.json`, (r) => r.fulfill({ status: 404, body: 'no' }));
    await openV2(page, `/heat-map/in/hyderabad/${first}/`);
    await page.locator('[data-v2-menu]').click();
    await page.locator('#v2Drawer .nav-item[data-section="solar"]').click();
    await page.locator('[data-v2-menu]').click();
    await page.locator('#v2Drawer #solList tr[data-idx]').first().click();
    await expect(page.locator('#bcard')).toBeVisible({ timeout: 30_000 });
    await expect(page.locator('#bcSolKwp')).toContainText('kWp');
    await page.evaluate((k) => document.dispatchEvent(new CustomEvent('obos:open-area', { detail: { key: k } })), `in/hyderabad/${second}`);
    await expect(page.locator('main.obos-v2')).toHaveAttribute('data-area', `in/hyderabad/${second}`, { timeout: 60_000 });
    await expect(page.locator('#solPaneSum')).toHaveText(/could not be loaded/, { timeout: 60_000 });
    await pickAnyRoof(page, 100);
    await expect(page.locator('#bcSol')).toBeHidden();
    expect(await solarVisible(page)).toBe(false);
  });

  test('@v2 [H] Hyderabad phone peek keeps the "Rooftop solar" heading and its SCREENED chip, and "How sure" names what the height check was', async ({ page }) => {
    test.setTimeout(180_000);
    page.setDefaultTimeout(30_000);
    await quiet(page);
    await openV2(page, '/heat-map/in/hyderabad/jubilee-hills/');
    await page.locator('[data-v2-menu]').click();
    await page.locator('#v2Drawer .nav-item[data-section="solar"]').click();
    await page.locator('[data-v2-menu]').click();
    await page.locator('#v2Drawer #solList tr[data-idx]').first().click();
    await expect(page.locator('#bcard')).toBeVisible({ timeout: 30_000 });
    await expect(page.locator('#bcard')).toHaveAttribute('data-peek', '1');
    await expect(page.locator('#bcSol > .bc-h')).toBeVisible();
    await expect(page.locator('#bcSol > .bc-h')).toContainText('Rooftop solar');
    await expect(page.locator('#bcSolTier')).toBeVisible();
    await expect(page.locator('#bcSolTier')).toHaveText('screened');
    /* the heading and chip are INSIDE the collapsed card's clip (.bcard-in is overflow: hidden, about 220 px), not merely "visible" to Playwright */
    await page.waitForTimeout(600);
    const clip = (await page.locator('#bcard .bcard-in').boundingBox())!;
    expect(clip.height, 'the peek stays short').toBeLessThanOrEqual(260);
    for (const sel of ['#bcSol > .bc-h', '#bcSolTier', '#bcSolKwp', '#bcExpand']) {
      const b = (await page.locator(sel).boundingBox())!;
      expect(b, sel).not.toBeNull();
      expect(b.y, `${sel} top inside the clip`).toBeGreaterThanOrEqual(clip.y - 0.5);
      expect(b.y + b.height, `${sel} bottom inside the clip (${b.y + b.height} against ${clip.y + clip.height})`).toBeLessThanOrEqual(clip.y + clip.height + 0.5);
      expect(b.x, `${sel} left`).toBeGreaterThanOrEqual(clip.x - 0.5);
      expect(b.x + b.width, `${sel} right`).toBeLessThanOrEqual(clip.x + clip.width + 0.5);
      /* and it is what the eye meets at its centre, not something laid over it */
      const hit = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e === null ? null : (e.closest('#bcard') !== null); }, [b.x + b.width / 2, b.y + b.height / 2]);
      expect(hit, `${sel}: the card is what is at its centre`).toBe(true);
    }
    /* nothing runs off the card: the peek's width holds */
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    const checked = (await page.locator('#bcH').getAttribute('data-heights-badge')) === 'Checked';
    await page.locator('#bcExpand').click();
    await page.locator('#bcSure summary').click();
    const step = page.locator('#bcSure [data-limit="height"]').first();
    if (checked) {
      await expect(step).toContainText('Building heights were checked against laser returns for the area as a whole, not for this roof. A survey or a drone pass would check this roof.');
      await expect(step).not.toContainText('Building height unverified');
    } else {
      await expect(step).toContainText('Building height unverified for this roof.');
    }
  });
});
