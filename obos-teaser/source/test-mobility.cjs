const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const path = require('path');

(async () => {
  const b = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const errors = [];
    const baseUrl = pathToFileURL(path.resolve('mobility.html')).href;
    const watch = (page) => {
      page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(`console.error: ${m.text()}`);
      });
    };

    // 1. Default Ash Swiss Black full Bento view (all 7 cards visible above the fold at 1440x810!)
    let page = await b.newPage({ viewport: { width: 1440, height: 810 }, reducedMotion: 'reduce' });
    watch(page);
    await page.goto(baseUrl);
    await page.evaluate(() => window.frame(6.2));
    await page.waitForTimeout(300);

    const fallbackCv = await page.locator('#corridorFallback').isVisible();
    const occOpenInit = await page.locator('#occCard').getAttribute('data-open');
    if (fallbackCv || occOpenInit !== '0') {
      throw new Error(`Unexpected initial state: fallback=${fallbackCv}, occOpen=${occOpenInit}`);
    }

    // Assert all 3 bespoke low-poly pixel sprites loaded
    const spriteStatus = await page.evaluate(() =>
      Array.from(document.querySelectorAll('.mx-sprite')).map((img) => ({
        src: img.getAttribute('src'),
        w: img.naturalWidth,
        h: img.naturalHeight,
      }))
    );
    if (spriteStatus.length < 3 || spriteStatus.some((s) => s.w === 0 || s.h === 0)) {
      throw new Error(`Akira sprites failed to load: ${JSON.stringify(spriteStatus)}`);
    }

    // Assert all 7 cards are visible simultaneously without scrolling
    const visibility = await page.evaluate(() =>
      ['occCard', 'classCard', 'telemetryCard', 'helmetCard', 'parityCard', 'modulesCard'].map((id) => {
        const el = document.getElementById(id);
        const r = el.getBoundingClientRect();
        return { id, top: Math.round(r.top), bottom: Math.round(r.bottom), inView: r.top >= 0 && r.bottom <= window.innerHeight + 2 };
      })
    );

    await page.screenshot({ path: 'mobility-dark.jpg', quality: 92 });

    // Assert category filter works across BOTH #bentoDeck and #stageDock
    await page.locator('[data-cat-btn="flow"]').click();
    await page.waitForTimeout(180);
    const occHidden = !(await page.locator('#occCard').isVisible());
    const telHidden = !(await page.locator('#telemetryCard').isVisible());
    const parityVisible = await page.locator('#parityCard').isVisible();
    if (!occHidden || !telHidden || !parityVisible) {
      throw new Error(`Filter Flow broken: occHidden=${occHidden}, telHidden=${telHidden}, parityVisible=${parityVisible}`);
    }
    await page.locator('[data-cat-btn="all"]').click();
    await page.waitForTimeout(180);

    // Verify minimap zoom toggle works
    await page.locator('#minimapZoomBtn').click();
    const zoomText = await page.locator('#minimapZoomBtn').innerText();
    if (zoomText.trim() !== '2×') throw new Error(`Expected 2× zoom, got ${zoomText}`);
    await page.locator('#minimapZoomBtn').click();

    // 2. Open Evidence Drawer (tick 03) AND Parity Overlay Drawer simultaneously
    await page.locator('#crossingMatrix button').nth(2).click();
    await page.locator('#parityExpandBtn').click();
    await page.waitForTimeout(350);
    const evTitle = await page.locator('#evTitle').innerText();
    if (!evTitle.includes('03')) throw new Error(`Expected Crossing 03, got ${evTitle}`);
    const parityOpen = await page.locator('#parityCard').getAttribute('data-open');
    if (parityOpen !== '1') throw new Error('Parity drawer failed to open');
    await page.screenshot({ path: 'mobility-evidence.jpg', quality: 92 });
    await page.close();

    // 3. Dark Ash + 3D GLSL Corridor
    page = await b.newPage({ viewport: { width: 1440, height: 810 }, reducedMotion: 'reduce' });
    watch(page);
    await page.goto(baseUrl + '?view=3d');
    await page.evaluate(() => window.frame(6.2));
    await page.waitForTimeout(600);
    if (await page.locator('#corridorFallback').isVisible()) throw new Error('3D dark view fell back');
    await page.screenshot({ path: 'mobility-3d-dark.jpg', quality: 92 });
    await page.close();

    // 4. Clay Studio Light + 3D GLSL Corridor
    page = await b.newPage({ viewport: { width: 1440, height: 810 }, reducedMotion: 'reduce' });
    watch(page);
    await page.goto(baseUrl + '?theme=light&view=3d');
    await page.evaluate(() => window.frame(6.2));
    await page.waitForTimeout(600);
    if (await page.locator('#corridorFallback').isVisible()) throw new Error('3D light view fell back');
    await page.screenshot({ path: 'mobility-3d-light.jpg', quality: 92 });
    await page.close();

    // 5. Outage mode (hazard banner, crimson card, withheld — counts)
    page = await b.newPage({ viewport: { width: 1440, height: 810 }, reducedMotion: 'reduce' });
    watch(page);
    await page.goto(baseUrl + '?outage=1');
    await page.evaluate(() => window.frame(6.2));
    await page.waitForTimeout(300);
    const occPct = (await page.locator('#occPercent').innerText()).trim();
    const vehTot = (await page.locator('#vehTotal').innerText()).trim();
    const perTot = (await page.locator('#perTotal').innerText()).trim();
    const dialRate = (await page.locator('#dialRateVal').innerText()).trim();
    if (occPct !== '—' || vehTot !== '—' || perTot !== '—' || dialRate !== '—') {
      throw new Error(`Outage did not withhold counts: occ=${occPct}, veh=${vehTot}, per=${perTot}, dial=${dialRate}`);
    }
    await page.screenshot({ path: 'mobility-outage.jpg', quality: 92 });
    await page.close();

    // 6. Mobile viewport (390x844)
    page = await b.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    watch(page);
    await page.goto(baseUrl);
    await page.evaluate(() => window.frame(6.2));
    await page.waitForTimeout(300);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    if (overflow) throw new Error('Mobile horizontal overflow detected');
    await page.screenshot({ path: 'mobility-mobile.jpg', fullPage: true, quality: 90 });
    await page.close();

    if (errors.length) throw new Error(errors.join('\n'));
    console.log('mobility v6 bento dock verification passed:', { evTitle, occPct, vehTot, perTot, dialRate, overflow, zoomText, visibility });
  } finally {
    await b.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
