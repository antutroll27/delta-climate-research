import { expect, test } from '@playwright/test';


/* FLIP: the rail-contrast helper (contrastOf) and the map-card width helper (assertPair) went with the v1 rail tests that used them; obos-v2-contrast.spec.ts holds contrast. */
test.describe('paired heat-map comparison', () => {
  test('settles an atomic comparison, updates state, and exposes the Brief', async ({ page }) => {
    test.setTimeout(45_000);
    await page.goto('/heat-map/compare/');
    await expect(page).toHaveTitle(/Compare Urban Heat Scenarios/);
    await expect(page.locator('main[data-compare-root] h1')).toContainText('Same policy');
    await expect(page.locator('[data-map-field="a"]')).toBeVisible();
    await expect(page.locator('[data-map-field="b"]')).toBeVisible();
    await expect(page.locator('[data-role="status"]')).toContainText('Comparison settled', { timeout: 30_000 });
    await expect(page.locator('[data-value="a-scenario"]').first()).not.toHaveText('—');
    await expect(page.locator('[data-value="b-scenario"]').first()).not.toHaveText('—');

    await page.locator('[data-input="roofs"]').press('ArrowRight');
    await expect(page).toHaveURL(/roof=70/);
    await expect(page.locator('[data-role="status"]')).toContainText('Comparison settled', { timeout: 30_000 });

    const brief = page.locator('[data-role="brief-link"]');
    await expect(brief).toHaveAttribute('href', /heat-map\/brief\/\?/);
  });

  /*
   * A LINK SHARED BEFORE THE SCOPE MIGRATION STILL NAMES THE SAME TWO WARDS.
   *
   * Compare reads `?a=`/`?b=` from the query string, and the state behind them is
   * now an area key (`in/kolkata/barrackpore`) rather than a bare slug. The reader
   * that was replaced FAILED SOFT — an unrecognised id fell through to the default
   * pair — so the migration's plausible failure is not a crash or a 404 but a page
   * that settles perfectly and shows the WRONG COMPARISON under the bookmarked URL.
   * Nothing in the DOM would say so; the page even rewrites the address bar from
   * whatever it parsed.
   *
   * So this asserts the RENDERED WARD NAMES, which is the only thing a user can
   * check, and it does it with a NON-DEFAULT pair. Barrackpore-vs-Ballygunge
   * differs from the default on both sides; Ballygunge-vs-Baruipur — the obvious
   * choice — IS the default, and would pass against a legacy bridge that had been
   * deleted outright. That is measured, not supposed: the unit test for this
   * started on that pair and went green against exactly that mutant.
   */
  test('a legacy compare link renders the wards it names, in either spelling', async ({ page }) => {
    test.setTimeout(90_000);
    const missing: string[] = [];
    page.on('response', (response) => {
      if (response.status() === 404 && response.url().includes('/heat-map/data/')) {
        missing.push(new URL(response.url()).pathname);
      }
    });

    const namesAfterSettling = async (query: string) => {
      await page.goto(`/heat-map/compare/${query}`);
      await expect(page.locator('[data-role="status"]'))
        .toContainText('Comparison settled', { timeout: 45_000 });
      return {
        a: await page.locator('[data-value="a-name"]').first().textContent(),
        b: await page.locator('[data-value="b-name"]').first().textContent(),
      };
    };

    // The legacy spelling — the one in every already-shared link.
    const legacy = await namesAfterSettling('?a=barrackpore&b=ballygunge');
    expect(legacy).toEqual({ a: 'Barrackpore', b: 'Ballygunge' });

    // The same comparison addressed by full key must render identically.
    const keyed = await namesAfterSettling('?a=in/kolkata/barrackpore&b=in/kolkata/ballygunge');
    expect(keyed).toEqual(legacy);

    /* An unresolvable id falls back to the default rather than throwing — and the
       page must still SETTLE, not sit at "—" behind a swallowed error.

       This link exercises the collision path too: `a` falls back to Ballygunge,
       which is exactly what `b` asked for, so `b` is moved on to the next distinct
       area IN THE SAME CITY. Hence Baruipur rather than a repeated Ballygunge —
       a self-pairing would be refused by `assertPairedResult` and never settle. */
    const nonsense = await namesAfterSettling('?a=nonsense&b=ballygunge');
    expect(nonsense).toEqual({ a: 'Ballygunge', b: 'Baruipur' });

    expect(missing, `data artefacts 404'd: ${missing.join(', ')}`).toEqual([]);
  });


  /* FLIP (plan B.2.2): three v1 rail tests (the rail is the console, every rail section opens a body, the panel chevron), the phone sheet-clears-the-rail test and the laptop-widths test retired with
     v1's rail and sheet. Holders: obos-v2-compare (the Analysis item is a <button aria-current="page">, the menu and side panel, map-card widths at 1440 and 1280) and obos-v2-phone. */

  test('the A/B pickers are the scope control, and they still drive the model', async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto('/heat-map/compare/?a=barrackpore&b=ballygunge');
    await expect(page.locator('[data-role="status"]'))
      .toContainText('Comparison settled', { timeout: 45_000 });

    /* POPULATED, AND INSIDE THE PANE. paired-controller.ts fills both selects from
       `areaKeysInCity`, querying through [data-compare-root] — so a select moved
       outside that element is never found and never filled, and the page settles
       perfectly around two empty controls. Three options because Kolkata has three
       areas; the count is what proves they were built from the registry rather than
       left as the empty markup the server ships. */
    const a = page.locator('[data-input="ward-a"]');
    const b = page.locator('[data-input="ward-b"]');
    await expect(a.locator('option')).toHaveCount(3);
    await expect(b.locator('option')).toHaveCount(3);
    await expect(a).toHaveValue('in/kolkata/barrackpore');
    await expect(b).toHaveValue('in/kolkata/ballygunge');
    // The other side of the pair cannot be chosen on this one: no self-pairing.
    await expect(a.locator('option[value="in/kolkata/ballygunge"]'))
      .toHaveAttribute('disabled', '');

    // ...and changing one still re-runs the model.
    await a.selectOption('in/kolkata/baruipur');
    await expect(page.locator('[data-value="a-name"]').first())
      .toHaveText('Baruipur', { timeout: 45_000 });
    await expect(page.locator('[data-role="status"]'))
      .toContainText('Comparison settled', { timeout: 45_000 });
  });

  test('keeps Compare and Brief nonindexable', async ({ page }) => {
    await page.goto('/heat-map/compare/');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await page.goto('/heat-map/brief/?a=ballygunge&b=baruipur');
    await expect(page.locator('main[data-brief-root] h1')).toHaveText('Paired scenario brief');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });

  /*
   * BACK FROM COMPARE RETURNS TO THE AREA PAGE THE VISITOR CAME FROM, IN EVERY CITY.
   *
   * Astro's ClientRouter navigates on Back only when the history entry carries its own state ({ index, scrollX, scrollY });
   * it returns early on `event.state === null`. An area page rewrites its address with `history.replaceState`, and that
   * call used to pass `null`, wiping the state of the entry the visitor would come back to. Back then changed the
   * address and nothing else: the page stayed on Compare, and the bench's own popstate handler re-read an empty query
   * and re-ran the default Kolkata pair. Each area below is NOT the default pair's, so a stale re-run shows.
   */
  for (const [city, path, name] of [
    ['Hyderabad', '/heat-map/in/hyderabad/jubilee-hills/', 'Jubilee Hills'],
    ['Bengaluru', '/heat-map/in/bengaluru/whitefield/', 'Whitefield'],
    ['Kolkata', '/heat-map/in/kolkata/barrackpore/', 'Barrackpore'],
  ] as const) {
    test(`Back from Compare returns to the ${city} area page, and Forward returns to the same pair`, async ({ page }) => {
      test.setTimeout(240_000);
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      const link = page.locator('a[data-rail="analysis"]');
      await expect(link).toHaveAttribute('href', /\?a=[^&]+/, { timeout: 60_000 });
      await expect(page.locator('.stage')).toHaveAttribute('data-area', /.+/, { timeout: 60_000 });
      await expect(page.locator('#pname')).toHaveText(name, { timeout: 60_000 });
      await link.click({ position: { x: 30, y: 22 } });   // the icon: the item's centre is clipped or covered (obos-v2-compare.spec.ts)
      await expect(page).toHaveURL(/\/heat-map\/compare\/\?.*a=/);
      const status = page.locator('[data-role="status"]');
      await expect(status).toContainText('Comparison settled', { timeout: 90_000 });
      await expect(page.locator('[data-value="a-name"]').first()).toHaveText(name);

      /* the bench must not re-run the default pair while the area page is swapping in: its status text may not change after Back */
      await page.evaluate(() => {
        (window as unknown as { __seen: string[] }).__seen = [];
        new MutationObserver(() => (window as unknown as { __seen: string[] }).__seen.push(document.querySelector('[data-role="status"]')?.textContent ?? '')).observe(document.body, { childList: true, subtree: true, characterData: true });
      });
      await page.goBack();
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(page.locator('main[data-compare-root]'), 'Back left the page on Compare').toHaveCount(0, { timeout: 30_000 });
      expect(await page.evaluate(() => (window as unknown as { __seen?: string[] }).__seen ?? []).catch(() => []), 'Back re-ran the default Kolkata pair on the bench').not.toContain('Updating comparison…');
      await expect(page.locator('#pname')).toHaveText(name, { timeout: 60_000 });

      await page.goForward();
      await expect(page).toHaveURL(/\/heat-map\/compare\/\?.*a=/);
      await expect(status).toContainText('Comparison settled', { timeout: 90_000 });
      await expect(page.locator('[data-value="a-name"]').first(), 'Forward re-ran the default pair').toHaveText(name);
    });
  }

  /* "Ward" is Kolkata's and Bengaluru's word; a Hyderabad pair compares two study squares, and says "area" in its labels, aria labels and swap button. */
  test('a Hyderabad pair says "area" where a Kolkata pair says "ward"', async ({ page }) => {
    test.setTimeout(240_000);
    const words = async (): Promise<string[]> => [
      (await page.locator('.cmp-pick-body .micro').allTextContents()).join('|'),
      (await page.locator('select[data-input="ward-a"]').getAttribute('aria-label')) ?? '',
      (await page.locator('[data-action="swap"]').textContent())?.trim() ?? '',
    ];
    await page.goto('/heat-map/compare/?a=in%2Fhyderabad%2Fjubilee-hills&b=in%2Fhyderabad%2Fhitec-madhapur', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('[data-role="status"]')).toContainText('Comparison settled', { timeout: 90_000 });
    expect(await words()).toEqual(['Area A|Area B', 'Area A', 'Swap areas ↔']);
    await page.goto('/heat-map/compare/?a=in%2Fkolkata%2Fbarrackpore&b=in%2Fkolkata%2Fballygunge', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('[data-role="status"]')).toContainText('Comparison settled', { timeout: 90_000 });
    expect(await words()).toEqual(['Ward A|Ward B', 'Ward A', 'Swap wards ↔']);
  });

  test('a Hyderabad brief says "an area ranking"; a Kolkata brief keeps "a ward ranking"', async ({ page }) => {
    await page.goto('/heat-map/brief/?a=in%2Fhyderabad%2Fjubilee-hills&b=in%2Fhyderabad%2Fhitec-madhapur', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.brf-intro')).toContainText('This is not an area ranking or an investment-priority recommendation.', { timeout: 30_000 });
    await page.goto('/heat-map/brief/?a=ballygunge&b=baruipur', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.brf-intro')).toContainText('This is not a ward ranking or an investment-priority recommendation.', { timeout: 30_000 });
  });

  /* Back/Forward between two Compare states still walks the pair in the address (two entries, two different queries). */
  test('Back and Forward between two Compare states restore each pair', async ({ page }) => {
    test.setTimeout(240_000);
    await page.goto('/heat-map/compare/?a=in%2Fkolkata%2Fbarrackpore&b=in%2Fkolkata%2Fballygunge', { waitUntil: 'domcontentloaded' });
    const status = page.locator('[data-role="status"]');
    await expect(status).toContainText('Comparison settled', { timeout: 90_000 });
    await expect(page.locator('[data-value="a-name"]').first()).toHaveText('Barrackpore');
    await page.evaluate(() => {
      const a = document.createElement('a');
      a.href = '/heat-map/compare/?a=in%2Fkolkata%2Fbaruipur&b=in%2Fkolkata%2Fballygunge';
      a.id = 'second-pair'; a.textContent = 'second pair';
      a.style.cssText = 'position:fixed;top:0;left:0;z-index:99999;padding:8px;background:#fff';
      document.body.append(a);
    });
    await page.locator('#second-pair').click();
    await expect(page).toHaveURL(/a=in%2Fkolkata%2Fbaruipur/);
    await expect(status).toContainText('Comparison settled', { timeout: 90_000 });
    await expect(page.locator('[data-value="a-name"]').first()).toHaveText('Baruipur');
    await page.goBack();
    await expect(page).toHaveURL(/a=in%2Fkolkata%2Fbarrackpore/);
    await expect(page.locator('[data-value="a-name"]').first()).toHaveText('Barrackpore', { timeout: 90_000 });
    await page.goForward();
    await expect(page).toHaveURL(/a=in%2Fkolkata%2Fbaruipur/);
    await expect(page.locator('[data-value="a-name"]').first()).toHaveText('Baruipur', { timeout: 90_000 });
  });

  test('lets the active adaptive field orbit and return to its reset view', async ({ page }) => {
    test.setTimeout(45_000);
    await page.goto('/heat-map/compare/');
    await expect(page.locator('[data-role="status"]')).toContainText('Comparison settled', { timeout: 30_000 });

    const root = page.locator('main[data-compare-root]');
    await expect.poll(() => root.evaluate((node) => (
      (node as HTMLElement).dataset.renderer === 'three'
      || Boolean((node as HTMLElement).dataset.rendererReason)
    ))).toBe(true);
    const motion = page.locator('[data-action="motion"]');
    if (await motion.isEnabled()) {
      await motion.click();
      await expect(motion).toHaveText('Motion');
    }
    await page.locator('[data-action="map-reset"][data-map-reset="a"]').click();

    const map = page.locator(
      'main[data-renderer="three"] [data-map-three="a"], main[data-renderer="canvas"] [data-map-field="a"]',
    );
    await expect(map).toBeVisible();
    await expect(map).toHaveAttribute('data-map-view', /.+/);
    await expect.poll(() => map.getAttribute('data-map-view')).toBe(
      (await root.getAttribute('data-renderer')) === 'three'
        ? '-0.300,0.920,1.00'
        : '0.000,0.620,1.00',
    );
    const resetView = await map.getAttribute('data-map-view');
    const box = await map.boundingBox();
    if (!box) throw new Error('Map canvas did not have a visible box.');
    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.42);
    await page.mouse.up();
    await expect(map).not.toHaveAttribute('data-map-view', resetView ?? '');

    await page.locator('[data-action="map-reset"][data-map-reset="a"]').click();
    await expect(map).toHaveAttribute('data-map-view', resetView ?? '');
  });
});
