// tests/e2e/obos-v2-solar.spec.ts — OBOS v2 spec §4.6, §3.10 [H] (Track B, plan S6.1 and S6.2)
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { expect, test, type Page } from '@playwright/test';
import { openV2 } from './obos-v2-helpers';

const BALLYGUNGE = '/heat-map/in/kolkata/ballygunge/';
/** The icon, not the item's centre: in icons mode the centre is clipped away (S2 audit F10, as obos-v2-shell.spec.ts does). */
const openSolar = (page: Page): Promise<void> => page.locator('.nav-item[data-section="solar"]').click({ position: { x: 30, y: 22 } });
const read = async (dl: { path(): Promise<string | null> }): Promise<string> => readFile((await dl.path()) as string, 'utf8');

/** Click the ranked roofs in turn until one opens the card with a payback door (a roof under 1 kW has none). */
async function selectRoofWithPayback(page: Page): Promise<string> {
  for (const row of await page.locator('#solList tr[data-idx]').all()) {
    await row.click();
    if (await page.locator('#bcPay').isVisible()) return (await row.getAttribute('data-idx')) as string;
  }
  throw new Error('no ranked roof offers a payback');
}

test.describe('@v2 solar', () => {
  test.setTimeout(180_000);
  /* an action that cannot be performed fails in 30 s with its call log, not after the whole test budget */
  test.beforeEach(({ page }) => { page.setDefaultTimeout(30_000); });

  test('@v2 [H] Solar section: list in the side panel, headline with its floor, tariff persists, roof CSV downloads, Enter and Space select a roof', async ({ page }) => {
    await openV2(page);
    await openSolar(page);
    await expect(page.locator('[data-side-pane="solar"] #solList tr[data-idx]').first()).toBeVisible({ timeout: 60_000 });
    await expect(page.locator('#solList tr[data-idx]')).toHaveCount(10);
    await expect(page.locator('#solPaneKwp')).toContainText('MWp');
    await expect(page.locator('#solPaneFloor')).not.toBeEmpty();
    /* H13: the floor is beside the headline, not under a fold: same card, same .interval row, within a headline's height */
    const k = await page.locator('#solPaneKwp').boundingBox(), f = await page.locator('#solPaneFloor').boundingBox();
    /* B-S6 audit F3 (H13): the floor's top within 8 px of the headline's bottom, and nothing between them */
    expect(f!.y - (k!.y + k!.height), 'the floor touches the headline').toBeLessThanOrEqual(8);
    expect(f!.y - (k!.y + k!.height), 'the floor is below the headline, not behind it').toBeGreaterThanOrEqual(-2);
    expect((await page.locator('#solPaneConf').boundingBox())!.y, 'nothing sits between the headline and its floor').toBeGreaterThan(f!.y);
    expect(await page.locator('#solPaneKwp').evaluate((e) => e.parentElement === document.querySelector('#solPaneFloor')!.parentElement
      && e.parentElement!.classList.contains('interval'))).toBe(true);
    await expect(page.locator('#solPaneFloor')).toContainText('strict roof mask');
    await expect(page.locator('#solPaneConf')).toContainText('Screening');
    /* H14: the tier word on screen is "screened" here, and the page never says "validated" */
    await expect(page.locator('#solPaneTier')).toHaveText('screened');
    expect(await page.locator('main.obos-v2').evaluate((e) => /\bvalidated\b/i.test((e as HTMLElement).innerText))).toBe(false);
    /* H15: the ward estimate carries its words, its price date and the tag */
    await expect(page.locator('#solPanePay')).toBeVisible();
    await expect(page.locator('#solPanePay')).toContainText('estimate, not a quote');
    await expect(page.locator('#solPanePay')).toContainText('reference defaults as of');
    /* the tariff: the app's own box, the country's currency mark, persisted under v1's key */
    await expect(page.locator('#solCur')).not.toBeEmpty();
    await page.locator('#solTariff').fill('9.25');
    await page.locator('#solTariff').blur();
    expect(await page.evaluate(() => localStorage.getItem('delta:hm-tariff'))).toBe('9.25');
    await expect(page.locator('#solPaneRs')).toContainText('9.25');
    /* the ten best roofs select their building with Enter and with Space */
    const rows = page.locator('#solList tr[data-idx]');
    for (const [n, key] of [[1, 'Enter'], [2, ' ']] as const) {
      const idx = await rows.nth(n).getAttribute('data-idx');
      await rows.nth(n).focus();
      await page.keyboard.press(key);
      await expect(page.locator('#bcId')).toHaveText(`#${idx}`);
      await expect(page.locator('#bcard')).not.toHaveAttribute('hidden', '');
      /* B-S6 audit F6: the selected roof's row is marked, and only that row */
      await expect(page.locator(`#solList tr[data-idx="${idx}"]`)).toHaveAttribute('aria-selected', 'true');
      await expect(page.locator('#solList tr[aria-selected="true"]')).toHaveCount(1);
    }
    const dl = page.waitForEvent('download');
    await page.locator('#solCsv').click();
    const roofs = await dl;
    expect(roofs.suggestedFilename()).toBe('solar-ballygunge.csv');
    const lines = (await read(roofs)).trim().split('\n');
    expect(lines[0]).toContain('tariff_per_kwh');
    expect(lines.length).toBe(1 + 7931);
  });

  test('@v2 [H] payback: Use my bill sizes the system; the year CSV carries the tag; the brief prints alone; Esc closes only the sheet', async ({ page }) => {
    await page.addInitScript(() => { (window as unknown as { __printed: number }).__printed = 0; window.print = () => { (window as unknown as { __printed: number }).__printed += 1; }; });
    await openV2(page);
    await openSolar(page);
    await expect(page.locator('#solList tr[data-idx]').first()).toBeVisible({ timeout: 60_000 });
    const idx = await selectRoofWithPayback(page);
    await page.locator('#bcPay').click();
    await expect(page.locator('#solPay')).toBeVisible();
    /* B-S6 audit F1: the sheet opens at its top (the app focuses the last control, Close), so the size and owner are in view and Close is reachable without scrolling */
    await expect.poll(() => page.locator('#solPay').evaluate((e) => e.scrollTop), { message: 'the sheet opens scrolled' }).toBe(0);
    const inSheet = async (sel: string): Promise<boolean> => page.evaluate((q) => {
      const s = document.querySelector('#solPay')!.getBoundingClientRect(), r = document.querySelector(q)!.getBoundingClientRect();
      return r.top >= s.top && r.bottom <= s.bottom;
    }, sel);
    expect(await inSheet('#spSize'), 'the size slider is in view on open').toBe(true);
    expect(await inSheet('input[name="spOwner"][value="home"]'), 'the owner choice is in view on open').toBe(true);
    expect(await inSheet('#spClose'), 'Close is in view without scrolling').toBe(true);
    expect(await page.locator('#solPay').evaluate((e) => getComputedStyle(e).scrollbarWidth), 'a scrollbar cue remains').not.toBe('none');
    await expect(page.locator('#spTag')).toHaveText('screened · estimate, not a quote');
    await expect(page.locator('#spAssume')).toContainText('reference defaults as of');
    /* the v1/preview mismatch: the warning points at "Use my bill", so that field is on the sheet, labelled, visible, and it works */
    await expect(page.locator('#spFlat')).toBeVisible();
    await expect(page.locator('#spFlat')).toContainText('Use my bill');
    await expect(page.locator('label[for="spUnits"]')).toContainText('Use my bill');
    await expect(page.locator('#spUnits')).toBeVisible();
    await expect(page.locator('#spSizing')).toBeHidden();
    await page.locator('#spUnits').fill('300');
    await page.locator('#spUnits').dispatchEvent('input');
    await expect(page.locator('#spSizing')).toBeVisible();
    await expect(page.locator('#spSizing')).toContainText('PM Surya Ghar suggests');
    await expect(page.locator('#spAssume')).toContainText('300 units a month');
    await expect(page.locator('#spFlat')).toBeHidden();
    /* the year-by-year CSV: the assumptions and the tag ride every row */
    const dl = page.waitForEvent('download');
    await page.locator('#spCsv').click();
    const year = await dl;
    expect(year.suggestedFilename()).toBe(`solar-payback-ballygunge-${idx}.csv`);
    const rows = (await read(year)).trim().split('\n');
    expect(rows[0]).toMatch(/^year,kwh_slow,/);
    expect(rows.length).toBeGreaterThan(20);
    for (const r of rows.slice(1)) expect(r).toContain('screened · estimate, not a quote');
    /* the brief, opened from the sheet */
    await page.locator('#spPrint').click();
    expect(await page.evaluate(() => (window as unknown as { __printed: number }).__printed)).toBe(1);
    await expect(page.locator('#solPay')).toBeHidden();
    await expect(page.locator('#solBrief')).toBeVisible();
    await expect(page.locator('#brIdx')).toHaveText(`#${idx}`);
    await expect(page.locator('#brTier')).toHaveText('screened');
    await expect(page.locator('#brFoot')).toHaveText('Screening estimate');
    await expect(page.locator('#brPayAssume')).toContainText('estimate, not a quote');
    await expect(page.locator('#brOutline polygon')).toHaveCount(1);
    await expect(page.locator('#solBrief')).toContainText('Questions to ask your installer');
    await expect(page.locator('.br-ask li')).toHaveCount(6);
    /* on paper: v2 chrome hidden, the brief alone, no close button */
    await page.emulateMedia({ media: 'print' });
    expect(await page.locator('#v2Rail').isVisible()).toBe(false);
    expect(await page.locator('#legend').isVisible()).toBe(false);
    await expect(page.locator('#solBrief')).toBeVisible();
    await expect(page.locator('#brClose')).toBeHidden();
    await expect(page.locator('#solBrief')).toContainText('Questions to ask your installer');
    await expect(page.locator('#brFoot')).toHaveText('Screening estimate');
    await page.emulateMedia({ media: 'screen' });
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
    await expect(page.locator('#solBrief')).toBeHidden();
    /* Esc closes the sheet and stops there: the roof stays selected, the focus returns to the door */
    await page.locator('#bcPay').click();
    await expect(page.locator('#solPay')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#solPay')).toBeHidden();
    await expect(page.locator('#bcard')).not.toHaveAttribute('hidden', '');
    await expect(page.locator('#bcId')).toHaveText(`#${idx}`);
    await expect(page.locator('#bcPay')).toBeFocused();
    /* and the card's own door to the brief works too */
    await page.locator('#bcBrief').click();
    await expect(page.locator('#solBrief')).toBeVisible();
    await expect(page.locator('#brClose')).toBeVisible();
    await page.locator('#brClose').click();
    await expect(page.locator('#solBrief')).toBeHidden();
  });

  test('@v2 [H] a checked ward says "checked", never "validated", on every solar surface', async ({ page }) => {
    /* B-S6 audit F2: the checked tier is unreachable on shipped data (tiers.validated is null), so the ward file is given a result, as solar-pane.spec.ts does */
    const real = JSON.parse(await readFile(fileURLToPath(new URL('../../public/heat-map/data/pv-ballygunge.json', import.meta.url)), 'utf8'));
    real.tiers.validated = { n: 31, months: 9, median_ratio: 0.97, within_15pct_share: 0.84, date: '2026-10-01' };
    await page.route('**/heat-map/data/pv-ballygunge.json', (route) => route.fulfill({ contentType: 'application/json', body: JSON.stringify(real) }));
    await page.addInitScript(() => { window.print = () => undefined; });
    await openV2(page);
    await openSolar(page);
    await expect(page.locator('#solList tr[data-idx]').first()).toBeVisible({ timeout: 60_000 });
    await expect(page.locator('#solPaneTier')).toHaveText('checked');
    await expect(page.locator('#solPaneConf')).toHaveText(/^Checked · /);
    await expect(page.locator('#solPaneSure')).toContainText('Checked against 31 real rooftops');
    await selectRoofWithPayback(page);
    await expect(page.locator('#bcSolTier')).toHaveText('checked');
    await page.locator('#bcBrief').click();
    await expect(page.locator('#brTier')).toHaveText('checked');
    await expect(page.locator('#brFoot')).toContainText('Checked against');
    await expect(page.locator('#brFoot')).toContainText('still a screening estimate');
    for (const sel of ['.sl-ward', '[data-v2-card="ward-payback"]', '#solPay', '#solBrief', '#bcSol', '[data-side-pane="solar"]']) {
      const text = await page.locator(sel).evaluate((e) => (e as HTMLElement).textContent ?? '');
      expect(text, `${sel} must never say "validated"`).not.toMatch(/\bvalidated\b/i);
    }
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  });

  test('@v2 a ward with no solar screen shows the empty note alone, not an empty tariff tool', async ({ page }) => {
    /* B-S6 audit F7 */
    await openV2(page, '/heat-map/in/bengaluru/mg-road/');
    await openSolar(page);
    await expect(page.locator('#solPaneSum')).toContainText('No solar screen ships for');
    for (const sel of ['.sl-tariff', '#solTariffNote', '.sl-listh', '.roofs-scroll', '#solCsv']) await expect(page.locator(sel), `${sel} stays hidden`).toBeHidden();
  });

  /* ── HYDERABAD (prereg 2026-12-15 "What the screen may say"; the audit of 9021d247) ──
     Expected flat-ground notes are read from the pv files themselves, so the cases hold for whatever the data agent ships. */
  /** THE AREAS THAT SHIP: the one explicit list a person edits for a partial release (tests/fixtures/hyderabad-shipping-areas.json), never the files on disk. */
  const HYD_AREAS: string[] = (JSON.parse(readFileSync(fileURLToPath(new URL('../fixtures/hyderabad-shipping-areas.json', import.meta.url)), 'utf8')) as { areas: string[] }).areas;
  /** A word of the area's own name, for matching the pane's title whatever the area is ("jubilee-hills" -> /jubilee/i). */
  const nameOf = (a: string): RegExp => new RegExp(a.split('-')[0], 'i');
  /** The area's flat-ground note, SIGNED (real ground minus flat ground): null when the file carries none. */
  const flatOf = async (a: string): Promise<number | null> => {
    const f = JSON.parse(await readFile(fileURLToPath(new URL(`../../public/heat-map/data/pv-${a}.json`, import.meta.url)), 'utf8')) as { flat_ground_note_pp?: number };
    return f.flat_ground_note_pp ?? null;
  };
  /** The card note must carry this area's flat-ground figure, or none when the file has none. */
  async function expectNote(page: Page, area: string): Promise<void> {
    const want = await flatOf(area), note = (await page.locator('#bcSolNote').textContent()) ?? '';
    if (want === null) expect(note, `${area}: no flat-ground sentence`).not.toContain('flat ground');
    else {
      expect(note, `${area}: its own flat-ground sentence`).toMatch(/Assumes flat ground; using real ground height (raises|lowers) the average shading loss here by (about [\d.]+ points|just over 1 point)\./);
      expect(note, `${area}: the sign says ${want > 0 ? 'raises' : 'lowers'}`).toContain(`ground height ${want < 0 ? 'lowers' : 'raises'} the average`);
      const shown = /about ([\d.]+) points/.exec(note);
      if (shown === null) expect(Math.abs(want), `${area}: "just over 1 point" only for a value just past 1.0`).toBeLessThan(1.05);
      else expect(Math.abs(Math.abs(want) - Number(shown[1])), `${area}: its own figure (${want})`).toBeLessThan(0.051);
    }
  }
  /** A pair of areas whose notes differ, so a stale note cannot hide behind equal ones. */
  async function pairWithDifferentNotes(): Promise<[string, string]> {
    const notes = await Promise.all(HYD_AREAS.map(flatOf));
    for (let i = 0; i < HYD_AREAS.length; i += 1) for (let j = 0; j < HYD_AREAS.length; j += 1) if (i !== j && notes[i] !== notes[j]) return [HYD_AREAS[i], HYD_AREAS[j]];
    return [HYD_AREAS[0], HYD_AREAS[1]];
  }
  const switchTo = (page: Page, area: string) => page.evaluate((k) => document.dispatchEvent(new CustomEvent('obos:open-area', { detail: { key: k } })), `in/hyderabad/${area}`);
  /** "ward" is not a Hyderabad word: its areas are 2.8 km squares, and the page names the real GHMC wards elsewhere. */
  const NO_WORDS = [/West Bengal|CESC|WBERC|Kolkata|Ballygunge|PM Surya Ghar/i, /bankable/i, /\bvalidated\b|\bcalibrated\b/i, /\bwards?\b/i];
  const SOLAR_SURFACES = ['[data-side-pane="solar"]', '#bcSol', '.sl-ward', '#solBlock', '#solBrief'];
  async function surfaceTexts(page: Page): Promise<string[]> {
    const out: string[] = [];
    for (const sel of SOLAR_SURFACES) {
      out.push(await page.locator(sel).evaluate((e) => `${(e as HTMLElement).innerText}\n${e.getAttribute('aria-label') ?? ''}`));
    }
    return out;
  }
  const expectNoWords = (texts: string[]): void => { for (const t of texts) for (const re of NO_WORDS) expect(t, `solar text must not match ${re}`).not.toMatch(re); };
  const csvOf = async (page: Page): Promise<string> => { const dl = page.waitForEvent('download'); await page.locator('#solCsv').click(); return read(await dl); };

  test('@v2 [H] Hyderabad: the screen opens on its own words: strict floor, roof payback, no ward, no assumed rate; an in-place switch repaints the note', async ({ page }) => {
    /* a rate saved by a Kolkata reader (the original key) must never turn up as a Hyderabad figure */
    await page.addInitScript(() => { window.print = () => undefined; try { localStorage.setItem('delta:hm-tariff', '9.99'); } catch { /* none */ } });
    const [a, b] = await pairWithDifferentNotes();
    await openV2(page, `/heat-map/in/hyderabad/${a}/`);
    await expect(page.locator('.nav-item[data-section="solar"]')).toBeEnabled();
    await openSolar(page);
    await expect(page.locator('[data-side-pane="solar"] #solList tr[data-idx]').first()).toBeVisible({ timeout: 60_000 });
    await expect(page.locator('#solList tr[data-idx]')).toHaveCount(10);
    await expect(page.locator('#solPaneKwp')).toContainText('MWp');
    await expect(page.locator('#solPaneFloor')).toContainText('strict roof mask');
    await expect(page.locator('#solPaneTier')).toHaveText('screened');
    await expect(page.locator('#solPaneHead')).toHaveText('Rooftop solar · installable, whole area');
    await expect(page.locator('#solHeightNote')).toHaveText('Building heights mostly come from satellite data. Tall buildings can read low, which understates shading; buildings with no height data are set to 2.5 m, which can overstate it.');
    /* item 4: the box starts empty (a Kolkata rate is not Hyderabad's) and no figure is worth anything yet */
    await expect(page.locator('#solTariff')).toHaveValue('');
    await expect(page.locator('#solTariffNote')).toContainText('Rates differ by type of building');
    await expect(page.locator('#solPaneRs')).toBeHidden();
    await expect(page.locator('#solPanePay')).toBeHidden();
    await expect(page.locator('[data-v2-card="ward-payback"]')).toBeHidden();
    const dry = (await csvOf(page)).trim().split('\n');
    const cols = dry[0].split(',');
    expect(cols, 'the columns stay').toEqual(expect.arrayContaining(['worth_per_yr', 'tariff_per_kwh']));
    const row = dry[1].split(',');
    expect([row[cols.indexOf('worth_per_yr')], row[cols.indexOf('tariff_per_kwh')]], 'the cells are empty until a rate is typed').toEqual(['', '']);

    await page.locator('#solList tr[data-idx]').first().click();
    await expect(page.locator('#bcSol')).toBeVisible();
    await expect(page.locator('#bcSolFloor')).toContainText('strict roof mask');
    await expect(page.locator('#bcSolTier')).toHaveText('screened');
    await expect(page.locator('#bcSolRs')).toBeHidden();
    await expect(page.locator('#bcPay')).toHaveText('Calculate payback');
    await expect(page.locator('#solPanePay, [data-v2-card="ward-payback"]')).toHaveCount(0);
    await page.locator('#bcPay').click();
    await expect(page.locator('#solPay')).toBeVisible();
    await expect(page.locator('#spTariff')).toHaveValue('');
    await expect(page.getByRole('radio', { name: 'Business', exact: true })).toBeChecked();
    await expect(page.locator('#spHyderabadBasis')).toContainText('Rates are the energy charge in Telangana');
    await expect(page.locator('#spHyderabadBasis')).toContainText('Fixed and demand charges');
    /* v2: a business roof opens PRICED. The default is an office connection (high voltage above 56 kW), at a size read from the roof, not a household's 3 kW */
    const sizeKw = Number(await page.locator('#spSizeNum').inputValue());
    const roofIdx = Number((await page.locator('#bcId').innerText()).replace(/^#/, ''));
    const kwp0 = (JSON.parse(await readFile(fileURLToPath(new URL(`../../public/heat-map/data/pv-${a}.json`, import.meta.url)), 'utf8')) as { kwp: number[] }).kwp[roofIdx];
    expect(sizeKw, 'the size follows the roof').toBeGreaterThanOrEqual(Math.min(Math.floor(kwp0 * 2) / 2, 500));
    expect(sizeKw).toBeLessThanOrEqual(500);
    await expect(page.locator('#spConn')).toHaveValue(sizeKw > 44.8 ? 'ht-office' : 'lt-office');
    await expect(page.locator('#spPayback')).not.toHaveText('Enter your tariff to estimate payback.');
    await expect(page.locator('#spPayback')).toContainText(/\byears?\b|pay back/i);
    await expect(page.locator('#spCsv')).toBeVisible();
    await expect(page.locator('#spTariff')).toBeHidden();
    await expect(page.locator('#spGross')).toBeHidden();
    await expect(page.locator('#spLoad')).toContainText('80%');
    /* a building rate is the sheet's own: choosing each one never fills the pane's box or the saved Hyderabad rate */
    for (const c of ['home', 'lt-office', 'lt-school', 'ht-office', 'ht-industry']) {
      await page.locator('#spConn').selectOption(c);
      await expect(page.locator('#spTariff'), `${c}: the own-rate box stays away`).toBeHidden();
      await expect(page.locator('#solTariff'), `${c}: the pane's box stays empty`).toHaveValue('');
      expect(await page.evaluate(() => localStorage.getItem('delta:hm-tariff:hyderabad')), `${c}: nothing saved`).toBeNull();
    }
    /* "My own rate" is the only choice that asks for a rate, and until one is typed there is no figure */
    await page.locator('#spConn').selectOption('own');
    await expect(page.locator('#spTariff')).toBeVisible();
    await expect(page.locator('#spTariff')).toHaveValue('');
    await expect(page.locator('#spPayback')).toHaveText('Enter your tariff to estimate payback.');
    await expect(page.locator('#spSaving')).toBeEmpty();
    await expect(page.locator('#spCsv')).toBeHidden();
    await expect(page.locator('#spPrint')).toBeHidden();
    await page.keyboard.press('Escape');
    await expect(page.locator('#solPay')).toBeHidden();
    await expectNote(page, a);
    await page.locator('#bcSure summary').click();
    await expect(page.locator('#bcSureValid')).toContainText('Never compared with real rooftops in this city.');

    /* item 1: in place to an area with a different note; the card repaints its own */
    await switchTo(page, b);
    await expect(page.locator('main.obos-v2')).toHaveAttribute('data-area', `in/hyderabad/${b}`, { timeout: 60_000 });
    await expect(page.locator('#solList tr[data-idx]').first()).toBeVisible({ timeout: 60_000 });
    await page.locator('#solList tr[data-idx]').first().click();
    await expect(page.locator('#bcSol')).toBeVisible();
    await expectNote(page, b);
    await expect(page.locator('#solPaneSure')).toContainText('Screened from satellites and open data.');
    const bFlat = await flatOf(b);
    if (bFlat === null) await expect(page.locator('#solPaneSure')).not.toContainText('flat ground');
    else await expect(page.locator('#solPaneSure')).toContainText('Assumes flat ground');
    await switchTo(page, a);
    await expect(page.locator('main.obos-v2')).toHaveAttribute('data-area', `in/hyderabad/${a}`, { timeout: 60_000 });
    await expect(page.locator('#solList tr[data-idx]').first()).toBeVisible({ timeout: 60_000 });
    await page.locator('#solList tr[data-idx]').first().click();
    await expect(page.locator('#bcSol')).toBeVisible();
    await expectNote(page, a);

    /* item 4: type a rate; it is the reader's, it is remembered for Hyderabad alone, and the CSV carries it */
    await page.locator('#solTariff').fill('9.5');
    /* (the right column folds while a card is open, so this reads the node, not its pixels) */
    expect(await page.locator('#solPaneRs').evaluate((e) => !e.parentElement!.hidden), 'the ward block shows its worth row').toBe(true);
    await expect(page.locator('#solPaneRs')).toContainText('the rate you entered');
    await expect(page.locator('#bcSolRs')).toContainText('the rate you entered');
    /* THE WORTH LINE IS IN RUPEES (release blocker, 16 Dec): the city has no prices of its own, but the country's rupees still format the reader's own rate.
       It once read "No cost basis for India yet/yr at — per kWh · the rate you entered", which the two assertions above cannot tell from a good line. */
    const RUPEES = /₹\s?\d[\d,.]*/;
    for (const id of ['#bcSolRs', '#solPaneRs']) {
      /* the node's text, not its pixels: the right column folds while a card is open */
      const text = ((await page.locator(id).textContent()) ?? '').replace(/\s+/g, ' ').trim();
      expect(text, `${id}: a rupee amount`).toMatch(RUPEES);
      expect(text, `${id}: at the typed rate, in rupees`).toMatch(/at ₹\s?9\.5\d?\b/);
      expect(text, `${id}: no refusal, no dash`).not.toMatch(/No cost basis|—/);
    }
    await expect(page.locator('#solCur')).toHaveText(/₹/);
    expect(await page.locator('#solTariff').getAttribute('aria-label')).toMatch(/Tariff, ₹ per kilowatt-hour, your own rate/);
    expect(await page.evaluate(() => [localStorage.getItem('delta:hm-tariff:hyderabad'), localStorage.getItem('delta:hm-tariff')])).toEqual(['9.5', '9.99']);
    const wet = (await csvOf(page)).trim().split('\n');
    const r2 = wet[1].split(',');
    expect(r2[wet[0].split(',').indexOf('tariff_per_kwh')]).toBe('9.50');
    expect(r2[wet[0].split(',').indexOf('worth_per_yr')]).not.toBe('');
    expect(r2[wet[0].split(',').indexOf('currency')], 'the download names the currency').not.toBe('n/a');
    expect(r2[wet[0].split(',').indexOf('currency')]).toBe('INR');

    /* item 2, every surface at once: pane, card, legend block, brief (and the CSV) */
    await page.locator('#bcBrief').click();
    await expect(page.locator('#solBrief')).toBeVisible();
    await expect(page.locator('#brPay')).toHaveText('—');
    await expect(page.locator('#brPayAssume')).toBeHidden();
    await expect(page.locator('#brRs')).toContainText('the rate you entered');
    expect((await page.locator('#brRs').innerText()).replace(/\s+/g, ' '), '#brRs: rupees at the typed rate, no refusal').toMatch(/^₹\s?\d[\d,.]*[A-Za-z]*\/yr at ₹\s?9\.5\d? per kWh/);
    expect(await page.locator('#brRs').innerText()).not.toMatch(/No cost basis|—/);
    expectNoWords([...(await surfaceTexts(page)), wet.join('\n')]);
    await page.locator('#brClose').click();
    await expect(page.locator('#solBrief')).toBeHidden();
    /* the legend block is the Solar screen's own; it is in the page whatever the fold */
    expect(await page.locator('#solBlock').getAttribute('aria-label')).toBe('Rooftop solar, whole area');
    await expect(page.locator('#solHead')).toHaveText('Rooftop solar · whole area');

    const roofId = (await page.locator('#bcId').innerText()).replace(/^#/, '');
    await page.locator('#bcPay').click();
    await expect(page.locator('#spTariff')).toHaveValue('9.50');
    await page.locator('#spTariff').fill('0');
    await expect(page.locator('#spPayback')).toHaveText('Enter your tariff to estimate payback.');
    await expect(page.locator('#spCsv')).toBeHidden();
    await expect(page.locator('#spPrint')).toBeHidden();
    await expect(page.locator('#solPay [data-generation] output')).toContainText('kWh');
    await expect(page.locator('#solPay [data-chart]')).toBeHidden();
    await page.locator('#spTariff').fill('10');
    await expect(page.locator('#solPay [data-years] rect')).toHaveCount(25);
    await expect(page.locator('#solPay [data-generation]')).toBeHidden();
    const yearSlider = page.locator('#solPay [data-chart] input');
    await yearSlider.press('Home');
    await expect(page.locator('[data-payback-values]')).toContainText('Year 0 ·');
    await yearSlider.press('ArrowRight');
    await expect(page.locator('[data-payback-values]')).toContainText('Year 1 ·');
    await expect(page.locator('#spPayback')).toContainText(/\byears?\b/);
    await page.locator('#spUnits').fill('500');
    await expect(page.locator('#spAssume')).toContainText('My own rate');
    await expect(page.locator('#spAssume')).toContainText('settled month by month');
    await expect(page.locator('#spAssume')).toContainText('energy charge only');
    await expect(page.locator('#spAssume')).not.toContainText('export revenue excluded');
    await expect(page.locator('#spAssume')).not.toContainText('West Bengal');
    await expect(page.locator('#spSubsidy')).toContainText('no subsidy assumed');
    const download = page.waitForEvent('download');
    await page.locator('#spCsv').click();
    const year = await download;
    expect(year.suggestedFilename()).toBe(`solar-payback-${a}-${roofId}.csv`);
    const years = (await read(year)).trim().split('\n');
    expect(years[0]).toMatch(/^year,kwh_slow,/);
    expect(years.length).toBeGreaterThan(20);
    expect(years[1], 'the year CSV carries the connection and the monthly settlement on its rows').toMatch(/My own rate.*settled month by month/);
    await page.locator('#spPrint').click();
    await expect(page.locator('#solBrief')).toBeVisible();
    await expect(page.locator('#brPay')).toContainText(/\byears?\b/);
    await expect(page.locator('#brPayAssume')).toContainText('estimate, not a quote');
    await expect(page.locator('#brPayAssume')).toContainText('My own rate');
    await expect(page.locator('#brPayAssume')).toContainText('settled month by month');
    expectNoWords([await page.locator('#brPayAssume').innerText()]);
    await expect(page.locator('#brIdx')).toHaveText(`#${roofId}`);
    await page.locator('#brClose').click();
    await expect(page.locator('#solTariff')).toHaveValue('10');
  });

  test('@v2 Hyderabad: inspect a roof in 3D, raise its panels and open payback', async ({ page }) => {
    await openV2(page, '/heat-map/in/hyderabad/hitec-madhapur/');
    await openSolar(page);
    // This ranked roof has modeled shade loss, so raising the panels is a meaningful comparison.
    await page.locator('#solList tr[data-idx="7851"]').click();
    await page.locator('#bcInspect').click();

    const inspector = page.locator('#roofInspector');
    await expect(inspector).toBeVisible();
    await expect(inspector.locator('canvas')).toBeVisible();
    await expect(inspector.locator('#riLoss')).toHaveText('15.2%');
    await inspector.getByRole('button', { name: 'Panel detail' }).click();
    await inspector.getByRole('button', { name: 'Raised 2 m', exact: true }).click();
    await expect(inspector).toHaveAttribute('data-raised', 'true');
    await expect(inspector.locator('#riLoss')).toHaveText('6.4%');
    await page.keyboard.press('Escape');
    await expect(inspector).toBeHidden();
    await expect(page.locator('#bcard')).toBeVisible();
    await page.locator('#bcInspect').click();
    await expect(inspector).toHaveAttribute('data-raised', 'false');
    await inspector.locator('#riRaise').click();

    await inspector.getByRole('button', { name: 'Calculate payback', exact: true }).click();
    await expect(inspector).toBeHidden();
    await expect(page.locator('#solPay')).toBeVisible();

    /* ── payback v2, on this 389 kWp roof: the owner, the size, the cost and the connection move together ── */
    const conn = page.locator('#spConn'), size = page.locator('#spSizeNum'), payback = page.locator('#spPayback');
    const owner = (name: string) => page.getByRole('radio', { name, exact: true });
    const sizeNow = async (): Promise<number> => Number(await size.inputValue());
    expect(await sizeNow(), 'a business opens at the roof\'s size, not 3 kW').toBeGreaterThan(300);
    expect(await sizeNow()).toBeLessThanOrEqual(500);
    await expect(conn).toHaveValue('ht-office');
    await expect(payback).toContainText(/\byears?\b|pay back/i);
    await expect(page.locator('#spSubsidy')).toContainText('no subsidy assumed');
    /* a government building: no central subsidy, and its own load limit */
    await owner('Government building').check();
    await expect(page.locator('#spSubsidy')).toHaveText('No central subsidy for government buildings.');
    await expect(page.locator('#spLoad')).toContainText('100%');
    await expect(payback).toContainText(/\byears?\b|pay back/i);
    await expect(page.locator('#spAssume'), 'high voltage names its daytime rate').toContainText('daytime rate');
    /* at low voltage a government building is a school-type connection, not an office */
    await size.fill('3');
    await size.blur();
    await expect(conn).toHaveValue('lt-school');
    await owner('Housing society').check();
    await expect(page.locator('#spLoad')).toContainText('100%');
    await expect(page.locator('#spLoad')).toContainText('80%');
    /* a home asks for its units first, then gives a figure */
    await owner('Home').check();
    await expect(conn).toHaveValue('home');
    await expect(payback).toHaveText('Enter your average monthly units to estimate payback.');
    await expect(page.locator('#spCsv')).toBeHidden();
    await page.locator('#spUnits').fill('300');
    await expect(payback).not.toHaveText('Enter your average monthly units to estimate payback.');
    await expect(payback).toContainText(/\byears?\b|pay back/i);
    await expect(page.locator('#spCsv')).toBeVisible();
    await expect(page.locator('#solTariff'), 'no connection ever fills the pane\'s box').toHaveValue('');
    /* the cost pair follows the size until the reader edits a box */
    await owner('Business').check();
    await page.locator('#spSizeNum').fill('3');
    await page.locator('#spSizeNum').blur();
    const hiSmall = Number(await page.locator('#spCostHi').inputValue());
    await page.locator('#spSizeNum').fill('50');
    await page.locator('#spSizeNum').blur();
    expect(Number(await page.locator('#spCostHi').inputValue()), 'a bigger system costs less per kW').toBeLessThan(hiSmall);
    await page.locator('#spCostLo').fill('45000');
    await page.locator('#spCostLo').blur();
    await expect(page.locator('#spCostNote')).toContainText('Your figures');
    await page.locator('#spSizeNum').fill('200');
    await page.locator('#spSizeNum').blur();
    await expect(page.locator('#spCostLo'), 'an edited cost stops following the size').toHaveValue('45000');
    await expect(page.locator('#spAssume')).toContainText('user-entered installed costs');

    /* above 500 kW only gross metering is allowed: the warning shows past 500 kW and not at it */
    await page.keyboard.press('Escape');
    await expect(page.locator('#solPay')).toBeHidden();
    await page.locator('#solList tr[data-idx="5881"]').click();
    await page.locator('#bcPay').click();
    await expect(page.locator('#solPay')).toBeVisible();
    await expect(size).toHaveValue('500');
    await expect(conn).toHaveValue('ht-office');
    await expect(page.locator('#spGross')).toBeHidden();
    await size.fill('501');
    await size.blur();
    await expect(page.locator('#spGross')).toBeVisible();
    await expect(page.locator('#spGross')).toContainText('net metering stops at 500 kW');
    await expect(page.locator('#spGross')).toContainText('2.57');
    await expect(page.locator('#spAssume')).toContainText('gross metering');
    await size.fill('500');
    await size.blur();
    await expect(page.locator('#spGross')).toBeHidden();
  });

  test('@v2 [H] Hyderabad: a solar file that is missing or malformed costs the area its screen, never the map, and says so truthfully (items 3 and 5)', async ({ page }) => {
    /* the first shipping area has its file missing, the second a hole, the third (when there is one) is good and recovers in place */
    const [missing, holedArea, goodArea] = HYD_AREAS;
    const good = JSON.parse(await readFile(fileURLToPath(new URL(`../../public/heat-map/data/pv-${holedArea}.json`, import.meta.url)), 'utf8')) as { kwh: unknown[] };
    const holed = { ...good, kwh: good.kwh.map((v, i) => (i === 5 ? null : v)) };
    await page.route(`**/heat-map/data/pv-${missing}.json`, (r) => r.fulfill({ status: 404, body: 'no' }));
    await page.route(`**/heat-map/data/pv-${holedArea}.json`, (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(holed) }));
    await openV2(page, `/heat-map/in/hyderabad/${missing}/`);          // the map still loads (openV2 waits for the surface reading)
    await expect(page.locator('.nav-item[data-section="solar"]')).toBeEnabled();
    await openSolar(page);
    await expect(page.locator('#solPaneSum')).toHaveText(/^The rooftop-solar screen for .+ could not be loaded\.$/);
    await expect(page.locator('#solPaneSum')).toHaveText(new RegExp(`^The rooftop-solar screen for [^.]*${nameOf(missing).source}.* could not be loaded\\.$`, 'i'));
    await switchTo(page, holedArea);
    await expect(page.locator('#solPaneArea')).toContainText(nameOf(holedArea), { timeout: 60_000 });
    await expect(page.locator('#solPaneSum')).toHaveText(new RegExp(`^The rooftop-solar screen for [^.]*${nameOf(holedArea).source}.* could not be loaded\\.$`, 'i'));
    expect(await page.locator('[data-side-pane="solar"]').innerText()).not.toMatch(/footprints|heights and canopy|ships none/);
    await expect(page.locator('#solList tr')).toHaveCount(0);
    /* and the next area, with a good file, recovers in place */
    if (goodArea !== undefined) {
      await switchTo(page, goodArea);
      await expect(page.locator('#solPaneArea')).toContainText(nameOf(goodArea), { timeout: 60_000 });
      await expect(page.locator('#solList tr[data-idx]').first()).toBeVisible({ timeout: 60_000 });
    }
  });

  test.describe('phone 390x844', () => {
    test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    test('@v2 [H] Hyderabad on a phone: the same words, a card peek with its own note and roof payback', async ({ page }) => {
      await page.addInitScript(() => { try { sessionStorage.setItem('obos:entry-note-seen', '1'); sessionStorage.setItem('obos:rotate-nudge-dismissed', '1'); } catch { /* none */ } });
      await openV2(page, `/heat-map/in/hyderabad/${HYD_AREAS[0]}/`);
      await page.locator('[data-v2-menu]').click();
      await page.locator('#v2Drawer .nav-item[data-section="solar"]').click();
      await expect(page.locator('main.obos-v2')).toHaveAttribute('data-section', 'solar');
      await expect(page.locator('#solPaneKwp')).toBeVisible();
      await expect(page.locator('#solPaneFloor')).toContainText('strict roof mask');
      await expect(page.locator('#solPaneHead')).toHaveText('Rooftop solar · installable, whole area');
      await expect(page.locator('#solPaneRs')).toBeHidden();
      await page.locator('[data-v2-menu]').click();
      await expect(page.locator('#v2Drawer #solHeightNote')).toBeVisible();
      await expect(page.locator('#v2Drawer #solTariff')).toHaveValue('');
      await page.locator('#v2Drawer #solList tr[data-idx]').first().click();
      await expect(page.locator('#bcard')).toBeVisible({ timeout: 30_000 });
      await expectNote(page, HYD_AREAS[0]);
      await expect(page.locator('#bcExpand')).toHaveText('All details and payback');
      await page.locator('#bcExpand').click();
      await expect(page.locator('#bcPay')).toBeVisible();
      await page.locator('#bcInspect').click();
      await expect(page.locator('#riScene canvas')).toBeVisible();
      await page.locator('#riClose').click();
      await expect(page.locator('#roofInspector')).toBeHidden();
      await page.locator('#bcPay').click();
      await expect(page.locator('#solPay')).toBeVisible();
      await expect(page.locator('#spTariff')).toHaveValue('');
      /* payback v2: the connection select is usable on a phone, inside the screen, and the sheet does not scroll sideways */
      await expect(page.locator('#spConn')).toBeVisible();
      await page.locator('#spConn').selectOption('ht-industry');
      await expect(page.locator('#spConn')).toHaveValue('ht-industry');
      await expect(page.locator('#solTariff')).toHaveValue('');
      const fit = await page.evaluate(() => {
        const box = document.querySelector('#spConn')!.getBoundingClientRect(), sheet = document.querySelector('#solPay')!;
        return { page: document.documentElement.scrollWidth - window.innerWidth, sheet: sheet.scrollWidth - sheet.clientWidth, left: box.left, right: box.right, height: box.height, width: window.innerWidth };
      });
      expect(fit.page, 'the page does not scroll sideways').toBeLessThanOrEqual(0);
      expect(fit.sheet, 'the sheet does not scroll sideways').toBeLessThanOrEqual(1);
      expect(fit.left).toBeGreaterThanOrEqual(0);
      expect(fit.right).toBeLessThanOrEqual(fit.width);
      expect(fit.height, 'a thumb-sized select').toBeGreaterThanOrEqual(40);
      expectNoWords([await page.locator('#bcSol').evaluate((e) => (e as HTMLElement).textContent ?? ''),
        await page.locator('#v2Drawer [data-side-pane="solar"]').evaluate((e) => (e as HTMLElement).textContent ?? '')]);
    });
  });

  /* FLIP: v1 is no longer served, so v1's half of this proof is frozen. These are the SHA-256 of the three CSVs v1 produced at obos-v2-rc6 for Ballygunge's first roof (#3736) and the default inputs,
     recorded headless from the rc6 build with ?ui=v1 (/Volumes/OBOSLab/obos-v2/flip/record-v1-csv.mjs). The exports are the most money-sensitive path, so parity stays pinned. */
  const V1_AT_RC6 = {
    /* 2026-12-15: "not bankable" left the basis on every row (14 characters x 7,931 roofs). With it put back, this file hashes to rc6's d8d856a0…7344eb exactly. */
    roofCsv: { len: 2661672, sha256: '33f374bb5602586c05d1131a3164a5a921a59dabc729c0046361ae2a7f5399c9', name: 'solar-ballygunge.csv' },
    roofId: '#3736',
    yearCsv: { len: 10233, sha256: '32480bbc05d67531f2ca40adec4c8afd8ac18129fbe58d19326aa8483b3018f8', name: 'solar-payback-ballygunge-3736.csv' },
    billCsv: { len: 10383, sha256: '72e8db92b858b01c0923b5c0b7d879dea616ffb79ee5bac9bf7a2522acb3ccec', name: 'solar-payback-ballygunge-3736.csv' },
  } as const;
  const sha = async (dl: { path(): Promise<string | null>; suggestedFilename(): string }): Promise<{ len: number; sha256: string; name: string }> => {
    const t = await read(dl);
    return { len: t.length, sha256: createHash('sha256').update(t).digest('hex'), name: dl.suggestedFilename() };
  };

  test('@v2 [H] the roof CSV and the year CSV are byte-identical to what v1 produced at rc6 for the same inputs', async ({ page }) => {
    test.slow();
    await page.addInitScript(() => { try { sessionStorage.setItem('delta:loaded', '1'); } catch { /* none */ } window.print = () => undefined; });
    await openV2(page, BALLYGUNGE);
    await openSolar(page);
    await expect(page.locator('#solList tr[data-idx]').first()).toBeVisible({ timeout: 60_000 });
    const roofs = page.waitForEvent('download');
    await page.locator('#solCsv').click();
    expect(await sha(await roofs), 'the roof CSV differs from v1 at rc6').toEqual(V1_AT_RC6.roofCsv);
    await page.locator('#solList tr[data-idx]').first().click();
    await expect(page.locator('#bcPay')).toBeVisible({ timeout: 15_000 });
    expect(await page.locator('#bcId').textContent(), 'the same roof as the recording').toBe(V1_AT_RC6.roofId);
    await page.locator('#bcPay').click();
    const year = page.waitForEvent('download');
    await page.locator('#spCsv').click();
    expect(await sha(await year), 'the year CSV differs from v1 at rc6').toEqual(V1_AT_RC6.yearCsv);
    /* B-S6 audit F8: the bill-mode year CSV, the most money-sensitive path */
    await page.locator('#spUnits').fill('300');
    await page.locator('#spUnits').dispatchEvent('input');
    const bill = page.waitForEvent('download');
    await page.locator('#spCsv').click();
    expect(await sha(await bill), 'the bill-mode year CSV differs from v1 at rc6').toEqual(V1_AT_RC6.billCsv);
  });
});
