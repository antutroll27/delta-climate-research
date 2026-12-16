import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CITIES } from '../../src/data/cities.ts';
import { REGISTRY } from '../../src/scripts/climate-engine/scope/registry.ts';
import { stationFor, stationPayload } from '../../src/lib/aqi/stations.ts';
import { HEIGHT_BADGE, WARD_NUMBERS_NOTE } from '../../src/data/hyderabad-copy.ts';

/**
 * HYDERABAD OPENS IN A BROWSER, AREA BY AREA, AND SAYS ONLY WHAT ITS HEIGHTS AND WARDS SUPPORT (AUDIT-final M6, a release gate).
 *
 * DATA-DRIVEN. The areas are the ones the scope registry marks `drawable` for in/hyderabad, so this file covers every area the
 * release makes public (three today, eight once wave 2 lands) without an edit. Before the release commit flips `drawable` there is
 * nothing to open, and the file says so with one skipped test.
 *
 * WHAT A BROWSER SEES THAT THE UNIT TESTS DO NOT (heat-map-second-city.spec.ts has the scar: a whole city once shipped dead under a
 * green unit suite):
 *   · the instrument mounts with no page error, on the area the route named (header, Area select, URL, coordinate);
 *   · the building card, per rung of the heights ladder present in the area: its title row (the building's name from `bNames`, else
 *     "#idx"); the area's badge (`.bc-hbadge`, mirrored in `#bcH[data-heights-badge]`) only beside an `ob25d` height (AUDIT-final
 *     B2), "Checked" in Jubilee Hills and "Not yet checked" everywhere else, never Validated or Calibrated; the 80 % band only on
 *     `ob25d`, worded "likely X–Y m", or "up to Y m" where its lower end is at the fill height (rule L2); a cited source link on
 *     `published` / `floors`; the fill wording; and the Floors row shown ONLY on the `floors` rung, printing the sourced count
 *     (`hFloors`, e.g. TCS Deccan Park 9), hidden on every other rung (height-provenance.ts `showFloorsRow`);
 *   · the methods card's wards sentence and the ground (terrain) note in the credits;
 *   · the Air card naming the nearest station and its distance, from a stubbed /api/air-quality built from stations.ts;
 *   · the phone credit chip naming Natural Earth.
 *
 * SLOW-CI DISCIPLINE (PR #103): on the software renderer a frame can take seconds, so nothing here waits for the camera to arrive
 * or for the solver to paint a temperature. A building is selected through the Solar list's own row handler (heat-map-app.ts
 * `onRow`, the path solar-pane.spec.ts drives with a ranked row), which paints the card synchronously and then eases the camera:
 * the assertions read the card's DOM, which is written before the first eased frame. Waits are expect / expect.poll with budgets
 * sized for a 2-CPU runner.
 */

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const HYD = REGISTRY.in.cities.hyderabad;
const AREAS: readonly string[] = Object.entries(HYD.areas).filter(([, e]) => e.drawable).map(([id]) => id);
const SHOWCASE = CITIES.hyderabad.showcase ?? AREAS[0];

const RUNGS = ['published', 'floors', 'ob25d', 'ob25d-unverified', 'fill'] as const;
type Rung = (typeof RUNGS)[number];

/** The only area whose `ob25d` heights carry "Checked" (HEIGHTS-STATEMENT Amendment 1; src/data/hyderabad-copy.ts HEIGHT_BADGE). */
const CHECKED_AREA = 'jubilee-hills';
/**
 * The word every OTHER area's `ob25d` heights carry (HEIGHTS-STATEMENT Amendment 4; QA M2). It is read from the source the card
 * prints (HEIGHT_BADGE) and must be exactly this, so a wave-2 area added with any other word fails here. Never "Checked",
 * "Validated" or "Calibrated".
 */
const OTHER_BADGE = 'Not yet checked';
const NEVER = /validated|calibrated/i;
function badgeFor(id: string): string {
  const word = (HEIGHT_BADGE as Readonly<Record<string, string>>)[id];
  if (word === undefined) throw new Error(`src/data/hyderabad-copy.ts HEIGHT_BADGE has no word for ${id}`);
  if (id === CHECKED_AREA) expect(word, `${id}: the conclusive laser check`).toBe('Checked');
  else expect(word, `${id}: only Jubilee Hills is Checked`).toBe(OTHER_BADGE);
  return word;
}
/** The 2026 corporations no line may use to place an area (P0-AUDIT section e: no official text or shape puts a square inside one).
    The methods card's one wards sentence (WARD_NUMBERS_NOTE) names them as facts about the whole city, once, and says it assigns no area to
    one; that sentence is removed before the page text is searched, so any OTHER line that names a corporation still fails. */
const CORPORATIONS_2026 = /Cyberabad|Malkajgiri/i;

interface AreaFile {
  readonly b: readonly (readonly number[])[];
  readonly heightTiers?: readonly Rung[];
  readonly hs?: readonly number[];
  readonly hb?: readonly (readonly [number, number] | null)[];
  readonly hRefs?: Readonly<Record<string, readonly string[]>>;
  readonly hFloors?: Readonly<Record<string, number>>;
  readonly bNames?: Readonly<Record<string, string>>;
}
const areaFile = (id: string): AreaFile => JSON.parse(readFileSync(join(ROOT, 'public/heat-map/data', `${id}.json`), 'utf8')) as AreaFile;

/** The fill height, and the band's words (height-provenance.ts `bandWords`, heights-PREREG Amendment A rule L2), restated here. */
const FILL_HEIGHT_M = 2.5;
const NBSP = '\u00a0';
const bandWords = ([lo, hi]: readonly [number, number]): string => (lo <= FILL_HEIGHT_M
  ? `up to ${Math.round(hi)}${NBSP}m` : `likely ${Math.round(lo)}–${Math.round(hi)}${NBSP}m`);
const ANY_BAND = /likely \d+–\d+|up to \d+/;

interface Pick {
  readonly rung: Rung;
  readonly idx: number;
  readonly refs: readonly string[];
  /** what the title row prints: the `bNames` name, else "#idx" (heat-map-app.ts, QA M3) */
  readonly title: string;
  /** the sourced floor count (`hFloors`), on a `floors` pick only */
  readonly floors: number | null;
  /** the band the card prints, on an `ob25d` pick only */
  readonly band: readonly [number, number] | null;
}

/**
 * One building per rung present in the area, read from the served file. A row needs three vertices to be pickable
 * (building-pick.ts `buildRegistry` skips the rest); an `ob25d` pick also needs a band, so the band rule has something to show,
 * and a `floors` pick needs its sourced count (`hFloors`), so the Floors row has something to show.
 */
interface RungSkip {
  readonly rung: Rung;
  readonly why: string;
}

function picksFor(id: string): { readonly picks: readonly Pick[]; readonly skipped: readonly RungSkip[] } {
  const d = areaFile(id);
  if (!d.heightTiers || !d.hs || !d.hb) throw new Error(`${id}.json carries no height provenance (heightTiers / hs / hb)`);
  const out: Pick[] = [];
  const skipped: RungSkip[] = [];
  for (const rung of RUNGS) {
    const t = d.heightTiers.indexOf(rung);
    /* A rung the area has no row of (after the completion gate a square can lose its floors rows) is SKIPPED and reported,
       never failed and never silently passed. */
    if (t < 0) { skipped.push({ rung, why: 'not in heightTiers' }); continue; }
    if (!d.hs.includes(t)) { skipped.push({ rung, why: 'no building row on this rung' }); continue; }
    const pickable = (i: number): boolean => d.hs![i] === t && (d.b[i].length - 1) / 2 >= 3;
    /* `ob25d`: one building of each band wording the area has, "likely X–Y m" and "up to Y m" (rule L2). */
    const wants: readonly ((i: number) => boolean)[] = rung === 'ob25d'
      ? [(i) => (d.hb![i]?.[0] ?? -1) > FILL_HEIGHT_M, (i) => d.hb![i] !== null && d.hb![i]![0] <= FILL_HEIGHT_M]
      : rung === 'floors' ? [(i) => d.hFloors?.[String(i)] !== undefined] : [() => true];
    const before = out.length;
    for (const want of wants) {
      const idx = d.hs.findIndex((_, i) => pickable(i) && want(i));
      if (idx < 0) continue;
      const k = String(idx);
      out.push({
        rung, idx, refs: d.hRefs?.[k] ?? [], title: d.bNames?.[k] ?? `#${idx}`,
        floors: rung === 'floors' ? d.hFloors![k] : null,
        band: rung === 'ob25d' ? d.hb[idx] as readonly [number, number] : null,
      });
    }
    if (rung === 'floors' && out.length === before) throw new Error(`${id}.json has floors rows but none with a sourced count (hFloors)`);
    if (out.length === before) skipped.push({ rung, why: 'rows present but none pickable (fewer than 3 vertices)' });
    else if (rung === 'ob25d' && out.length - before < 2) {
      skipped.push({ rung, why: `only the "${out[out.length - 1].band![0] > FILL_HEIGHT_M ? 'likely X–Y m' : 'up to Y m'}" band wording occurs` });
    }
  }
  return { picks: out, skipped };
}

const plain = (html: string): string => html.replace(/<[^>]+>/g, '');

/** The /api/air-quality answer the handler would build for this area: its nearest monitor from stations.ts, live, CPCB's own figure. */
function airPayload(key: string, now = new Date()) {
  const st = stationFor(key);
  if (st === null) throw new Error(`stations.ts AREAS has no monitor for ${key}: every released Hyderabad area needs one`);
  const at = new Date(now.getTime() - 20 * 60_000).toISOString();
  const sub = (parameter: string, avg: number) => ({ parameter, avg, min: avg - 4, max: avg + 6, hourly: null });
  return {
    station: st,
    body: {
      current: {
        schema: 2, area_id: key, served_at: now.toISOString(), state: 'live', observed_at: at,
        source: { owner: st.owner, via: 'CPCB', standard: 'CPCB National AQI' },
        station: stationPayload(st),
        result: { origin: 'cpcb', aqi: 96, category: 'satisfactory', dominant: 'pm10', window_h: 24,
          subindices: [sub('pm25', 71), sub('pm10', 96), sub('no2', 24), sub('so2', 6), sub('co', 33), sub('o3', 21)] },
      },
      history: null,
    },
  };
}

/** The page's text without the bundles' inline script and style: every panel, open or folded. */
const pageText = (page: Page): Promise<string> => page.evaluate(() => {
  const c = document.body.cloneNode(true) as HTMLElement;
  for (const x of c.querySelectorAll('script,style,template,noscript')) x.remove();
  return c.textContent ?? '';
});

/**
 * Select building `idx` through the Solar list's row handler; retried until the card's title row shows `title` (its `bNames` name,
 * else "#idx"; the registry fills on ward load).
 */
async function openCard(page: Page, idx: number, title: string): Promise<void> {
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
    await expect(page.locator('#bcId')).toHaveText(title, { timeout: 3_000 });
  }).toPass({ timeout: 60_000, intervals: [500, 1_000, 2_000] });
}

/**
 * Open the area and wait for ITS building count. A WebGL context lost on the map's own canvas before the ward loads leaves MapLibre
 * dead for good: it aborts the style request and never recovers, so the count stays "—". MEASURED 2026-12-06 on a loaded Mac, on
 * the first page load after the preview server starts, for Kolkata's Ballygunge as much as for Hyderabad (RELEASE-PREP.md, "app
 * findings"). That is a console-wide boot defect, not a Hyderabad one, so it gets ONE reload, ANNOTATED on the test so it is never
 * silent; a second loss, or a ward that fails to load with no loss, fails here.
 */
async function boot(page: Page, path: string): Promise<void> {
  for (let attempt = 0; ; attempt += 1) {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.maplibregl-map')).toBeVisible({ timeout: 90_000 });
    let state = 'pending';
    await expect.poll(async () => {
      state = await page.evaluate(() => (/^[\d,]+ real buildings$/.test(document.getElementById('bcount')?.textContent ?? '') ? 'loaded'
        : ((window as unknown as { __e2eCtxLost?: number }).__e2eCtxLost ?? 0) > 0 ? 'lost' : 'pending'));
      return state;
    }, { timeout: 150_000, intervals: [1_000, 2_000], message: `${path}: the ward never loaded (building count still the boot dash)` }).toMatch(/^(loaded|lost)$/);
    if (state === 'loaded') return;
    if (attempt > 0) throw new Error(`${path}: the map's WebGL context was lost before the ward loaded, twice`);
    test.info().annotations.push({ type: 'boot-context-lost', description: `${path}: the map's WebGL context was lost before the ward loaded; reloaded once` });
  }
}

/** What the Height cell says, read in one go. */
const heightCell = (page: Page) => page.locator('#bcH').evaluate((h) => ({
  html: h.innerHTML,
  text: h.textContent ?? '',
  title: h.getAttribute('title') ?? '',
  badgeAttr: h.getAttribute('data-heights-badge'),
  badges: [...h.querySelectorAll('.bc-hbadge')].map((x) => x.textContent ?? ''),
  links: [...h.querySelectorAll('a[href]')].map((a) => a.getAttribute('href') ?? ''),
  floorsRowHidden: (document.getElementById('bcF')?.parentElement as HTMLElement | null)?.hidden ?? null,
  floorsText: document.getElementById('bcF')?.textContent ?? '',
}));

if (AREAS.length === 0) {
  test('Hyderabad: no area is drawable yet, so there is nothing to open', () => {
    test.skip(true, 'the release commit has not flipped drawable for any in/hyderabad area');
  });
}

test.describe('Hyderabad, every drawable area', () => {
  /* One boot per area carries every check, because a boot is the expensive part on CI (a 2-CPU runner with SwiftShader). Nothing
     waits for the solver's first temperature, which is what pushed second-city to 240 s. */
  test.setTimeout(300_000);
  test.use({ viewport: { width: 1440, height: 900 } });

  for (const id of AREAS) {
    const key = `in/hyderabad/${id}`;
    const ward = CITIES.hyderabad.wards.find((w) => w.id === id);

    test(`${id}: mounts, names itself, says what its heights and wards support, and shows its nearest air monitor`, async ({ page }, info) => {
      test.skip(info.project.name !== 'chromium-tier0', 'DOM and state checks: one tier is enough');
      if (!ward) throw new Error(`${id} is drawable but has no ward-table row in src/data/cities.ts`);
      const name = ward.name.replace(/<[^>]+>/g, '');
      const thrown: string[] = [];
      page.on('pageerror', (error) => thrown.push(String(error)));
      const air = airPayload(key);
      await page.route('**/api/air-quality*', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(air.body) }));
      /* Only a canvas IN the document reaches this capture listener: the render-quality and caps probes lose detached contexts on purpose. */
      await page.addInitScript(() => {
        const w = window as unknown as { __e2eCtxLost?: number };
        w.__e2eCtxLost = 0;
        document.addEventListener('webglcontextlost', () => { w.__e2eCtxLost = (w.__e2eCtxLost ?? 0) + 1; }, true);
      });

      const path = `/heat-map/${key}/`;
      /* THE MOUNT, then the ward's own artefact: a real building count, not the boot dash. */
      await boot(page, path);
      await expect(page.locator('.maplibregl-map canvas').first()).toBeAttached({ timeout: 90_000 });
      const count = Number(((await page.locator('#bcount').textContent()) ?? '').replace(/[^0-9]/g, ''));
      expect(count, `${id}: the count is the served file's`).toBe(areaFile(id).b.length);

      /* THE HEADER, THE AREA SELECT AND THE ADDRESS follow the area the route named. */
      await expect(page.locator('#pname')).toHaveText(name);
      await expect(page.locator('#coord')).toHaveText(`${ward.lat.toFixed(3)}° N · ${ward.lon.toFixed(3)}° E`);
      await expect(page.locator('.stage')).toHaveAttribute('data-area', key);
      await expect(page.locator('select[data-scope="area"]')).toHaveValue(key);
      await expect(page.locator('#scope-area-trigger [data-select-value]')).toHaveText(name);
      expect(new URL(page.url()).pathname).toBe(path);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');

      /* THE BODY LINE is the record this page resolves (it reaches the ward record and the brief, not the console face): a 2016 GHMC
         ward, or for Kokapet, outside the 2016 GHMC, its mandal. No line anywhere on the page names a 2026 corporation. */
      if (id.startsWith('kokapet')) expect(ward.body, `${id}: body`).toMatch(/mandal/i);
      else expect(ward.body, `${id}: body`).toMatch(/2016 GHMC wards? \d+/);
      expect(ward.body, `${id}: body`).not.toMatch(CORPORATIONS_2026);
      expect(ward.body, `${id}: body`).not.toMatch(/corporation|\b2026\b/i);
      const text = await pageText(page);
      expect(text, `${id}: the wards sentence is on the page`).toContain(WARD_NUMBERS_NOTE);
      expect(text.split(WARD_NUMBERS_NOTE).join(''), `${id}: a 2026 corporation named outside the wards sentence`).not.toMatch(CORPORATIONS_2026);

      /* THE METHODS CARD's Hyderabad rows (HeatCards.astro, `li[data-note]`): the wards sentence and the ground (terrain) note (founder D8; a wave-2 area states its own figure). The credits'
         GLO-30 line says it is a surface model, and the relief label says this area's terrain file was read. */
      const method = page.locator('[data-v2-card="method"]');
      await expect(method.locator('li[data-note="Wards"]')).toHaveCount(1);
      await expect(method.locator('li[data-note="Wards"]')).toContainText('Our areas are 2.8 km study squares, not official wards.');
      /* TESTED, NOT PASSING (founder wording 2026-12-16; p5-lst/RESULT.md): the chip's short form and the full sentence, never the old "not yet checked". */
      await expect(page.locator('#conf')).toHaveText('Heat accuracy: tested in Hyderabad, not yet passing', { timeout: 60_000 });
      await expect(page.locator('#seasonNote')).toHaveText('Tested against satellite readings in three Hyderabad areas, October–May 2023–2026. It has not passed our accuracy check yet, so treat the colours as a model, not a measurement.');
      expect(await pageText(page), `${id}: the old claim`).not.toContain('not yet checked for this city');
      /* A 2.8 km square is no ward: the general interface says "area" (data/cities.ts `calledWard`; Kolkata's and Bengaluru's text is unchanged). */
      await expect(page.locator('[data-side-pane="explore"] h2')).toHaveText('Explore the area');
      await expect(page.locator('[data-v2-card="record"] > .row .micro')).toHaveText('Area record');
      /* No area record here (src: publishes false), so no "prototype" chip, no brief button, and the sentence says so without saying nothing is measured. */
      await expect(page.locator('[data-v2-card="record"] .chip')).toHaveCount(0);
      await expect(page.locator(`[data-v2-for="${key}"][data-v2-record]`)).toHaveText(`There is no downloadable area record for ${name} yet. How sure the heat colours are, and the source and licence of every dataset OBOS uses, are listed below.`);
      await expect(page.locator('[data-v2-card="brief"]')).toHaveCount(0);
      await expect(page.locator('[data-v2-card="how-sure"]')).toHaveCount(1);
      await expect(page.locator('[data-v2-card="licences"]')).toHaveCount(1);
      await expect(page.locator('#v2ReadingsPill')).toContainText('Area readings');
      await expect(page.locator('[data-v2-more]')).toHaveAttribute('aria-label', /about this area$/);
      await expect(page.locator('[data-v2-crumb]')).toHaveAttribute('title', 'Switch city or area');
      await expect(method.locator('li[data-note="Ground"]')).toHaveCount(1);
      await expect(method.locator('li[data-note="Ground"]'))
        .toContainText(/Ground height comes from a 30 m satellite surface model that includes roofs and trees; here it sits about [\d.–]+\sm above laser-measured ground\./); /* \s: a no-break space joins the figure to its unit */
      expect((await method.textContent()) ?? '', `${id}: the methods card`).not.toMatch(NEVER);
      await expect(page.locator('#terrLab').first()).toHaveText('ground 1:1 · indicative relief', { timeout: 60_000 });
      const chip = page.locator('.st-attrib .attrib');
      await chip.click();
      const credits = page.locator('#v2Credits');
      await expect(credits).toBeVisible();
      await expect(credits).toContainText('Ground: produced using Copernicus WorldDEM-30');
      await expect(credits).toContainText('a surface model (roofs and canopy included), averaged onto the model grid');
      await page.locator('#v2Credits [data-pop-close]').click();

      /* THE BUILDING CARD, one building per rung the area has. */
      const { picks, skipped } = picksFor(id);
      for (const { rung, why } of skipped) {
        info.annotations.push({ type: 'rung-skipped', description: `${id} ${rung}: ${why}` });
        console.log(`[rung-skipped] ${id} ${rung}: ${why}`);
      }
      console.log(`[rungs-exercised] ${id}: ${picks.map((p) => `${p.rung}#${p.idx}${p.band ? `[${p.band[0]}-${p.band[1]}]` : ''}${p.floors !== null ? `{F${p.floors}}` : ''}`).join(' ')}`);
      expect(picks.map((p) => p.rung), `${id}: the area has Open Buildings heights to badge`).toContain('ob25d');
      for (const { rung, idx, refs, title, floors, band } of picks) {
        await openCard(page, idx, title);
        await expect.poll(async () => (await heightCell(page)).text, { timeout: 15_000, message: `${id} #${idx}: the Height cell painted` }).toMatch(/\d\.\d\sm/); /* a no-break space since QA M2 */
        const cell = await heightCell(page);
        const at = `${id} #${idx} (${rung})`;
        expect(cell.text, `${at}: never Validated or Calibrated`).not.toMatch(NEVER);
        expect(cell.title, `${at}: tooltip never Validated or Calibrated`).not.toMatch(NEVER);
        expect((await page.locator('#bcard').textContent()) ?? '', `${at}: the whole card (landmark block included)`).not.toMatch(NEVER);
        if (rung === 'floors') {
          /* The one rung whose floor count was counted: the row shows it, never round(h / 3.2) (QA M3). */
          expect(cell.floorsRowHidden, `${at}: the Floors row shows on the floors rung`).toBe(false);
          expect(cell.floorsText, `${at}: the Floors row prints the sourced count (hFloors)`).toBe(String(floors));
        } else {
          expect(cell.floorsRowHidden, `${at}: the Floors row (h / 3.2, a count nobody counted) is hidden off the floors rung`).toBe(true);
        }
        if (rung === 'ob25d') {
          const word = badgeFor(id);
          expect(cell.badges, `${at}: the area's badge sits beside the satellite estimate`).toEqual([word]);
          expect(cell.badgeAttr, `${at}: #bcH[data-heights-badge]`).toBe(word);
          expect(cell.text, at).toContain('Satellite estimate, as measured in 2023 · Open Buildings 2.5D, median over the footprint');
          expect(cell.text, `${at}: the 80 % band, "up to Y m" where it reaches the fill height, else "likely X–Y m"`).toContain(` · ${bandWords(band!)}`);
          expect(Number(/^([\d.]+)\sm/.exec(cell.text)?.[1]), `${at}: a band only under 40 m`).toBeLessThanOrEqual(40);
        } else {
          expect(cell.badges, `${at}: no badge off the ob25d rung (AUDIT-final B2)`).toEqual([]);
          expect(cell.badgeAttr, at).toBe('');
          expect(/^Heights: (Checked|Not yet checked)\b/.test(cell.title), `${at}: the tooltip does not open with a badge`).toBe(false);
          expect(cell.text, `${at}: no band off the ob25d rung`).not.toMatch(ANY_BAND);
        }
        if (rung === 'published' || rung === 'floors') {
          expect(cell.text, at).toContain(rung === 'published' ? 'Published height · a published figure with a cited source' : 'From floor count · floors times a storey height for its use');
          expect(refs.length, `${at}: the data file cites a source`).toBeGreaterThan(0);
          expect(cell.links, `${at}: the card links the cited source`).toEqual([...refs]);
          await expect(page.locator('#bcH a').first()).toHaveText('source');
        } else {
          expect(cell.links, `${at}: only cited rungs link a source`).toEqual([]);
          expect(cell.text, `${at}: "From floor count" belongs to the floors rung`).not.toContain('From floor count');
        }
        if (rung === 'ob25d-unverified') expect(cell.text, at).toContain('Unverified height, as measured in 2023 · from satellite data above the range of the laser comparison');
        if (rung === 'fill') expect(cell.text, `${at}: fill says it is not a measurement`).toMatch(/No height data · .*not a measurement/);
        /* Case-sensitive on purpose: "Not yet checked" is allowed, the badge word "Checked" is not, off Jubilee Hills' ob25d rung. */
        expect(/\bChecked\b/.test(plain(cell.html)) && !(rung === 'ob25d' && id === CHECKED_AREA), `${at}: "Checked" only on Jubilee Hills' ob25d rung`).toBe(false);
        await page.locator('#bcX').evaluate((b) => (b as HTMLElement).click());
      }

      /* THE AIR CARD names the nearest monitor and its distance (stations.ts, the same table the API reads). */
      const card = page.locator('#aqiBlock');
      await expect(card).toBeVisible({ timeout: 60_000 });
      await expect(card.locator('.num')).toHaveText('96');
      await expect(card).toContainText(air.station.name);
      await expect(card).toContainText(`${(air.station.distance_m / 1000).toFixed(1)} km from the ${name} centre`);
      await expect(page.locator('#airPane')).not.toContainText('not yet covered');

      /* HUSSAIN SAGAR: no Secretariat label and no immersion or water-quality claim, on the page or in its served data. */
      if (id.startsWith('hussain-sagar')) {
        const forbidden = /Secretariat|immersion|water[- ]quality/i;
        expect(await pageText(page), `${id}: page text`).not.toMatch(forbidden);
        for (const suffix of ['', '-water', '-roads', '-trees', '-terrain']) {
          const res = await page.request.get(`/heat-map/data/${id}${suffix}.json`);
          if (!res.ok()) continue;
          const raw = await res.text();
          expect(raw.replace(/"b":\[\[[\s\S]*?\]\]/, ''), `${id}${suffix}.json`).not.toMatch(forbidden);
        }
      }

      expect(thrown, `${id} threw:\n${thrown.join('\n')}`).toEqual([]);
    });
  }
});

test.describe('Hyderabad on a phone', () => {
  test.setTimeout(180_000);
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test('the credit chip names Natural Earth where the long lead is hidden', async ({ page }, info) => {
    test.skip(AREAS.length === 0, 'no Hyderabad area is drawable yet');
    test.skip(info.project.name !== 'chromium-tier0', 'a DOM check: one tier is enough');
    await page.addInitScript(() => { try { sessionStorage.setItem('obos:entry-note-seen', '1'); sessionStorage.setItem('obos:rotate-nudge-dismissed', '1'); } catch { /* none */ } });
    await page.goto(`/heat-map/in/hyderabad/${SHOWCASE}/`, { waitUntil: 'domcontentloaded' });
    const chip = page.locator('.attrib').first();
    await expect(chip).toBeVisible({ timeout: 90_000 });
    await expect(chip.locator('.at-lead')).toBeHidden();
    await expect(chip.locator('.at-req')).toBeVisible();
    await expect(chip.locator('.at-req')).toContainText('Natural Earth');
  });
});
