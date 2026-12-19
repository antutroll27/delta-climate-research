import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CLASS_WORDS } from '../../src/data/height-confidence-copy.ts';
import { CONFIDENCE_OF_SOURCE, parseCurrentInventory, type HSource } from '../../src/scripts/climate-engine/scope/height-provenance.ts';

/**
 * `?heightReview=1` (height review WP-4): the experimental "Evidence class" and "Documented record" lines on Hyderabad's building card.
 *
 *   OFF  the card is what it always was, for every city: no `.bc-hreview` anywhere in the page, and the same Height cell, byte for byte,
 *        that the flagged page has once its review lines are taken away.
 *   ON   Hyderabad only: one Evidence-class line, and on a building with a CURRENT record (Amazon Development Center, Financial District) one
 *        Documented-record line that says heat and solar use the BASELINE height. The lines are NOT in the Height cell (a third of the card
 *        wide): they are one full-card-width block (#bcHReview) directly under the facts grid, one line to a row, and the Height cell is
 *        byte-identical to the unflagged one. Kolkata prints nothing extra: the flag needs `hs`, which only Hyderabad's area files carry.
 *
 * `?roofReview=1` (the same file, last test): its "Roof preview" note exists only under the flag and sits clear of every other panel.
 *
 * NOTHING IS HARD-CODED THAT THE DATA CAN SAY. The Amazon row, its baseline height and its rung are read from the served area file and
 * from the generated scope/heights-current.json. The one number pinned is the baseline's 71.5 m, in its own test, which turns green
 * only once WP-1 (the revert of the 86 m baseline edit) is merged; every other assertion holds either side of it.
 * Slow-CI discipline as heat-map-hyderabad.spec.ts: the card is opened through the Solar list's own row handler, and nothing waits on the solver.
 */

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const FD = '/heat-map/in/hyderabad/financial-district/';
const KOLKATA = '/heat-map/in/kolkata/ballygunge/';

interface AreaFile {
  readonly b: readonly (readonly number[])[];
  readonly heightTiers: readonly HSource[];
  readonly hs: readonly number[];
  readonly hb: readonly (readonly [number, number] | null)[];
  readonly bNames?: Readonly<Record<string, string>>;
}
const areaFile = (id: string): AreaFile => JSON.parse(readFileSync(join(ROOT, 'public/heat-map/data', `${id}.json`), 'utf8')) as AreaFile;
const pickable = (d: AreaFile, i: number): boolean => ((d.b[i]?.length ?? 0) - 1) / 2 >= 3;

const inventory = parseCurrentInventory(JSON.parse(readFileSync(join(ROOT, 'src/scripts/climate-engine/scope/heights-current.json'), 'utf8')));
const AMAZON = inventory.records.find((r) => r.area === 'financial-district');
if (AMAZON === undefined) throw new Error('scope/heights-current.json has no financial-district record');
const FD_FILE = areaFile('financial-district');
const BASELINE_H = FD_FILE.b[AMAZON.idx][0];
const AMAZON_RUNG = FD_FILE.heightTiers[FD_FILE.hs[AMAZON.idx]];
const title = (d: AreaFile, i: number): string => d.bNames?.[String(i)] ?? `#${i}`;
/** A plain satellite-estimate building of the Financial District (not Amazon): it has no CURRENT record, so it carries exactly one review line. */
const OB25D_IDX = FD_FILE.hs.findIndex((t, i) => FD_FILE.heightTiers[t] === 'ob25d' && i !== AMAZON.idx && pickable(FD_FILE, i) && FD_FILE.hb[i] !== null);
const KOLKATA_FILE = areaFile('ballygunge');
const KOLKATA_IDX = KOLKATA_FILE.b.findIndex((_, i) => pickable(KOLKATA_FILE, i));

const REVIEW = '.bc-hreview';

async function openCard(page: Page, idx: number, name: string): Promise<void> {
  await expect(async () => {
    await page.evaluate((i) => {
      const body = document.getElementById('solList');
      if (!body) throw new Error('#solList is missing');
      const tr = document.createElement('tr');
      tr.dataset.idx = String(i);
      body.appendChild(tr);
      tr.click();
      tr.remove();
    }, idx);
    await expect(page.locator('#bcId')).toHaveText(name, { timeout: 3_000 });
  }).toPass({ timeout: 60_000, intervals: [500, 1_000, 2_000] });
}

/**
 * Open the card and read its Height cell once BOTH the name and a digit in #bcH are there, re-opening until they are (the way
 * heat-map-hyderabad.spec.ts does). Each read is one page.evaluate, and on the 2-CPU CI runner (SwiftShader, a second WebGL page
 * alive) one such evaluate has taken 7-9 s to be answered, so it gets its own generous timeout instead of expect.poll's 5 s default,
 * which a single answered-late evaluate could outlast with the cell already holding "8.4 m".
 */
async function openAndRead(page: Page, idx: number, name: string): Promise<CardRead> {
  let cell: CardRead | undefined;
  await expect(async () => {
    await openCard(page, idx, name);
    await expect.poll(async () => (await readCell(page)).html, { timeout: 30_000 }).toMatch(/\d/);
    cell = await readCell(page);
    expect(cell.html).toMatch(/\d/);
  }).toPass({ timeout: 150_000, intervals: [500, 1_000, 2_000] });
  return cell as CardRead;
}

/** Open the area and wait for its building count (one reload on a lost WebGL context, annotated, as heat-map-hyderabad.spec.ts does). */
async function boot(page: Page, path: string): Promise<void> {
  for (let attempt = 0; ; attempt += 1) {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.maplibregl-map')).toBeVisible({ timeout: 90_000 });
    let state = 'pending';
    await expect.poll(async () => {
      state = await page.evaluate(() => (/^[\d,]+ (real buildings|buildings in .+ · [\d,]+ drawn)$/.test(document.getElementById('bcount')?.textContent ?? '') ? 'loaded'
        : ((window as unknown as { __e2eCtxLost?: number }).__e2eCtxLost ?? 0) > 0 ? 'lost' : 'pending'));
      return state;
    }, { timeout: 150_000, intervals: [1_000, 2_000], message: `${path}: the ward never loaded` }).toMatch(/^(loaded|lost)$/);
    if (state === 'loaded') return;
    if (attempt > 0) throw new Error(`${path}: the map's WebGL context was lost before the ward loaded, twice`);
    test.info().annotations.push({ type: 'boot-context-lost', description: `${path}: reloaded once` });
  }
}

const watchContextLoss = (page: Page): Promise<unknown> => page.addInitScript(() => {
  const w = window as unknown as { __e2eCtxLost?: number };
  w.__e2eCtxLost = 0;
  document.addEventListener('webglcontextlost', () => { w.__e2eCtxLost = (w.__e2eCtxLost ?? 0) + 1; }, true);
});

interface CardRead {
  readonly html: string;
  readonly lines: readonly string[];
  readonly badges: number;
  readonly pageHas: number;
  /** review lines found INSIDE the Height cell (must always be 0) */
  readonly inCell: number;
  /** the review block: how many exist, its width against the card's, whether it follows the facts grid, and whether it is in the card at all */
  readonly blocks: number;
  readonly blockWidth: number;
  readonly cardWidth: number;
  readonly followsFacts: boolean;
  readonly inCard: boolean;
}

/** The Height cell and the review block, read in one go: the cell's HTML, the lines' text, where the block sits, and how many review nodes the whole page holds. */
const readCell = (page: Page): Promise<CardRead> => page.locator('#bcH').evaluate((h) => {
  const block = document.getElementById('bcHReview');
  const card = document.getElementById('bcard');
  return {
    html: h.innerHTML,
    lines: [...document.querySelectorAll('#bcHReview .bc-hreview')].map((x) => x.textContent ?? ''),
    badges: h.querySelectorAll('.bc-hbadge').length,
    pageHas: document.querySelectorAll('.bc-hreview, #bcHReview, .bc-hreviews').length
      + (/bc-hreview|bcHReview/.test(document.documentElement.outerHTML) ? 1 : 0),
    inCell: h.querySelectorAll('.bc-hreview').length,
    blocks: document.querySelectorAll('#bcHReview').length,
    blockWidth: block?.getBoundingClientRect().width ?? 0,
    cardWidth: card?.getBoundingClientRect().width ?? 0,
    followsFacts: block?.previousElementSibling?.classList.contains('bc-stats') ?? false,
    inCard: block !== null && card !== null && card.contains(block) && !h.contains(block),
  };
});

const heightPainted = (page: Page) => expect.poll(async () => (await readCell(page)).html, { timeout: 15_000 }).toMatch(/\d\.\d/);

/**
 * Same-origin requests the page made (not /api), minus the idle prefetch of OTHER areas' files (`ward-prefetch.ts`, which runs on its own
 * clock and so differs from one load to the next with or without the flag): the flagged page must make no request the unflagged one does not.
 */
function trackRequests(page: Page, own: string): Set<string> {
  const seen = new Set<string>();
  const otherArea = new RegExp(`^/heat-map/data/(?!${own}\\b|surface-meta)`);
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (u.hostname === '127.0.0.1' && !u.pathname.startsWith('/api/') && !otherArea.test(u.pathname)) seen.add(u.pathname);
  });
  return seen;
}

test.describe('height review flag, desktop', () => {
  test.setTimeout(300_000);
  test.use({ viewport: { width: 1440, height: 900 } });

  test('Amazon baseline is 71.5 m, as on origin/main (green only once WP-1 has reverted the 86 m baseline edit)', () => {
    expect(BASELINE_H, 'the Financial District file carries Amazon at the 2023 baseline height').toBe(71.5);
  });

  test('flag OFF: the Amazon card has no review markup anywhere, and the flag leaves the Height cell byte-identical', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium-tier0', 'DOM checks: one tier is enough');
    await watchContextLoss(page);
    const offRequests = trackRequests(page, 'financial-district');
    await boot(page, FD);
    await openCard(page, AMAZON.idx, title(FD_FILE, AMAZON.idx));
    await heightPainted(page);
    const off = await readCell(page);
    expect(off.pageHas, 'no .bc-hreview node and no "bc-hreview" text anywhere in the page').toBe(0);
    expect(off.lines).toEqual([]);
    expect(off.html).toContain(`${BASELINE_H.toFixed(1)}&nbsp;m`);

    const on = await page.context().newPage();
    await watchContextLoss(on);
    const onRequests = trackRequests(on, 'financial-district');
    await boot(on, `${FD}?heightReview=1`);
    await openCard(on, AMAZON.idx, title(FD_FILE, AMAZON.idx));
    await heightPainted(on);
    const flagged = await readCell(on);
    expect(flagged.html, 'the Height cell (#bcH innerHTML) is byte-identical with the flag on and off, for the same building').toBe(off.html);
    expect(flagged.inCell, 'no review line inside the Height cell').toBe(0);
    expect(flagged.badges, 'the badge is still there').toBe(off.badges);
    expect([...onRequests].filter((u) => !offRequests.has(u)), 'the flag adds no network request').toEqual([]);
    expect([...onRequests].filter((u) => /heights?-(current|review|confidence)/.test(u)), 'the CURRENT inventory is bundled, never fetched').toEqual([]);
    await on.close();
  });

  test('flag ON: Amazon carries an Evidence-class line (from its rung) and a Documented-record line that names the baseline height heat and solar use', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium-tier0', 'DOM checks: one tier is enough');
    await watchContextLoss(page);
    await boot(page, `${FD}?heightReview=1`);
    await openCard(page, AMAZON.idx, title(FD_FILE, AMAZON.idx));
    await heightPainted(page);
    const cell = await readCell(page);
    expect(cell.lines, 'two review lines: Amazon has a CURRENT record').toHaveLength(2);
    expect(cell.blocks, 'one review block').toBe(1);
    expect(cell.inCard && cell.followsFacts, 'the block is in the card, directly under the facts grid, and not inside the Height cell').toBe(true);
    expect(cell.inCell, 'no review line inside the Height cell').toBe(0);
    expect(cell.blockWidth, 'the review block is at least 60% of the card width').toBeGreaterThanOrEqual(0.6 * cell.cardWidth);
    const rows = await page.locator('#bcHReview .bc-hreview').evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom }; }));
    expect(rows[1].top, 'each line has its own row: the second starts below the first').toBeGreaterThanOrEqual(rows[0].bottom - 0.5);
    expect(cell.lines[0]).toBe(`Evidence class: ${CLASS_WORDS[CONFIDENCE_OF_SOURCE[AMAZON_RUNG]]} · ${/ob25d/.test(AMAZON_RUNG) ? '2023' : '2023 epoch'} · ${cell.lines[0].split(' · ')[2]}`);
    expect(cell.lines[1]).toContain(`Documented record: ${AMAZON.h.toFixed(1)} m · reported building height, Sep 2019`);
    expect(cell.lines[1]).toContain('source');
    expect(cell.lines[1]).toContain(`heat and solar use ${BASELINE_H.toFixed(1)} m`);
    await expect(page.locator(`#bcHReview ${REVIEW} a[href^="https://"]`)).toHaveCount(1);
    expect(cell.lines.join(' ')).not.toMatch(/validat|calibrat|verif|accura|bankab/i);
    /* the Height number itself is still the baseline's */
    expect((await page.locator('#bcH .bc-hv').textContent()) ?? '').toBe(`${BASELINE_H.toFixed(1)}\u00a0m`);
    await page.locator('#bcard').screenshot({ path: info.outputPath('card-desktop-amazon-flag-on.png') });
  });

  test('flag ON: a satellite-estimate building with no CURRENT record carries exactly one review line, and the badge stays', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium-tier0', 'DOM checks: one tier is enough');
    expect(OB25D_IDX, 'the Financial District has an ob25d building with a band').toBeGreaterThanOrEqual(0);
    await watchContextLoss(page);
    await boot(page, `${FD}?heightReview=1`);
    await openCard(page, OB25D_IDX, title(FD_FILE, OB25D_IDX));
    await heightPainted(page);
    const cell = await readCell(page);
    expect(cell.lines).toEqual(['Evidence class: satellite model · 2023 · one pooled comparison, not per building']);
    expect(cell.blocks).toBe(1);
    expect(cell.blockWidth, 'the review block is at least 60% of the card width').toBeGreaterThanOrEqual(0.6 * cell.cardWidth);
    expect(cell.badges, 'the existing badge is still printed before the provenance line').toBe(1);
    /* the block follows the selection: Amazon (two lines) then this building (one) leaves one line, and Close leaves none */
    await openCard(page, AMAZON.idx, title(FD_FILE, AMAZON.idx));
    await expect.poll(async () => (await readCell(page)).lines.length, { timeout: 30_000 }).toBe(2);
    await openCard(page, OB25D_IDX, title(FD_FILE, OB25D_IDX));
    await expect.poll(async () => (await readCell(page)).lines.length, { timeout: 30_000 }).toBe(1);
    expect((await readCell(page)).blocks, 'a repaint replaces the block, it never stacks a second one').toBe(1);
    await page.locator('#bcX').click();
    await expect(page.locator('#bcard')).toBeHidden();
    expect((await readCell(page)).blocks, 'Close removes the block').toBe(0);
    await openCard(page, OB25D_IDX, title(FD_FILE, OB25D_IDX));
    await heightPainted(page);
    await page.locator('#bcard').screenshot({ path: info.outputPath('card-desktop-ob25d-flag-on.png') });
  });

  test('Kolkata with the flag: no review line, and the card is what it is without it', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium-tier0', 'DOM checks: one tier is enough');
    expect(KOLKATA_IDX).toBeGreaterThanOrEqual(0);
    await watchContextLoss(page);
    await boot(page, KOLKATA);
    const off = await openAndRead(page, KOLKATA_IDX, title(KOLKATA_FILE, KOLKATA_IDX));
    /* The unflagged page has given what it was opened for: close it, so two WebGL pages never compete for the runner's one software renderer. */
    await page.close();

    const on = await page.context().newPage();
    await watchContextLoss(on);
    await boot(on, `${KOLKATA}?heightReview=1`);
    const flagged = await openAndRead(on, KOLKATA_IDX, title(KOLKATA_FILE, KOLKATA_IDX));
    expect(flagged.lines, 'zero review lines on Kolkata').toEqual([]);
    expect(flagged.blocks, 'and no review block').toBe(0);
    expect(flagged.html, 'the Height cell is byte-identical').toBe(off.html);
    expect(flagged.pageHas).toBe(0);
    await on.close();
  });
});

test.describe('height review flag, phone (390 x 844)', () => {
  test.setTimeout(300_000);
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  /** The phone card's geometry: where it sits, whether any review line leaves the phone width, and where the title card's last line ends. */
  const geometry = (page: Page) => page.evaluate(() => {
    const c = document.getElementById('bcard')!.getBoundingClientRect();
    const h = document.getElementById('bcH')!;
    return {
      cardTop: c.top, cardX: c.x, cardRight: c.right,
      lines: [...document.querySelectorAll('#bcard .bc-hreview')].map((x) => { const r = x.getBoundingClientRect(); return { x: r.x, right: r.right }; }),
      hOverflow: h.scrollWidth - h.clientWidth,
      pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      titleBottom: document.getElementById('coord')!.getBoundingClientRect().bottom,
    };
  });

  async function openOnPhone(page: Page, idx: number, name: string, query = '?heightReview=1'): Promise<void> {
    await page.addInitScript(() => { try { sessionStorage.setItem('obos:entry-note-seen', '1'); sessionStorage.setItem('obos:rotate-nudge-dismissed', '1'); } catch { /* none */ } });
    await watchContextLoss(page);
    await boot(page, `${FD}${query}`);
    await openCard(page, idx, name);
    await heightPainted(page);
    await expect(page.locator('#bcard')).toBeVisible({ timeout: 30_000 });
    await page.waitForTimeout(1_500);   // the peek settles
  }

  /** The Height cell's sideways overflow with the review block taken out (the cell's own, pre-existing overflow, if any). Run last: it removes the block. */
  const hOverflowWithoutReview = (page: Page): Promise<number> => page.evaluate(() => {
    document.getElementById('bcHReview')?.remove();
    const h = document.getElementById('bcH')!;
    return h.scrollWidth - h.clientWidth;
  });

  /** Grow the phone's peek to the whole card, through its own "All details" button, and wait for the state to settle. */
  async function expandCard(page: Page): Promise<void> {
    await page.locator('#bcExpand').click();
    await expect(page.locator('#bcard')).toHaveAttribute('data-peek', '0');
    await page.waitForTimeout(800);
  }

  test('a satellite-estimate building: the review line is held back in the peek, shows once the card is grown, and stays inside the phone and below the title card', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium-tier0', 'DOM checks: one tier is enough');
    await openOnPhone(page, OB25D_IDX, title(FD_FILE, OB25D_IDX));
    await expect(page.locator(`#bcHReview ${REVIEW}`)).toHaveCount(1);
    await expect(page.locator('#bcard'), 'the card opens as a peek').toHaveAttribute('data-peek', '1');
    await expect(page.locator(`#bcHReview ${REVIEW}`), 'the peek holds the review line back').toBeHidden();
    await expect(page.locator('#bcHReview'), 'and the block with it (no empty rule or padding in the peek)').toBeHidden();
    const g = await geometry(page);
    expect(g.cardX).toBeGreaterThanOrEqual(0);
    expect(g.cardRight, 'the card is inside the phone width').toBeLessThanOrEqual(390.5);
    expect(g.hOverflow, 'the Height cell does not scroll sideways').toBeLessThanOrEqual(1);
    expect(g.pageOverflow, 'the page gains no horizontal scroll').toBeLessThanOrEqual(0);
    expect(g.cardTop, 'the peek stays below the title card').toBeGreaterThan(g.titleBottom);
    await page.screenshot({ path: info.outputPath('card-phone-ob25d-flag-on.png') });
    await expandCard(page);
    await expect(page.locator(`#bcHReview ${REVIEW}`), 'the grown card shows it').toBeVisible();
    const grown = await geometry(page);
    for (const l of grown.lines) { expect(l.x).toBeGreaterThanOrEqual(0); expect(l.right).toBeLessThanOrEqual(390.5); }
    expect(grown.pageOverflow).toBeLessThanOrEqual(0);
    expect(grown.hOverflow, 'the review line adds no sideways overflow to the Height cell').toBeLessThanOrEqual(await hOverflowWithoutReview(page));
    await page.screenshot({ path: info.outputPath('card-phone-ob25d-flag-on-expanded.png') });
  });

  test('Amazon: the flag does not lift the peek above where it is without the flag; both review lines show once the card is grown', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium-tier0', 'DOM checks: one tier is enough');
    /* Without the flag first: where the peek stands is the reference. */
    await openOnPhone(page, AMAZON.idx, title(FD_FILE, AMAZON.idx), '');
    await expect(page.locator('#bcard')).toHaveAttribute('data-peek', '1');
    const off = await geometry(page);
    expect(off.lines, 'no review line without the flag').toEqual([]);
    await page.screenshot({ path: info.outputPath('card-phone-amazon-flag-off.png') });

    const on = await page.context().newPage();
    await openOnPhone(on, AMAZON.idx, title(FD_FILE, AMAZON.idx));
    await expect(on.locator('#bcard')).toHaveAttribute('data-peek', '1');
    await expect(on.locator(`#bcHReview ${REVIEW}`)).toHaveCount(2);
    for (const line of await on.locator(`#bcHReview ${REVIEW}`).all()) await expect(line, 'the peek holds the review lines back').toBeHidden();
    await expect(on.locator('#bcHReview'), 'and the block with them').toBeHidden();
    const peek = await geometry(on);
    info.annotations.push({ type: 'phone-peek-top', description: `flag off ${Math.round(off.cardTop)} px, flag on ${Math.round(peek.cardTop)} px, title card bottom ${Math.round(peek.titleBottom)} px` });
    expect(Math.abs(peek.cardTop - off.cardTop), 'the flagged peek starts at the same y as the unflagged peek').toBeLessThanOrEqual(1);
    expect(peek.cardTop, 'the flagged peek stays below the title card').toBeGreaterThan(peek.titleBottom);
    expect(peek.cardRight).toBeLessThanOrEqual(390.5);
    expect(peek.pageOverflow).toBeLessThanOrEqual(0);
    await on.screenshot({ path: info.outputPath('card-phone-amazon-flag-on.png') });

    /* The phone card does have a grown state (data-peek="0", by "All details"): the two lines are there. */
    await expandCard(on);
    for (const line of await on.locator(`#bcHReview ${REVIEW}`).all()) await expect(line).toBeVisible();
    const grown = await geometry(on);
    expect(grown.cardRight).toBeLessThanOrEqual(390.5);
    for (const l of grown.lines) { expect(l.x).toBeGreaterThanOrEqual(0); expect(l.right).toBeLessThanOrEqual(390.5); }
    expect(grown.pageOverflow).toBeLessThanOrEqual(0);
    expect(grown.hOverflow, 'the review lines add no sideways overflow to the Height cell').toBeLessThanOrEqual(await hOverflowWithoutReview(on));
    await on.screenshot({ path: info.outputPath('card-phone-amazon-flag-on-expanded.png') });
    await on.close();
  });
});

/**
 * `?roofReview=1`: the "Roof preview · N estimates · Analysis unchanged" note. It lives in the title column's flow (under the title card and the compass; on a phone,
 * under the title card), so it can never sit behind another card. Without the flag it is not created at all. The note is drawn by the relief renderer, which only the
 * GPU project loads (`chromium-relief`, local only, like the other relief specs); on the software-rendered tier-0 project there is nothing to draw, so only the
 * flag-off half runs there.
 */
test.describe('roof review note', () => {
  test.setTimeout(300_000);
  test.use({ viewport: { width: 1440, height: 900 } });
  const NOTE = '.roof-review-note';
  /** every box the note must clear: title card, compass, New-city card and tip toast, the building card, the right-hand panels, the left panels and the map's controls and attribution */
  const OTHERS = '#v2Title .tc, #v2Title .compass, .newcity, .toasts > *, #bcard, #legend, #aqiBlock, #v2Side, .mapstack .card, .toolbar, .attrib, .maplibregl-ctrl';
  const clearance = (page: Page) => page.evaluate(({ note, others }) => {
    const n = document.querySelector(note);
    if (!n) return null;
    const r = n.getBoundingClientRect();
    const hits: string[] = [];
    for (const e of document.querySelectorAll(others)) {
      const s = getComputedStyle(e);
      const q = e.getBoundingClientRect();
      if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0 || q.width === 0 || q.height === 0) continue;
      if (q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top) hits.push(`${e.tagName.toLowerCase()}${e.id ? `#${e.id}` : ''}.${String(e.className).split(' ')[0]}`);
    }
    return { hits, inside: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, w: r.width, h: r.height, text: n.textContent ?? '' };
  }, { note: NOTE, others: OTHERS });

  test('flag off: the note does not exist', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium-tier0', 'DOM check: one tier is enough');
    await watchContextLoss(page);
    await boot(page, FD);
    expect(await page.locator(NOTE).count()).toBe(0);
    expect(await page.evaluate(() => document.documentElement.outerHTML.includes('roof-review-note'))).toBe(false);
  });

  for (const size of [{ width: 1440, height: 900 }, { width: 1024, height: 768 }]) {
    test(`flag on, ${size.width} x ${size.height}: the note is fully visible and overlaps no panel, with and without the building card`, async ({ page }, info) => {
      test.skip(info.project.name !== 'chromium-relief', 'the note is drawn by the relief renderer: GPU project only');
      await page.setViewportSize(size);
      await watchContextLoss(page);
      await boot(page, `${FD}?roofReview=1`);
      await expect(page.locator(NOTE)).toBeVisible({ timeout: 120_000 });
      const closed = await clearance(page);
      expect(closed?.text).toMatch(/^Roof preview.*estimates?.*Analysis unchanged$/);
      expect(closed?.inside, 'inside the viewport').toBe(true);
      expect(closed?.hits, 'clear of every panel, card, control and the attribution').toEqual([]);
      await openCard(page, AMAZON.idx, title(FD_FILE, AMAZON.idx));
      await expect(async () => { expect((await clearance(page))?.hits).toEqual([]); }).toPass({ timeout: 30_000 });
      await page.screenshot({ path: info.outputPath(`roof-note-${size.width}.png`) });
    });
  }

  test('flag on, phone 390 x 844: visible under the title card with the building card collapsed, gone while it is grown', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium-relief', 'the note is drawn by the relief renderer: GPU project only');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(() => { try { sessionStorage.setItem('obos:entry-note-seen', '1'); sessionStorage.setItem('obos:rotate-nudge-dismissed', '1'); } catch { /* none */ } });
    await watchContextLoss(page);
    await boot(page, `${FD}?roofReview=1`);
    await expect(page.locator(NOTE)).toBeVisible({ timeout: 120_000 });
    expect((await clearance(page))?.hits).toEqual([]);
    await openCard(page, AMAZON.idx, title(FD_FILE, AMAZON.idx));
    await expect(page.locator('#bcard')).toHaveAttribute('data-peek', '1');
    await expect(page.locator(NOTE)).toBeVisible();
    const peek = await clearance(page);
    expect(peek?.inside).toBe(true);
    expect(peek?.hits, 'clear of the title card, the compass and the collapsed building card').toEqual([]);
    await page.screenshot({ path: info.outputPath('roof-note-390-collapsed.png') });
    await page.locator('#bcExpand').click();
    await expect(page.locator('#bcard')).toHaveAttribute('data-peek', '0');
    await expect(page.locator(NOTE), 'the grown card covers that row, so the note steps aside').toBeHidden();
  });
});
