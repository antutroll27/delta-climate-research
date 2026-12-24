/**
 * Renders public/og/*.jpg from src/data/og-cards.ts.  MAC ONLY: the cards are set
 * in Helvetica Neue (a macOS system font, absent on Vercel's Linux builders) and
 * the twin backgrounds need a real WebGL render.  Run:  npm run og:cards [-- --twins | --only <file>]
 *
 *   --twins   re-capture the twin + river backgrounds (needs `npm run build` first);
 *             otherwise the cached ones in $OG_CACHE are reused.
 *   --only <file>   render that one card (e.g. blog-<slug>.jpg) and leave the rest alone;
 *             never captures backgrounds.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { OG_CARDS } from '../src/data/og-cards.ts';
import { areaPath } from '../src/scripts/climate-engine/scope/paths.ts';
import { goodIll, INPUT_ILL } from '../src/scripts/cbam-ui/illustrations.ts';

const CACHE = process.env.OG_CACHE ?? '/Volumes/OBOSLab/og-cache';
const OUT = 'public/og';
const PORT = 4329;
const MAX_BYTES = 300 * 1024;
const UA = 'DeltaClimateResearch/1.0';
const HIDE_UI = 'body *:not(:has(canvas)):not(canvas){visibility:hidden!important} canvas{visibility:visible!important}';

if (!existsSync(CACHE.split('/').slice(0, 3).join('/'))) throw new Error(`${CACHE}: volume not mounted`);
mkdirSync(CACHE, { recursive: true });
mkdirSync(OUT, { recursive: true });

const onlyAt = process.argv.indexOf('--only');
const only = onlyAt < 0 ? null : process.argv[onlyAt + 1];
const cards = only === null ? OG_CARDS : OG_CARDS.filter((c) => c.file === only);
if (!cards.length) throw new Error(`og-cards: --only: no card "${only}"`);

const bgFile = (name) => `${CACHE}/${name}.jpg`;
const areaBg = (key) => bgFile(`twin-${key.replaceAll('/', '-')}`);
const dataUri = (path, mime) => `data:${mime};base64,${readFileSync(path).toString('base64')}`;

// ── 1. backgrounds ─────────────────────────────────────────────────────────────
const twinKeys = [...new Set(OG_CARDS.flatMap((c) =>
  c.bg.kind === 'twin' ? [c.bg.area] : c.bg.kind === 'twins' ? c.bg.items.map((i) => i.area) : []))];

async function waitFor(url) {
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(url)).ok) return; } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`astro preview did not answer at ${url}`);
}

async function clickByName(page, name) {
  try { await page.getByRole('button', { name, exact: true }).first().click({ timeout: 4000 }); }
  catch { await page.getByText(name, { exact: true }).first().click({ timeout: 4000 }); } // throws if absent: never ship a wrong-phase render
  await page.waitForTimeout(2500);
}

/** Waits for `selector` to match, or throws: a Dark or Peak click that did not take must never reach a screenshot. */
async function mustHold(page, selector, what) {
  try { await page.waitForSelector(selector, { timeout: 8000 }); }
  catch { throw new Error(`${page.url()}: ${what} did not take effect (no ${selector})`); }
}

/** The instrument writes "SELECTING ENGINE" into #simBackend until its map and engine are up (shell-v2.ts whenInstrumentReady). */
async function instrumentReady(page) {
  try {
    await page.waitForFunction(() => { const b = document.getElementById('simBackend'); return b !== null && !/SELECTING ENGINE/.test(b.textContent ?? ''); }, null, { timeout: 60_000 });
  } catch { throw new Error(`${page.url()}: the instrument never finished selecting its engine`); }
}

async function capture(browser, url, out, obos) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2, userAgent: UA });
  try {
    await page.goto(url, { waitUntil: 'load', timeout: 90_000 });
    await page.waitForTimeout(10_000); // a floor: the render-ready signals below can fire before the first frames settle
    if (obos) {
      await instrumentReady(page);
      await clickByName(page, 'Dark');
      await mustHold(page, '[data-pref="theme"][data-v="dark"][aria-pressed="true"]', 'the Dark theme');
      await clickByName(page, '13:00 Peak');
      await mustHold(page, '#segPhase button[data-p="peak"].on', 'the 13:00 Peak phase');
      await page.waitForTimeout(6000);
    }
    await page.addStyleTag({ content: HIDE_UI });
    await page.waitForTimeout(800);
    await page.screenshot({ path: out, type: 'jpeg', quality: 92 });
  } finally {
    await page.close();
  }
  console.log('captured', out);
}

const missing = twinKeys.filter((k) => !existsSync(areaBg(k)));
if (only === null && (process.argv.includes('--twins') || missing.length || !existsSync(bgFile('river')))) {
  if (!existsSync('dist/index.html')) throw new Error('run `npm run build` before capturing backgrounds');
  const preview = spawn('node_modules/.bin/astro', ['preview', '--port', String(PORT)], { stdio: 'ignore' });
  let browser;
  try {
    browser = await chromium.launch({ headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
    const base = `http://localhost:${PORT}`;
    await waitFor(`${base}/`);
    const all = process.argv.includes('--twins');
    for (const key of all ? twinKeys : missing) await capture(browser, base + areaPath(key), areaBg(key), true);
    if (all || !existsSync(bgFile('river'))) await capture(browser, `${base}/`, bgFile('river'), false);
  } finally {
    await browser?.close();
    preview.kill();
  }
}

// ── 2. cards ───────────────────────────────────────────────────────────────────
const H = `'Helvetica Neue',Helvetica,Arial,sans-serif`;
const MONA = dataUri('public/fonts/MonaSans-Variable.woff2', 'font/woff2');
const LOGO = dataUri('public/logo-mark-96.png', 'image/png');
const img = (path, pos = '50% 50%') => `<img src="${dataUri(path, 'image/jpeg')}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:${pos}">`;
const scrim = (a, b, c, d) => `<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,6,6,${a}) 0%,rgba(5,6,6,0) ${b}%,rgba(5,6,6,0) ${c}%,rgba(5,6,6,${d}) 100%)"></div>`;
const STARS = '<div class="stars"></div>';

function contours({ cx, cy, rings, seed }) {
  let paths = '';
  for (let k = 1; k <= rings; k++) {
    const r = 40 + k * 34; let d = '';
    for (let i = 0; i <= 96; i++) {
      const t = (i / 96) * Math.PI * 2;
      const w = 1 + 0.18 * Math.sin(3 * t + seed + k * 0.35) + 0.09 * Math.sin(5 * t + seed * 2 - k * 0.2);
      d += `${i ? 'L' : 'M'}${(cx + Math.cos(t) * r * 1.6 * w).toFixed(1)} ${(cy + Math.sin(t) * r * w).toFixed(1)}`;
    }
    paths += `<path d="${d}Z" fill="none" stroke="#1c2a2c" stroke-width="2"/>`;
  }
  return `<svg viewBox="0 0 1200 630" style="position:absolute;inset:0;width:100%;height:100%">${paths}</svg>`;
}

function background(bg) {
  switch (bg.kind) {
    case 'twin': return img(areaBg(bg.area)) + scrim(.72, 24, 44, .94);
    case 'twins': return `<div class="strip" style="grid-template-columns:repeat(${bg.items.length},1fr)">${bg.items.map((i) =>
      `<div>${img(areaBg(i.area))}<div class="lab">${i.label}</div></div>`).join('')}</div>` + scrim(.7, 22, 40, .9);
    case 'river': return img(bgFile('river'), '50% 38%') + scrim(.55, 22, 50, .95);
    case 'stars': return STARS;
    case 'ghost': return STARS + `<div class="ghost" style="top:${bg.top}px;font-size:${bg.size}px">${bg.html}</div>`;
    case 'contours': return contours(bg);
    case 'calc': return '';
    case 'photo': return img(bg.path) + scrim(.82, 30, 30, .95) + `<div class="credit">${bg.credit}</div>`;
  }
}

const strip = (svg) => svg.replace(/class="[^"]*"/, '').replace('<svg', '<svg width="100%" height="100%" preserveAspectRatio="xMidYMax meet"');
const step = (n, label, svg) => `<div><div class="ic">${strip(svg)}</div><div class="lb">${n} · ${label}</div></div>`;

/**
 * The headline with its cyan full stop, set so the stop and a split word can never wrap apart.
 *  - A headline that ends in </em> takes the stop INSIDE the em (an inline-block), so it cannot land alone on a new line.
 *  - Bold glued straight to <em> (Bally<em>gunge</em>) is one word: bold + light go in one nowrap span.
 *    A space or dash before <em> (Hussain Sagar–<em>Necklace Road</em>) is left alone, so it still wraps after the dash.
 *  - A headline with no final em (Gachibowli IIIT) keeps its last word and the stop in one nowrap span.
 */
function headlineHtml(headline, dot) {
  const stop = `<span class="dot" style="color:${dot}">.</span>`;
  const lastWord = /([^\s<>]+)$/;
  const h = headline.endsWith('</em>') ? `${headline.slice(0, -'</em>'.length)}${stop}</em>`
    : lastWord.test(headline) ? headline.replace(lastWord, `<span style="white-space:nowrap">$1${stop}</span>`)
    : headline + stop;
  return h.replace(/([^\s<>–—-]+)(<em>[\s\S]*?<\/em>)/g, '<span style="white-space:nowrap">$1$2</span>');
}

function cardHtml(c) {
  const calc = c.bg.kind === 'calc';
  const dot = calc ? '#2a8f9c' : '#6fcad6';
  const brand = `<div class="brand"><img src="${LOGO}" alt=""><span>Delta<i style="color:${dot}">·</i>Climate<i style="color:${dot}">·</i>Research</span></div>`;
  const tag = c.tag ? `<div class="tag">${c.tag}</div>` : '';
  const head = `<div class="eyebrow">${c.eyebrow}</div><h1 style="font-size:${c.size}px">${headlineHtml(c.headline, dot)}</h1>`;
  const body = calc
    ? `<div class="head-top">${head}</div><div class="steps">${step(1, 'Good', goodIll('cement'))}${step(2, 'Origin &amp; route', INPUT_ILL.origin)}${step(3, 'Import date', INPUT_ILL.date)}${step(4, 'Net mass', INPUT_ILL.mass)}</div>`
    : `<div class="foot">${head}</div>`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:'Mona Sans';src:url(${MONA}) format('woff2');font-weight:200 900}
html,body{margin:0}
.og{width:1200px;height:630px;position:relative;overflow:hidden;color:#f2f2ee;background:#050606;font-family:${H}}
.og.calc{background:#ecebe6;color:#111414;--card:#ecebe6;--ic-a:#2a8f9c;--ic-b:rgba(42,143,156,.55);--ic-c:#1d2324;--ic-n:rgba(29,35,36,.28)}
.brand{position:absolute;top:44px;left:56px;display:flex;align-items:center;gap:14px;font:700 30px 'Mona Sans',sans-serif;letter-spacing:-.01em;z-index:2}
.brand img{width:44px;height:44px}.brand i{font-style:normal}
.tag,.eyebrow,.lb,.lab{font:600 22px ${H};letter-spacing:.06em;text-transform:uppercase}
.tag{position:absolute;top:54px;right:56px;z-index:2}
.eyebrow{margin-bottom:16px}
.credit{position:absolute;right:56px;bottom:66px;font-size:18px;z-index:2}
.foot{position:absolute;left:56px;right:56px;bottom:52px;z-index:2}
.head-top{position:absolute;left:56px;right:56px;top:170px}
h1{margin:0;font-weight:700;letter-spacing:-.02em;line-height:1.02}
h1 em{font-style:normal;font-weight:200;display:inline-block}
.dot{font-weight:700}
.ghost{position:absolute;right:30px;font-weight:200;color:transparent;-webkit-text-stroke:2px #223032;letter-spacing:-.04em;line-height:.8}
.ghost .sub{font-size:.5em}
.stars{position:absolute;inset:0;background-image:radial-gradient(1.4px 1.4px at 12% 22%,#3a4a4c 50%,transparent),radial-gradient(1.4px 1.4px at 66% 14%,#3a4a4c 50%,transparent),radial-gradient(1.4px 1.4px at 47% 71%,#2f3c3e 50%,transparent),radial-gradient(1.4px 1.4px at 91% 33%,#3a4a4c 50%,transparent)}
.strip{position:absolute;inset:0;display:grid;gap:4px;background:#050606}
.strip>div{position:relative;overflow:hidden}
.lab{position:absolute;left:18px;top:118px;font-size:18px;z-index:2;text-shadow:0 1px 6px rgba(5,6,6,.85)}
.strip>div:first-child .lab{left:56px}
.steps{position:absolute;left:56px;right:56px;bottom:44px;display:grid;grid-template-columns:repeat(4,1fr);gap:22px}
.ic{height:120px;margin-bottom:14px}
.lb{border-top:2px solid #111414;padding-top:12px}
</style></head><body><div class="og${calc ? ' calc' : ''}">${background(c.bg)}${brand}${tag}${body}</div></body></html>`;
}

const browser = await chromium.launch({ headless: true });
try {
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
for (const card of cards) {
  await page.setContent(cardHtml(card), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  // Long names (Financial District–Nanakramguda) step down until two lines fit in 1088 px.
  const fit = await page.evaluate(() => {
    const h = document.querySelector('h1');
    let s = parseFloat(getComputedStyle(h).fontSize);
    const fits = () => h.scrollWidth <= 1088 && h.getBoundingClientRect().height / (s * 1.02) <= 2.05;
    while (!fits() && s > 48) { s -= 2; h.style.fontSize = `${s}px`; }
    return { fits: fits(), size: s };
  });
  if (!fit.fits) throw new Error(`${card.file}: the headline does not fit in two lines even at ${fit.size}px`);
  for (let q = 88; ; q -= 6) {
    const buf = await page.screenshot({ type: 'jpeg', quality: q });
    if (buf.length <= MAX_BYTES) { writeFileSync(`${OUT}/${card.file}`, buf); console.log(card.file, q, buf.length); break; }
    if (q <= 52) throw new Error(`${card.file}: ${buf.length} bytes even at quality ${q}`);
  }
}
} finally {
  await browser.close();
}
