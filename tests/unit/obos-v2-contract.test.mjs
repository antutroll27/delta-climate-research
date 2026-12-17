// tests/unit/obos-v2-contract.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';

/* THE PORT CONTRACT (spec §1.2, §1.6). The app binds by id and selector at mount;
   onEl (heat-map-app.ts:3818) silently skips a null node, so a missing id is a
   control that quietly stops responding. Every id the scripts query, and every
   id the v1 tree of the same page carries from that set, must exist EXACTLY ONCE
   in the v2 template. */
const SCRIPTS = [
  'src/scripts/climate-engine/heat-map-app.ts',
  'src/scripts/climate-engine/solar-payback-sheet.ts',
  'src/scripts/climate-engine/shell/console-shell.ts',
  'src/scripts/climate-engine/shell/phone-console.ts',
  'src/scripts/climate-engine/streetview/street-view-panel.ts',
];
const PREFIXED = ['Big', 'BigK', 'Conf', 'Floor', 'Kwh', 'Kwp', 'Rs', 'Sh'];   // `${pre}X`, pre ∈ sol | solPane (app:1160)

/* Ids v2 drops on purpose. Each needs a reason. Empty by design. */
const RETIRED_IN_V2 = new Map([]);

export function scriptIds() {
  const ids = new Set();
  for (const f of SCRIPTS) {
    const src = readFileSync(f, 'utf8');
    for (const m of src.matchAll(/\b(?:el|setText|setHTML|input|show|getElementById)\(\s*'([A-Za-z][\w-]*)'/g)) ids.add(m[1]);
    for (const m of src.matchAll(/querySelector(?:All)?(?:<[^>]*>)?\(\s*'#([A-Za-z][\w-]*)/g)) ids.add(m[1]);
  }
  for (const pre of ['sol', 'solPane']) for (const x of PREFIXED) ids.add(`${pre}${x}`);
  const pane = readFileSync('src/components/ClimateEngine/shell/InterventionPane.astro', 'utf8');
  for (const m of pane.matchAll(/\bid="([A-Za-z][\w-]*)"/g)) ids.add(m[1]);
  ids.add('newCity'); ids.add('newCityHide');
  return ids;
}

/* FLIP: the built page IS the v2 tree (flip plan B.1). The ids v1 carried and a script binds are frozen in tests/unit/fixtures/obos-v1-bound-ids.json (taken from the rc6 v1 build, so this
   test no longer needs v1 on the site, and v1's source can be deleted in PR 2). */
const V1_BOUND = JSON.parse(readFileSync('tests/unit/fixtures/obos-v1-bound-ids.json', 'utf8'));
/* Ids Kolkata's tree carries that Amsterdam's page legitimately does not, each with its reason (checked both ways below: an exempt id
   that appears must be removed from this list, so it cannot hide a regression). */
/* The payback tool exists only for a city with a sourced cost basis (solar-cost.ts): the sheet, its controls, the card's door, the brief's Payback row and the ward estimate line are
   not rendered for any other city, rather than rendered hidden. */
const PAYBACK_NOT_ON_PAGE = new Map([...['bcPay', 'brPay', 'brPayAssume', 'solPanePay', 'solPay', 'spAssume', 'spClose', 'spCostHi', 'spCostLo', 'spCostNote', 'spCsv', 'spFlat', 'spPayback', 'spPrint',
  'spSaving', 'spSize', 'spSizeNum', 'spSizeOut', 'spSizing', 'spSubsidy', 'spTariff', 'spTariffNote', 'spUnits', 'spWarn']
  .map((id) => [id, 'the payback tool requires a roof calculation basis'])]);
const NOT_ON_PAGE = new Map([
  ['heat-map/in/bengaluru/mg-road', PAYBACK_NOT_ON_PAGE],
  ['heat-map/in/hyderabad/jubilee-hills', new Map([
    ['big-ballygunge', 'the building-card tab of another city\'s ward: Hyderabad\'s tabs are its own areas'],
    ['big-barrackpore', 'the building-card tab of another city\'s ward: Hyderabad\'s tabs are its own areas'],
    ['big-baruipur', 'the building-card tab of another city\'s ward: Hyderabad\'s tabs are its own areas'],
    ['report-link', 'the ward-record download exists only where area.publishes (shipsData false)'],
    ['srcBtn', 'the Data receipts button reads {area}-layers.json, which Hyderabad does not declare (369fa958: MethodsCards draws it only where declaresOptional(key, "layers"))'],
    ['srcPanel', 'the Data receipts panel: same reason as srcBtn'],
    ['newCity', 'a Hyderabad page promotes no other city (369fa958: CityRecord.promotesNothing makes newCityToAnnounce return null)'],
    ['newCityHide', 'the New-city toast\'s dismiss button: same reason as newCity'],
    ['solPanePay', 'Hyderabad has a per-roof calculator with a user rate only'],
  ])],
  ['heat-map/nl/amsterdam/canal-ring', new Map([
    ['big-ballygunge', 'the building-card tab of another city\'s ward: Amsterdam has one area'],
    ['big-barrackpore', 'the building-card tab of another city\'s ward: Amsterdam has one area'],
    ['big-baruipur', 'the building-card tab of another city\'s ward: Amsterdam has one area'],
    ['report-link', 'the ward-record download exists only where area.publishes (shipsData false)'],
    ['segPath', 'the warming-pathway control exists only where the country adopts a pathway (the Netherlands: pathway null)'],
    ...PAYBACK_NOT_ON_PAGE,
  ])],
]);
function pageParts(path) {
  const file = `dist/${path}/index.html`;
  assert.ok(existsSync(file), `run npm run build first (${file})`);
  const html = readFileSync(file, 'utf8');
  const s = html.indexOf('<main id="main"'); const e = html.indexOf('</main>', s);
  assert.ok(s >= 0 && e > s, `${path}: no <main id="main">`);
  /* A page the v1 build never had (Amsterdam, plan Task A12) is held to the SAME frozen list as Kolkata's: it is one template, and a
     script binds the same ids on every city. */
  return { v1ids: V1_BOUND[path] ?? V1_BOUND['heat-map/in/kolkata/ballygunge'], v2: html.slice(s, e) };
}
const idsIn = (s) => [...s.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);

for (const path of ['heat-map/in/kolkata/ballygunge', 'heat-map/in/bengaluru/mg-road', 'heat-map/in/hyderabad/jubilee-hills', 'heat-map/nl/amsterdam/canal-ring']) {
  test(`${path}: every bound id is in the v2 tree exactly once`, () => {
    const { v1ids, v2 } = pageParts(path);
    assert.ok(v1ids.length > 40, 'the frozen v1 id list is present');
    const v2list = idsIn(v2);
    const dup = v2list.filter((id, i) => v2list.indexOf(id) !== i);
    assert.deepEqual([...new Set(dup)], [], `duplicate ids in the v2 tree: ${dup.join(', ')}`);
    const v2ids = new Set(v2list);
    const required = v1ids;
    const exempt = NOT_ON_PAGE.get(path) ?? new Map();
    const missing = required.filter((id) => !v2ids.has(id) && !RETIRED_IN_V2.has(id) && !exempt.has(id));
    for (const id of exempt.keys()) assert.ok(!v2ids.has(id), `${path}: ${id} is exempt but present; drop it from NOT_ON_PAGE`);
    assert.deepEqual(missing, [], `v2 lacks ids the v1 tree carries and a script binds: ${missing.join(', ')}`);
  });

  test(`${path}: the v2 root keeps the seams`, () => {
    const { v2 } = pageParts(path);
    const area = path.replace(/^heat-map\//, '');
    const hasMap = v2.includes('id="mlmap"');
    assert.match(v2, new RegExp(`<main id="main" class="stage obos-v2"[^>]*\\bdata-console\\b[^>]*data-area="${area}"`));
    if (hasMap) {
      for (const hook of ['data-rail="analysis"', 'data-w="', 'id="segPhase"', 'data-p="now"', 'data-m="relief"', 'data-e="studio"', 'data-t="2"', 'data-v="1"', 'data-s="1"', 'data-layer="', 'data-entry-close', 'data-rn-dismiss']) {
        assert.ok(v2.includes(hook), `v2 tree lacks the hook ${hook}`);
      }
    }
    if (hasMap) assert.match(v2, /<select\b[^>]*\bdata-scope="area"/, 'v2 tree lacks the scope select hook');
    assert.equal((v2.match(/<script/gi) ?? []).length, 1, 'the only <script> inside the v2 root is V2Prefs, its first child');
  });
}

test('console-shell paints no pane state on a console that has no panes (E6, spec C3)', () => {
  const src = readFileSync('src/scripts/climate-engine/shell/console-shell.ts', 'utf8');
  assert.match(src, /\n\s*if \(panes\.length > 0\) paint\(\);\n/);
  assert.ok(!/\n\s{2}paint\(\);\n/.test(src), 'an unguarded paint() call remains');
});

test('the area page renders HeatMapStageV2 as v2 and mounts the v2 shell after the instrument', () => {
  const page = readFileSync('src/pages/heat-map/[country]/[city]/[area].astro', 'utf8');
  assert.match(page, /<Base [^>]*\bui="v2"/);
  assert.match(page, /<HeatMapStageV2 scope=\{scope\} \/>/);
  assert.ok(page.indexOf('mountHeatMap()') < page.lastIndexOf('await bootV2(generation)'), 'v2 shell must mount after mountHeatMap');
  assert.match(page, /disposeV2\?\.\(\); disposeV2 = null;/);
});

/* A1 (parallel tracks): the right column is a frame region, not a Track A card. It exists
   on every area, and the app's re-seated blocks and the building card sit
   inside it, before the .attr marker the app inserts against (app:1212, :1238). */
for (const path of ['heat-map/in/kolkata/ballygunge', 'heat-map/in/bengaluru/mg-road', 'heat-map/nl/amsterdam/canal-ring']) {
  test(`${path}: A1 the right column is #legend, once`, () => {
    const { v2 } = pageParts(path);
    const col = v2.indexOf(' id="legend"');
    assert.equal((v2.match(/\sid="legend"/g) ?? []).length, 1);
    assert.ok(col > 0, '#legend must be in the v2 tree');
    {
      const attr = v2.indexOf('<span class="attr" hidden></span>', col);
      for (const id of ['aqiBlock', 'solBlock']) {
        const at = v2.indexOf(` id="${id}"`);
        assert.ok(at > col && at < attr, `#${id} must sit inside #legend, before .attr`);
      }
      /* brainstorm 04 (amends A1): the building card stands on the map, a direct child of the root and OUTSIDE the column, once; the pill that restores the column is beside it */
      assert.equal((v2.match(/\sid="bcard"/g) ?? []).length, 1, '#bcard once');
      assert.ok(v2.indexOf(' id="bcard"') > attr, '#bcard must sit after the column (outside #legend)');
      assert.equal((v2.match(/\sid="v2ReadingsPill"/g) ?? []).length, 1, 'the Ward readings pill, once');
    }
  });
}

/* FINAL audit F11: Tailwind harvests candidate class names from every source file it scans, tests included. The Playwright selector written as `[data-hud]` + `:visible` in one string
   was read as an arbitrary-variant utility and emitted `.\[data-hud\]\:visible:is(data-hud){visibility:visible}` into Base.css, on EVERY page of the site. Selectors that must filter by
   visibility use .filter({ visible: true }) or isVisible() instead. (Built in two pieces here so this file is not itself the source of the string.) */
test('F11: no source or test file carries the string that Tailwind turns into a site-wide junk utility', () => {
  const needle = '[data-hud]' + ':visible';
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.name.startsWith('._') ? [] : d.isDirectory() ? walk(`${dir}/${d.name}`) : [`${dir}/${d.name}`]));
  const hits = [...walk('src'), ...walk('tests')].filter((f) => /\.(ts|tsx|mjs|js|astro|css|html)$/.test(f) && readFileSync(f, 'utf8').includes(needle));
  assert.deepEqual(hits, []);
});

/* Hyderabad's payback sheet (spec 2026-12-17): the connection select, its note, the gross warning and the sanctioned-load note are Hyderabad's alone. */
test("Hyderabad's sheet has its own controls, once, and no other city's page carries them", () => {
  const HYD_ONLY = ['spConn', 'spConnNote', 'spGross', 'spLoad'];
  const hyd = idsIn(pageParts('heat-map/in/hyderabad/jubilee-hills').v2);
  for (const id of HYD_ONLY) assert.equal(hyd.filter((x) => x === id).length, 1, `#${id} is not on Hyderabad's page exactly once`);
  for (const path of ['heat-map/in/kolkata/ballygunge', 'heat-map/in/bengaluru/mg-road', 'heat-map/nl/amsterdam/canal-ring']) {
    const ids = new Set(idsIn(pageParts(path).v2));
    for (const id of HYD_ONLY) assert.ok(!ids.has(id), `${path} carries #${id}`);
  }
  const sheet = pageParts('heat-map/in/hyderabad/jubilee-hills').v2;
  assert.match(sheet, /name="spOwner" value="government"/, "Hyderabad's sheet has no Government owner");
  assert.ok(!/name="spOwner" value="government"/.test(pageParts('heat-map/in/kolkata/ballygunge').v2), "Kolkata's sheet offers a Government owner");
});
