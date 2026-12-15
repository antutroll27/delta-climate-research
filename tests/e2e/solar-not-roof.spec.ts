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
const LINE = 'Not counted: this outline is open ground, not a roof.';

for (const [area, idx] of [['jubilee-hills', 2708], ['gachibowli-iiit', 2038]] as const) {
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
    await expect(page.locator('#solPaneSum')).toContainText(`across ${roofs.toLocaleString('en-US')} real roofs`);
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
