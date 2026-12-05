// tests/e2e/obos-v2-honesty.spec.ts — OBOS v2 spec §5 [H] (plan S3.2 Step 2, S3.3 Step 6).
import { expect, test, type Page } from '@playwright/test';
import { openV2, stubAt, stubWeather, visibleText } from './obos-v2-helpers';

const CARD = '[data-v2-card="temp"]';
const pm = (s: string) => (s.match(/±/g) ?? []).length;
/** the rail icon, not the item centre: in icons mode the rail is clipped to 72 px (S2 audit F10) */
const go = (page: Page, section: string) => page.locator(`.nav-item[data-section="${section}"]`).click({ position: { x: 30, y: 22 } });

/** The phase control is the Explore panel's, visible since S5.1: a real click, as a reader does it (A-S3 audit F3 closed). */
const phase = async (page: Page, p: string): Promise<void> => {
  const b = page.locator(`#segPhase button[data-p="${p}"]`);
  await b.click();
};

/** A-S3 audit F2: the ward mark wears #lst's own class colour, and only a heat-ramp one (lstColor writes cyan/bronze/orange/red; the bridge maps each to --heat-*). */
async function markFollowsHero(page: Page): Promise<void> {
  await expect.poll(() => page.evaluate(() => (document.querySelector('[data-v2-lstsym]') as HTMLElement).style.color), { timeout: 10_000 })
    .toMatch(/^var\(--(cyan|bronze|orange|red)\)$/);
  const [lc, sc] = await page.evaluate(() => [document.getElementById('lst')!.style.color, (document.querySelector('[data-v2-lstsym]') as HTMLElement).style.color]);
  expect(lc).toMatch(/^var\(--(cyan|bronze|orange|red)\)$/);
  expect(sc, 'the ward mark must wear #lst\'s colour').toBe(lc);
}

/** H1/H2: the only ± a reader sees is the one applyConfidence wrote on #conf. */
async function singlePm(page: Page): Promise<number> {
  const conf = (await page.locator('#conf').textContent()) ?? '';
  expect(pm(conf)).toBeLessThanOrEqual(1);
  expect(pm(await visibleText(page, '#lst')), '#lst must show no band in v2').toBe(0);
  expect(pm(await visibleText(page, CARD))).toBe(pm(conf));
  /* A-S5 audit F1: the rule is one ± on the whole PAGE, so the Explore hero's mirror of the chip must not repeat it */
  expect(pm(await page.locator('body').innerText()), 'one ± on the whole page').toBe(pm(conf));
  return pm(conf);
}

test.describe('@v2 honesty', () => {
  test.setTimeout(180_000);

  test('@v2 [H] rain: outside the checked range, no ± at all', async ({ page }) => {
    await stubWeather(page, '2026-10-07T06:05:00Z');
    await openV2(page);
    await expect(page.locator('#conf')).toContainText('Outside checked range · wet surfaces', { timeout: 60_000 });
    expect(await singlePm(page)).toBe(0);
  });

  test('@v2 [H] night and peak: exactly the band on the chip', async ({ page }) => {
    await stubWeather(page, '2026-10-07T06:05:00Z');
    await openV2(page);
    await phase(page, 'night');
    await expect(page.locator('#conf')).toContainText(/Night level calibrated · ward detail unvalidated · ±\d\.\d °C · n=\d+/, { timeout: 60_000 });
    expect(await singlePm(page)).toBe(1);
    await markFollowsHero(page);
    await phase(page, 'peak');
    await expect(page.locator('#conf')).toContainText(/Indicative only · ±\d\.\d °C · n=\d+ · earlier set/, { timeout: 60_000 });
    expect(await singlePm(page)).toBe(1);
    await markFollowsHero(page);
    await expect(page.locator('#lstPhase')).toHaveText('modelled at 13:00');
  });

  /* 07:00 IST on 15 Oct is solar ~06:53, inside TRANSITION_HOURS [5, 9.5]. v1 prints "± 4.5" in #lst beside "~±7.5" on #conf here. */
  test('@v2 [H] sunrise window: the ~±7.5 °C at this hour is the ONLY ± (v1 shows two here)', async ({ page }) => {
    await stubAt(page, '2026-10-15T01:30:00Z');
    await openV2(page);
    await expect(page.locator('#conf')).toContainText(/~±7\.5 °C at this hour/, { timeout: 60_000 });
    expect(await singlePm(page)).toBe(1);
    /* the band v1 would have printed still exists in the DOM, hidden (CSS only: no app change) */
    expect(await page.locator('#lst .band').count()).toBe(1);
    await expect(page.locator('#lst .band')).toBeHidden();
    /* A-S3 audit F1: Met Norway only is a FORECAST, never "observed", and its mark is outlined */
    await expect(page.locator('#liveSrc')).toHaveText('Air now · Met Norway forecast');
    await expect(page.locator('[data-v2-airkind]')).toHaveText('forecast');
    await expect(page.locator('[data-v2-airkind]')).toHaveClass(/\bmodelled\b/);
    await expect(page.locator('[data-v2-airsym] svg path')).toHaveAttribute('stroke-dasharray', /./);
  });

  test('@v2 [H] an April night carries the seasonal note under the hero', async ({ page }) => {
    await stubAt(page, '2026-04-15T17:30:00Z');
    await openV2(page);
    await expect(page.locator(`${CARD} #seasonNote`)).toBeVisible({ timeout: 60_000 });
    await expect(page.locator('#conf')).toContainText('dry-season warm');
  });

  test('@v2 [H] Δ disclosure, surface-not-air lines, air row provenance follows the source', async ({ page }) => {
    await stubWeather(page, '2026-10-07T06:05:00Z');
    await openV2(page);
    const disc = page.locator(`${CARD} details.disc`);
    /* the door is always on the page; the sentence is one click, never hover-only */
    await expect(disc.locator('summary')).toBeVisible();
    await expect(disc.locator('summary')).toHaveText(/What the Δ is, and is not/);
    await expect(disc.locator('.body')).toBeHidden();
    await disc.locator('summary').click();
    await expect(disc).toContainText('NOT a measured urban heat island — published Kolkata surface UHI is 0.85–1.5 °C from 1 km satellite data, a different quantity.');
    await expect(disc.locator('.body')).toBeVisible();
    await expect(page.locator(CARD)).toContainText('Ground & rooftop surface');
    await expect(page.locator(CARD)).toContainText('Surface above 40 °C');
    await expect(page.locator('#liveSrc')).toHaveText('Air now · Dum Dum airport (16 km)');
    await expect(page.locator('#liveT')).toHaveText('31');
    await expect(page.locator('#wxLine')).toContainText('may differ over the ward');
    /* A-S3 audit F1: a fresh airport report is OBSERVED and its mark is solid */
    await expect(page.locator('[data-v2-airkind]')).toHaveText('observed');
    await expect(page.locator('[data-v2-airkind]')).toHaveClass(/\bmeasured\b/);
    await expect(page.locator('[data-v2-airsym] svg path')).not.toHaveAttribute('stroke-dasharray', /./);
    await expect(page.locator('[data-v2-airsym] svg path')).toHaveAttribute('fill', 'var(--ink-1)');
  });

  test('@v2 [H] the hero keeps a generous gap above and below it (founder)', async ({ page }) => {
    await stubWeather(page, '2026-10-07T06:05:00Z');
    await openV2(page);
    const row = await page.locator(`${CARD} .surface-k`).evaluate((e) => (e.closest('.row') as HTMLElement).getBoundingClientRect().bottom);
    const lst = await page.locator('#lst').evaluate((e) => { const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom }; });
    const conf = await page.locator('#conf').evaluate((e) => e.getBoundingClientRect().top);
    /* A-S3 audit F9: pinned to the approved preview (19.6 / 19.6 px measured) and to the declared margin, so a regressed gap cannot pass */
    expect(await page.locator('#lst').evaluate((e) => getComputedStyle(e).margin)).toBe('16px 0px 14px');
    expect(lst.top - row, 'gap above the hero').toBeGreaterThanOrEqual(19);
    expect(lst.top - row, 'gap above the hero').toBeLessThanOrEqual(21);
    expect(conf - lst.bottom, 'gap below the hero').toBeGreaterThanOrEqual(19);
    expect(conf - lst.bottom, 'gap below the hero').toBeLessThanOrEqual(21);
  });

  test('@v2 [H] the temperature card shows on Overview, Heat and Scenarios only; Heat adds its legend and method cards', async ({ page }) => {
    await stubWeather(page, '2026-10-07T06:05:00Z');
    await openV2(page);
    for (const [s, shown] of [['overview', true], ['heat', true], ['scenarios', true], ['air', false], ['solar', false], ['weather', false], ['methods', false]] as const) {
      await go(page, s);
      await expect(page.locator(CARD)).toBeVisible({ visible: shown });
    }
    await go(page, 'heat');
    await expect(page.locator('#patternNote')).toHaveText(/^Block pattern illustrative · r \d\.\d\d$/);
    await expect(page.locator('[data-v2-card="heat-legend"]')).toContainText('Satellite-checked surface temperature, not air temperature.');
    const method = page.locator('[data-v2-card="method"]');
    await expect(method.locator('summary').first()).toHaveText(/How this was checked/);
    await method.locator('summary').first().click();
    await expect(method).toContainText('ward-scenes of NASA ECOSTRESS');
    await go(page, 'overview');
    await expect(page.locator('[data-v2-card="heat-legend"]')).toBeHidden();
  });
  test('@v2 [H] Sun card: geometry only stays visible and explains itself in the app\'s words; the scale bar is the live one', async ({ page }) => {
    await stubWeather(page, '2026-10-07T06:05:00Z');
    await openV2(page);
    await expect(page.locator('#v2SunCard')).toBeVisible({ timeout: 60_000 });
    await expect(page.locator('#sunLineNote')).toBeVisible();
    await page.locator('#sunLineNote').click();
    const title = await page.locator('#sunLineNote').getAttribute('title');
    expect(title).toContain('failed its pre-registered night placebo (p = 5.4e-07)');
    await expect(page.locator('[data-sun="note"]')).toHaveText(title!);
    await expect(page.locator('[data-sun="line"]')).toHaveText(/^(\d+° azimuth · sets \d\d:\d\d|rises \d\d:\d\d)$/);
    const box = await page.locator('#sunLineNote').boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(24);
    /* the app's own sentence is what assistive technology reads */
    await expect(page.locator('#sunLineText')).toHaveText(/^sun (\d+° · \d+° up · sets \d\d:\d\d|below horizon · rises \d\d:\d\d)$/);
    /* MapLibre's scale control lives in the card, not on the map */
    await expect(page.locator('#v2SunCard .maplibregl-ctrl-scale')).toHaveCount(1);
    await expect(page.locator('#v2SunCard .maplibregl-ctrl-scale')).toContainText(/\d+\s(m|km)/);
  });

  /* rc3 (founder, 19 Oct): the scale bar in the Sun card's footer. The distance label sits clearly ABOVE the bar (6-8 px between them), so the two never overlap at any zoom or label width,
     and the bar has quarter divisions: five ticks (0, 1/4, 1/2, 3/4, 1), the middle one taller, that follow the live width MapLibre gives the control as the map zooms. */
  test('@v2 [H] scale bar: the label never touches the bar at three zoom levels, and five ticks track its live width', async ({ page }) => {
    await stubAt(page, '2026-10-15T06:05:00Z');
    await page.setViewportSize({ width: 1440, height: 900 });
    await openV2(page, '/heat-map/in/kolkata/ballygunge/?lab=1');
    await expect(page.locator('#v2SunCard')).toBeVisible({ timeout: 60_000 });
    const seen = new Set<string>();
    for (const zoom of [13.2, 15.4, 17.6]) {
      await page.evaluate((z) => (window as unknown as { __obosMap: { jumpTo: (o: { zoom: number }) => void } }).__obosMap.jumpTo({ zoom: z }), zoom);
      await page.waitForTimeout(600);
      const m = await page.evaluate(() => {
        const card = document.querySelector('#v2SunCard')!.getBoundingClientRect();
        const ctrl = document.querySelector<HTMLElement>('#v2SunCard .maplibregl-ctrl-scale')!;
        const tn = [...ctrl.childNodes].find((n) => n.nodeType === Node.TEXT_NODE && (n.textContent ?? '').trim() !== '')!;
        const rg = document.createRange(); rg.selectNodeContents(tn);
        const label = rg.getBoundingClientRect(), cr = ctrl.getBoundingClientRect();
        const bar = document.querySelector('#v2SunCard .scale-ticks')!.getBoundingClientRect();
        const ticks = [...document.querySelectorAll('#v2SunCard .scale-ticks > i')].map((t) => { const r = t.getBoundingClientRect(); return { cx: r.left + r.width / 2, h: r.height, top: r.top, bottom: r.bottom }; });
        return { text: (tn.textContent ?? '').trim(), label: { b: label.bottom, t: label.top, l: label.left, r: label.right }, bar: { l: bar.left, r: bar.right, t: bar.top, b: bar.bottom, w: bar.width },
          ctrlW: cr.width, styleW: parseFloat(ctrl.style.width), cardR: card.right, cardB: card.bottom, ticks };
      });
      seen.add(`${m.text}|${Math.round(m.styleW)}`);
      expect(m.text, `zoom ${zoom}: a distance`).toMatch(/^\d+\s(m|km)$/);
      const gap = m.bar.t - m.label.b;
      expect(gap, `zoom ${zoom} "${m.text}": the label's bottom to the bar's top is ${gap.toFixed(1)} px, not under 6`).toBeGreaterThanOrEqual(6);
      expect(gap, `and not loose either (${gap.toFixed(1)} px)`).toBeLessThanOrEqual(11);
      expect(m.label.r, 'the label stays inside the card').toBeLessThanOrEqual(m.cardR);
      expect(m.ticks.length, 'five ticks: 0, 1/4, 1/2, 3/4, 1').toBe(5);
      expect(Math.abs(m.bar.w - m.styleW), `the bar is as wide as the control MapLibre sized (${m.styleW})`).toBeLessThanOrEqual(1.5);
      m.ticks.forEach((t, i) => expect(Math.abs(t.cx - (m.bar.l + (m.bar.w * i) / 4)), `tick ${i} sits at ${i}/4 of the bar`).toBeLessThanOrEqual(1.5));
      expect(m.ticks[2].h, 'the middle tick is the tallest').toBeGreaterThan(m.ticks[1].h);
      expect(m.ticks[1].h).toBeCloseTo(m.ticks[3].h, 0);
      for (const t of m.ticks) expect(t.bottom, 'ticks stand on the bar line').toBeLessThanOrEqual(m.bar.b + 0.5);
    }
    expect(seen.size, 'the bar really changed across the three zooms').toBeGreaterThanOrEqual(2);
  });

  test('@v2 [H] Sun card at night: "Below horizon" and the rise time, no azimuth claimed', async ({ page }) => {
    await stubAt(page, '2026-10-15T17:30:00Z');          // 23:00 IST, the sun is down
    await openV2(page);
    await expect(page.locator('#v2SunCard')).toBeVisible({ timeout: 60_000 });
    await expect(page.locator('[data-sun="big"]')).toHaveText('Below');
    await expect(page.locator('[data-sun="unit"]')).toHaveText('horizon');
    await expect(page.locator('[data-sun="line"]')).toHaveText(/^rises \d\d:\d\d$/);
    await expect(page.locator('[data-sun="az"]')).toBeHidden();
  });
  /* A-S3 audit F4: #legend scrolls with its bar hidden, so on Heat the honesty cards sat below a fold nothing announced. */
  for (const [w, h] of [[1440, 900], [1280, 720]] as const) {
    test(`@v2 [H] Heat at ${w} x ${h}: the right column fades while there is more below, and the method card is reachable`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await stubWeather(page, '2026-10-07T06:05:00Z');
      await openV2(page);
      await go(page, 'heat');
      const col = page.locator('#legend');
      await expect(col).toHaveAttribute('data-v2-scroll', '1');
      expect(await col.evaluate((e) => getComputedStyle(e).maskImage), 'the cue is a fade on the column').not.toBe('none');
      await page.locator('[data-v2-card="method"] summary').first().scrollIntoViewIfNeeded();
      await expect(page.locator('[data-v2-card="method"] summary').first()).toBeVisible();
      await col.evaluate((e) => { e.scrollTop = e.scrollHeight; });
      await expect(col).toHaveAttribute('data-v2-scroll', '0');                // the fade lifts at the end: the last line is never faded
      expect(await col.evaluate((e) => getComputedStyle(e).maskImage)).toBe('none');
      /* the last line of the legend/method cards is wholly inside the column when scrolled to the end */
      const last = await page.locator('[data-v2-card="method"]').boundingBox(), c = await col.boundingBox();
      expect(last!.y + last!.height).toBeLessThanOrEqual(c!.y + c!.height + 1);
    });
  }
});
