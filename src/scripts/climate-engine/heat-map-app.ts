/**
 * Heat-map instrument — the integrated stage + instrument + lifecycle.
 * Ports previews/heat-map/index.html faithfully into the repo. Owns: MapLibre
 * basemap and analytical field. The optional relief renderer owns Three.js and
 * shares MapLibre's GL context; the GPU sim uses its OWN offscreen context (bridged via a
 * throttled readback), the DOM instrument, and disposal.
 *
 * Pure physics/economics live in ./heat-map-model. Sim engine in ./sim-gpu.
 * `mountHeatMap()` returns a dispose fn (call it on astro:before-swap).
 */
import * as maplibregl from 'maplibre-gl';
/* maplibre-gl 6 is ESM-only and its parsing worker is a SEPARATE file. A bundler
   cannot find it from inside the library (`import.meta.url` does not survive
   bundling), so Vite is asked for a self-contained copy and its URL is handed to
   `setWorkerUrl` before the first Map. Without it no tile is ever parsed and the
   basemap stays empty with nothing thrown; `scripts/check-maplibre-worker.mjs`
   asserts the asset reached dist/. */
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { RENDERABLE_WARD_MAP, wardLatLon, formatLatLon, type Ward } from '../../data/wards.ts';
import 'maplibre-gl/dist/maplibre-gl.css';
import { greenReferenceContrastC, requireGrid, type ClimateConstants, type PvFile, type SimLayers, type SimParams } from './types';
import { detectHeatCaps } from './caps';
import { createGpuHost, createStaticHost, createWorkerHost } from './sim-host';
import { isCurrentSnapshot, type HeatSimHost, type HeatSimRequest, type HeatSimSnapshot } from './sim-protocol';
import * as M from './heat-map-model';
import { parseMetar, type Metar } from '../../lib/weather/metar.ts';
import { describeWeather, fallbackAmbient, fixed, observedNow, placeWords, rankStations, type ObservedNow } from '../../lib/weather/observed.ts';
import { nightAirMonthOffsetK } from '../../lib/weather/night-air.ts';
import { METAR_STATIONS } from '../../data/metar-stations.ts';
import { unmeasuredNote, isTransitionHour } from './accuracy';
import { previewSky, sceneHour, sceneLights, sunEdgeHours, type SceneLight } from './explore/scene-light.ts';
import { solarElevationFactor, solarDayHours } from './sky';
import { loadLayerManifest } from './provenance';
import * as U from './dc-urs';
import { applyScenario, scenarioLst } from './dc-urs-scenario';
import type { DcUrsInputs } from './dc-urs-inputs';
import { rasterWardBase } from './ward-raster';
import { loadAreaSurface, loadCanopyRaster, type WardSurface, type CanopyRaster } from './surface-raster';
import { asTreesFile, type TreesFile } from './vegetation-layer';
import { buildRegistry, type BuildingMeta } from './explore/building-pick';
/* Type-only, and it must stay that way: landmark-layer.ts is pure arithmetic over
   a structural clip matrix and imports no three, so this keeps the analytical
   core free of it — tests/unit/heat-explore-module-boundary.test.mjs asserts it. */
import type { LandmarkLabel, LandmarkPick } from './explore/landmark-layer';
import { selectPhase } from './phase-select';
import { asTerrainField, terrainLabel, TERRAIN_N, type TerrainField } from './terrain';
import { wardMercatorScale } from './ward-frame';
import {
  LABEL_SOURCE, LABEL_LAYER, REPLACED_ROAD_GEOMETRY, isReplacedRoadLabel,
  labelLayerSpec, EMPTY_LABELS, ensureLabelsOnTop,
} from './road-labels';
import { cardSink, type CardBox } from './card-sink';
import { findCoolingSurfaces, nearestCooling, walkRoundM, type CoolingSurfaces } from './explore/cooling-surfaces';
import { createWardSession, type WardRequestToken } from './ward-session';
import { createLoadChip } from './load-chip';
import { createExploreFrameScheduler } from './explore/frame-scheduler';
import { exploreRuntimeBudget, nextFrameDelayMs, type ExploreDeviceTier } from './explore/runtime-budget';
import {
  dayOfYearUtc, maplibreSky, representativeSolarHour, skyElevationStep, sunPlacement, wardMonthHour,
} from './explore/sun-lighting';
import { createCoreFieldLayer, CORE_FIELD_SOURCE, WARD_OUTLINE_SOURCE } from './explore/core-field-layer';
import { bindRoofInspector } from './v2/roof-inspector.ts';
import { bindSolarRelief, filterRoofs, solarCoordinates } from './v2/atlas.ts';
import { CLASSIC, LAB_HOOK } from './explore/look';
import { paperStyle } from './explore/look-paper';
import {
  MAP_MIN_ZOOM, NATIONAL_LINES_SOURCE, applyBoundaryPolicy, ensureNationalLines, wantsNationalLines, withBoundaryPolicy,
} from './basemap-boundaries';
import type { PreparedBuildings, ReliefRenderer, ReliefWardBundle, ReliefVisualState } from './explore/relief-contract';
import { sheetByCode, sheetKey, sheetOf, type SheetCode } from './scope/sheets';
import type { CityStream, CityStreamHooks, SheetBundle } from './streaming-host/city-stream';
import type { NeighbourLayers } from './streaming/halo-solve';
import type { AreaSurfaces } from './streaming/area-surfaces';
import {
  attachReliefCustomLayer, isReliefLayerAttached, shouldShowRelief,
} from './explore/relief-lifecycle';
import { addCoverage, removeCoverage, COVERAGE_SOURCE, IMAGE_LAYER_ID } from './streetview/coverage-layer';
import { nearestImage } from './streetview/nearest-image';
import { OPEN_AREA_EVENT, type OpenAreaDetail } from './shell/console-shell.ts';
import { SELECT_SYNC_EVENT } from './shell/select-field.ts';
import { isLayerId, type LayerId } from './scope/layers.ts';
import { resolve, costsOrNull, currencyCostsOrNull, capitalOrNone } from './scope/resolve.ts';
import { titleFit } from './v2/title-fit.ts';
import { heatAccuracyClaim, heightsNote } from './scope/accuracy-claim.ts';
import { currentRecordHtml, currentRecordsOf, documentedRecordFor, evidenceLineHtml, floorsApproximate, floorsHeader, heightCardHtml, parseBuildingNames, parseCurrentInventory, parseHeightProvenance, showFloorsRow, shownBand, sourceOf, sourcedFloors, type CurrentRecord, type HeightProvenance } from './scope/height-provenance.ts';
import currentHeightsJson from './scope/heights-current.json';
import { heightBadgeLabel, hyderabadHeightsNote, canopyDateSentence } from '../../data/hyderabad-copy.ts';
import { areaPageTitle, areaPageDescription } from './scope/page-meta.ts';
import { areaOgFile, areaOgAlt } from '../../data/og-paths.ts';
import { fmtMoney, fmtRate, currencyMark, noCostBasisLine, planScoreLine } from './money.ts';
import { pvRanges, tierOf } from './solar-ranges.ts';
import { wardSummary, validatedSentence, unvalidatedRung, noScreenSentence, areaNoun, noteFor, sharePct, ladderFix, ESTIMATE_TAG, paybackText, oldestAsOf, strictShadeGwh, areaShadeSentence, mappedRoofsText, hyderabadBasis } from './solar-copy.ts';
import { costBasisFor, paybackBasisFor } from './solar-cost.ts';
import { asPvFile, isNotRoof, roofRows } from './pv-file.ts';
import { CITY_MAP_CREDIT, joinMapCredits } from '../../data/city-credits.ts';
import { wardRoi, roofMaxKw, MIN_SYSTEM_KW, tariffOk } from './solar-roi.ts';
import { mountPaybackSheet, type PaybackSheet } from './solar-payback-sheet.ts';
import { areaPath, declaresOptional, listsOptional, paths, cityPaths, wardMaskPath, type AreaPaths } from './scope/paths.ts';
import { asWardMask, buildingInWard, fieldHistogram, fieldStats, wardRows, type WardMask } from './ward-mask.ts';
import { areaRefusal } from './scope/reachability.ts';
import { isAreaKey, splitKey, type AreaKey } from './scope/registry.ts';
import { toLegacyWard } from './scope/legacy.ts';
import { prefetchPlan, runPrefetch, shouldPrefetch, type PrefetchConnection } from './ward-prefetch';
import { loadAir, loadingPaneHtml, uncoveredPaneHtml, wireBarTips, type AirPaint } from './air/air-panel.ts';
import { isAirCity } from '../../lib/aqi/stations.ts';

// Ward set lives in src/data/wards.ts so widening beyond three is a data change,
// not a code change (dc-urs-spec.md §1).
/* THE RENDERABLE MAP, NOT THE PUBLISHED ONE, and this line was the whole bug.
   `WARD_MAP` is built from `WARDS` — the CATALOGUE list, gated to Kolkata — so
   `wardOf('in/bengaluru/mg-road')` returned undefined and line ~300's
   `center: [wardOf(INITIAL_AREA).lon, …]` threw BEFORE maplibre was constructed.
   Measured: zero canvases, no map, "SELECTING ENGINE" for ever, every readout a
   dash — a whole city silently dead while 728 unit tests passed, because none of
   them opened a Bengaluru ward. This file draws what the instrument can open. */
const WARDS = RENDERABLE_WARD_MAP;

/**
 * The area this page opens on — READ FROM THE PAGE, never assumed here.
 *
 * This replaces `const INITIAL_AREA = 'in/kolkata/ballygunge'`. The constant was
 * correct while there was exactly one heat-map URL; there are now six, one per
 * registered area, and an instrument that picks its own ward would open Ballygunge
 * on all of them — under the right title, with the right coordinate in the static
 * markup, and Ballygunge's buildings underneath. Every readout on the page would
 * agree with every other one and the whole page would be wrong, which is the
 * failure shape this codebase keeps paying for.
 *
 * IT THROWS RATHER THAN FALLING BACK, and that is the point. A `?? DEFAULT_AREA`
 * here would rebuild exactly the defect above: a page whose `data-area` failed to
 * render, or rendered a slug the registry does not know, would open Kolkata and say
 * nothing. The throw is loud, lands in the page's own boot promise, and leaves the
 * server-rendered markup — the name, the coordinate, the tier — standing and
 * truthful rather than overwritten with another area's numbers.
 *
 * `isAreaKey` and not a cast: `data-area` is an untrusted string as far as this
 * module is concerned, whatever generated it.
 */
function bootArea(): AreaKey {
  const declared = document.querySelector('.stage')?.getAttribute('data-area');
  if (!isAreaKey(declared)) {
    throw new Error(
      `heat-map-app: the page declares data-area="${declared}", which is not a registered `
      + 'area key. The route states which area it is; the instrument must not guess one');
  }
  return declared;
}

/**
 * The ward-table row for an area key. ONE HELPER, because there are eight sites.
 *
 * `WARD_MAP` IS KEYED BY BARE ID and typed `Record<string, Ward>`, so
 * `WARDS[state.ward]` type-checks perfectly against a hierarchical key, returns
 * `undefined`, and the next property access throws at RUNTIME — a build that is
 * green and a page that is blank. That is the whole reason this exists rather than
 * eight open-coded `splitKey` calls: one place to be wrong, not eight.
 *
 * Typed `Ward` rather than `Ward | undefined`, exactly as the indexed access it
 * replaces was: every reachable call site sits downstream of `loadArea`'s guard
 * below, which refuses an area with no ward row before anything else can run.
 */
const wardOf = (key: AreaKey): Ward => WARDS[splitKey(key).area]!;

/**
 * The BARE area id — for the three places that address something OUTSIDE this app.
 *
 * The rule, applied per site: an `AreaKey` is right for anything internal (caches,
 * loaders, the scope), and the bare id is required by anything that already indexes
 * by file stem or slug — `dc-urs-inputs.json`'s `wards` object, the `/api/wards/:id`
 * route, and the `big-{id}` DOM ids the stage authors against `src/data/wards.ts`.
 *
 * FOUR IN TASK 6, THREE NOW. Compare's deep link was the fourth, and it is no
 * longer a bare-id site by coincidence of what its reader accepted: it goes through
 * `toLegacyWard`, which is a stated URL-compatibility alias rather than a slug that
 * happens to fit. The distinction matters the day a second city is selectable — the
 * three sites below still need a bare id and would break, loudly, while the deep
 * link starts emitting a full key on its own.
 */
const areaOf = (key: AreaKey): string => splitKey(key).area;

/** `?heightReview=1`: the experimental height-evidence lines on Hyderabad's building card. URL-only, never persisted (as `?roofReview=1`); off, nothing below it runs. */
const HEIGHT_REVIEW = typeof location !== 'undefined' && new URLSearchParams(location.search).get('heightReview') === '1';

/**
 * The city's park-cooling radius and fallback air temperature, and the country's
 * warming pathway — FOLLOWING THE OPEN AREA, not pinned to one.
 *
 * Task 5 pinned this to `in/kolkata/ballygunge` and said Task 7 would make it
 * derive; Task 6 got there first, because `paths()` needs an `AreaKey` and so
 * `state.ward` had to become one here. `state.climate` is now re-resolved on every
 * area switch, so a second city's constants arrive with its geometry rather than
 * Kolkata's silently outliving the switch.
 */

/* COSTS used to be declared here, under a docblock this one replaces. It moved into
   `mountHeatMap` with the boot area it is resolved from; the explanation moved with
   it, rather than being left behind pointing at the next declaration down. */
const { RESET_BURST } = M;
/**
 * `dark` is OUR style now — OBOS Slate, built by scripts/build-map-style.mjs from
 * the OpenFreeMap dark style it replaces. Derived rather than authored on purpose:
 * `REPLACED_ROAD_GEOMETRY` hides basemap roads BY ID, and those ids are upstream
 * dark's. Recolouring a fork keeps every one of them, so the relief handoff keeps
 * working; a style written from scratch would have renamed them and silently
 * painted basemap streets underneath the 3D city.
 *
 * `studio` stays on upstream positron. Its layer ids differ from dark's — which is
 * exactly why the label side is matched by predicate rather than by id — and
 * giving the light environment its own derived style is separate work.
 *
 * Tiles, glyphs and sprites are still served by OpenFreeMap; the OSM/ODbL
 * attribution is unchanged and no Mapbox asset or service is involved.
 */
/** What a device without WebGL 2 is told. maplibre-gl 6 dropped its WebGL 1 fallback, so
 *  `new Map` throws there; the 3-D relief already needed WebGL 2, so tier 0 on such a
 *  device used to show a flat field and now shows nothing. Say so rather than leave a
 *  blank canvas. The short sentence goes through the load chip (the v2 failure channel);
 *  the chip lives in the ward card's body, which is folded away on many viewports, so the
 *  same refusal is also written onto the map surface where the map would have been. */
const MAP_UNAVAILABLE =
  'The map is unavailable on this device — it needs WebGL 2, which this browser or GPU does not provide';
function showMapUnavailable(container: HTMLElement, unit: 'ward' | 'area'): void {
  const note = document.createElement('div');
  note.className = 'map-unavailable';
  note.setAttribute('role', 'status');
  const title = document.createElement('strong');
  title.textContent = 'Map unavailable';
  const body = document.createElement('span');
  body.textContent = 'This browser or GPU did not provide WebGL 2, which the map needs. Nothing is drawn here, and the ' + unit + ' readings stay unavailable.';
  note.append(title, body);
  container.replaceChildren(note);
}
const STYLES = { dark: '/heat-map/styles/obos-slate.json', studio: 'https://tiles.openfreemap.org/styles/positron' };

/**
 * Basemap building layers the Three.js city REPLACES — hidden whenever relief is on.
 *
 * Roads were already handled here; buildings were not, and until now they did not
 * have to be. Upstream dark draws buildings as a flat near-black fill that simply
 * disappeared under the massing. OBOS Slate adds `building_3d`, a fill-extrusion,
 * and two 3D cities in one scene is not a subtle artefact: the basemap extrudes
 * OSM `render_height` while the relief renderer extrudes our measured heights, and
 * the two disagree, so every building would z-fight against its own twin.
 *
 * The flat `building` fill is hidden alongside it. It is invisible in practice,
 * but leaving one of the pair behind is how the next reader concludes the rule is
 * arbitrary and deletes the wrong half.
 */
const REPLACED_BUILDING_GEOMETRY = ['building', 'building_3d'] as const;

export function mountHeatMap(): () => void {
  /* The route's area, resolved once, before anything reads geometry. Everything
     below that used to name `INITIAL_AREA` names this instead. */
  const INITIAL_AREA = bootArea();
  /**
   * The boot area's whole scope, resolved once.
   *
   * THE CITY AND COUNTRY HALVES CANNOT CHANGE UNDER THIS MOUNT, which is what makes
   * one resolution honest rather than a cached guess: the tab strip is built from
   * `areaKeysInCity`, so every area reachable without a page load shares this city
   * and therefore this country. Only the AREA half moves, and the things that
   * follow the area — `state.climate`, the ward row, the artefact URLs — are
   * re-resolved per switch in `loadWard`.
   */
  const SCOPE = resolve(INITIAL_AREA);
  /* ── WHOLE-CITY STREAMING (city-streaming P3b; public mode: stream-public) ──────────────────────────────────────────────────────
     TWO COMPILE-TIME FLAGS, and in a build made with neither the conditions below are `false`, the branches are removed, and none of streaming/
     or streaming-host/ is in the bundle (tests/unit/streaming-dormant.test.mjs, scripts/check-stream-dist.mjs):
       PUBLIC_OBOS_STREAM=1      the PUBLIC switch. Canal Ring's page opens through the stream controller with no query; `?stream=0` is the kill
                                 switch (the classic single-area page, nothing of streaming fetched). The ONE Vercel variable that also reaches the
                                 Air API at run time (lib/aqi/local-handler.ts `streamingEnabled`), so a deploy turns on page and API together.
       PUBLIC_OBOS_STREAM_DEV=1  the dev build: streaming only with `?stream=1` on Canal Ring's page (unchanged), plus the dev tools below.
     STREAM_ON says "this mount streams". STREAM_TOOLS says "and the dev tools exist": the GL meter, `streamTimings`, `?streamtier=`, `window.__obosStream`
     and the console warnings. They need the DEV flag, so a public-only build contains none of them (scripts/check-stream-dist.mjs greps for them).
     TILED_CITY_READY stays false: no streamed area has a page of its own, the open area is `?area=F4` on Canal Ring's page. What streaming does: the page
     opens Canal Ring through the stream controller instead of `loadWard(INITIAL_AREA)`, draws its neighbours as grey massing, moves to the next sheet
     when the camera has crossed a seam, and solves each sheet on its 504-cell halo grid. */
  const streamParam = (): string | null => new URLSearchParams(window.location.search).get('stream');      // read inside the condition, so it is removed with it
  const STREAM_ON = (import.meta.env.PUBLIC_OBOS_STREAM === '1' || import.meta.env.PUBLIC_OBOS_STREAM_DEV === '1')
    && INITIAL_AREA === 'nl/amsterdam/canal-ring'
    && (import.meta.env.PUBLIC_OBOS_STREAM === '1' ? streamParam() !== '0' : streamParam() === '1');
  const STREAM_TOOLS = import.meta.env.PUBLIC_OBOS_STREAM_DEV === '1' && STREAM_ON;
  /* Installed as early as the page allows (it only sees what is created after it), and only in a dev-tools build. */
  const glMeterReady = STREAM_TOOLS ? import('./streaming-host/gl-meter').then((m) => { m.installGlMeter(); return m; }) : null;

  /**
   * The unit prices, or NULL for a country that has adopted no cost basis (the
   * Netherlands). Resolved ONCE per mount: costs are a COUNTRY fact and every area
   * reachable from this page's tabs shares one country. It used to be `requireCosts`
   * and THROW at mount, which is why no such country could be drawable. Every readout
   * of a capital figure now branches on the null and says `noCostBasisLine` — a zero
   * would read as a budget of nothing; a euro figure borrowed from India as an answer.
   */
  const COSTS = costsOrNull(SCOPE);
  /* The country's own currency, for the solar worth line only (a rate the reader typed): Hyderabad has no prices of its own (COSTS is null) but its rupees are still rupees. Never an input to computeCost or the plan score. */
  const CURRENCY = currencyCostsOrNull(SCOPE);
  /* The solar pane and its sheet are India-only (`costBasisFor` is keyed by city and
     the pv artefacts exist for Kolkata alone), so these are reached only with prices;
     they still branch, so a null can never print a figure. */
  const solarMoney = (n: number): string => (CURRENCY ? fmtMoney(n, CURRENCY) : noCostBasisLine(SCOPE.country.name));
  const solarRate = (n: number): string => (CURRENCY ? fmtRate(n, CURRENCY) : '—');
  /* "ward" for Kolkata, whose areas are wards; "area" for a city whose areas are squares of our own choosing (solar-copy.ts `areaNoun`). */
  const NOUN = areaNoun(SCOPE.city.id);
  const el = (id: string) => document.getElementById(id);
  const loadChip = createLoadChip(el('loadchip'), {
    now: () => performance.now(),
    setTimeout: (fn, ms) => window.setTimeout(fn, ms),
    clearTimeout: (id) => window.clearTimeout(id),
  });
  /* Background warm-up of the city's other wards — see ward-prefetch.ts for what it
     buys (measured on the dev server, uncompressed, Slow 4G: a first visit took
     11,950 ms without, 699 ms with; production is unmeasured) and
     what it costs. RE-SCHEDULED ON EVERY COMMITTED LOAD UNTIL ONE RUN COMPLETES: a
     switch aborts a run in flight, and scheduling once per page meant a reader who
     clicked the strip in the first ~12 s lost the warm-up for the rest of the visit. */
  let prefetchDone = false;
  let prefetchAbort: AbortController | null = null;
  function schedulePrefetch(key: AreaKey): void {
    if (prefetchDone) return;
    if (!shouldPrefetch((navigator as { connection?: PrefetchConnection }).connection)) return;
    const plan = prefetchPlan(key);
    if (plan.length === 0) return;
    const controller = new AbortController();
    prefetchAbort = controller;
    const go = (): void => {
      if (appDisposed || controller.signal.aborted) return;
      void runPrefetch(plan, fetch.bind(window), controller.signal)
        .then(() => { if (!controller.signal.aborted) prefetchDone = true; });
    };
    if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(go, { timeout: 4000 });
    else window.setTimeout(go, 2000);
  }
  // Per-layer provenance ("data receipts") panel, fetched on-demand per ward
  // (loadLayerManifest caches). null → degrade to the static credit line.
  const escHtml = (s: string) => s.replace(/[&<>"]/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c);
  /* WHICH RENDER IS THE CURRENT ONE. It used to be called from one place, on the
     opening click, and could not overlap itself; it is now also called on a ward
     switch, and two strip clicks in quick succession start two fetches whose
     resolution order is the network's business rather than the reader's. Without
     this the SECOND ward's panel could be overwritten by the FIRST ward's manifest
     arriving late — the same wrong-ward panel this call site was added to fix,
     rebuilt out of a race. `svThumbGen` guards the building card's street photo the
     same way, for the same reason. */
  let srcGen = 0;
  const renderSources = async () => {
    const panel = el('srcPanel');
    if (!panel) return;
    const gen = ++srcGen;
    const foreign = STREAM_ON ? foreignArea() : null;
    if (foreign !== null) {      // a streamed area has no provenance manifest (and none is fetched for it): say so, with the area's own name
      panel.innerHTML = `<h4>Data receipts</h4><div class="src-row"><div class="s">${escHtml(streamSurfaces!.receipts(foreign))}</div></div>`;
      return;
    }
    const manifest = await loadLayerManifest(state.ward);
    if (gen !== srcGen) return;
    if (!manifest) {
      panel.innerHTML = '<h4>Data receipts</h4><div class="src-row"><div class="s">Provenance manifest unavailable.</div></div>';
      return;
    }
    const rows = manifest.layers.map((layer) => {
      const meta = [layer.vintage, layer.resolution, layer.instrument].filter(Boolean).join(' · ');
      const lic = layer.licence.url
        ? `<a href="${escHtml(layer.licence.url)}" target="_blank" rel="noopener noreferrer">${escHtml(layer.licence.name)}</a>`
        : escHtml(layer.licence.name);
      return `<div class="src-row"><div class="l"><span class="nm">${escHtml(layer.label)}</span>`
        + `<span class="k ${layer.kind}">${layer.kind}</span></div>`
        + `<div class="s">${escHtml(layer.source)} · ${lic}</div>`
        + (meta ? `<div class="meta">${escHtml(meta)}</div>` : '')
        + (layer.confidence ? `<div class="meta">${escHtml(layer.confidence)}</div>` : '')
        + '</div>';
    }).join('');
    panel.innerHTML = `<h4>Data receipts · ${escHtml(manifest.ward)}</h4>${rows}`;
  };
  const mapContainer = el('mlmap');
  if (!mapContainer) return () => {};
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cleanup: Array<() => void> = [];

  /* ── state ── */
  interface State {
    /* AN AREA KEY, never a bare slug: it is what `paths()` and `resolve()` take,
       and typing it is what makes every loader call site compiler-checked. The
       four sites that need the bare id say so and call `areaOf`. */
    ward: AreaKey; phase: 'peak' | 'night'; path: string; iv: M.Interventions;
    /* Carried on the state so `currentParams(state)` stays one argument and the
       physics never has to be told which ward is open. See CLIMATE above. */
    climate: ClimateConstants;
    sunNow: number | null;
    /* Non-null forces the 1-in-100 air temperature in place of the observed one.
       A scenario override, not a phase — see phase-select.ts. */
    heatTairC: number | null;
    base: SimLayers | null; live: M.Ambient | null;
    spatial: M.Spatial | null; greenG: number; lastMean: Record<string, number>;
    /* Observed DC-URS inputs per ward, loaded once. null while unloaded or if the
       fetch failed — the score reports itself unavailable rather than inventing one. */
    dcurs: Record<string, DcUrsInputs> | null;
  }
  
  /* THE OPENING PATHWAY IS THE SCOPE'S, not this file's.
     `path: '2025'` was a literal here, and '2025' is a key in INDIA's table. A
     country whose adopted projection is keyed differently would have booted on a
     scenario its own table does not contain, and `pathwayDelta` — which fails
     closed, correctly — would have thrown on the first simulation rather than the
     first click. `?? ''` covers the country that has adopted no projection at all:
     an empty table answers zero to every key, so the value is never read. */
  const state: State = { ward: INITIAL_AREA, phase: 'peak', path: SCOPE.pathway.initial ?? '', iv: { trees: 0, roof: 0, parks: 0, facades: 0 }, climate: SCOPE.climate, sunNow: 0, heatTairC: null, base: null, live: null, spatial: null, greenG: 0, lastMean: {}, dcurs: null };
  const wardSession = createWardSession();
  let appDisposed = false;
  let mode: 'relief' | 'iso' = 'relief', env: 'dark' | 'studio' = 'dark';
  /* `vegOn` and `streetOn` WERE HERE, and they are gone rather than kept in step.
     Each was a third copy of one fact — the chip's `.on` class said it, the
     renderer held it, and this variable said it again — and the layer tree would
     have made a fourth. The chip and the box are now painted from the value being
     applied, and the renderer remembers what it has been told, so there is nothing
     left for a variable to hold that is not already held somewhere that can be
     read back. */
  /* THE THERMAL FIELD'S OWN SWITCH is the exception, and it is one because the
     field has no single object to hold its state: it is drawn twice — as the
     shader overlay in relief mode and as the core canvas raster in isotherm mode —
     and both are decided in `syncRendererVisibility`/`reliefVisualState`, which
     read this rather than being pushed at. */
  let surfaceOn = true;
  /* WHETHER STREET-LEVEL COVERAGE IS ON, kept here for the same reason `surfaceOn`
     is: a basemap style swap throws the layer away and something has to know
     whether to put it back. It is written in exactly one place — `setStreetVisible`
     — so it cannot disagree with the map. */
  let streetOn = false;
  const MLY_TOKEN = (import.meta.env.PUBLIC_MAPILLARY_TOKEN as string | undefined) ?? '';

  /* ── MapLibre basemap ── */
  maplibregl.setWorkerUrl(maplibreWorkerUrl);
  let map: maplibregl.Map;
  try {
    map = new maplibregl.Map({
      container: mapContainer, style: STYLES.dark,
      /* INDIA'S OFFICIAL BOUNDARY (Criminal Law (Amendment) Act 1961 s.2(2)). The zoom floor is defence in depth behind the
         basemap's hidden country lines and our own Natural Earth India-POV layer; see basemap-boundaries.ts. Before this the
         map could be zoomed out to z0. No `maxBounds`: it would have to be per area, and the floor plus the hidden lines
         already keep every disputed line off screen. */
      minZoom: MAP_MIN_ZOOM,
      center: [wardOf(INITIAL_AREA).lon, wardOf(INITIAL_AREA).lat], zoom: 15.3, pitch: 60, bearing: -18,
      /* MSAA for the custom layer: three is handed MapLibre's context, so its own
         `antialias` is ignored and this is the only place the attribute is decided.
         MapLibre >= 5 takes it here rather than as a top-level `antialias`; dropping
         the old key without adding this one silently loses MSAA (jagged building
         edges, water line and canopy). */
      /* `powerPreference: 'default'` IS 4.7.1'S BEHAVIOUR, written down. v4 passed none,
         which the browser reads as 'default'; v6 changed its own default to
         'high-performance', which would move dual-GPU Macs onto the discrete GPU and ask
         phones for higher clocks (battery and heat). Founder, 25 Oct: keep today's. */
      canvasContextAttributes: { antialias: true, powerPreference: 'default' },
      attributionControl: false, pixelRatio: Math.min(devicePixelRatio, 1.75),
      /* THE DRAG HANDLER ALREADY ASKED FOR THIS AND WAS BEING IGNORED. Two hundred
         lines below, the pitch drag clamps to `Math.min(78, ...)`; MapLibre's default
         `maxPitch` is 60, so it silently clamped again and the last 18 degrees were
         unreachable. Two places disagreeing about one number, with the quieter one
         winning.

         It is also the only tilt at which the sky is ever seen. MEASURED against
         4.7.1's own sky shader: the horizon sits at `height/2 + getHorizon()` pixels,
         which at pitch 60 is 1.24 screen-heights — above the top of the frame, so
         `setSky` paints exactly zero pixels. It first appears at ~67 deg and reaches
         a fifth of the frame at 80. The DEFAULT camera is untouched at 60: every
         easeTo, flyTo and reset in this file still says 60 or 0. */
      maxPitch: 78,
      /* KEEPS v4'S TILE HANDLING. OpenFreeMap's vector tiles stop at z14 and this map
         sits at z15.3+; v6's default of 4 SLICES those overzoomed tiles instead of
         scaling them, which changes where basemap and polygon-centred labels land.
         `undefined` is the migration guide's own way back to v4's overscaling
         (`{...defaults, ...options}` takes the explicit undefined). Founder, 25 Oct:
         keep today's look. */
      zoomLevelsToOverscale: undefined,
    });
  } catch (error) {
    /* GPUInitializationError on a WebGL 1-only device, or any other refusal to make a
       context. Nothing below can run without a map; say why, once, and mount nothing. */
    console.warn('MapLibre could not start', error);
    loadChip.fail(MAP_UNAVAILABLE);
    showMapUnavailable(mapContainer, SCOPE.area.unit);
    return () => {};
  }
  /* The attribution control is REBUILT when the open area's boundary credit changes
     (`setMapCredit`, from paintWardScope): MapLibre reads `customAttribution` only at
     construction. */
  let attribution = new maplibregl.AttributionControl({ compact: true });
  let attributionCredit: string | null = null;
  map.addControl(attribution, 'bottom-right');
  function setMapCredit(credit: string | null): void {
    if (credit === attributionCredit) return;
    attributionCredit = credit;
    map.removeControl(attribution);
    attribution = new maplibregl.AttributionControl({ compact: true, ...(credit ? { customAttribution: credit } : {}) });
    map.addControl(attribution, 'bottom-right');
  }
  /* `?lab=1` on localhost only (look.ts `labHookAllowed`): a capture harness pins
     the camera and drives the perf orbit. Never set on the production host. */
  const labWindow = window as unknown as { __obosMap?: maplibregl.Map };
  if (LAB_HOOK) labWindow.__obosMap = map;
  /* A distance reference. The instrument shows the open area's square (1.4 km, or
     1.8 km around KMC Ward 68) at a pitch that foreshortens it, and until now
     nothing on screen said how big anything was. */
  map.addControl(new maplibregl.ScaleControl({ maxWidth: 104, unit: 'metric' }), 'bottom-left');

  /* The analytical core is intentionally Three-free. Its canvas raster remains
     available while the optional relief chunk is downloading and is the whole
     renderer on capability tier 0. */
  /* DECLARED BEFORE `simN()` IS FIRST CALLED, and that ordering is load-bearing:
     `simN` closes over this `let`, so a call above the declaration is a temporal
     dead zone ReferenceError at mount — on every ward, not just the new city. */
  let currentWardSizeM = wardOf(INITIAL_AREA).footprintM;
  /* THE SOLVER GRID COMES FROM THE OPEN WARD, not from a module constant.
     `SIM_N` was 192 — Kolkata's — and a 2800 m ward solves 384. Getting this
     wrong does not throw: it yields an array of exactly the right length for
     the wrong cell size, which is the silent failure ADMITTED_GRIDS refuses.
     Declared HERE because it closes over `currentWardSizeM`. */
  const simN = (): number => requireGrid(currentWardSizeM).n;
  const coreField = createCoreFieldLayer(map, simN());
  const capsReady = detectHeatCaps();
  let relief: ReliefRenderer | null = null;
  let reliefReady: Promise<void> | null = null;
  let reliefWard: ReliefWardBundle | null = null;
  /* THE LAST FIELD, TAGGED WITH THE WARD AND THE COMMIT IT WAS SOLVED UNDER.
     `wardEpoch` moves at every commit (`commitWard`), including a rollback to the
     same ward, so a field from before a switch can never be read after it. */
  let wardEpoch = 0;
  let currentField: { field: Float32Array; ward: AreaKey; epoch: number } | null = null;
  /* The last field ONLY if it is this ward's, from this commit, on this ward's grid.
     Kolkata mixes grids since Ward 68 (247² beside 192²), so a switch used to hand
     the previous ward's field to buffers already resized for the next one and abort
     the load (live, 2026-10-04). And a SAME-grid switch handed it over cleanly,
     which was worse: Indiranagar's field drawn, and quoted on the card, under
     Whitefield's name until the first solve (audit I1). A field from another ward
     is not a placeholder; it is wrong data. */
  const fieldOnGrid = (): Float32Array | null =>
    currentField && currentField.ward === state.ward && currentField.epoch === wardEpoch
      && currentField.field.length === simN() * simN() ? currentField.field : null;
  let tintMode = 1;
  let growProgress = 1;
  let registry: BuildingMeta[] = [];
  /* The per-building height provenance of the OPEN area (`hs` / `hb`, scope/height-provenance.ts): null for every area whose file
     carries none, which is every area but Hyderabad's, and the card then prints what it always has. */
  let heightProv: HeightProvenance | null = null;
  /* `?heightReview=1` only: the open area's CURRENT-inventory records by row index (scope/heights-current.json); null otherwise. */
  let heightCurrent: ReadonlyMap<number, CurrentRecord> | null = null;
  /* The OPEN area's building names (`bNames`, parseBuildingNames): empty for every file that carries none. */
  const NO_NAMES: ReadonlyMap<number, string> = new Map();
  let buildingNames: ReadonlyMap<number, string> = NO_NAMES;
  let selected: BuildingMeta | null = null;
  /* Guards the street-view thumbnail fetch in paintCard: #svThumb is a fixed
     DOM node reused across selections, so a stale nearestImage() response
     from a PREVIOUS building could otherwise overwrite the thumbnail for the
     one the visitor just picked. Each paintCard call claims the next tick;
     only the still-current tick is allowed to paint. */
  let svThumbGen = 0;

  /* One runtime admission point owns recurring visual work. MapLibre retains
     responsibility for actual draws; this only decides when a new frame is
     useful, keeping hidden tabs and active gestures out of the simulation loop. */
  let runtimeVisible = !document.hidden;
  let runtimeTier: ExploreDeviceTier = 'balanced';
  const frameScheduler = createExploreFrameScheduler((time) => runRuntimeFrame(time));
  function requestRuntimeFrame(reason: 'drag' | 'orbit' | 'grow' | 'render', delay = 0): void {
    if (appDisposed || !runtimeVisible) return;
    frameScheduler.requestAfter(reason, delay);
  }

  /* ── idle auto-orbit (pauses on any interaction, resumes after 2.5 s) ── */
  let orbit = !reduceMotion, orbitResume = 0, lastT = 0;
  const ORBIT_DEG_PER_SEC = -1.4;
  /* THE ORBIT NEVER CANCELS A CAMERA MOVE. `setBearing` is `jumpTo`, and MapLibre's
     `jumpTo` begins with `stop()`, so a running orbit killed any easeTo/flyTo on its
     next frame. MEASURED (pre-ship audit 2026-10-03, solar-pane:129): a ranked row
     clicked once the orbit had resumed — 2.5 s after the last touch of the CANVAS;
     the row is in the side pane, so it never paused it — logged `easeTo` and, 2 ms
     later, the orbit's `jumpTo → stop`; the camera stayed where it was and the card,
     projected behind it, stayed at opacity 0. Deterministic once the orbit runs;
     flaky in the suite, where load decided which side of 2.5 s the click landed.
     The orbit now steps only while no animation owns the camera, and resumes from
     wherever the move left it.

     THE TEST IS `isMoving()`, NOT `isEasing()`. maplibre-gl 6 composes its camera
     rather than extending it and `isEasing` is not forwarded to Map: calling it is a
     TypeError on the first frame. Between frames `isMoving()` is true exactly while an
     easeTo/flyTo runs (or a gesture handler is active, when the orbit should be quiet
     anyway); our own `jumpTo`/`panBy` with no duration begin and end inside one call, so
     they never leave it set. */
  function advanceOrbit(t: number): boolean {
    const dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 0; lastT = t;
    const active = Boolean(orbit && mode === 'relief' && map.isStyleLoaded());
    if (active && !map.isMoving()) map.setBearing(map.getBearing() + ORBIT_DEG_PER_SEC * dt);
    return active;
  }
  function nudgeOrbit() { orbit = false; clearTimeout(orbitResume); orbitResume = window.setTimeout(() => { if (!reduceMotion && mode === 'relief') { orbit = true; requestRuntimeFrame('orbit'); } }, 2500); }

  /* ── north compass ──
     The idle orbit turns the map forever, which is pleasant to watch and
     disorienting to read: bearing drifts a full turn every ~4 minutes and
     nothing said which way you were facing. The needle answers that, and the
     click is the way out of a rotation nobody asked for — so it does NOT
     schedule the orbit to resume. The next drag re-arms it through nudgeOrbit,
     which is the point at which the reader has asked for motion again. */
  const compassEl = el('compass');
  const dialEl = el('compassDial'), nLabEl = el('compassN'), sLabEl = el('compassS');
  const sunEl = el('compassSun');
  const sunLineEl = el('sunLine'), sunTextEl = el('sunLineText'), sunNoteEl = el('sunLineNote');
  function syncCompass() {
    if (!dialEl) return;
    const b = map.getBearing();
    /* SVG transform attributes, not CSS: rotate() here takes its own origin, so
       the dial turns about the face centre and each letter turns back about its
       own anchor. The anchors are in the group's PRE-rotation coordinates, which
       is exactly where they sit before the dial moves them — so the letters end
       up at the right compass point and upright, with no trigonometry. */
    dialEl.setAttribute('transform', `rotate(${-b} 24 24)`);
    nLabEl?.setAttribute('transform', `rotate(${b} 24 6.4)`);
    sLabEl?.setAttribute('transform', `rotate(${b} 24 45.2)`);
    syncSunBearing();
  }

  /**
   * WHERE THE SUN IS — computed HERE, once, for everything that shows it.
   *
   * The compass marker, the sun line, the 3-D scene's key light and the colour of
   * the visible sky are four renderings of ONE fact, and until this existed they
   * were not: the dial read a real bearing while `relief-renderer.ts` lit the city
   * from a hard-coded `position.set(0.4, 1, 0.35)` that had never moved. A second
   * call to `sunPlacement` anywhere in this file re-opens exactly that gap, and
   * tests/unit/heat-sun-lighting.test.mjs counts them. The lighting presets make the
   * one deliberate exception, and it is named below: thermalSun for the read-outs,
   * sceneSun for the light, water and sky.
   */
  const sceneSelect = document.querySelector<HTMLSelectElement>('#obosSceneLight');
  const requestedLight = sceneSelect && new URLSearchParams(window.location.search).get('light');
  let sceneMode: SceneLight = sceneLights.find(value => value === requestedLight) ?? 'auto';
  function selectLight(mode: SceneLight) {
    if (!sceneSelect) return;
    sceneSelect.value = mode;
    if (mode === sceneMode) return;
    sceneMode = mode;
    const url = new URL(window.location.href);
    if (mode === 'auto') url.searchParams.delete('light');
    else url.searchParams.set('light', mode);
    history.replaceState(history.state, '', url);
    syncSunBearing();
    syncSky();
    syncReliefVisual();
    map.triggerRepaint();
  }
  /* THE ONE `sunPlacement` CALL. Two suns are built from it and they are named, so
     the scene and the read-outs can differ only on purpose:
       thermalSun — the sun of the thermal view being shown (Now, or the 13:00 / 22:00
         phase). The compass dot and the Sun card read this, as does anything that
         states a fact about the sky.
       sceneSun   — the sun the 3-D light, water and sky are drawn with. It is the
         thermal sun until someone picks a lighting preset. It never reaches the
         heat model, the readings or a printed number. */
  function sunForHour(hour: number) {
    const lat = wardOf(state.ward)?.lat ?? 22.55;
    const doy = dayOfYearUtc(now());
    return { hour, lat, doy, placement: sunPlacement(hour, doy, lat), edge: sunEdgeHours(hour, doy, lat) };
  }
  function thermalHour() { return representativeSolarHour(state.sunNow, wardSolarHour(), state.phase); }
  function thermalSun() { return sunForHour(thermalHour()); }
  function sceneSun() {
    if (sceneMode === 'auto') return thermalSun();
    const lat = wardOf(state.ward)?.lat ?? 22.55;
    return sunForHour(sceneHour(sceneMode, thermalHour(), dayOfYearUtc(now()), lat));
  }

  /**
   * Put the sun on the dial, at its real bearing for the phase being shown.
   *
   * READ-ONLY, AND THAT IS THE DESIGN. The instrument is steady-state at a
   * representative phase — the freshness dial's own note says it "has no 14:32" —
   * so a draggable sun would imply a continuous time the physics does not model.
   * This reports where the sun is; it does not pretend to move it.
   *
   * The marker lives inside the rotating dial group, so it is a WORLD bearing:
   * turn the map and the sun stays over the ground it is shining on. Below the
   * horizon it is removed rather than dimmed, because a bearing for a sun that
   * has set is not a faint reading, it is a false one.
   */
  function syncSunBearing(): void {
    if (!sunEl) return;
    const sun = thermalSun();
    sunEl.classList.toggle('is-below', !sun.placement.up);
    if (sun.placement.up) sunEl.setAttribute('transform', `rotate(${sun.placement.azimuthDeg} 24 24)`);
    writeSunLine(sun);
    syncSky();
  }

  /**
   * THE VISIBLE SKY, WHICH IS MAPLIBRE'S AND NOT THREE'S.
   *
   * The 3-D scene is a custom layer with no background of its own — it composites
   * over the basemap — so a three.js skybox would paint over the map tiles. The sky
   * above the horizon therefore has to come from `map.setSky`, and it is coloured
   * by the same solar elevation that aims the key light.
   *
   * THE `appliedSky` GUARD IS LOAD-BEARING, NOT AN OPTIMISATION. This is reached
   * from `syncSunBearing` <- `syncCompass` <- `placeCard`, which is bound to
   * `map.on('render')`. `setSky` writes the style and asks for a repaint, so an
   * unguarded call here would ask for a repaint from inside the repaint it was
   * called by, forever. Comparing the produced spec (not the inputs) also means a
   * palette edit still lands on the very next call.
   *
   * AND IT ONLY HOLDS IF THE SPEC CAN STAND STILL. It could not: in "Now" the
   * elevation comes off the clock in milliseconds and `sky-horizon-blend` is a
   * float of it, so through every dawn and dusk (-8° to +12°) each frame's spec
   * differed from the last, the comparison below never matched, and this was the
   * unguarded call the paragraph above describes — MEASURED, `setSky` on every
   * render and a map that never went idle. Hence `skyElevationStep`: the sky is
   * asked for at a stepped height (sun-lighting.ts has the measurement that chose
   * the step). The cloud fraction is the only other input that varies, and it
   * moves once per weather reading, not per frame. The dial, the sun line and the
   * key light still read the unstepped placement.
   */
  let appliedSky = '';
  /* Whether MapLibre has fired `load`. The one thing `syncSky` is allowed to wait
     on — see the note inside it for what happens when it does not. */
  let mapHasLoaded = false;
  // A render can arrive between setStyle and style.load even after the initial load.
  let replacingStyle = false;
  function syncSky(): void {
    if (replacingStyle) return;
    const spec = previewSky(sceneMode, maplibreSky(
      skyElevationStep(sceneSun().placement.elevationDeg),
      (state.live?.cloud ?? 0) / 100,
      env,
      CLASSIC,
    ));
    const key = JSON.stringify(spec);
    if (key === appliedSky) return;

    /* NOT UNTIL THE MAP HAS FIRED `load`, AND THE try/catch HERE WAS NOT ENOUGH.

       MEASURED, and it cost an evening: calling `setSky` on a map that has not yet
       fired `load` leaves MapLibre 4.7.1 in a state where THAT EVENT NEVER FIRES.
       It does not throw — so the catch that used to sit here caught nothing and
       reported nothing. `map.once('load', …)` is what calls `loadWard`, so the
       whole instrument never started: no ward fetch, no buildings, every readout
       frozen at its server-rendered em-dash, and not one error in the console.

       The page LOOKS like it is still loading, which is why it survived review and
       a full e2e suite — eleven tests waited twenty seconds each for a reading that
       was never coming and reported it as a timeout rather than as a dead map.

       `isStyleLoaded()` IS NOT THE GATE, and that was the first fix I tried.
       `style.load` fires BEFORE `load`, so re-applying from `onStyleLoad` poisons
       it just the same. The gate has to be `load` itself.

       NOTHING IS LOST BY WAITING. `onMapLoad` calls this again, and `onStyleLoad`
       clears `appliedSky` and calls it after every style swap — so a refusal here
       is a call deferred to the first moment the map can take it, not a call
       dropped. `appliedSky` is written only when the call actually happens, or a
       refusal would mark the spec applied and the re-apply would skip it. */
    if (!mapHasLoaded) return;
    appliedSky = key;
    map.setSky(spec);
  }

  /** Local solar hours -> HH:MM, for a readout that is explicitly solar time. */
  function hhmm(h: number): string {
    const m = Math.round(((h % 24) + 24) % 24 * 60);
    return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  }

  /**
   * The line above the compass. Astronomy only, and it says so.
   *
   * WHY THE CAVEAT IS NOT OPTIONAL. A sun drawn on a heat map invites exactly one
   * inference — that the model uses it. It does not: `sun` is a single ward-wide
   * scalar (types.ts SimLayers has no shade term), and adding per-building shadow
   * was TESTED here and failed its pre-registered night placebo, p = 5.4e-07.
   * So the reading is real and the mechanism is not claimed, and both have to be
   * on screen or the honest half is the one that goes missing.
   *
   * Times are LOCAL SOLAR, not IST — the whole sky module works in solar time, and
   * relabelling them as clock time here would be a quiet 23-minute lie at Kolkata's
   * longitude.
   */
  function writeSunLine(sun: ReturnType<typeof thermalSun>): void {
    if (!sunLineEl || !sunTextEl) return;
    const day = solarDayHours(sun.doy, sun.lat);
    if (!day) { sunLineEl.setAttribute('hidden', ''); return; }   // polar; never here, but honest
    sunLineEl.removeAttribute('hidden');
    /* The bearing and height are READ OFF the same placement the key light was
       aimed with, not recomputed from (hour, doy, lat) again. Identical inputs
       could not have disagreed numerically — but "the readout and the light are
       the same object" is a stronger statement than "they agree today". */
    sunTextEl.textContent = sun.placement.up
      ? `sun ${Math.round(sun.placement.azimuthDeg)}° · ${Math.round(sun.placement.elevationDeg)}° up · sets ${hhmm(day.sunset)}`
      : `sun below horizon · rises ${hhmm(day.sunrise)}`;
    /* OBOS v2 (spec C10): the same placement and day, as data, so the v2 Sun card never
       parses the sentence above. Additive: nothing reads these in v1. */
    sunLineEl.dataset.up = sun.placement.up ? '1' : '0';
    sunLineEl.dataset.az = String(Math.round(sun.placement.azimuthDeg));
    sunLineEl.dataset.el = String(Math.round(sun.placement.elevationDeg));
    sunLineEl.dataset.sets = hhmm(day.sunset);
    sunLineEl.dataset.rises = hhmm(day.sunrise);
    sunNoteEl?.setAttribute('title',
      (sceneMode === 'auto' ? '' : 'The Sun card shows the sun for the time shown; the lighting preset changes only the map’s light. ')
      + 'Solar geometry only, in local solar time. The surface-temperature model uses a '
      + `single ${unitWord()}-wide sun term, not per-building shadow: adding shade was tested over `
      + '87 ward-scenes and failed its pre-registered night placebo (p = 5.4e-07), so it is '
      + 'not in the solve.');
  }
  const onCompass = () => {
    orbit = false; clearTimeout(orbitResume);
    map.easeTo({ bearing: 0, pitch: mode === 'iso' ? 0 : 60, duration: 700 });
  };
  compassEl?.addEventListener('click', onCompass);
  cleanup.push(() => compassEl?.removeEventListener('click', onCompass));
  const cv = map.getCanvas();
  const nudgeEvents: (keyof HTMLElementEventMap)[] = ['mousedown', 'wheel', 'touchstart', 'keydown'];
  nudgeEvents.forEach(ev => cv.addEventListener(ev, nudgeOrbit, { passive: true }));

  /* ── LEFT-drag orbit / RIGHT-drag pan, frame-coalesced + inertia ── */
  map.dragRotate.disable(); map.dragPan.disable(); map.setMaxPitch(78);
  const noCtx = (e: Event) => e.preventDefault(); cv.addEventListener('contextmenu', noCtx);
  let drag: { b: number; x: number; y: number } | null = null;
  let dragAcc: { dx: number; dy: number; pan: boolean } | null = null;
  const vel = { b: 0, p: 0 };
  const onDown = (e: PointerEvent) => { if (e.button !== 0 && e.button !== 2) return; drag = { b: e.button, x: e.clientX, y: e.clientY }; vel.b = vel.p = 0; try { cv.setPointerCapture(e.pointerId); } catch { /* ignore */ } nudgeOrbit(); };
  const onMove = (e: PointerEvent) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; if (!dragAcc) dragAcc = { dx: 0, dy: 0, pan: drag.b === 2 }; dragAcc.dx += dx; dragAcc.dy += dy; requestRuntimeFrame('drag'); };
  const onUp = () => { drag = null; requestRuntimeFrame('drag'); };
  cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove);
  cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);
  function advanceDrag(): boolean {
    if (dragAcc) {
      if (dragAcc.pan) map.panBy([-dragAcc.dx, -dragAcc.dy], { duration: 0 });
      else { vel.b = -dragAcc.dx * 0.4; vel.p = -dragAcc.dy * 0.35; map.jumpTo({ bearing: map.getBearing() + vel.b, pitch: Math.min(78, Math.max(0, map.getPitch() + vel.p)) }); }
      dragAcc = null;
    } else if (drag) { vel.b *= 0.5; vel.p *= 0.5; }
    /* Inertia is a jumpTo too: it yields to a camera animation (see advanceOrbit) and
       is spent, not resumed, when one starts. A drag in progress still wins above. */
    else if (map.isMoving()) { vel.b = vel.p = 0; }
    else if (Math.abs(vel.b) > 0.02 || Math.abs(vel.p) > 0.02) { vel.b *= 0.88; vel.p *= 0.88; map.jumpTo({ bearing: map.getBearing() + vel.b, pitch: Math.min(78, Math.max(0, map.getPitch() + vel.p)) }); }
    return !!drag || Math.abs(vel.b) > 0.02 || Math.abs(vel.p) > 0.02;
  }

  /* ── click-to-inspect: select a building, read what is measured about it ──
     A tap and a drag start identically on this canvas (the orbit gesture owns
     pointerdown), so selection commits on pointerUP and only when the pointer
     barely moved. 6 px is the usual slop budget for "tap, not drag" and keeps a
     shaky trackpad from silently swallowing the click. */
  const bcard = el('bcard'), bsel = el('bsel');
  /* The Height row shows a metre value per building; the height note is the only
     place that says what was actually validated — a DISTRIBUTION along satellite
     transects, never this building. Those transects were flown over KOLKATA, so only
     Kolkata's wards carry the sentence (heightsNote); another city shows no tooltip
     rather than a check it never had. Set once: setHTML rewrites the row's
     innerHTML on every selection, which leaves the attribute intact. */
  const heightNote = heightsNote(resolve(state.ward).city.id);
  if (heightNote !== null) el('bcH')?.setAttribute('title', heightNote);
  let downAt: { x: number; y: number; t: number } | null = null;

  /* ── first-run hint ──
     Click-to-inspect is invisible until you try it. Shown once per session, and
     retired the moment the reader proves they have found it. */
  const tipEl = el('tiphint');
  const TIP_KEY = 'delta:hm-tip';
  function dismissTip() {
    if (!tipEl || tipEl.hasAttribute('hidden')) return;
    tipEl.setAttribute('hidden', '');
    try { sessionStorage.setItem(TIP_KEY, '1'); } catch { /* private mode */ }
  }
  try { if (!sessionStorage.getItem(TIP_KEY)) tipEl?.removeAttribute('hidden'); }
  catch { tipEl?.removeAttribute('hidden'); }
  el('tipX')?.addEventListener('click', dismissTip);

  /* ── hover affordance ──
     The coarse pass alone: a centroid projection per building, no polygon work.
     Throttled to ~11 fps because a cursor does not need to be frame-accurate,
     and skipped entirely mid-drag so orbiting never pays for it. */
  let hoverAt = 0;
  const onHover = (e: PointerEvent) => {
    if (drag || !relief || !registry.length || e.pointerType !== 'mouse') return;
    const now = performance.now();
    if (now - hoverAt < 90) return;
    hoverAt = now;
    const r = cv.getBoundingClientRect();
    const hit = relief.pick(e.clientX - r.left, e.clientY - r.top, cv.clientWidth, cv.clientHeight, 34);
    cv.style.cursor = hit >= 0 ? 'pointer' : '';
  };
  cv.addEventListener('pointermove', onHover, { passive: true });
  cleanup.push(() => { cv.removeEventListener('pointermove', onHover); cv.style.cursor = ''; });

  function cellIndexAt(cx: number, cz: number): number {
    const size = currentWardSizeM;
    const gx = Math.min(simN() - 1, Math.max(0, Math.floor((cx / size + 0.5) * simN())));
    const gy = Math.min(simN() - 1, Math.max(0, Math.floor((cz / size + 0.5) * simN())));
    return gy * simN() + gx;
  }

  /** `?heightReview=1` only: the review lines in one full-width block (`#bcHReview`) right under the facts grid that holds the Height cell. Always drops the previous block first. */
  function paintHeightReview(lines: readonly string[]): void {
    el('bcHReview')?.remove();
    const stats = lines.length > 0 ? el('bcH')?.closest('.bc-stats') : null;
    if (!stats) return;
    const block = document.createElement('div');
    block.id = 'bcHReview';
    block.className = 'bc-hreviews';
    block.innerHTML = lines.join('');
    stats.after(block);
  }

  function paintCard(b: BuildingMeta) {
    const i = cellIndexAt(b.cx, b.cz);
    const localC = fieldOnGrid()?.[i] ?? NaN;
    const veg = state.base ? state.base.veg[i] : NaN;
    const alb = state.base ? state.base.albedo[i] : NaN;
    const wardMean = state.lastMean[state.ward];

    /* A NAMED building (the area file's optional `bNames`, QA M3) shows its name in the title row, its index kept as the tooltip; every
       other building, and every city whose file carries no names, prints "#825" exactly as before (the title and class are only ever
       removed there, which is no change to an element that never had them). */
    const bName = buildingNames.get(b.idx);
    setText('bcId', bName ?? `#${b.idx}`);
    const idCell = el('bcId');
    if (bName !== undefined) idCell?.setAttribute('title', `#${b.idx}`); else idCell?.removeAttribute('title');
    idCell?.classList.toggle('bc-named', bName !== undefined);
    /* The building's own coordinate, recovered by inverting the transform that
       created the local frame — so this IS the Overture centroid, not a value
       re-derived from the drawn position. `cz` is the row's northward y. */
    const ll = wardLatLon(wardOf(state.ward), b.cx, b.cz);
    const svThumb = el('svThumb');
    if (svThumb && MLY_TOKEN) {
      const gen = ++svThumbGen;
      svThumb.removeAttribute('hidden');
      svThumb.innerHTML = '<span class="sv-none">Looking for a street photo…</span>';
      void nearestImage(ll.lon, ll.lat, MLY_TOKEN).then((img) => {
        if (gen !== svThumbGen) return; // a different building was selected meanwhile
        if (!img) { svThumb.innerHTML = '<span class="sv-none">No nearby street photo</span>'; return; }
        svThumb.innerHTML = '';
        const im = document.createElement('img');
        im.src = img.thumbUrl; im.alt = 'Real street view of this block (Mapillary)'; im.loading = 'lazy';
        im.addEventListener('click', () => { void openStreetView(img.id); });
        svThumb.appendChild(im);
      });
    } else if (svThumb) {
      svThumb.setAttribute('hidden', '');
    }
    setHTML('bcLL', `${formatLatLon(ll.lat, ll.lon, cardSink.current ? ' · ' : '<br>')}<small>centroid · WGS-84</small>`);   // v2's card is wide enough for one line
    /* WHO DREW THIS BUILDING. Overture conflates three sources and they are not
       equally trustworthy: OSM footprints are traced by a person against imagery,
       the other two are model output. Google publishes a confidence; the others do
       not, and -1 means "none published", never "low". */
    const prov = provCache[state.ward];
    const pk = prov?.src?.[b.idx];
    const pc = prov?.confidence?.[b.idx] ?? -1;
    /* Confidence is read from the DATA, not assumed from the source. Google
       publishes it on every row; Microsoft publishes it in Barrackpore and
       Baruipur but not in Ballygunge; OSM never does, because a hand trace has no
       model confidence to report. Hardcoding "no confidence published" against a
       source would have told 1,378 buildings that, with the number sitting right
       there in the artefact. */
    const conf = pc >= 0 ? ` · confidence ${pc.toFixed(2)}` : ' · no confidence published';
    /* PROVENANCE IS A FOOTNOTE, NOT A MEASUREMENT. Who drew the footprint and how
       well sits at the foot of the card with the other caveats, not among the
       measured rows — it describes the record, it is not a property of the
       building. One line, so the source and its confidence are never read apart. */
    const src = pk === 'osm' ? 'OpenStreetMap'
      : pk === 'google' ? 'Google Open Buildings'
      : 'Microsoft ML';
    setText('bcSrc', pk
      ? `Footprint by ${src}${pk === 'osm' ? ' · traced by hand' : ` · model${conf}`}`
      : '');
    /* 2.5 m is Google's fill value where a real height was never derived. Saying
       "2.5 m" flat would present a placeholder as a measurement. */
    const provHtml = heightProv ? heightCardHtml(heightProv, b.idx, b.h) : null;
    setHTML('bcH', provHtml ?? (b.fill
      ? '2.5 m<small>fill value · unmeasured</small>'
      : `${b.h.toFixed(1)} m`));
    /* Hyderabad only: the area's height badge (Checked | Not yet checked) is printed as a small label after the number (before the
       provenance line) ONLY on the `ob25d` rung, the population the laser check describes (AUDIT-final B2); the statement is the
       tooltip on every rung, opening with the badge only where the label is. The cell carries the printed word as data ('' for no
       label), which also marks it as Hyderabad's for the hand-back below. The label goes in after setHTML above, which rewrites the
       cell on every paint, so no other building or area ever keeps one. Kolkata's tooltip is set once at start-up and not touched. */
    const hRung = heightProv ? sourceOf(heightProv, b.idx) : null;
    const hyHeightsNote = hyderabadHeightsNote(state.ward, hRung, heightProv ? shownBand(heightProv, b.idx) !== null : false);
    const hCell = el('bcH');
    if (hyHeightsNote !== null) {
      hCell?.setAttribute('title', hyHeightsNote);
      const badgeLabel = heightBadgeLabel(state.ward, hRung);
      hCell?.setAttribute('data-heights-badge', badgeLabel?.text ?? '');
      if (hCell && badgeLabel !== null) {
        const tag = document.createElement('span');
        tag.className = 'bc-hbadge';
        tag.setAttribute('role', 'note');
        tag.setAttribute('aria-label', badgeLabel.name);
        tag.textContent = badgeLabel.text;
        hCell.insertBefore(tag, hCell.querySelector('small'));
      }
    } else if (hCell?.hasAttribute('data-heights-badge')) {
      /* Came from a Hyderabad area: hand the cell back to the start-up rule (Kolkata's sentence, or none). */
      hCell.removeAttribute('data-heights-badge');
      const own = heightsNote(resolve(state.ward).city.id);
      if (own !== null) hCell.setAttribute('title', own); else hCell.removeAttribute('title');
    }
    if (HEIGHT_REVIEW) {
      /* `?heightReview=1`: the review lines are NOT in the Height cell (a third of the card wide); they are one full-width block under the
         facts grid, one line to a row. Rebuilt (or removed) on every paint, as the cell is, so no other building or area keeps a stale one. */
      const lines: string[] = [];
      if (heightProv) {
        const evidence = evidenceLineHtml(heightProv, b.idx);
        if (evidence !== null) lines.push(evidence);
        const newer = documentedRecordFor(heightCurrent, b);
        if (newer !== undefined) lines.push(currentRecordHtml(newer, b.h));
      }
      paintHeightReview(lines);
    }
    /* Provenance cities (Hyderabad): the row shows ONLY on a `floors` row whose file exports the count (`hFloors`), and prints that
       count, never h / 3.2 (QA M3). Every other city prints h / 3.2 as it always has; no `hidden` is ever set there. */
    const counted = heightProv ? sourcedFloors(heightProv, b.idx) : null;
    setText('bcF', counted !== null ? String(counted) : b.fill ? '—' : String(Math.max(1, Math.round(b.h / 3.2))));
    const floorsRow = el('bcF')?.parentElement;
    const floorsLabel = floorsRow?.querySelector('dt');
    /* NIT 8: a project-wide or approximate count (`hFloorsApprox`) keeps its number but reads "Floors ≈". */
    if (floorsLabel) floorsLabel.textContent = floorsHeader(counted !== null && !(heightProv !== null && floorsApproximate(heightProv, b.idx)));
    if (floorsRow) floorsRow.hidden = !showFloorsRow(heightProv, b.idx);
    setText('bcA', `${Math.round(b.areaM2).toLocaleString()} m²`);
    setHTML('bcV', Number.isFinite(veg)
      ? `${Math.round(veg * 100)}%<small>measured · 10 m</small>` : '—');
    setHTML('bcAl', Number.isFinite(alb)
      ? `${alb.toFixed(2)}<small>measured · 10 m</small>` : '—');
    setHTML('bcT', Number.isFinite(localC)
      ? `${localC.toFixed(1)} °C<small>modelled · illustrative</small>` : '—');

    /* The one honest comparison this scale supports. SPATIAL says within-ward
       pattern is not validated (r = 0.16), so the delta is offered as context,
       never as a claim about this particular roof. */
    const parts: string[] = [];
    if (Number.isFinite(localC) && Number.isFinite(wardMean)) {
      const d = localC - wardMean;
      parts.push(Math.abs(d) < 0.25
        ? `At the ${unitWord()} mean`
        : `<b class="${d > 0 ? 'hot' : 'cool'}">${d > 0 ? '+' : '−'}${Math.abs(d).toFixed(1)} K</b> vs ${unitWord()} mean`);
    }
    /* Say what the rings are FOR, in plain words — a circle on a map is not
       self-explanatory — and state the answer as a BAND against the rings.
       The band is the only claim this data supports: the ring radii are exact
       geometry, while the metres swing up to 5.8x on where "vegetated" is drawn
       (the sensitivity table is in cooling-surfaces.ts). So the sentence asserts
       the band, and the metres appear once, rounded and marked approximate. */
    const intro = 'The rings show how far you could walk from this building in 1 and 5 minutes.';
    if (nearestCool) {
      const d = nearestCool.distM;
      const say = (m: number) => {
        if (m < 40) return 'right beside it';
        if (m <= RINGS[0].r) return 'under a minute away';
        const mins = Math.max(1, Math.round(m / WALK_M_PER_MIN));
        return `about ${mins} minute${mins === 1 ? '' : 's'} away`;
      };
      setHTML('bcRings', `${intro} The nearest greenery is <b>${say(d)}</b>.`);
      /* Rounded to 10 m by walkRoundM, the same function the map tag reads: the grid
         cell is 7.3 m, so a finer figure would be claiming precision the raster does not have. */
      parts.push(`Nearest greenery ≈<b>${walkRoundM(d)} m</b> · straight line from the building edge`);
      /* The spread across greenery definitions, stated rather than buried. It is
         usually larger than every other error in this card combined. */
      if (coolRangeM && walkRoundM(coolRangeM[1]) - walkRoundM(coolRangeM[0]) >= 20) {
        parts.push(`${walkRoundM(coolRangeM[0])}–${walkRoundM(coolRangeM[1])} m depending on how dense “green” must be`);
      }
    } else {
      setHTML('bcRings', intro);
      if (cooling) parts.push(`No vegetated cooling surface of 0.77 ha or more in this ${unitWord()}`);
    }
    parts.push(`Block detail illustrative — within-${unitWord()} pattern is not checked`);
    /* A context building is drawn, solved and selectable, and counted in nothing:
       say so on the card rather than let its roof read as one of the ward's. */
    if (wardMask && !buildingInWard(wardMask, b.idx)) parts.unshift(`Outside ${wardMask.name} · drawn as context, not in the ward figures`);
    setHTML('bcIns', parts.join('<br>'));
    paintSolarCard(b);
  }

  /* ── rooftop solar, per building ──
     Every figure is read from the ward's solar file by the building's index; the
     only arithmetic here is money = kWh × tariff, printed by the scope's own
     formatter so the country names the currency. The floor is the strict-mask
     cell — the mask rule is the largest lever in the estimate (spec §2.4) — and
     it prints wherever the headline does. */
  /* THE RATE IS REMEMBERED PER CITY. Kolkata keeps the original key, so a rate a Kolkata reader already saved still works; every other city has
     its own, so a rate typed for one city can never turn up as another's figure. */
  const TARIFF_KEY = splitKey(INITIAL_AREA).city === 'kolkata' ? 'delta:hm-tariff' : `delta:hm-tariff:${splitKey(INITIAL_AREA).city}`;
  // Area-wide figures require a local tariff. A roof scenario can instead
  // use the rate the reader supplies, with its own city-specific assumptions.
  const SOLAR_BASIS = costBasisFor(splitKey(INITIAL_AREA).city);
  const ROOF_BASIS = paybackBasisFor(splitKey(INITIAL_AREA).city);
  /* NO COST BASIS, NO RATE: a city whose tariff nobody sourced starts with an EMPTY box and shows no "worth" figure until the reader types
     one (null), and every figure then says it is the rate they entered. Only a city with a sourced basis has a default. */
  const TARIFF_DEFAULT: number | null = SOLAR_BASIS?.tariff.value ?? null;
  let paySheet: PaybackSheet | null = null;
  /* An ASSUMPTION the reader can change and the page remembers, like the clock
     format: a person's preference, not the visit's. Guarded because storage
     throws outright in some privacy modes. */
  let tariff = TARIFF_DEFAULT;
  try {
    const saved = localStorage.getItem(TARIFF_KEY);
    const t = Number(saved);
    if (saved !== null && saved !== '' && tariffOk(t)) tariff = t;
  } catch { /* default stands */ }
  /* The words a "worth" figure carries after its rate: assumed where a basis supplied it, the reader's own where they typed it. */
  const RATE_SAID = SOLAR_BASIS ? 'assumed' : 'the rate you entered';
  /* A worth figure's row (label and value) is withdrawn while there is no rate: a dash would promise a number. `hidden` is never set where a
     rate exists, so Kolkata's markup is untouched. */
  const worthRow = (id: string, on: boolean) => {
    const v = el(id);
    if (!v) return;
    const row: HTMLElement[] = v.parentElement?.tagName === 'DL'
      ? [v, ...(v.previousElementSibling instanceof HTMLElement ? [v.previousElementSibling] : [])]
      : v.parentElement ? [v.parentElement] : [v];
    for (const r of row) r.hidden = !on;
  };
  const pct = (f: number): string => (f < 0.005 ? 'none' : `−${Math.round(f * 100)}%`);
  /* THE FIFTH RUNG'S OTHER FACE. Captured from the server-rendered markup before
     anything paints, so the ladder can swap between "never compared" and a measured
     spread as the reader moves between wards — one of which may publish a
     `tiers.validated` block while the others do not. Writing the sentence over the
     <li> is also what hides its button, which is the point: there is nothing left to
     join once the study has reported on this ward. */
  const SURE_VALID_DEFAULT = el('bcSureValid')?.innerHTML ?? '';
  /* The static note is captured the same way and for the same reason: it names the
     tier in prose ("Screening estimate · …"), so it cannot stay
     frozen while the chip above it says the roof has been checked. */
  const SOL_NOTE_DEFAULT = el('bcSolNote')?.textContent ?? '';
  /* the height step's two sentences (BuildingCardV2.astro carries the first; the second is for an area whose heights were checked). Both end in the space before the button. */
  const SURE_HEIGHT_DEFAULT = el('bcSure')?.querySelector('[data-limit="height"]')?.firstChild?.textContent ?? '';
  const SURE_HEIGHT_CHECKED = 'Building heights were checked against laser returns for the area as a whole, not for this roof. A survey or a drone pass would check this roof. ';
  /* The ladder's two "narrows to" sentences, as the markup wrote them (Kolkata's). A city whose
     bands nobody measured gets the same fix without the figure (`ladderFix`). */
  const FIX_DEFAULT = {
    roof: el('bcSure')?.querySelector('[data-fix="roof"]')?.textContent ?? '',
    irradiance: el('bcSure')?.querySelector('[data-fix="irradiance"]')?.textContent ?? '',
  } as const;
  /* The BRIEF's footer, captured the same way and for the same reason: it says
     "Screening estimate" in the markup, and a sheet whose chip reads
     `validated` while its footer still opens "Screening estimate" is the page
     contradicting itself on paper, where nobody can click through to check. */
  const BRIEF_FOOT_DEFAULT = el('brFoot')?.textContent ?? '';
  /* The tier last PAINTED, so the two nodes that carry it are rewritten only when it
     changes. Both are innerHTML writes over a subtree the reader may be interacting
     with — the fifth rung holds a button — and rebuilding them on every selection
     would blow away focus for no reason. */
  /* Keyed on the PAINTED TEXT, not the tier word: two validated wards carry different
     numbers, and a guard on the word would leave ward A's sentence under ward B's headline. */
  let solTierPainted: string | null = null;
  /* The ward block's own chip and summary are rewritten only when the tier they
     read changes — `paintSolarWard` reruns on every tariff keystroke, and a
     tariff change never moves `tiers.validated`. */
  let solPaneSurePainted: string | null = null;
  /* The fix lines' one address. Not an <a href>: until a roof is selected there is
     no building index to name, and a link that tabs to a half-written subject is
     worse than a button that only exists once the card is painted. */
  function mailtoFor(limit: string, idx: number): string {
    const subject = `Solar assessment · ${areaName()} · #${idx} · ${limit}`;
    return `mailto:ant@deltaclimate.earth?subject=${encodeURIComponent(subject)}`;
  }
  function paintSolarCard(b: BuildingMeta) {
    const box = el('bcSol');
    if (!box) return;
    const pv = pvCache[state.ward];
    if (!pv) { box.setAttribute('hidden', ''); return; }
    const i = b.idx;
    /* A POLYGON THE FILE LISTS AS NOT A ROOF (open ground in the footprint layer): no figures, one plain line in their place. The CSS hides every
       other part of the section while data-notroof is set; the next roof's paint clears it. */
    const notRoof = isNotRoof(pv, i);
    box.toggleAttribute('data-notroof', notRoof);
    el('bcSolNotRoof')?.toggleAttribute('hidden', !notRoof);
    if (notRoof) { box.removeAttribute('hidden'); return; }
    /* THE INTERVAL LEADS, THE POINT FOLLOWS (spec §2.1). Both bounds are products
       of numbers the artefact publishes — solar-ranges.ts re-derives nothing — so the
       card can print a range without inventing a confidence the laboratory never
       measured. */
    const r = pvRanges(pv, i);
    const [yLo, yHi] = pv.tiers.yield_bracket_kwh_per_kwp;
    setHTML('bcSolKwp', `${r.kwpLow.toFixed(1)}–${r.kwpHigh.toFixed(1)} kWp<small>floor ${r.kwpLow.toFixed(1)} · ${Math.round(pv.packing_factor * 100)}% of roof</small>`);
    setHTML('bcSolKwh', `${r.kwhLow.toLocaleString()}–${r.kwhHigh.toLocaleString()} kWh/yr<small>about ${Math.round(pv.kwh[i]).toLocaleString()} · screened</small>`);
    setHTML('bcSolLoss', `${pct(pv.loss[i])}<small>of which trees ${sharePct(pv.loss_trees[i])} · annual</small>`);
    setHTML('bcSolFloor', `${pct(pv.loss_strict[i])}<small>under a strict roof mask</small>`);
    setHTML('bcSolRaised', `${pct(pv.loss_raised[i])}<small>elevated mounting · what-if</small>`);
    worthRow('bcSolRs', tariff !== null);
    if (tariff !== null) setHTML('bcSolRs', `${solarMoney(pv.kwh[i] * tariff)}/yr<small>at ${solarRate(tariff)} per kWh · ${RATE_SAID}</small>`);
    /* THE LADDER, FILLED. Each rung's <b> is this roof's own band, so the limit is
       stated in the reader's numbers rather than as a general caution. */
    setText('bcSureRoof', `Capacity ${r.kwpLow.toFixed(1)}–${r.kwpHigh.toFixed(1)} kWp today.`);
    setText('bcSureCanopy', `Shading ${pct(pv.loss[i])} headline, ${pct(pv.loss_strict[i])} floor.`);
    setText('bcSureIrr', `Yield ${yLo.toLocaleString()}–${yHi.toLocaleString()} kWh per kWp today.`);
    for (const rung of ['roof', 'irradiance'] as const) {
      const fix = el('bcSure')?.querySelector(`[data-fix="${rung}"]`);
      if (fix) fix.textContent = ladderFix(rung, SCOPE.city.id, FIX_DEFAULT[rung]);
    }
    /* The height step of "How sure": where the area's heights were checked (the card's Checked badge, which only the laser-checked rung wears), it says what
       the check was; everywhere else it keeps the original sentence. The badge word is read from the cell the card painted just before this. */
    const heightStep = el('bcSure')?.querySelector<HTMLElement>('[data-limit="height"]');
    if (heightStep?.firstChild?.nodeType === Node.TEXT_NODE) {
      heightStep.firstChild.textContent = el('bcH')?.getAttribute('data-heights-badge') === 'Checked' ? SURE_HEIGHT_CHECKED : SURE_HEIGHT_DEFAULT;
    }
    const v = pv.tiers.validated;
    const tier = tierOf(pv);
    const rung = v === null ? unvalidatedRung(SCOPE.city.id, SURE_VALID_DEFAULT) : validatedSentence(v);
    /* ONLY THE RUNG IS GUARDED: it is an innerHTML write over a subtree holding a button the reader may be focused on. The tier word and the
       note are plain text and depend on the OPEN AREA (the note carries its flat-ground sentence), so they are rewritten on every paint:
       guarded by the rung's text they went stale on an in-place switch to an area whose rung was the same. */
    setText('bcSolTier', tier);
    setText('bcSolNote', noteFor(pv, SOL_NOTE_DEFAULT));
    /* Hyderabad: the canopy map's image date, beside the canopy source the note already names (Kolkata's note is as it was). */
    const canopyDate = hydSolar() ? canopyDateSentence(areaOf(state.ward)) : null;
    const noteEl = el('bcSolNote');
    if (canopyDate !== null && noteEl) noteEl.textContent = `${noteEl.textContent ?? ''}${(noteEl.textContent ?? '').endsWith('.') ? ' ' : '. '}${canopyDate}`;
    if (rung !== solTierPainted) {
      solTierPainted = rung;
      setHTML('bcSureValid', rung);
    }
    /* The subject carries the ward and this roof's index, because a query about
       "a roof in Ballygunge" is a query nobody can answer. */
    box.querySelectorAll<HTMLElement>('.bc-ask').forEach((btn) => {
      btn.dataset.href = mailtoFor(btn.dataset.limit ?? '', i);
    });
    /* THE PAYBACK DOOR. Hidden without a sourced cost basis; under 1 kW it stays
       visible but disabled and says why, so the absence is explained rather than silent. */
    const pay = el('bcPay') as HTMLButtonElement | null;
    if (pay) {
      if (!ROOF_BASIS) pay.setAttribute('hidden', '');
      else {
        const small = roofMaxKw(pv, i) < MIN_SYSTEM_KW;
        pay.textContent = small ? 'Too small for a useful system'
          : hydSolar() ? 'Calculate payback' : 'Work out payback';
        pay.disabled = small;
        pay.removeAttribute('hidden');
      }
    }
    box.removeAttribute('hidden');
  }
  /* One listener for five buttons and every rung the ladder grows: the painter only
     has to write each button's `data-href`. */
  const onSureClick = (ev: Event) => {
    const t = ev.target;
    if (!(t instanceof Element)) return;
    const href = t.closest<HTMLElement>('.bc-ask')?.dataset.href;
    if (href !== undefined && href !== '') location.href = href;
  };
  el('bcSure')?.addEventListener('click', onSureClick);
  cleanup.push(() => el('bcSure')?.removeEventListener('click', onSureClick));
  /* ── the installer brief (spec 2026-09-07-solar-guide §6) ──
     One printable page for one roof: what the building is, what we think it can
     carry and how wide that band is, and the six questions a quote has to answer.
     It computes NOTHING the card does not already hold — the same `pvRanges`, the
     same artefact cells, the same `fmtMoney` — and the how-sure ladder is lifted out
     of the card's own DOM rather than retyped, because two copies of five sentences
     disagree the first time one of them is edited. */
  /* Ward metres run z NORTHWARD (src/data/wards.ts). Stated once, here, rather than
     re-derived per roof: it is a fact about the frame every ward shares. */
  const NORTH_IS_PLUS_Z = true;
  /* The outline's box: 150 units of drawing in the right-hand 170, and a 30-unit
     gutter on the left that belongs to the compass alone. */
  const BRIEF_FIT = 150, BRIEF_GUTTER = 30;
  function renderBrief(b: BuildingMeta, pv: PvFile): void {
    const w = wardOf(state.ward);
    const i = b.idx;
    const r = pvRanges(pv, i);
    const ll = wardLatLon(w, b.cx, b.cz);
    setText('brWard', areaName());
    setText('brIdx', `#${b.idx}`);
    setText('brLatLon', formatLatLon(ll.lat, ll.lon));
    /* The day the sheet was printed, not the day the artefact was built: a quote
       arrives weeks later and the reader has to be able to tell how old this is. */
    setText('brDate', new Date().toISOString().slice(0, 10));
    setText('brTier', tierOf(pv));
    setText('brArea', `${Math.round(b.areaM2).toLocaleString()} m²`);
    setText('brHeight', b.fill
      ? `${b.h.toFixed(1)} m · unknown (fill value)`
      : `${b.h.toFixed(1)} m`);
    setText('brKwp', `${r.kwpLow.toFixed(1)}–${r.kwpHigh.toFixed(1)} kWp · floor ${r.kwpLow.toFixed(1)}`);
    setText('brKwh', `${r.kwhLow.toLocaleString()}–${r.kwhHigh.toLocaleString()} kWh/yr · about ${Math.round(pv.kwh[i]).toLocaleString()} screened`);
    /* THE SPLIT, NOT JUST THE TOTAL (spec §6.3). Which half of the shading is
       buildings and which is trees is the difference between a roof a raised array
       can fix and one it cannot, and it is the first thing an installer will argue
       about. Both shares take `sharePct`'s floor — the same one the card's tree
       line prints — so the two can never disagree at the boundary. */
    setText('brLoss', `${pct(pv.loss[i])} · buildings ${sharePct(pv.loss_buildings[i])} · trees ${sharePct(pv.loss_trees[i])}`);
    setText('brFloor', `${pct(pv.loss_strict[i])} · under a strict roof mask`);
    setText('brRaised', `${pct(pv.loss_raised[i])} · elevated mounting, what-if`);
    worthRow('brRs', tariff !== null);
    if (tariff !== null) setText('brRs', `${solarMoney(pv.kwh[i] * tariff)}/yr at ${solarRate(tariff)} per kWh · ${RATE_SAID}`);
    /* THE PAYBACK, ON PAPER, NEVER WITHOUT ITS ASSUMPTIONS (spec §4 rule 2). */
    const pay = paySheet?.summaryFor({ idx: i, pv });
    setText('brPay', pay && ROOF_BASIS ? `${pay.payback} · net over ${ROOF_BASIS.horizonYears.value} years: ${pay.saving}` : '—');
    const payAssume = el('brPayAssume');
    if (payAssume) {
      if (pay) { payAssume.textContent = `${pay.assume} · ${ESTIMATE_TAG}`; payAssume.removeAttribute('hidden'); }
      else payAssume.setAttribute('hidden', '');
    }
    setText('brBasis', hydSolar() ? hyderabadBasis(pv, areaOf(state.ward)) : pv.basis);
    setText('brFoot', noteFor(pv, BRIEF_FOOT_DEFAULT));
    /* THE LADDER, COPIED OUT OF THE CARD. Each rung is cloned so the "Ask about
       this" button can be dropped from the copy without touching the live one:
       a button is an offer to talk, and on paper there is nobody to talk to. */
    const sure = el('brSure');
    if (sure) {
      sure.textContent = '';
      const rungs = el('bcSure')?.querySelectorAll<HTMLLIElement>('li') ?? [];
      rungs.forEach((li) => {
        const copy = li.cloneNode(true) as HTMLElement;
        copy.querySelectorAll('.bc-ask').forEach((btn) => { btn.remove(); });
        const item = document.createElement('li');
        item.textContent = (copy.textContent ?? '').replace(/\s+/g, ' ').trim();
        sure.appendChild(item);
      });
    }
    /* THE FOOTPRINT, NORTH UP. The ring is flat [x, z, …] in ward metres. It is
       drawn into the RIGHT-HAND 170 units of the 200-unit box, at 150 units across,
       leaving a 30-unit gutter for the compass — an arrow inside the drawing area
       would sit on top of the roof it is orienting, and on a big footprint it did.

       Z IS NORTHWARD (`src/data/wards.ts`: "y is NORTHWARD, x is EASTWARD", and
       `wardLatLon` adds `+y / 110_540` to the latitude for every ward there). So
       the sign is a property of the frame, not of the building: probing it per
       roof asked a question that has one answer, and could only ever get `false`.
       SVG's y grows DOWNWARD, so the polygon is flipped in y to put north at the
       top — which is what lets the arrow be drawn pointing up, unconditionally. */
    const zToY = NORTH_IS_PLUS_Z ? -1 : 1;
    const svg = el('brOutline');
    if (svg) {
      const n = Math.floor(b.ring.length / 2);
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (let k = 0; k < n; k += 1) {
        const x = b.ring[k * 2], y = zToY * b.ring[k * 2 + 1];
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
      const span = Math.max(maxX - minX, maxY - minY, 1e-6);
      const sc = BRIEF_FIT / span;
      const ox = (BRIEF_GUTTER + 200) / 2 - ((minX + maxX) / 2) * sc;
      const oy = 100 - ((minY + maxY) / 2) * sc;
      const pts: string[] = [];
      for (let k = 0; k < n; k += 1) {
        pts.push(`${(b.ring[k * 2] * sc + ox).toFixed(1)},${(zToY * b.ring[k * 2 + 1] * sc + oy).toFixed(1)}`);
      }
      svg.innerHTML = n >= 3
        ? `<polygon points="${pts.join(' ')}" fill="none" stroke="currentColor" stroke-width="2"/>`
          + '<g stroke="currentColor" fill="currentColor">'
          + '<path d="M15 118 V92" stroke-width="2" fill="none"/>'
          + '<path d="M15 84 l5 9 h-10 z" stroke="none"/>'
          + '<text x="15" y="136" text-anchor="middle" font-size="14" stroke="none">N</text>'
          + '</g>'
        : '';
    }
  }
  /* THE PRINT MOMENT, AND EVERY WAY OUT OF IT. The sheet is an OPAQUE, full-screen
     layer: if the thing that opens it is the only thing that can close it, a print
     that never reports back strands the reader on a sheet of paper with the console
     unreachable behind it. So closing is reachable four ways, the same shape the
     CBAM audit print uses (cbam-algos/cbam-app.ts):

       1. `afterprint` — the normal round trip, whether they printed or cancelled.
       2. `matchMedia('print')` falling back to false — fires around the print and
          preview lifecycle in browsers that suppress `afterprint`.
       3. a 30 s net under both, for a print that is silently blocked outright.
       4. the Close button on the sheet, because the reader should never have to
          know which of the three fired.

     `closeBrief` is idempotent by construction — it sets an attribute that is
     already set and clears a timer that has already run — so no path has to know
     whether another beat it to it. The listeners are registered ONCE, out here;
     registering them inside the click would stack a set per print. */
  let briefTimer = 0;
  const printMql = window.matchMedia?.('print') ?? null;
  /* While the sheet is open the console behind it is `inert`, so Tab cannot walk
     into the ward strip and switch wards under a sheet about the old one; focus
     lands on Close so Escape and Enter both mean the obvious thing. */
  const stageOthers = () => Array.from(document.querySelector('.stage')?.children ?? []).filter((k) => k.id !== 'solBrief');
  const closeBrief = () => {
    el('solBrief')?.setAttribute('hidden', '');
    stageOthers().forEach((k) => k.removeAttribute('inert'));
    window.clearTimeout(briefTimer);
  };
  const onAfterPrint = () => { closeBrief(); };
  /* Entering print clears the 30 s net: a reader who spends a minute in the preview
     changing paper size must not have the sheet pulled out from under it. Leaving
     print closes. */
  const onPrintMql = (e: MediaQueryListEvent) => { if (e.matches) window.clearTimeout(briefTimer); else closeBrief(); };
  window.addEventListener('afterprint', onAfterPrint);
  printMql?.addEventListener('change', onPrintMql);
  el('brClose')?.addEventListener('click', closeBrief);
  cleanup.push(() => {
    window.removeEventListener('afterprint', onAfterPrint);
    printMql?.removeEventListener('change', onPrintMql);
    el('brClose')?.removeEventListener('click', closeBrief);
    window.clearTimeout(briefTimer);
  });
  const onBriefClick = () => {
    const pv = pvCache[state.ward];
    if (!selected || !pv) return;
    renderBrief(selected, pv);
    el('solBrief')?.removeAttribute('hidden');
    stageOthers().forEach((k) => k.setAttribute('inert', ''));
    el('brClose')?.focus();
    briefTimer = window.setTimeout(closeBrief, 30_000);
    /* window.print() can throw synchronously — a permissions policy denying it, for
       one — and the sheet would then be open with no dialogue ever to close. */
    try { window.print(); } catch { closeBrief(); }
  };
  el('bcBrief')?.addEventListener('click', onBriefClick);
  cleanup.push(() => el('bcBrief')?.removeEventListener('click', onBriefClick));
  /* ── rooftop solar, whole ward ──
     The laboratory's totals and stratum, printed twice from one function: into the
     Solar pane (its home) and into the legend's folded block. The right panel no
     longer carries it — a block stacked there pushed the colour legend below the
     fold (2026-09-06). */
  /**
   * THE ROOFS A WARD FIGURE IS TAKEN OVER, and the laboratory's totals for them.
   *
   * With a polygon the arrays cover every roof in the square but the WARD is the
   * roofs touching the polygon: `totals_in_ward`/`stratum_in_ward` are their
   * figures (asPvFile refuses a polygon area's file without them), `rows` is their
   * indices, and `label` names the ward wherever a figure is printed. Without a
   * polygon it is every roof and the file's own `totals`, as before.
   */
  /** Hyderabad's solar copy differs from Kolkata's in a few places (the area-shade sentence, the roof count, the basis text); Kolkata's text is untouched. */
  const hydSolar = (): boolean => splitKey(state.ward).city === 'hyderabad';
  function pvScope(pv: PvFile): { t: PvFile['totals']; s: PvFile['stratum']; n: number; rows: readonly number[]; label: string } {
    const sc = wardMask && pv.totals_in_ward && pv.stratum_in_ward
      ? { t: pv.totals_in_ward, s: pv.stratum_in_ward, n: wardMask.inWardCount, rows: wardRows(wardMask, pv.kwp.length), label: wardMask.name }
      : { t: pv.totals, s: pv.stratum, n: pv.kwp.length, rows: [...pv.kwp.keys()], label: `whole ${NOUN}` };
    /* `rows` and `n` EXCLUDE the polygons the file lists as not a roof: every roof count printed from here, and every list, is over real roofs. */
    const rows = roofRows(pv, sc.rows);
    return { ...sc, rows, n: sc.n - (sc.rows.length - rows.length) };
  }

  function paintSolarWard() {
    const pv = pvCache[state.ward];
    const has = pv != null;
    const show = (id: string, on: boolean) => {
      const e = el(id);
      if (!e) return;
      if (on) e.removeAttribute('hidden'); else e.setAttribute('hidden', '');
    };
    /* Coming back from a ward with no screen, the block is re-seated for the pane it
       is on; a tariff keystroke repaints too, and must not touch the fold. */
    const reseat = el('solBlock')?.hasAttribute('hidden') === true && has;
    show('solPaneBlock', has);
    show('solBlock', has);
    if (!has) { show('solPanePay', false); setSolarOpen(false); paintSolarPane(null); return; }
    const { t, s, n, rows, label } = pvScope(pv);
    setText('solHead', `Rooftop solar · ${label}`);
    setText('solPaneHead', `Rooftop solar · installable, ${label}`);
    /* The pane's own chip and summary: the card's tier is per-roof and cannot
       stand in for the whole ward, so these are painted independently rather than
       reusing the card's pattern -- but rewritten only when the ward's own
       summary text changes, since this function reruns on every tariff keystroke. */
    const wardTier = tierOf(pv);
    const summary = wardSummary(pv);
    if (summary !== solPaneSurePainted) {
      solPaneSurePainted = summary;
      setText('solPaneTier', wardTier);
      setText('solPaneSure', summary);
    }
    for (const pre of ['sol', 'solPane'] as const) {
      setHTML(`${pre}Kwp`, `${t.capacity_mwp.toFixed(1)}<span class="u">MWp</span>`);
      setHTML(`${pre}Conf`, `${wardTier === 'checked' ? 'Checked' : 'Screening'} · <b>${t.capacity_mwp_range[0].toFixed(1)}–${t.capacity_mwp_range[1].toFixed(1)} MWp</b>`);
      /* mean_loss is the UNWEIGHTED mean over roofs (the laboratory's "all roofs: total
         mean"); the ward's energy loses less, so the sentence says "the average roof"
         and prints the GWh for the ward. */
      /* HYDERABAD: the average roof's percentage, then the area's own sentence (its own percentage and the strict floor); never the bare GWh straight after it. */
      setText(`${pre}Floor`, hydSolar()
        ? `On the average roof, shade takes ${(t.mean_loss * 100).toFixed(1)}% of the yield, at least ${(t.mean_loss_strict * 100).toFixed(1)}% under a strict roof mask. ${areaShadeSentence(t, strictShadeGwh(pv, rows))}`
        : `Shading costs ${t.shading_loss_gwh_yr.toFixed(1)} GWh a year. On the average roof it takes `
        + `${(t.mean_loss * 100).toFixed(1)}% of the yield, at least ${(t.mean_loss_strict * 100).toFixed(1)}% under a strict roof mask.`);
      setHTML(`${pre}Kwh`, `${t.generation_gwh_yr.toFixed(1)}<small>GWh/yr · floor</small>`);
      worthRow(`${pre}Rs`, tariff !== null);
      if (tariff !== null) setHTML(`${pre}Rs`, `${solarMoney(t.generation_gwh_yr * 1e6 * tariff)}<small>per yr at ${solarRate(tariff)} · ${RATE_SAID}</small>`);
      setText(`${pre}BigK`, `Roofs ≥ ${s.threshold_kwp} kWp`);
      setHTML(`${pre}Big`, `${s.n.toLocaleString()}<small>${Math.round(100 * s.n / n)}% of ${n.toLocaleString()} roofs</small>`);
      setHTML(`${pre}Sh`, `${Math.round(s.share_losing_5pct * 100)}%<small>of those roofs</small>`);
    }
    /* The whole-ward case (spec D1, D6; audit 2026-10-01): every roof the sheet would
       open, at its floor capacity, no subsidy, every kWh valued at the tariff. Not
       "conservative": valuing every kWh flatters where surplus earns nothing, and the
       line says so. Only in the pane: the legend block stays lean. */
    const wardPay = el('solPanePay');
    if (wardPay) {
      if (!SOLAR_BASIS) wardPay.setAttribute('hidden', '');
      else {
        const rate = tariff ?? SOLAR_BASIS.tariff.value;   // a city with a basis always has a rate; the fallback only satisfies the type
        const r = wardRoi(pv, SOLAR_BASIS, rate, rows);
        /* "pays back in" only when it does; otherwise the sentence already says what happens, in words (spec §4 rule 4). */
        const said = paybackText(r, SOLAR_BASIS.horizonYears.value);
        const verdict = r.status === 'ok' ? `pays back in ${said}` : `${said.charAt(0).toLowerCase()}${said.slice(1)}`;
        /* Its own assumptions, not assumptionsLine's: that would name the owner ("Business"),
           and this is a ward case. Valuation, tariff, price and as-of all travel with it (§4 rules 2, 5, 6). */
        wardPay.textContent = `${wardMask ? `${wardMask.name} estimate` : 'Whole-ward estimate'}: every roof${wardMask ? ' in the ward' : ''} that can take ${MIN_SYSTEM_KW} kW or more, at its floor capacity, no subsidy, every kWh valued at ${solarRate(rate)} as if all of it is used: ${verdict}`
          + ` at ${solarMoney(SOLAR_BASIS.costPerKw.value[0])}–${solarMoney(SOLAR_BASIS.costPerKw.value[1])} per kW, today's prices`
          + ` · reference defaults as of ${oldestAsOf(SOLAR_BASIS)} · ${ESTIMATE_TAG}`;
        wardPay.removeAttribute('hidden');
      }
    }
    paintSolarPane(pv);
    if (reseat) placeSolarBlock(true);
  }
  /* The legend's solar block: below the colour key and folded by default; on the
     Solar screen it moves above the key and unfolds (founder's call, 2026-09-06).
     The shell publishes the open pane on <html data-open-pane>; this only reads it.
     Only a CHANGE of pane acts, and a change away from Solar is the one that folds:
     the shell repaints the attribute on every rail click, and a reader who pressed
     Show must not find it folded because they opened Layers. */
  function setSolarOpen(open: boolean) {
    const body = el('solBody');
    if (!body) return;
    if (open) body.removeAttribute('hidden'); else body.setAttribute('hidden', '');
    el('solToggle')?.setAttribute('aria-expanded', String(open));
    setText('solToggle', open ? 'Hide ▴' : 'Show ▾');
  }
  let lastPane = document.documentElement.getAttribute('data-open-pane') ?? '';
  function placeSolarBlock(reseat = false) {
    const legend = el('legend'), block = el('solBlock');
    if (!legend || !block) return;
    const pane = document.documentElement.getAttribute('data-open-pane') ?? '';
    if (!reseat && pane === lastPane) return;
    const wasSolar = lastPane === 'solar', onSolar = pane === 'solar';
    lastPane = pane;
    /* Below the key means ABOVE the attribution line and the receipts button, not
       last: the receipts panel is anchored to the legend's bottom edge, and a block
       under the button moved that edge and put the open panel over its own button. */
    const attr = legend.querySelector(':scope > .attr');
    if (onSolar && legend.firstElementChild !== block) legend.prepend(block);
    else if (!onSolar && block.nextElementSibling !== attr) legend.insertBefore(block, attr);
    if (onSolar) setSolarOpen(true);
    else if (wasSolar || reseat) setSolarOpen(false);
  }
  const onSolToggle = () => setSolarOpen(el('solBody')?.hasAttribute('hidden') ?? false);
  el('solToggle')?.addEventListener('click', onSolToggle);

  /* ── air quality, the area's government monitor ──
     The legend's air block moves exactly as the solar one does: above the colour key
     while the Air pane is open, above the attribution otherwise. Off-pane it sits
     ABOVE the solar block whenever that one is also at the bottom, so the two never
     trade places depending on which observer ran last. It has no fold: the card is
     already a header-sized summary. */
  let lastAirPane: string | null = null;
  function placeAirBlock() {
    const legend = el('legend'), block = el('aqiBlock');
    if (!legend || !block) return;
    const pane = document.documentElement.getAttribute('data-open-pane') ?? '';
    if (pane === lastAirPane) return;
    lastAirPane = pane;
    const attr = legend.querySelector(':scope > .attr'), sol = el('solBlock');
    const below = sol && sol.nextElementSibling === attr ? sol : attr;
    if (pane === 'air') { if (legend.firstElementChild !== block) legend.prepend(block); }
    else if (block.nextElementSibling !== below) legend.insertBefore(block, below);
  }
  /* Kolkata and Bengaluru (stations.ts AREAS; Bengaluru since 2026-10-05); elsewhere the pane says so.
     The fetch is ~7 s cold (31 days from six sensors), so it never blocks the area
     load: the pane says "Loading", the card stays hidden until an answer lands, and
     an answer for an area the reader has already left is dropped (loadAir). */
  let airAbort: AbortController | null = null;
  /* The local-regulator cities (Amsterdam, Tokyo) hand back a way to re-judge the payload they painted: a tab left open must not keep a
     "Live" number past its window. It rides the clock tick below (no timer of its own) and repaints only when the markup changes. */
  let airRefresh: NonNullable<AirPaint['refresh']> | null = null;
  let airBlockHtml = '';
  function refreshAir() {
    const block = el('aqiBlock'), pane = el('airPane'), status = el('airStatus');
    if (!airRefresh || !block || !pane) return;
    const r = airRefresh(new Date());
    if (r.block === airBlockHtml) return;
    airBlockHtml = r.block ?? '';
    pane.innerHTML = r.pane;
    if (status) status.textContent = r.status;
    if (r.block !== null) block.innerHTML = r.block;
  }
  function paintAir() {
    airAbort?.abort();
    airAbort = null;
    airRefresh = null;
    const block = el('aqiBlock'), pane = el('airPane'), status = el('airStatus');
    if (!block || !pane) return;
    const area = state.ward, place = areaName();
    block.hidden = true;
    if (status) status.textContent = '';
    if (!isAirCity(area)) { pane.innerHTML = uncoveredPaneHtml(place); return; }
    pane.innerHTML = loadingPaneHtml(place);
    const ctl = new AbortController();
    airAbort = ctl;
    void loadAir(area, place, { fetch: (u, i) => fetch(u, i), signal: ctl.signal, isCurrent: () => state.ward === area }).then((v) => {
      if (!v || airAbort !== ctl) return;
      airRefresh = v.refresh ?? null;
      airBlockHtml = v.block ?? '';
      pane.innerHTML = v.pane;
      wireBarTips(pane, v.days);
      if (status) status.textContent = v.status;
      if (v.block !== null) { block.innerHTML = v.block; block.hidden = false; }
    });
  }

  const paneObs = new MutationObserver(() => { placeSolarBlock(); placeAirBlock(); });
  paneObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-open-pane'] });
  placeSolarBlock(true);
  placeAirBlock();
  cleanup.push(() => { el('solToggle')?.removeEventListener('click', onSolToggle); paneObs.disconnect(); airAbort?.abort(); });

  /* ── the Solar pane ──
     The ten best roofs by yield, each row a building on the map; the download is
     every roof. The CSV is built on first click and the object URL is dropped on
     the next ward load or tariff change, so a stale list can never be handed
     over under a fresh number. */
  let csvUrl: string | null = null;
  function dropCsv() { if (csvUrl) { URL.revokeObjectURL(csvUrl); csvUrl = null; } }
  function areaName(): string { return (wardOf(state.ward)?.name ?? state.ward).replace(/<[^>]+>/g, ''); }
  function paintSolarPane(pv: PvFile | null) {
    dropCsv();
    setText('solPaneArea', areaName());
    const controls = document.querySelector<HTMLElement>('.atlas-solar');
    if (controls) controls.hidden = !pv || CLASSIC;
    const sum = el('solPaneSum'), list = el('solList'), link = el('solCsv') as HTMLAnchorElement | null;
    if (!sum || !list || !link) return;
    if (!pv) {
      const foreign = STREAM_ON ? foreignArea() : null;
      sum.textContent = foreign !== null ? streamSurfaces!.solar(foreign)
        : noScreenSentence(!declaresOptional(state.ward, 'pv') ? 'undeclared' : listsOptional(state.ward, 'pv') ? 'unloaded' : 'none', areaName());
      list.innerHTML = '';
      link.setAttribute('hidden', '');
      return;
    }
    const { t, s, n, rows } = pvScope(pv);
    /* WITH A POLYGON THE SENTENCE NAMES IT, and says what the rest of the map is:
       the roofs between the boundary and the square's edge are drawn, shaded and
       shading, and are in no figure here. */
    const where = wardMask ? ` in ${escHtml(wardMask.name)}` : '';
    const hyd = hydSolar();
    sum.innerHTML = `<b>${t.capacity_mwp.toFixed(1)} MWp</b> installable across ${hyd ? `<b>${mappedRoofsText(n, pv.not_roof?.length ?? 0)}</b>` : `<b>${n.toLocaleString()}</b> real roofs`}${where}, `
      + `the floor of a <b>${t.capacity_mwp_range[0].toFixed(1)}–${t.capacity_mwp_range[1].toFixed(1)} MWp</b> interval. `
      + `<b>${Math.round(s.share_losing_5pct * 100)}%</b> of the roofs that could carry ${s.threshold_kwp} kWp or more lose at least 5% of their yield to shade. `
      + `On the average roof, shading takes <b>${(t.mean_loss * 100).toFixed(1)}%</b> of the yield — <b>at least ${(t.mean_loss_strict * 100).toFixed(1)}%</b> `
      + `under a strict roof mask; trees are <b>${(t.mean_loss_trees * 100).toFixed(1)} points</b> of it. `
      + (hyd ? areaShadeSentence(t, strictShadeGwh(pv, rows), (f) => `<b>${f}</b>`) : `Across the ${NOUN} that is <b>${t.shading_loss_gwh_yr.toFixed(1)} GWh</b> a year.`)
      + (wardMask ? ` The ${(pv.kwp.length - (pv.not_roof?.length ?? 0) - n).toLocaleString()} roofs outside the boundary are drawn as context and counted in none of this; the best-roofs list is the ward's, and the download marks every roof <code>in_ward</code>.` : '');
    const byIdx = new Map(registry.map((b) => [b.idx, b] as const));
    /* The ward's ten best, never a neighbour's: the list is "this ward's roofs". */
    const order = [...rows].sort((a, b) => pv.kwh[b] - pv.kwh[a]);
    const ranked = filterRoofs(pv, order, ...solarRelief.limits());
    solarRelief.summary(ranked.length, ranked.reduce((sum, i) => sum + pv.kwh[i], 0));
    /* Hyderabad's prereg (2026-12-15, "What the screen may say"): the strict-mask floor appears wherever the headline loss appears. Kolkata's rows are as they were. */
    const strictFloor = splitKey(state.ward).city === 'hyderabad';
    list.innerHTML = ranked.slice(0, 10).map((i) => {
      const meta = byIdx.get(i);
      const area = meta ? Math.round(meta.areaM2) : 0;
      const L = pv.loss[i];
      const r = pvRanges(pv, i);
      return `<tr tabindex="0" data-idx="${i}"${area > 10_000 ? ' class="big"' : ''}>`
        + `<td class="id">#${i}</td><td>${pv.kwp[i].toFixed(0)}</td><td>${Math.round(pv.kwh[i]).toLocaleString()}</td>`
        + `<td class="range">${r.kwhLow.toLocaleString()}–${r.kwhHigh.toLocaleString()}</td>`
        + `<td class="sh${L < 0.005 ? ' z' : strictFloor ? ' fl' : ''}">${L < 0.005 ? '—' : `−${Math.round(L * 100)}%${strictFloor ? ` · at least ${pv.loss_strict[i] < 0.005 ? '0%' : `−${Math.round(pv.loss_strict[i] * 100)}%`} under a strict roof mask` : ''}`}</td>`
        + `<td class="a">${area.toLocaleString()}</td></tr>`;
    }).join('');
    link.removeAttribute('hidden');
    link.download = `solar-${areaOf(state.ward)}.csv`;
    link.href = '#';
  }
  /* ONE ORDERED LIST OF [name, value] PAIRS PER ROW, so the header can never
     misalign with the values under it: both are read off the SAME list, and a
     column inserted anywhere in this function moves its name and its value
     together. The header is derived from row 0's names rather than typed out a
     second time. */
  function buildCsv(pv: PvFile): string {
    const w = wardOf(state.ward);
    const byIdx = new Map(registry.map((b) => [b.idx, b] as const));
    /* The receipt travels with every row: a sorted sheet keeps it. Written once
       on row 0, it survived only while the sheet stayed in this order. */
    const basis = `"${(hydSolar() ? hyderabadBasis(pv, areaOf(state.ward)) : pv.basis).replace(/"/g, '""')}"`;
    const tier = tierOf(pv);
    const rowPairs = (i: number): Array<[string, string | number]> => {
      const b = byIdx.get(i);
      const ll = b ? wardLatLon(w, b.cx, b.cz) : null;
      const r = pvRanges(pv, i);
      return [
        ['idx', i],
        ['lat', ll ? ll.lat.toFixed(5) : ''],
        ['lon', ll ? ll.lon.toFixed(5) : ''],
        ['footprint_m2', b ? Math.round(b.areaM2) : ''],
        ['kwp', pv.kwp[i]],
        ['kwh_yr', pv.kwh[i]],
        ['kwh_low', r.kwhLow],
        ['kwh_high', r.kwhHigh],
        ['kwp_high', r.kwpHigh],
        ['loss', pv.loss[i]],
        ['loss_buildings', pv.loss_buildings[i]],
        ['loss_trees', pv.loss_trees[i]],
        ['loss_strict', pv.loss_strict[i]],
        ['loss_raised', pv.loss_raised[i]],
        /* the columns stay; the cells are empty until there is a rate (no cost basis, nothing typed) */
        ['worth_per_yr', tariff === null ? '' : Math.round(pv.kwh[i] * tariff)],
        ['tariff_per_kwh', tariff === null ? '' : tariff.toFixed(2)],
        ['currency', CURRENCY?.currency ?? 'n/a'],
        ['tier', tier],
        /* Only where a polygon exists: there the square holds context roofs, and a
           sheet that cannot tell them apart from the ward's would let the ward's
           totals be re-summed over the neighbours'. Elsewhere every row is the area.
           BEFORE `basis`, which stays last: it is the one quoted field that can carry
           commas, and a reader splitting on commas relies on it closing the row. */
        ...(wardMask ? [['in_ward', buildingInWard(wardMask, i) ? 1 : 0] as [string, number]] : []),
        ['basis', basis],
      ];
    };
    const rows = [rowPairs(0).map(([name]) => name).join(',')];
    /* a polygon the file lists as not a roof is left out of the download: it is no row of roofs, and a zero-yield row would read as one */
    for (let i = 0; i < pv.kwp.length; i += 1) if (!isNotRoof(pv, i)) rows.push(rowPairs(i).map(([, value]) => value).join(','));
    return `${rows.join('\n')}\n`;
  }
  const onCsv = (e: Event) => {
    const link = e.currentTarget as HTMLAnchorElement;
    const pv = pvCache[state.ward];
    if (!pv) { e.preventDefault(); return; }
    if (!csvUrl) csvUrl = URL.createObjectURL(new Blob([buildCsv(pv)], { type: 'text/csv;charset=utf-8' }));
    link.href = csvUrl;             // the default action follows with the real URL
  };
  const onRow = (e: Event) => {
    if (e instanceof KeyboardEvent && e.key !== 'Enter' && e.key !== ' ') return;
    const tr = (e.target as HTMLElement).closest<HTMLElement>('tr[data-idx]');
    if (!tr) return;
    e.preventDefault();
    const b = registry.find((x) => x.idx === Number(tr.dataset.idx));
    if (!b) return;
    select(b);
    /* The card is projected from the building, so a building outside the view is
       a card nobody sees — nine of ten rows, measured, once the reader has zoomed.
       Ease there at the current zoom, pitch and bearing; instant under reduced
       motion. */
    const ll = wardLatLon(wardOf(state.ward), b.cx, b.cz);
    if (solarRelief.tourActive()) {
      flyToSolarRoof(b, ll);
      return;
    }
    /* A row click is an interaction, so it pauses the idle orbit like a touch of the
       map does; the orbit also yields while this ease runs (advanceOrbit). */
    if (cardSink.current) { easeRowToFreeGround(b, ll); return; }
    nudgeOrbit();
    map.easeTo({ center: [ll.lon, ll.lat], duration: reduceMotion ? 0 : 700, essential: true });
  };
  // The tour owns the camera only while playing. A gesture hands the map
  // back at its current position. A completed tour returns to its starting view.
  function captureTourView() {
    return { center: map.getCenter(), zoom: map.getZoom(), pitch: map.getPitch(), bearing: map.getBearing() };
  }
  let tourStart: ReturnType<typeof captureTourView> | null = null;
  let tourArc = 0;
  function finishSolarTour(interrupted: boolean) {
    clearTimeout(tourArc);
    const start = tourStart;
    tourStart = null;
    if (!start) return;
    map.stop();
    if (interrupted) return;
    select(null);
    map.flyTo({ ...start, duration: reduceMotion ? 0 : 1900 });
    nudgeOrbit();
  }

  function flyToSolarRoof(b: BuildingMeta, ll: { lat: number; lon: number }) {
    tourStart ??= captureTourView();
    orbit = false;
    clearTimeout(orbitResume);
    clearTimeout(tourArc);
    const width = cv.clientWidth, height = cv.clientHeight;
    const target = cardSink.current?.target(width, height, !!relief);
    // Fit the footprint around the same centroid used for the building card.
    let radius = 0;
    for (let i = 0; i < b.ring.length; i += 2) {
      radius = Math.max(radius, Math.hypot(b.ring[i] - b.cx, b.ring[i + 1] - b.cz));
    }
    const extent = Math.max(35, radius * 2, b.h * 1.6);
    const sideEdge = stage.querySelector('#v2Side')?.getBoundingClientRect().right ?? 0;
    const freeWidth = width >= 1100 ? width - sideEdge - 336 : width * .56;
    const span = Math.min(freeWidth * .84, height * .56);
    const metresPerPixel = 1 / (512 * maplibregl.MercatorCoordinate.fromLngLat([ll.lon, ll.lat]).meterInMercatorCoordinateUnits());
    const zoom = Math.min(19.6, Math.log2(metresPerPixel * span / extent));
    const oblique = mode === 'relief' && !!relief;
    const pitch = oblique ? 46 : 0;
    const lift = b.h * Math.sin(pitch * Math.PI / 180) * (2 ** zoom / metresPerPixel);
    const center: [number, number] = [ll.lon, ll.lat];
    const bearing = map.getBearing() + (oblique && !reduceMotion ? 22 : 0);
    const offset: [number, number] = target
      ? [target.x - width / 2, target.y + lift - height / 2]
      : [0, lift];
    map.flyTo({ center, zoom, pitch, bearing, offset, duration: reduceMotion ? 0 : 2100 });
    if (oblique && !reduceMotion) {
      tourArc = window.setTimeout(() => {
        if (selected === b && tourStart) {
          map.easeTo({ around: center, bearing: bearing + 13, duration: 5200 });
        }
      }, 2200);
    }
  }

  /* v2: land a roof picked from the list where its card has room and no chrome covers it (the bottom-left stack sits on the canvas centre).
     `offset` puts the ground point at that spot; the apex stands above the ground by its own height on screen, which is added back. */
  function easeRowToFreeGround(b: BuildingMeta, ll: { lat: number; lon: number }): void {
    nudgeOrbit();
    const w = cv.clientWidth, h = cv.clientHeight;
    const to = cardSink.current?.target(w, h, !!relief);
    const g = to && relief ? relief.project(b.cx, 0, b.cz, w, h) : null, a = g ? relief?.project(b.cx, b.h, b.cz, w, h) : null;
    const lift = g && a && g.w > 0 && a.w > 0 ? g.y - a.y : 0;
    map.easeTo({ center: [ll.lon, ll.lat], ...(to ? { offset: [to.x - w / 2, to.y + lift - h / 2] as [number, number] } : {}), duration: reduceMotion ? 0 : 700, essential: true });
  }
  const tariffInput = el('solTariff') as HTMLInputElement | null;
  if (tariffInput) tariffInput.value = tariff === null ? '' : tariff.toFixed(2);
  setText('solCur', CURRENCY ? currencyMark(CURRENCY) : '');   // the country names the currency; never typed into a template
  tariffInput?.setAttribute('aria-label', `Tariff, ${CURRENCY ? currencyMark(CURRENCY) : 'currency not set'} per kilowatt-hour, ${SOLAR_BASIS ? 'assumed' : 'your own rate'}`);
  const onTariff = () => {
    /* An emptied box in a city with no basis is "no rate": the worth figures go and the saved rate is forgotten. */
    if (!SOLAR_BASIS && (tariffInput?.value ?? '').trim() === '') {
      tariff = null;
      tariffInput?.setAttribute('aria-invalid', 'false');
      try { localStorage.removeItem(TARIFF_KEY); } catch { /* preference is transient */ }
      dropCsv(); paintSolarWard(); if (selected) paintSolarCard(selected);
      return;
    }
    const v = Number(tariffInput?.value);
    /* refused above TARIFF_MAX too: 1e308 would overflow every figure to "∞" */
    const bad = !tariffOk(v);
    tariffInput?.setAttribute('aria-invalid', bad ? 'true' : 'false');
    if (bad) return;          // the figures keep the last good tariff; the box says so
    tariff = v;
    try { localStorage.setItem(TARIFF_KEY, String(v)); } catch { /* preference is transient */ }
    dropCsv();
    paintSolarWard();
    if (selected) paintSolarCard(selected);
  };
  el('solCsv')?.addEventListener('click', onCsv);
  el('solList')?.addEventListener('click', onRow);
  el('solList')?.addEventListener('keydown', onRow);
  tariffInput?.addEventListener('input', onTariff);
  /* THE SHEET writes the tariff THROUGH the pane's own box and handler, so there is
     one tariff and one repaint path, whichever box the reader typed in. */
  if (ROOF_BASIS) {
    paySheet = mountPaybackSheet({
      el,
      basis: ROOF_BASIS,
      money: solarMoney,
      rate: solarRate,
      tariff: () => tariff,
      setTariff: (v) => { if (tariffInput) { tariffInput.value = v; tariffInput.dispatchEvent(new Event('input')); } },
      csvName: (idx) => `solar-payback-${areaOf(state.ward)}-${idx}.csv`,
      printBrief: onBriefClick,
    });
  }
  const closeInspector = bindRoofInspector(cleanup, () => {
    solarRelief.stopTour();
    const pv = pvCache[state.ward];
    return selected && pv && !isNotRoof(pv, selected.idx) ? { roof: selected, pv } : null;
  });
  const onPayClick = (e: Event) => {
    const pv = pvCache[state.ward];
    if (!selected || !pv || !paySheet) return;
    paySheet.open({ idx: selected.idx, pv }, e.currentTarget as HTMLElement);
  };
  el('bcPay')?.addEventListener('click', onPayClick);
  cleanup.push(() => { el('bcPay')?.removeEventListener('click', onPayClick); paySheet?.destroy(); });
  cleanup.push(() => {
    el('solCsv')?.removeEventListener('click', onCsv);
    el('solList')?.removeEventListener('click', onRow);
    el('solList')?.removeEventListener('keydown', onRow);
    tariffInput?.removeEventListener('input', onTariff);
    dropCsv();
  });

  /* THE HUD THE MAP-BORNE CHIPS MUST NOT SIT ON. The greenery tag and the ring labels
     are z-index 6 over the panels, so wherever they land on one they cover its text —
     MEASURED by the pre-ship audit (2026-10-03): the tag over #wardScope and the LST
     unit, a ring label on the tag at 3.64:1. They are placed clear of these boxes, and
     hidden when nowhere is clear. Read at most every 250 ms: the HUD moves on a pane
     toggle or a resize, not per frame, and placeCard runs per frame. */
  /* [data-hud]: every OBOS v2 chrome box (spec §1.6); no v1 element carries it. */
  const HUD_KEEP_OUT = '.rail-r > *, #clockw, #vegw, #svw, .chiprow, .synthetic, .stamp-slot, #sunLine, #compass, [data-hud]';
  let hudRects: DOMRect[] = [], hudReadAt = -Infinity;
  function hudKeepOut(): DOMRect[] {
    const now = performance.now();
    if (now - hudReadAt < 250) return hudRects;
    hudReadAt = now;
    hudRects = [...document.querySelectorAll<HTMLElement>(HUD_KEEP_OUT)]
      .filter((e) => !e.hidden && e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden')
      .map((e) => e.getBoundingClientRect())
      .filter((r) => r.width > 0 && r.height > 0);
    return hudRects;
  }
  /** Client-space boxes [left, top, right, bottom]: do they overlap? Touching is not overlapping. */
  const overlaps = (a: readonly number[], b: { left: number; top: number; right: number; bottom: number }) =>
    a[0] < b.right && a[2] > b.left && a[1] < b.bottom && a[3] > b.top;

  /** Move the card, brackets and ring labels onto the selection, and keep the
      compass needle honest. Transform only — no layout. */
  function placeCard() {
    syncCompass();
    if (!selected || !bcard || !bsel) return;
    const w = cv.clientWidth, h = cv.clientHeight;
    /* Park each ring's label at whichever compass point of that ring is highest
       on screen. Four projections per ring, so the label follows the bearing as
       the map orbits instead of sliding under the city. */
    /* The card is the biggest thing on the map and it always sits beside the
       selection, so "topmost on screen" walked the labels straight underneath
       it. Score candidates that clear the card first and only fall back to a
       covered one if the ring has nowhere else to put its label. */
    /* v2: the card's box is the shell's cached one (it places the card itself); v1 reads it. */
    const sink = cardSink.current;
    const cardBox: CardBox | null = bcard.hasAttribute('hidden') ? null : sink ? sink.box() : bcard.getBoundingClientRect();
    const cvBox = cv.getBoundingClientRect();
    const clearsCard = (x: number, y: number) => {
      if (!cardBox) return true;
      const px = x + cvBox.left, py = y + cvBox.top;
      /* Half the chip's rendered box (104×22 now — these shrank with the
         contour-label restyle; stale margins left the 1-min label half-under
         the card). */
      return px < cardBox.left - 56 || px > cardBox.right + 56
        || py < cardBox.top - 15 || py > cardBox.bottom + 15;
    };
    /* Nearest-greenery tag rides its cooling cell. The majority of buildings
       sit within ~40 m of greenery, which parks the patch — and therefore the
       tag — right where the card is. Hiding it for the majority case would
       re-create the very complaint this tag exists to fix ("nothing on the map
       changes"), so it climbs a ladder instead: at the patch, then lifted
       above it (the dashed line still points at the true spot), and only if
       both land under the card does it hide — the card carries the same fact
       in prose, so nothing is lost. Exact rectangles, no slop margins: a
       near-miss is not a collision. */
    /* v2: the card's lead line is a keep-out too, or it would run through the tag's text. */
    const leadBox = sink?.lead();
    const hud: ReadonlyArray<{ left: number; top: number; right: number; bottom: number }> = leadBox ? [...hudKeepOut(), leadBox] : hudKeepOut();
    /* The tag is placed FIRST, and its box is what the ring labels then avoid. */
    let tagBox: number[] | null = null;
    if (nearestCool) {
      const tag = el('coolTag');
      if (tag) {
        const q = relief?.project(nearestCool.x, 1.2, nearestCool.z, w, h) ?? { x: 0, y: 0, w: -1 };
        if (q.w <= 0) tag.style.visibility = 'hidden';
        else {
          const cvB = cv.getBoundingClientRect();
          const cardB: CardBox | null = bcard.hasAttribute('hidden') ? null : sink ? sink.box() : bcard.getBoundingClientRect();
          /* .cooltag box, kept in step with the CSS: margin -16px 0 0 -73px,
             146 wide, ~41 tall. These are the chip's real dimensions — a stale
             width here silently tests a rectangle the tag no longer occupies. */
          const TAG_W = 146, TAG_H = 41, TAG_DX = 73, TAG_DY = 16;
          const boxAt = (x: number, y: number) => {
            const L = x + cvB.left - TAG_DX, T = y + cvB.top - TAG_DY;
            return [L, T, L + TAG_W, T + TAG_H];
          };
          /* Clear of the HUD everywhere; clear of the card except on the docked rung. */
          const clearOfHud = (x: number, y: number) => !hud.some((r) => overlaps(boxAt(x, y), r));
          const fits = (y: number) => {
            if (!clearOfHud(q.x, y)) return false;
            if (!cardB) return true;
            const L = q.x + cvB.left - TAG_DX, T = y + cvB.top - TAG_DY;
            return L + TAG_W < cardB.left || L > cardB.right
              || T + TAG_H < cardB.top || T > cardB.bottom;
          };
          const lifted = q.y - 72;
          let tx = q.x, ty: number | null = null;
          if (fits(q.y)) ty = q.y;
          else if (lifted > 40 && fits(lifted)) ty = lifted;
          else if (cardB) {
            /* Final rung: dock to the card's top edge as a badge. At close range
               the patch lives exactly where the card does, and no offset from
               the true anchor stays honest — so stop pretending. The dashed
               line still points at the real spot; the docked tag reads as the
               dialog's own finding, and it is visible for the majority case
               instead of vanishing. Below the card if the top is offscreen. */
            tx = (cardB.left + cardB.right) / 2 - cvB.left;
            /* Sit the chip's BOTTOM ~9px clear of the card: its box runs from
               ty - TAG_DY to ty - TAG_DY + TAG_H. */
            ty = cardB.top - cvB.top - (TAG_H - TAG_DY) - 9;
            if (ty < 44) ty = cardB.bottom - cvB.top + TAG_DY + 9;
            /* docked over a panel is still over its text: hidden instead */
            if (!clearOfHud(tx, ty)) ty = null;
          }
          tag.style.visibility = ty === null ? 'hidden' : 'visible';
          if (ty !== null) {
            tag.style.transform = `translate3d(${Math.round(tx)}px, ${Math.round(ty)}px, 0)`;
            tagBox = boxAt(Math.round(tx), Math.round(ty));
          }
        }
      }
    }
    for (const { r, el: id } of RINGS) {
      const lab = el(id); if (!lab) continue;
      /* Gather every on-screen candidate, then choose in two passes: topmost
         among those clear of the card, else topmost overall. Two cheap loops
         beat one clever one nobody can read six months from now. */
      /* A label NEVER sits on the greenery tag or on the HUD — both are text it would
         cover (or be covered by) at z 6. Under the card is the one tolerated fallback:
         the card is z 7 and opaque, so a label beneath it is simply not seen. */
      const cands: { x: number; y: number; free: boolean }[] = [];
      for (const [dx, dz] of [[0, r], [0, -r], [r, 0], [-r, 0]] as const) {
        const q = relief?.project(selected.cx + dx, 1, selected.cz + dz, w, h) ?? { x: 0, y: 0, w: -1 };
        /* The chip is taller now, so it needs more headroom before it would be
           clipped by the top edge or buried under the footer strip. */
        if (q.w <= 0 || q.y > h - 46 || q.y < 44) continue;
        /* .ringlab box: margin -9px 0 0 -52px, 104 × ~22. */
        const L = q.x + cvBox.left - 52, T = q.y + cvBox.top - 9, box = [L, T, L + 104, T + 22];
        if ((tagBox && overlaps(box, { left: tagBox[0], top: tagBox[1], right: tagBox[2], bottom: tagBox[3] }))
          || hud.some((rect) => overlaps(box, rect))) continue;
        cands.push({ x: q.x, y: q.y, free: clearsCard(q.x, q.y) });
      }
      const pool = cands.filter(c => c.free);
      const pick = (pool.length ? pool : cands).reduce<typeof cands[0] | null>(
        (best, c) => (!best || c.y < best.y ? c : best), null);
      const ok = !!pick, bx = pick?.x ?? 0, by = pick?.y ?? 0;
      if (!ok) { lab.setAttribute('hidden', ''); continue; }
      lab.removeAttribute('hidden');
      /* Transform only. The label text is static markup — rewriting the same
         string on every repaint was work with no output. */
      lab.style.transform = `translate3d(${Math.round(bx)}px, ${Math.round(by)}px, 0)`;
    }
    const p = relief?.project(selected.cx, selected.h, selected.cz, w, h) ?? { x: 0, y: 0, w: -1 };
    if (sink) {
      /* v2 (brainstorm 04): the shell places the card from the apex, by a keep-out search; this file only moves the brackets. */
      sink.place(p.w > 0 ? { x: p.x + cvBox.left, y: p.y + cvBox.top } : null, !!relief);
      if (p.w <= 0) { bsel.style.opacity = '0'; return; }
      bsel.style.opacity = '1';
      bsel.style.transform = `translate3d(${Math.round(p.x)}px, ${Math.round(p.y)}px, 0)`;
      return;
    }
    if (p.w <= 0) { bcard.style.opacity = '0'; bsel.style.opacity = '0'; return; }
    bcard.style.opacity = '1'; bsel.style.opacity = '1';
    bsel.style.transform = `translate3d(${Math.round(p.x)}px, ${Math.round(p.y)}px, 0)`;
    /* Flip to the near side rather than let the card leave the viewport. */
    const side = p.x > w - 268 ? 'left' : 'right';
    bcard.dataset.side = side;
    const dx = side === 'right' ? p.x + 30 : p.x - 260;
    /* KEEP THE CARD ON SCREEN. The card is centred on the building's apex, and
       with the solar block it stands 730-773 px tall (measured), so an apex in the top or bottom
       third would put the Close button past the edge. Clamp the centre so the box
       stays inside the canvas with a margin, and move the leader line by the same
       amount in the other direction so it still points at the building. */
    const EDGE = 12;
    /* The card may not be taller than the canvas minus its margins — beyond that it
       scrolls (.bcard-in has overflow-y:auto) rather than hangs past the edges. The
       CSS max-height is viewport-relative, which overshoots a canvas that starts
       below the top bar; the canvas height is known here, so it is set here, and
       only when it changes. Measured 2026-09-06: with the solar block the card is
       730-773 px against a 764 px canvas. */
    const inner = bcard.querySelector<HTMLElement>('.bcard-in');
    const maxH = `${Math.max(h - 2 * EDGE, 240)}px`;
    if (inner && inner.style.maxHeight !== maxH) inner.style.maxHeight = maxH;
    // measured once with the rest of the frame's reads; the height only changes on selection or theme
    const cardH = Math.min(cardBox ? cardBox.height : bcard.offsetHeight, h - 2 * EDGE);
    const lo = Math.min(cardH / 2 + EDGE, h / 2), hi = Math.max(h - cardH / 2 - EDGE, h / 2);
    const cy = Math.min(Math.max(p.y, lo), hi);
    const shift = cy - p.y;
    bcard.style.transform = `translate3d(${Math.round(dx)}px, ${Math.round(cy)}px, 0) translateY(-50%)`;
    const lead = bcard.querySelector<HTMLElement>('.lead');
    if (lead) {
      /* The leader lives at the card's vertical middle; after a shift it would
         point `shift` px away from the apex, so it slides back — within the card,
         never past its corners. */
      const leadY = Math.min(Math.max(cardH / 2 - shift, 8), Math.max(cardH - 8, 8));
      lead.style.top = shift === 0 ? '' : `${Math.round(leadY)}px`;
    }
  }

  /* ── the tag's entrance ──
     Two things at once, both cheap: the chip scales up with a small overshoot,
     and the metres count from zero to the answer. It fires on every selection,
     which is what makes the tag legible as THE thing that changed — a static
     number in a corner is what let two fixed radii pass for a measurement.
     The scale lives on the inner node so the render loop can keep owning the
     outer transform. Count-up writes into a fixed-width, tabular-nums element,
     so twenty-odd text changes cannot reflow anything around them. */
  let coolPop: Animation | null = null;
  let coolCount = 0;
  function popCoolTag(metres: number) {
    if (!el('coolTagM')) return;
    cancelAnimationFrame(coolCount);
    /* Reduced motion gets the answer, not a performance. */
    if (reduceMotion) { setText('coolTagM', `≈${metres} m`); return; }
    /* Park the value at zero now so the pending frame never shows the previous
       building's distance under the new selection. */
    setText('coolTagM', '≈0 m');

    coolPop?.cancel();
    const inner = el('coolTagIn'), value = el('coolTagM')!;
    coolPop = inner?.animate?.([
      { transform: 'scale(.72)', opacity: 0 },
      { transform: 'scale(1.06)', opacity: 1, offset: 0.62 },
      { transform: 'scale(1)', opacity: 1 },
    ], { duration: 420, easing: 'cubic-bezier(.42,0,.58,1)', fill: 'both' }) ?? null;

    /* Count up on the same curve, landing a beat before the scale settles so the
       number is readable while the chip is still arriving. */
    const t0 = performance.now(), dur = 380;
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / dur);
      const eased = k < 0.5 ? 2 * k * k : 1 - ((-2 * k + 2) ** 2) / 2;
      const shown = Math.round(metres * eased / 5) * 5;
      value.textContent = `≈${k >= 1 ? metres : shown} m`;
      if (k < 1) coolCount = requestAnimationFrame(step);
    };
    coolCount = requestAnimationFrame(step);
  }
  cleanup.push(() => { cancelAnimationFrame(coolCount); coolPop?.cancel(); });

  /**
   * `landmark` is supplied ONLY by the two paths that can know one: a click on a
   * landmark's massing, and a click on its label. Every other caller — the solar
   * roof list, Escape, a ward switch — takes the default, so the landmark block
   * shuts. Clearing it HERE rather than at each call site is what stops one
   * building's citation being shown beside the next building the reader selects.
   */
  function select(b: BuildingMeta | null, landmark: LandmarkPick | null = null) {
    if (b !== selected) closeInspector();
    selected = b;
    selectedLandmark = b ? landmark : null;
    paintLandmark(selectedLandmark);
    if (!b) { closeBrief(); paySheet?.close(); }   // a sheet about a roof nobody has selected
    if (b) {
      /* b.ring so the walk is measured from the building's nearest corner, not
         from a point inside it — nobody sets off from the middle of a block. */
      nearestCool = cooling ? nearestCooling(cooling, b.cx, b.cz, simN(), currentWardSizeM, b.ring) : null;
      const lo = coolingLo ? nearestCooling(coolingLo, b.cx, b.cz, simN(), currentWardSizeM, b.ring) : null;
      const hi = coolingHi ? nearestCooling(coolingHi, b.cx, b.cz, simN(), currentWardSizeM, b.ring) : null;
      coolRangeM = lo && hi ? [Math.min(lo.distM, hi.distM), Math.max(lo.distM, hi.distM)] : null;
      /* The tag's value is written HERE, once per selection — placeCard only
         moves it. Rounded by walkRoundM, the card's own function, in v1 and v2 alike:
         a measured 1.5 m reads "≈0 m" on both (the old `|| 10` floor overstated it). */
      if (nearestCool) {
        el('coolTag')?.removeAttribute('hidden');
        popCoolTag(walkRoundM(nearestCool.distM));
      } else {
        el('coolTag')?.setAttribute('hidden', '');
      }
      relief?.setSelection({ building: b, nearestCooling: nearestCool });
      paintCard(b);
      bcard?.removeAttribute('hidden'); bsel?.removeAttribute('hidden');
      placeCard();
    } else {
      nearestCool = null; coolRangeM = null;
      el('coolTag')?.setAttribute('hidden', '');
      relief?.setSelection({ building: null, nearestCooling: null });
      bcard?.setAttribute('hidden', ''); bsel?.setAttribute('hidden', '');
      if (HEIGHT_REVIEW) el('bcHReview')?.remove();
      for (const { el: id } of RINGS) el(id)?.setAttribute('hidden', '');
    }
    map.triggerRepaint();
  }

  const onPickDown = (e: PointerEvent) => { if (e.button === 0) downAt = { x: e.clientX, y: e.clientY, t: performance.now() }; };
  const onPickUp = (e: PointerEvent) => {
    if (!downAt || e.button !== 0) { downAt = null; return; }
    const moved = Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y);
    downAt = null;
    if (moved > 6 || !relief || !registry.length) return;
    const r = cv.getBoundingClientRect();
    const px = e.clientX - r.left, py = e.clientY - r.top;
    const hit = relief.pick(px, py, cv.clientWidth, cv.clientHeight);
    if (hit >= 0) dismissTip();
    /* Asked at the SAME pixel as the building, so the citation and the building
       it is printed beside can never be about two different buildings. A ward
       with no authored model answers null and nothing here changes. */
    select(hit >= 0 ? registry.find(b => b.idx === hit) ?? null : null,
      relief.pickLandmark(px, py, cv.clientWidth, cv.clientHeight));
  };
  cv.addEventListener('pointerdown', onPickDown);
  cv.addEventListener('pointerup', onPickUp);
  const onPickKey = (e: KeyboardEvent) => {
    if (e.key !== 'Escape') return;
    if (cardSink.current) {
      /* v2: one press, one thing, topmost first: the brief, the street view, then the card (the payback sheet and the popovers stop their own Esc). */
      if (!el('solBrief')?.hasAttribute('hidden')) { closeBrief(); return; }
      if (el('svModal') && !el('svModal')?.hasAttribute('hidden')) { closeStreetView(); return; }
      paySheet?.close();
      if (selected) select(null);
      return;
    }
    closeBrief();                       // the sheet first: it is the topmost thing on screen
    paySheet?.close();                  // normally already closed by its own Escape, which stops here
    if (selected) select(null);
    closeStreetView();
  };
  window.addEventListener('keydown', onPickKey);
  el('bcX')?.addEventListener('click', () => select(null));
  /* MapLibre fires `render` only when a repaint actually happened, so this is the
     cheapest possible hook for keeping the card glued to the building. */
  map.on('render', placeCard);
  cleanup.push(() => {
    cv.removeEventListener('pointerdown', onPickDown);
    cv.removeEventListener('pointerup', onPickUp);
    window.removeEventListener('keydown', onPickKey);
    map.off('render', placeCard);
  });

  /* ── THE LANDMARK LABELS ─────────────────────────────────────────────────────
     The named buildings, labelled on the map and clickable — the one place the
     instrument says "this building is 123 m" out loud, and therefore the one
     place it has to say who measured it.

     A CHIP PER LANDMARK, CREATED ONCE PER WARD, MOVED PER REPAINT. Same discipline
     as the ring labels and the cooling tag: the text is written at creation and
     every frame afterwards writes only a transform, so 35 labels in Whitefield
     cost 35 matrix multiplies and 35 transform strings — no layout, no reflow.

     WHICH LABELS ARE DRAWN IS THE LAYER'S DECISION, NOT THIS FILE'S. It drops
     landmarks with no stated source, culls the ones behind the camera or off the
     canvas, and collapses overlapping ones onto the nearest. So the set changes
     every frame, and chips absent from a frame are hidden rather than destroyed. */
  let selectedLandmark: LandmarkPick | null = null;
  const lmBox = el('lmlabs');
  const lmChips = new Map<string, HTMLButtonElement>();
  /** The most recent label per landmark — a chip's click handler must read the
   *  CURRENT screen anchor, not the one from the frame it was created in. */
  const lmLast = new Map<string, LandmarkLabel>();
  /** Each chip's rendered box, measured ONCE when it is created.
   *
   *  The keep-out test below needs the chip's real width, and a chip's text never
   *  changes after creation — so reading `offsetWidth` here costs one layout per
   *  landmark per ward, where reading it in the loop would cost 35 forced layouts
   *  on every repaint of Whitefield. */
  const lmSize = new Map<string, { w: number; h: number }>();
  let lmWard = '';

  /**
   * The instrument's own furniture, which floats OVER the map.
   *
   * MEASURED, NOT ASSUMED. A landmark whose label lands under the legend or the
   * live-ambient panel is not merely untidy: the first screenshots of this layer
   * had "Subhas Chandra Bose Tower" sitting across the legend's Extreme swatch
   * and a Whitefield chip covering the 38.1 °C readout — the label hid a reading
   * the instrument exists to give. Same approach `placeCard` already takes with
   * the ring labels: ask the elements where they are, rather than hard-coding
   * insets that go stale the first time a panel is resized.
   */
  /* `#pname,#pzone,.compass` added after the 2026-09-13 live audit caught
     "M. Chinnaswamy Stadium" across the MG Road title and "Tower C" on the compass. */
  /* [data-hud]: every OBOS v2 chrome box (spec §1.6); no v1 element carries it. */
  const LM_KEEP_OUT = '.top,.stamp-slot,.vegw,.chiprow,.rail-r,.legend,.strip,.bcard,.tiphint,.cooltag,#pname,#pzone,.compass,[data-hud]';

  /** Paint the card's landmark block, and mark which chip the open card is about. */
  function paintLandmark(lm: LandmarkPick | null): void {
    const block = el('bcLm');
    if (block) {
      if (lm) {
        setText('bcLmName', lm.title);
        setText('bcLmH', `${lm.heightM.toFixed(1)} m`);
        /* Verbatim, never reworded. "CTBUH 13883" is a reference someone can
           follow and "stadium roof line, estimated" is an admission — flattening
           either into a tidy label is how an estimate starts reading as a
           measurement. */
        setText('bcLmSrc', lm.source);
        block.removeAttribute('hidden');
      } else block.setAttribute('hidden', '');
    }
    for (const [name, chip] of lmChips) chip.classList.toggle('on', lm?.name === name);
  }

  /** Open the card for a landmark whose chip was clicked. */
  function selectLandmark(name: string): void {
    const label = lmLast.get(name);
    if (!label || !relief || !registry.length) return;
    dismissTip();
    /* Pick the BUILDING at the chip's own anchor rather than matching centroids
       in ward metres. The chip sits on the landmark's roof, so this asks exactly
       the question the reader asks by clicking the tower, through exactly the
       code path that answers it — and no second matching rule exists to drift. */
    const hit = relief.pick(label.x, label.y, cv.clientWidth, cv.clientHeight, 40);
    select(hit >= 0 ? registry.find(b => b.idx === hit) ?? null : null, {
      name: label.name, title: label.title,
      heightM: label.heightM, source: label.source,
    });
  }

  function hideAllChips(): void {
    for (const chip of lmChips.values()) chip.hidden = true;
    lmBox?.setAttribute('hidden', '');
  }

  function placeLandmarks(): void {
    if (!lmBox) return;
    /* A ward switch renames every landmark, so the pool is rebuilt rather than
       reused — carrying `ub-tower` into Whitefield would label a building that
       is not there. Keyed on the ward rather than hooked to the switch because
       the model loads asynchronously AFTER it, and this is the first frame that
       can see the result either way. */
    if (lmWard !== state.ward) {
      lmWard = state.ward;
      lmChips.clear(); lmLast.clear(); lmSize.clear();
      lmBox.replaceChildren();
    }
    /* The isotherm view is a 2-D raster with no city in it, so a chip pinned to a
       building's roof would be pointing at nothing. */
    if (!relief || mode !== 'relief') { hideAllChips(); return; }

    const labels = relief.landmarkLabels(cv.clientWidth, cv.clientHeight);
    if (!labels.length) { hideAllChips(); return; }
    lmBox.removeAttribute('hidden');

    /* Where the furniture is THIS frame — one pass, shared by every chip. The
       panels do not move between repaints, but they do open, close and resize,
       and a cached rect would be wrong on exactly those frames. */
    const cvBox = cv.getBoundingClientRect();
    const blocked: DOMRect[] = [];
    for (const node of document.querySelectorAll<HTMLElement>(LM_KEEP_OUT)) {
      if (node.hasAttribute('hidden')) continue;
      const box = node.getBoundingClientRect();
      if (box.width > 0 && box.height > 0) blocked.push(box);
    }

    const seen = new Set<string>();
    for (const label of labels) {
      seen.add(label.name);
      lmLast.set(label.name, label);
      let chip = lmChips.get(label.name);
      if (!chip) {
        chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'lmlab';
        chip.textContent = label.title;
        /* The claim and its evidence, before anything is clicked — a landmark
           whose source only appears after a click is a landmark whose source
           most readers never see. */
        chip.title = `${label.title} — ${label.heightM.toFixed(1)} m · ${label.source}`;
        chip.addEventListener('click', () => selectLandmark(label.name));
        lmChips.set(label.name, chip);
        lmBox.appendChild(chip);
        /* Measured here, once: the text never changes after this point. */
        lmSize.set(label.name, { w: chip.offsetWidth, h: chip.offsetHeight });
      }
      chip.classList.toggle('on', selectedLandmark?.name === label.name);

      /* A chip that would land on the instrument's own furniture is DROPPED, not
         nudged. Nudging it would put the name somewhere the building is not,
         which is worse than not naming it — the map still carries the landmark's
         massing, and an orbit of a few degrees brings the label back. */
      const size = lmSize.get(label.name) ?? { w: 130, h: 20 };
      const left = cvBox.left + label.x - size.w / 2;
      const top = cvBox.top + label.y - size.h / 2;
      chip.hidden = blocked.some((box) =>
        left < box.right && left + size.w > box.left
        && top < box.bottom && top + size.h > box.top);
      if (chip.hidden) continue;

      /* Centred on the anchor by the transform itself, so a chip is as wide as
         its name needs — a fixed width would clip "M. Chinnaswamy Stadium". */
      chip.style.transform =
        `translate3d(${Math.round(label.x)}px, ${Math.round(label.y)}px, 0) translate(-50%, -50%)`;
    }
    for (const [name, chip] of lmChips) if (!seen.has(name)) chip.hidden = true;
  }
  /* Same hook as the card, and for the same reason: MapLibre fires `render` only
     when a repaint actually happened. */
  map.on('render', placeLandmarks);
  cleanup.push(() => {
    map.off('render', placeLandmarks);
    lmChips.clear(); lmLast.clear(); lmSize.clear();
  });

  /* ── capability-selected heat sim + field bridge (R=blur ground · G=raw buildings) ── */
  let simHost: HeatSimHost | null = null;

  let wrapHost: ((host: HeatSimHost) => HeatSimHost) | null = null;
  let streamControl: CityStream | null = null;
  /** What each single-area surface says for a streamed area (streaming/area-surfaces.ts), once the stream chunk is loaded. */
  let streamSurfaces: AreaSurfaces | null = null;
  /** The open area's sheet code when it is a streamed area OTHER than the page's own Canal Ring, else null. Callers write `STREAM_ON && foreignArea()` so a build without streaming drops the branch. */
  const foreignArea = (): SheetCode | null => {
    const row = streamSurfaces !== null && state.ward !== INITIAL_AREA ? sheetOf(state.ward) : null;
    return row !== null && streamSurfaces!.isForeign(row.code) ? row.code : null;
  };
  /** Dev streaming: change the device tier AND tell the controller (set once the controller exists). */
  let setStreamTier: ((tier: ExploreDeviceTier) => void) | null = null;
  /** The sheet being opened by the stream controller, for the span of its commit; null otherwise. */
  let streamCommit: StreamOpen | null = null;
  /** The loader's building rise (0..1 at a frame time), once the dev wiring exists; `streamRising` while a streamed area is growing in. */
  let streamRise: ((nowMs: number) => number) | null = null;
  let streamRising = false;
  /** Restates the open area on the page furniture (header, Area select, address) at the end of a commit; set by the dev wiring. */
  let streamShown: ((name: AreaKey, drawn: number) => void) | null = null;
  let simReady: Promise<void> | null = null;
  let simGeneration = 0;
  let simAnimate = !reduceMotion;
  /* THE REQUEST NAMES ITS WARD. A snapshot is drawn only for the ward it was
     solved for, on that ward's grid (`presentSnapshot`). */
  type WardSimRequest = HeatSimRequest & { ward: AreaKey };
  let latestSimRequest: WardSimRequest | null = null;
  let latestSnapshot: HeatSimSnapshot | null = null;
  /* Settles when the committed ward's first field is drawn; the load chip waits on it. */
  let fieldArrived: () => void = () => {};
  let fieldArrival: Promise<void> = Promise.resolve();
  const setSimBackend = (label: string) => setText('simBackend', label);
  const makeCpuHost = (): HeatSimHost => {
    try { return createWorkerHost(); }
    catch { return createStaticHost(); }
  };
  function initSimHost(): Promise<void> {
    if (simReady) return simReady;
    simReady = capsReady.then((caps) => {
      simAnimate = caps.animate;
      runtimeTier = caps.tier === 2 ? 'full' : caps.tier === 1 ? 'balanced' : 'low';
      map.setPixelRatio(Math.min(devicePixelRatio, exploreRuntimeBudget({ visible: runtimeVisible, interacting: false, reducedMotion: reduceMotion, deviceTier: runtimeTier }).pixelRatioCap));
      mode = caps.mode === 'isotherm' ? 'iso' : mode;
      document.querySelectorAll('#modechip button').forEach((button) => {
        const buttonMode = (button as HTMLElement).dataset.m === 'iso' ? 'iso' : 'relief';
        button.classList.toggle('on', buttonMode === mode);
      });
      /* EVERY TIER, not only the ones above 0: caps.ts has opened tier 0 on the
         3-D city since 2026-09-03, and this gate was still refusing to load the
         renderer for it — so a tier-0 verdict showed "3D relief" selected over a
         flat field, with no way to the city short of a reload (2026-09-06). The
         renderer takes `deviceTier` and drops its image-based lighting on 'low'. */
      if (mode === 'relief') void ensureRelief();
      syncRendererVisibility();
      if (caps.backend === 'gpu') {
        try {
          simHost = createGpuHost(document.createElement('canvas'));
          setSimBackend('GPU SIM');
        } catch {
          simHost = makeCpuHost();
          setSimBackend(simHost.backend === 'ts-worker' ? 'CPU SIM' : 'CPU STATIC');
        }
      } else {
        simHost = makeCpuHost();
        setSimBackend(simHost.backend === 'ts-worker' ? 'CPU SIM' : 'CPU STATIC');
      }
      if (wrapHost && simHost.backend !== 'ts-main') simHost = wrapHost(simHost);
    }).catch(() => {
      simHost = createStaticHost();
      simAnimate = false;
      setSimBackend('CPU STATIC');
    });
    return simReady;
  }
  function demoteSimHost(): boolean {
    if (!simHost || simHost.backend === 'ts-main') return false;
    const previous = simHost.backend;
    simHost.dispose();
    simHost = previous === 'gpu-webgl2' ? makeCpuHost() : createStaticHost();
    if (STREAM_ON && previous === 'gpu-webgl2' && runtimeTier === 'full') setStreamTier?.('balanced');   // a lost GPU solver is a demotion for the mesh budget too
    if (simHost.backend === 'ts-main') simAnimate = false;
    else if (wrapHost) simHost = wrapHost(simHost);
    setSimBackend(simHost.backend === 'ts-worker' ? 'CPU SIM' : 'CPU STATIC');
    return true;
  }
  /* Colour-ramp bounds for the CURRENT forcing. Recomputed whenever the phase,
     pathway or live ambient changes, and shared by the ground overlay, the
     facades and the histogram so all three always speak the same scale.
     Ward-independent by construction — see rampBounds() in heat-map-model. */
  let ramp: [number, number] = [M.RAMP_MIN, M.RAMP_MAX];
  function bridgeField(t: Float32Array) {
    currentField = { field: t, ward: state.ward, epoch: wardEpoch };
    coreField.update(t, ramp[0], ramp[1]);
    relief?.updateField({ field: t, coolingMask: cooling?.mask ?? null, ramp });
    syncReliefVisual();
    fieldArrived();
  }

  /* ── walk-time rings + cooling surfaces ──
     Both are SELECTION-SCOPED: they appear when a building is picked and vanish
     with it. The resting map is unchanged, and each one answers a question the
     reader has actually just asked by clicking — how far is that, and where is
     the nearest relief. */
  /* 4.8 km/h, the usual planning figure for a healthy adult on the flat. The
     ring radii are DERIVED from it rather than written as 400/800, so the
     geometry and the minutes on the label can never drift apart — and so that
     anyone revisiting the walk speed (heat slows people down; 60–70 m/min is
     the realistic figure for an older adult at 40 °C) moves both together. */
  const WALK_M_PER_MIN = 80;
  /* 1 and 5 minutes, NOT 5 and 10.
     Measured across all three wards, distance from a building to the nearest
     greenery runs: median 29–76 m, p90 122–319 m, max 527 m. So a 10-minute
     ring (800 m) could never contain information — 100% of buildings sat inside
     it — and it always ran past the 700 m study boundary, which is why it
     needed a caveat nobody should have had to read. A 5-minute ring swallowed
     96–100% on its own.
     The 1-minute ring sits at 80 m, right around the median, so roughly half
     the buildings have greenery inside it and half do not. That is the ring
     that actually tells you something about the building you clicked. */
  /* ids are radius-agnostic on purpose — they were ring5/ring10 when the radii
     were 400/800 m, and the names survived a rescale they no longer described. */
  const RINGS = [
    { min: 1, r: 1 * WALK_M_PER_MIN, el: 'ringNear' },
    { min: 5, r: 5 * WALK_M_PER_MIN, el: 'ringFar' },
  ] as const;
  /* Thresholds bracketing VEG_THRESHOLD, so the reported distance can carry the
     uncertainty from the one constant that dominates it instead of hiding it. */
  const VEG_BRACKET = [0.45, 0.55] as const;
  let cooling: CoolingSurfaces | null = null;
  let coolingLo: CoolingSurfaces | null = null;   // veg >= 0.45, the generous reading
  let coolingHi: CoolingSurfaces | null = null;   // veg >= 0.55, the strict one
  let nearestCool: { x: number; z: number; distM: number } | null = null;
  let coolRangeM: [number, number] | null = null;

  /* ── ward artefact caches shared by the analytical core and relief renderer ── */
  const cache: Record<string, M.WardData> = {}, roadsCache: Record<string, M.RoadsData> = {};
  const waterCache: Record<string, M.WaterData> = {};
  /* Render-only ground. `undefined` means unfetched, `null` means fetched-and-absent —
     the distinction stops a failed fetch retrying on every ward switch. */
  const terrainCache: Record<string, TerrainField | null> = {};
  /* Measured canopy-height texture, one per ward. Same absence idiom as terrain:
     a miss (or the not-yet-baked GLBs the trees depend on) degrades to no
     vegetation layer rather than retrying every ward switch. */
  const canopyCache: Record<string, CanopyRaster | null> = {};
  /* Street names, in lon/lat. Cached per ward like the other artefacts; absence
     is normal and draws nothing, the loader idiom water and roads already use. */
  const labelCache: Record<string, unknown> = {};
  /* Footprint provenance, row-indexed parallel to the ward's `b` array. Two thirds
     of Ballygunge is hand-traced OSM and 99 % of Baruipur is model output — a
     difference nothing on screen showed until this shipped. */
  const provCache: Record<string, { src: string[]; confidence: number[] } | null> = {};
  /* THE ROOFTOP-SOLAR SCREEN, one file per ward, fetched with the bundle and
     cached like provenance. `null` is "no screen ships here", and everything
     solar stays hidden; `undefined` is "not fetched yet". A file whose arrays
     disagree with the ward's building count is refused, because the join is by
     index with no id: a wrong-ward file would hand every roof a stranger's
     figures without a single error, and the card would print them in good faith. */
  const pvCache: Record<string, PvFile | null> = {};
  /* THE WARD BOUNDARY, for an area whose statistics are taken over a polygon
     (ward-mask.ts). `null` is "this area's square is its study area" — every
     statistic below then reads the whole field, exactly as before. `wardMask` is
     the OPEN area's, assigned with `state.ward` so the two can never disagree. */
  const maskCache: Record<string, WardMask | null> = {};
  let wardMask: WardMask | null = null;
  /* Measured Sentinel-2 surface, one per ward, fetched once. A miss is non-fatal
     and falls back to a flat field at the measured ward mean — never to
     synthesised structure. */
  const surfaceCache: Record<string, WardSurface> = {};
  let growStart = 0; const GROW_MS = 1900; let opBase = 0.5;

  const stage = document.querySelector<HTMLElement>('.stage')!;
  const solarRelief = bindSolarRelief(stage, cleanup, () => {
    syncReliefVisual();
    map.triggerRepaint();
  }, () => {
    if (pvCache[state.ward]) paintSolarPane(pvCache[state.ward]);
  }, finishSolarTour);
  function solarReliefActive(): boolean {
    return solarRelief.isSolarSection() && !!reliefWard?.solarUV && !CLASSIC;
  }

  function reliefVisualState(): ReliefVisualState {
    const solar = solarReliefActive();
    const lit = sceneSun();

    return {
      mode, environment: env, tintMode, grow: growProgress,
      atlas: solar ? solarRelief.layer() : surfaceOn && fieldOnGrid() ? 'heat' : 'neutral',
      /* THE SURFACE LAYER'S OFF STATE, expressed through the knob that was already
         here rather than through a second one beside it. `uOp` is the overlay
         shader's only alpha term, so zero is genuinely nothing drawn — and the
         grow animation keeps running underneath, so ticking the box back on
         restores the field at whatever opacity it should be at rather than
         replaying the entrance. */
      /* …and zero until THIS ward's first snapshot: between a commit and its first
         solve the renderer holds no field for the ward on screen (`setWard` clears
         it), and an overlay over an empty field would draw the cold end of the ramp. */
      overlayOpacity: !solar && surfaceOn && fieldOnGrid() ? opBase * Math.min(1, growProgress * 1.6) : 0,
      /* The deck dims the key light with the physics' own transmission, so it must be
         handed the reading as THIS view uses it: scenarios run the calibrated physics. */
      live: state.sunNow != null ? state.live : M.asScenarioAmbient(state.live), phase: state.phase,
      /* The same computation the compass dial reads, handed to the renderer rather
         than recomputed there — see sceneSun. It aims the key light and nothing
         else: the solve has never had a shade term and still does not. */
      sun: lit.placement, sunEdgeHours: lit.edge, previewLight: sceneMode !== 'auto',
    };
  }

  const fieldLabel = stage.querySelector('[data-field-label]');
  function syncFieldLabel() {
    const roofs = solarReliefActive() && reliefIsAttached();
    solarRelief.setMapAvailable(roofs);
    if (!fieldLabel) return;
    const label = roofs ? (solarRelief.layer() === 'output' ? 'Annual solar output' : 'Annual shade loss') : 'Heat field';
    const text = label + ' · modelled';
    if (fieldLabel.textContent !== text) fieldLabel.textContent = text;
  }
  function syncReliefVisual(): void {
    syncFieldLabel();
    relief?.setVisualState(reliefVisualState());
  }

  function reliefIsAttached(): boolean {
    return !!(relief && isReliefLayerAttached(map, relief.layer.id));
  }

  function attachReliefLayer(): boolean {
    if (!relief) return false;
    const attached = attachReliefCustomLayer(map, relief.layer);
    /* The 3D layer paints above whatever was already in the layer stack, so
       every time it attaches the road-name labels must be re-lifted back to
       the top — otherwise the first-load race (labels added during
       style.load, relief added later once the async three.js import
       resolves) leaves street names painted UNDER the 3D roads/buildings. */
    if (attached) ensureLabelsOnTop(map);
    return attached;
  }

  function syncRendererVisibility(): void {
    syncFieldLabel();
    const showRelief = shouldShowRelief(reliefIsAttached());
    /* Two conditions, and they answer different questions: `showRelief` decides
       WHICH renderer draws the thermal field, `surfaceOn` decides WHETHER it is
       drawn at all. Folding them together — hiding the core field whenever the
       layer is off and forgetting the mode — would leave the 2-D raster painted
       under the 3-D scene in relief mode. */
    coreField.setVisible(!showRelief && surfaceOn);
    /* The 2-D outline whenever the 2-D path draws the map; the 3-D scene draws its own. */
    coreField.setOutlineVisible(!showRelief);
    if (relief && map.getLayer(relief.layer.id)) {
      map.setLayoutProperty(relief.layer.id, 'visibility', showRelief ? 'visible' : 'none');
    }
    const basemapVisibility = showRelief ? 'none' : 'visible';
    for (const id of [...REPLACED_ROAD_GEOMETRY, ...REPLACED_BUILDING_GEOMETRY]) {
      if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', basemapVisibility);
    }
    for (const layer of map.getStyle()?.layers ?? []) {
      if (isReplacedRoadLabel(layer as never) && map.getLayer(layer.id)) {
        map.setLayoutProperty(layer.id, 'visibility', basemapVisibility);
      }
    }
  }

  /** Load the entire Three.js renderer at the single optional boundary. Neither
      the route bootstrap nor this core module statically references Three. */
  async function ensureRelief(): Promise<void> {
    if (relief || appDisposed) return;
    if (reliefReady) return reliefReady;
    reliefReady = import('./explore/relief-renderer').then(({ createReliefRenderer }) => {
      if (appDisposed) return;
      const instance = createReliefRenderer({
        map, reducedMotion: reduceMotion,
        simulationGridSize: simN(), terrainGridSize: TERRAIN_N,
        /* READ LATE, not captured. `runtimeTier` is still 'balanced' at this point
           on every boot — it is promoted inside `initSimHost`, which runs from
           `resetSim` after the ward loads, while this runs off `capsReady` directly.
           Passing the value measured ZERO `.hdr` requests on a tier-2 machine. */
        deviceTier: () => runtimeTier,
        ...(STREAM_ON ? { streamed: { onContextRestored: () => streamControl?.contextRestored() } } : {}),
      });
      relief = instance;
      attachReliefLayer();
      if (reliefWard) { instance.setWard(reliefWard); reliefWard.prepared = null; reliefWard.aoData = null; }
      streamControl?.reliefReady();
      { const f = fieldOnGrid(); if (f) instance.updateField({ field: f, coolingMask: cooling?.mask ?? null, ramp }); }
      instance.setVisualState(reliefVisualState());
      instance.setSelection({ building: selected, nearestCooling: nearestCool });
      /* The renderer boots with every layer on, because a mesh it has just built
         is visible. Three.js is a deferred import and the tree is interactive
         while it downloads, so anything unticked in the meantime has to be
         re-stated the moment there is something to state it to. */
      syncLayersToRenderer();
      syncRendererVisibility();
      map.triggerRepaint();
    }).catch((error) => {
      reliefReady = null;
      console.warn('Optional relief renderer unavailable:', error);
    });
    return reliefReady;
  }

  /** Street-view viewer — mapillary-js is heavy (its own WebGL context), so it
      loads only at this one dynamic boundary, mirroring ensureRelief's Three.js
      boundary above. Never imported statically. */
  async function openStreetView(imageId: string): Promise<void> {
    if (!MLY_TOKEN || !imageId) return;
    const panel = el('svViewer'); const modal = el('svModal');
    if (!panel || !modal) return;
    modal.removeAttribute('hidden');
    const { openViewer } = await import('./streetview/street-view-panel');
    await openViewer(panel, imageId, MLY_TOKEN);
  }
  function closeStreetView(): void {
    el('svModal')?.setAttribute('hidden', '');
    void import('./streetview/street-view-panel').then(({ closeViewer }) => closeViewer());
  }

  /* DC-URS baseline inputs — observed, loaded once and shared by every ward.
     Failure is non-fatal: the heat field still works, the score reports itself
     unavailable rather than inventing one. */
  /* The heatwave scenario's air temperature: p99 of 74 years of IMD daily maxima.
     A miss leaves it null, which makes the Heatwave button inert rather than
     pushing undefined into the physics — the swallow-to-empty posture the roads
     and water loaders take. */
  let heatwaveP99: number | null = null;
  /* WHICH CITY'S FILE the percentile above came from. `heatwave-percentiles.json`
     sits beside the ward artefacts under a name that reads as global, and it is
     not: it carries a `city` key saying "Kolkata". Memoising on the value alone —
     which is what `if (heatwaveP99 != null) return;` did — would carry one city's
     1-in-100 day across a switch into another, where it would compute cleanly and
     read as that city's own extreme. */
  let heatwaveFrom: string | null = null;
  async function loadHeatwave(key: AreaKey) {
    const url = cityPaths(key).heatwave;
    /* A CITY THAT DECLARES NO FILE GETS NO PERCENTILE, never Kolkata's. Null is
       already the "Heatwave button is inert" signal — `selectPhase` refuses the
       phase rather than pushing undefined into the physics — so the scenario
       disables itself instead of inheriting somebody else's heat. */
    if (url === null) { heatwaveP99 = null; heatwaveFrom = null; return; }
    if (heatwaveFrom === url && heatwaveP99 != null) return;
    try {
      const r = await fetch(url);
      if (!r.ok) return;
      const p99 = (await r.json())?.tmaxC?.p99 ?? null;
      /* THE WARD-SWITCH RACE. Nothing above passes this fetch a signal, so a slow
         response keeps travelling after the reader has moved to a ward whose city
         wants a different file (or none). `state.ward` is what `loadWard` sets
         AFTER firing this call, so once any await here resumes it names the CURRENT
         ward — see the ordering at the `void loadHeatwave(name)` call site. The
         check sits AFTER the last await (the body parse), so no switch can land
         between it and the write; the catch applies the same test before clearing.
         Not reachable today: every in-place switch is same-city (console-shell.ts's
         `sameCity` gate, and the ward strip's tabs are built from one fixed CO/CY),
         and a cross-city move is a full navigation (`location.assign`), so this
         closure dies with the page. Kept because `OPEN_AREA_EVENT` is a public seam
         that does not re-check the city itself. */
      if (cityPaths(state.ward).heatwave !== url) return;
      heatwaveP99 = p99; heatwaveFrom = url;
    } catch {
      if (cityPaths(state.ward).heatwave === url) { heatwaveP99 = null; heatwaveFrom = null; }
    }
  }

  /* Same story, same fix: dc-urs-inputs.json's `wards` object lists exactly
     ballygunge, baruipur and barrackpore, so it is a CITY artefact wearing a
     global name. A city declaring none leaves `state.dcurs` null, which the score
     already renders as "resilience inputs unavailable". */
  let dcursFrom: string | null = null;
  async function loadDcUrs(key: AreaKey) {
    const url = cityPaths(key).dcUrs;
    /* The SCORE fetches nothing while withdrawn (see RESILIENCE_SCORE_LIVE; the heat
       surface's own read of this file, in surface-raster.ts, is untouched):
       `state.dcurs` stays null, and the painter's no-inputs branch stays silent. */
    if (url === null || !U.RESILIENCE_SCORE_LIVE) { state.dcurs = null; dcursFrom = null; return; }
    if (dcursFrom === url && state.dcurs) return;
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`DC-URS inputs unavailable (${r.status}).`);
      const wards = (await r.json()).wards as Record<string, DcUrsInputs>;
      // THE SAME RACE AS `loadHeatwave`, immediately above — see its comment.
      if (cityPaths(state.ward).dcUrs !== url) return;
      state.dcurs = wards; dcursFrom = url;
    } catch {
      if (cityPaths(state.ward).dcUrs === url) { state.dcurs = null; dcursFrom = null; }
    }
  }

  /**
   * EVERYTHING A WARD NEEDS TO BE THE OPEN WARD, computed before any of it is shown.
   * `loadWard` builds one (the stage); `commitWard` shows one (the commit). The
   * last one committed is kept, so a commit that throws part way can put the
   * previous ward back exactly as it was.
   */
  interface StagedWard {
    name: AreaKey; w: ReturnType<typeof wardOf>; d: M.WardData;
    terrain: ReliefWardBundle['terrain']; water: M.WaterData; roads: M.RoadsData; labels: unknown;
    trees: ReliefWardBundle['veg']; mask: WardMask | null;
    base: SimLayers; spatial: M.Spatial;
    cooling: CoolingSurfaces; coolingLo: CoolingSurfaces; coolingHi: CoolingSurfaces;
    /** Streamed sheets only: the buildings, extruded in a worker. Dropped as soon as the renderer has them. */
    prepared: PreparedBuildings | null;
    aoData: Uint8Array | null;
  }
  let committedBundle: StagedWard | null = null;

  /** A streamed sheet opened through `loadWard` (streaming-host/city-stream.ts). */
  interface StreamOpen { readonly prepared: PreparedBuildings | null; readonly ao: Uint8Array | null; readonly first: boolean; readonly fly: boolean; readonly rebuild: boolean; readonly afterCommit: () => void }
  const treesStore: Record<string, TreesFile | null> = {};
  /** Dev read-out: where the main thread spent a streamed sheet's open, in ms (stage = fetch/parse/cooling, commit = renderer + UI). */
  const streamTimings: { stage: number[]; commit: number[]; after: number[]; reset: number[]; rebuilds: number } = { stage: [], commit: [], after: [], reset: [], rebuilds: 0 };
  const preparedStore: Record<string, SheetBundle['prepared']> = {};

  async function loadWard(name: AreaKey, stream?: StreamOpen) {
    /* The refusal comes BEFORE the session is opened and before the chip says
       "Loading …", so an unreachable area cannot leave a spinner running for a
       fetch that was never going to happen — and it now SPEAKS.

       Two bare `return`s stood here: one for an area with no row in
       src/data/wards.ts (the flyTo below would take the map to NaN), one for an
       area the registry says ships no artefacts (ten guaranteed 404s, nine of
       which swallow their own failure (eight wrapped in `optional`, and the
       surface loader swallows its own), leaving an empty map that looks loaded).
       Both were right to refuse and neither said so, so a tab press against such an
       area was indistinguishable from a click that missed: same map, same readings,
       same highlight. `areaRefusal` holds both tests and the sentence for each. */
    const refusal = areaRefusal(name);
    if (refusal !== null && !stream) {     // a streamed sheet is not `drawable`, and is opened by the controller regardless
      loadChip.fail(refusal);
      return;
    }
    const P = stream ? streamPaths(name) : paths(name);
    /* Null here is unreachable — `areaRefusal` returns a sentence for exactly that
       case — and the check is what narrows `AreaPaths | null` for the eleven uses
       below without a `!`, which would be a promise to the compiler with nothing
       keeping it. */
    if (P === null) return;
    const tStart = performance.now();
    /* A REBUILD (a tier demotion, a restored GL context) opens the ward that is already on screen again, with a new mesh: the session refuses
       that unless asked (INT audit F3). It never cuts across a different area that is opening: that one is built at the current tier anyway. */
    if (stream?.rebuild && wardSession.pendingWard !== null && wardSession.pendingWard !== name) return;
    const token = wardSession.begin(name, stream?.rebuild ? { reload: true } : undefined);
    if (!token) {
      /* Refused because this ward is already on screen. After a failed switch that is
         the one click the reader will try, and the failure chip was up for good. */
      if (wardSession.pendingWard === null) loadChip.done();
      return;
    }
    /* A real load owns the network: any background warm-up stops the moment it starts. */
    prefetchAbort?.abort();
    /* Plain name: `w.name` carries the wordmark's `<em>`, and the chip sets textContent,
       so it printed "Loading MG <em>Road</em>…" (live audit, 2026-09-13). */
    if (!stream) {      // a streamed area has the loader view, not the chip
      loadChip.start(`Loading ${resolve(name).area.name}…`);
      await new Promise(r => setTimeout(r, 30));
    }
    if (!wardSession.isCurrent(token)) return;
    const optional = async <T>(task: Promise<T>, fallback: T): Promise<T> => {
      try { return await task; }
      catch (error) {
        if (token.signal.aborted || (error instanceof DOMException && error.name === 'AbortError')) throw error;
        return fallback;
      }
    };
        /* ── STAGE ── everything that can throw, into a local bundle. No shared state,
       no DOM, no renderer is touched here; the per-ward caches are immutable
       artefacts keyed by ward and are the one exception. */
    let staged: StagedWard;
    try {
      /* Fetch the complete immutable ward bundle before changing shared state. A
         superseded request therefore cannot replace geometry, labels, or metrics
         part way through a newer ward selection. */
      const maskUrl = wardMaskPath(name);
      const [d, terrain, water, wardSurface, roads, labels, provenance, canopy, trees, pvRaw, maskRaw] = await Promise.all([
        cache[name]
          ? Promise.resolve(cache[name])
          : fetch(P.ward, { signal: token.signal }).then(async (r) => {
            if (!r.ok) throw new Error(`Ward data unavailable (${r.status}).`);
            return r.json() as Promise<M.WardData>;
          }),
        terrainCache[name] !== undefined
          ? Promise.resolve(terrainCache[name])
          : optional(fetch(P.terrain, { signal: token.signal })
            .then(async (r) => r.ok ? asTerrainField(await r.json()) : null), null),
        waterCache[name]
          ? Promise.resolve(waterCache[name])
          : optional(fetch(P.water, { signal: token.signal })
            .then(async (r) => r.ok ? await r.json() as M.WaterData : { polys: [] }), { polys: [] }),
        surfaceCache[name]
          ? Promise.resolve(surfaceCache[name])
          : loadAreaSurface(name, token.signal),
        roadsCache[name]
          ? Promise.resolve(roadsCache[name])
          : optional(fetch(P.roads, { signal: token.signal })
            .then(async (r) => r.ok ? await r.json() as M.RoadsData : { ways: [] }), { ways: [] }),
        /* An optional file the area does not declare (scope/paths.ts `declaresOptional`, QA M10) resolves to its absent value
           without a request; every area that declares nothing fetches all of them, as before. */
        labelCache[name]
          ? Promise.resolve(labelCache[name])
          : !declaresOptional(name, 'labels') ? Promise.resolve(EMPTY_LABELS)
          : optional(fetch(P.labels, { signal: token.signal })
            .then(async (r) => r.ok ? await r.json() : EMPTY_LABELS), EMPTY_LABELS),
        provCache[name] !== undefined
          ? Promise.resolve(provCache[name])
          : !declaresOptional(name, 'provenance') ? Promise.resolve(null)
          : optional(fetch(P.provenance, { signal: token.signal })
            .then(async (r) => r.ok ? await r.json() as { src: string[]; confidence: number[] } : null), null),
        canopyCache[name] !== undefined
          ? Promise.resolve(canopyCache[name])
          : optional(loadCanopyRaster(name, token.signal).then((c) => { canopyCache[name] = c; return c; }), null),
        treesStore[name] !== undefined
          ? Promise.resolve(treesStore[name] ?? null)
          : optional(fetch(P.trees, { signal: token.signal })
            .then(async (r) => (r.ok ? asTreesFile(await r.json()) : null)), null),
        pvCache[name] !== undefined
          ? Promise.resolve(pvCache[name] as unknown)
          : !declaresOptional(name, 'pv') ? Promise.resolve(null as unknown)
          : optional(fetch(P.pv, { signal: token.signal })
            .then(async (r) => (r.ok ? await r.json() as unknown : null)), null as unknown),
        /* NOT `optional`. An area that DECLARES a boundary and cannot load it must
           not fall back to its square: every statistic would then be the square's,
           printed under the ward's name. The load fails loudly instead. */
        maskUrl === null || maskCache[name] !== undefined
          ? Promise.resolve(null as unknown)
          : fetch(maskUrl, { signal: token.signal }).then(async (r) => {
            if (!r.ok) throw new Error(`Ward boundary unavailable (${r.status}).`);
            return await r.json() as unknown;
          }),
      ]);
      if (!wardSession.isCurrent(token)) return;
      cache[name] = d; terrainCache[name] = terrain; waterCache[name] = water;
      surfaceCache[name] = wardSurface; roadsCache[name] = roads; labelCache[name] = labels; provCache[name] = provenance;
      canopyCache[name] = canopy;
      if (maskCache[name] === undefined) {
        const mask = maskUrl === null ? null
          : asWardMask(maskRaw, { area: areaOf(name), sizeM: d.sizeM, n: requireGrid(d.sizeM).n, buildings: d.b.length });
        if (maskUrl !== null && mask === null) throw new Error(`${areaOf(name)}: the ward boundary does not match this ward's data.`);
        maskCache[name] = mask;
      }
      if (pvCache[name] === undefined) pvCache[name] = asPvFile(pvRaw, d.b.length, areaOf(name), maskCache[name] ?? null, splitKey(name).city);
      const { means, surface } = wardSurface;
      /* THE NEW WARD'S GRID, never `simN()`: that still names the ward on screen. */
      const n = requireGrid(d.sizeM).n;
      /* A STREAMED SHEET arrives with its raster and spatial index already built by the worker: this was the 0.4 s of
         main-thread work that followed the ward JSON (city-streaming P0). */
      const prep = stream ? preparedStore[name] : undefined;
      const base = prep ? prep.base : rasterWardBase(d, means, surface, canopy, water);
      /* Cooling surfaces are a property of the MEASURED vegetation, so they are
         computed from the ward's base layers and never move when a scenario does —
         planting trees in the model must not invent a park that is not there.
         Two more passes at the bracketing thresholds: three flood fills over 37k
         cells is a few milliseconds once per ward, and it buys the only honest way
         to show a figure this parameter-sensitive: as a range. */
      const cellM2 = (d.sizeM / n) * (d.sizeM / n);
      staged = {
        name, w: wardOf(name), d, terrain, water, roads, labels, trees,
        mask: maskCache[name] ?? null,
        base, spatial: prep ? prep.spatial : M.buildSpatial(d, base, roads),
        prepared: stream?.prepared ?? null, aoData: stream?.ao ?? null,
        cooling: findCoolingSurfaces(base.veg, n, cellM2),
        coolingLo: findCoolingSurfaces(base.veg, n, cellM2, VEG_BRACKET[0]),
        coolingHi: findCoolingSurfaces(base.veg, n, cellM2, VEG_BRACKET[1]),
      };
    } catch (error) {
      if (!wardSession.isCurrent(token)) return;
      failSwitch(token, name, error);
      return;
    }
    if (!wardSession.isCurrent(token)) return;

    /* ── COMMIT ── one synchronous block. If any of it throws (a renderer call,
       a projection), the previous ward's bundle is committed again, so the page
       is either wholly on the new ward or wholly on the old one. */
    const tCommit = performance.now();
    try {
      streamCommit = stream ?? null;
      commitWard(staged, stream?.rebuild === true);      // a rebuild is framed already: the rollback path's "no fly, nothing grows in again"
      if (STREAM_TOOLS && stream?.rebuild) streamTimings.rebuilds++;
    } catch (error) {
      const previous = committedBundle;
      if (previous && previous !== staged) {
        try { commitWard(previous, true); }
        catch (rollbackError) { console.warn(`Ward ${areaOf(previous.name)} could not be restored:`, rollbackError); }
        console.warn(`Ward switch to ${name} rolled back to ${previous.name}.`);
        void resetSim();
      }
      failSwitch(token, name, error);
      return;
    } finally {
      streamCommit = null;
    }
    /* A superseded load cannot reach here: nothing above awaited since the check. */
    const tCommitted = performance.now();
    wardSession.commit(token);
    stream?.afterCommit();
    void loadDcUrs(name); void loadHeatwave(name);
    void resetSim();
    fetchLive(name);
    if (!stream) schedulePrefetch(name);
    if (STREAM_TOOLS && stream) { streamTimings.stage.push(Math.round(tCommit - tStart)); streamTimings.commit.push(Math.round(tCommitted - tCommit)); streamTimings.after.push(Math.round(performance.now() - tCommitted)); }
    /* THE LOADER HOLDS UNTIL THE BUILDINGS ARE ON SCREEN AND THE WARD HAS ITS OWN
       FIGURES, not until the data lands. Between the commit and the first solve the
       readouts are blank (see `blankReadouts`), and the chip is what says why. A
       Bengaluru GLB installs after this point, and the chip used to vanish while
       the map still showed bare ground (audit, 2026-09-13). Capped at 8 s so a model
       or a solve that never arrives cannot pin it up; skipped if another load has
       since begun. */
    const buildingsShown = relief ? relief.buildingsReady() : Promise.resolve();
    void Promise.race([
      Promise.all([buildingsShown, fieldArrival]),
      new Promise<void>((settle) => window.setTimeout(settle, 8000)),
    ]).then(() => {
      if (!stream && wardSession.pendingWard === null && wardSession.committedWard === name) loadChip.done();
    });
  }

  /**
   * A SWITCH THAT DID NOT HAPPEN, SAID ONCE.
   *
   * The committed ward is re-projected whatever failed: a load refused before the
   * commit leaves the URL, crumb and Area select on the ward still on screen, and
   * one that rolled back has already re-projected it — this is idempotent. Without
   * it a 500 picked from the Area select left the select naming a ward that never
   * opened (audit M1).
   */
  function failSwitch(token: WardRequestToken, name: AreaKey, error: unknown): void {
    wardSession.fail(token);
    console.warn(`Ward ${name} could not load:`, error);
    if (!(STREAM_ON && streamControl !== null && sheetOf(name) !== null)) loadChip.fail(`${resolve(name).area.name} could not load.`);     // a streamed area's failure is the loader view's plate
    try { projectWard(); } catch (projectError) { console.warn('Ward projection failed:', projectError); }
  }

  /**
   * THE ONE PLACE A WARD BECOMES THE OPEN WARD. Synchronous, so nothing can paint
   * between its first write and its last.
   *
   * IT INVALIDATES BEFORE IT ASSIGNS. The running solve, its snapshot and the field
   * it drew all belong to the ward being left, so the generation moves first and
   * the figures are blanked; only then does `state.ward` change. Nothing can then
   * print one ward's mean under the other's name — on a same-grid pair (Baruipur ↔
   * Barrackpore, every Bengaluru pair) that used to last until the first solve:
   * 0.2–0.5 s, ~3 s on a slow CPU (audit I1).
   *
   * `restore` is the rollback: the ward being returned to was already framed, so
   * the camera is left alone and nothing grows in again.
   */
  function commitWard(b: StagedWard, restore: boolean): void {
    const { name, w, d } = b;
    /* 1 · invalidate */
    simGeneration++; latestSimRequest = null; latestSnapshot = null;
    wardEpoch++;
    fieldArrival = new Promise<void>((settle) => { fieldArrived = settle; });
    blankReadouts(areaOf(name));
    /* 2 · assign. The scope moves WITH the area. `state.climate` is what
       `currentParams` and `applyInterventions` read, so leaving it behind would run
       the new city's geometry through the old city's fallback temperature and
       park-cooling radius — cleanly, and with a plausible number out. */
    state.ward = name; state.climate = resolve(name).climate;
    wardMask = b.mask;
    currentWardSizeM = d.sizeM;
    projectWard();

    /* Rebuild the pick registry from the SAME rows the extrusions come from, and
       drop any selection: building #1759 in Ballygunge is a different building in
       Baruipur, so carrying the index across a ward switch would lie. */
    solarRelief.stopTour();
    select(null);
    closeStreetView();
    /* A malformed provenance block is a data defect the artefact test refuses; at runtime it must not take the ward down. */
    try { heightProv = parseHeightProvenance(d, d.b.length); } catch (e) { console.warn(e); heightProv = null; }
    try { buildingNames = parseBuildingNames(d, d.b.length); } catch (e) { console.warn(e); buildingNames = NO_NAMES; }
    if (HEIGHT_REVIEW) { try { heightCurrent = currentRecordsOf(parseCurrentInventory(currentHeightsJson), areaOf(name), d.b); } catch (e) { console.warn(e); heightCurrent = null; } }
    registry = buildRegistry(d.b);
    paintSolarWard();
    paintAir();
    const mc = maplibregl.MercatorCoordinate.fromLngLat([w.lon, w.lat], 0);
    /* The scale comes from ward-frame.ts, not from mc.meterInMercatorCoordinateUnits()
       alone: that number is MapLibre's sphere, and our data's metres are not its
       metres. Using it for both axes stretched north by 0.593 % — ~4 m at the rim,
       growing with |y|. Only the ALTITUDE term is still MapLibre's own, because
       building heights never pass through the ward frame. */
    const solarFile = pvCache[name];
    reliefWard = {
      solarUV: solarFile ? solarCoordinates(solarFile, pvScope(solarFile).rows) : undefined,
      wardId: w.id,
      wardData: d, roads: b.roads, water: b.water, terrain: b.terrain,
      mercatorOrigin: { x: mc.x, y: mc.y, z: mc.z ?? 0 },
      frame: wardMercatorScale(w.lat, w.frameLat),
      veg: b.trees,
      boundary: wardMask,
      prepared: b.prepared, aoData: b.aoData,
    };
    coreField.attach(w, d.sizeM, relief && map.getLayer(relief.layer.id) ? relief.layer.id : undefined, wardMask);
    relief?.setWard(reliefWard);
    /* The worker's arrays are on the GPU now (or on the way): holding them in the staged bundle would keep the CPU copy
       alive until the NEXT switch. A renderer that is not loaded yet keeps them until `ensureRelief` hands them over. */
    if (relief) { reliefWard.prepared = null; reliefWard.aoData = null; b.prepared = null; b.aoData = null; }
    /* `setWard` has just rebuilt the city mesh and the tree group, both of them
       new and therefore fully on. This was one line — the trees — for as long as
       the trees were the only layer with a switch; it is now every row of the
       tree, read back off the checkboxes. */
    syncLayersToRenderer();
    syncRendererVisibility();
    /* The exaggeration is stated wherever the optional ground relief is drawn. */
    const terrLab = el('terrLab');
    if (terrLab) terrLab.textContent = terrainLabel(b.terrain) || 'unavailable';

    /* Vegetation and albedo are MEASURED per cell, from Sentinel-2, and pinned to
       the same ward means the resilience score reads. loadWardSurface verified
       that pairing at the stage, so the map and the score cannot end up drawn from
       different vintages of the same measurement. */
    state.base = b.base;
    paintWardTools();
    /* Street names for this ward. Separate artefact, separate frame: these are
       lon/lat and go to MapLibre directly, so they never pass through our metre
       frame and act as a standing check on the geometry that does. */
    (map.getSource(LABEL_SOURCE) as maplibregl.GeoJSONSource | undefined)
      ?.setData(b.labels as never);
    state.spatial = b.spatial;
    cooling = b.cooling; coolingLo = b.coolingLo; coolingHi = b.coolingHi;
    state.live = composeLive(name); paintLive();

    setHTML('pname', w.name); setText('pzone', w.zone);
    setText('coord', formatLatLon(w.lat, w.lon, ' · ', 3));
    { const fit = titleFit(w.name.replace(/<[^>]+>/g, '')); const pn = el('pname'); if (pn) { if (fit) pn.dataset.fit = fit; else delete pn.dataset.fit; } }   // the title card's long-name rule (v2/title-fit.ts)
    /* THE WARD'S COUNT FIRST, the drawn count beside it: with a polygon, most of the
       buildings on screen are the neighbours' and are there as context. */
    setText('bcount', wardMask
      ? `${wardMask.inWardCount.toLocaleString()} buildings in ${wardMask.name} · ${d.count.toLocaleString()} drawn`
      : `${d.count.toLocaleString()} real buildings`);
    paintWardScope();
    /* `data-w` IS A BARE WARD ID in HeatMapStage.astro, so it is compared against
       the bare id and never against the key. Comparing it to `name` would match
       nothing at all: the strip would lose its highlight on the first switch and
       the page would look like it had failed to change ward.
       The header tabs used to be synced here too, from the same `activeId`. They
       were a third area switcher beside the scope switcher's Area select and this
       strip, and they are gone; the strip stays because it is the only control
       that puts the wards side by side — though see `refreshStats`, which fills
       `big-{id}` for the OPEN ward only, so the other tiles hold an em-dash until
       they have been visited. */
    const activeId = areaOf(name);
    document.querySelectorAll('#strip .ward').forEach(t => t.classList.toggle('on', (t as HTMLElement).dataset.w === activeId));

    if (restore) {
      /* A rollback: the ward being returned to was already framed, so no fly and nothing grows in. */
      growProgress = 1; syncReliefVisual();
    } else if (streamCommit) {
      /* A STREAMED AREA. The camera flies only when the person CHOSE the area (the picker, the Area select) or it is the first; a crossing
         by panning has the camera over it already. The buildings always RISE, on the loader's own timeline (design A: the grow uniform
         follows `streamRise` frame by frame, and is 1 under reduced motion), so an area never pops in. */
      if (streamCommit.first || streamCommit.fly) {
        orbit = false; clearTimeout(orbitResume);
        const dur = relief ? 1400 : 0;
        map.flyTo({ center: [w.lon, w.lat], zoom: 15.3, pitch: mode === 'iso' ? 0 : 60, bearing: mode === 'iso' ? 0 : -18, duration: dur });
        orbitResume = window.setTimeout(() => { if (!reduceMotion && mode === 'relief') { orbit = true; requestRuntimeFrame('orbit'); } }, dur + 600);
        /* THE FLY'S END ARMS THE CAMERA CROSSINGS (INT audit F2): MapLibre fires `moveend` when the fly lands AND when the person takes the map
           from it, so a pick interrupted over the old area can still be panned away from. A zero-length fly has already ended. */
        if (dur === 0) streamControl?.flyEnded(); else map.once('moveend', () => streamControl?.flyEnded());
      }
      growStart = 0;
      growProgress = reduceMotion || !streamRise ? 1 : 0;
      streamRising = !reduceMotion && streamRise !== null;
      syncReliefVisual();
      if (streamRising) requestRuntimeFrame('grow');
    } else {
      const dur = relief ? 1400 : 0;
      orbit = false; clearTimeout(orbitResume);
      map.flyTo({ center: [w.lon, w.lat], zoom: 15.3, pitch: mode === 'iso' ? 0 : 60, bearing: mode === 'iso' ? 0 : -18, duration: dur });
      orbitResume = window.setTimeout(() => { if (!reduceMotion && mode === 'relief') { orbit = true; requestRuntimeFrame('orbit'); } }, dur + 600);
      if (reduceMotion) { growProgress = 1; syncReliefVisual(); }
      else {
        growProgress = 0;
        growStart = performance.now() + dur * 0.45;
        syncReliefVisual();
        requestRuntimeFrame('grow', dur * 0.45);
      }
    }
    committedBundle = b;
    streamShown?.(name, d.count);
  }

  /**
   * THE FIGURES GO TO THE STAGE'S OWN "NOT YET" STATE at a commit: the em-dash
   * HeatMapStage.astro renders before any solve, and empty histogram bars. The
   * strip tile of the ward being opened goes with them, because it is the same
   * number in a second place. Tiles of OTHER wards are left alone — they are still
   * true under the current scenario (see `applyScenarioChange`).
   */
  function blankReadouts(openId: string): void {
    setHTML('lst', '—<span class="u">°C</span>');
    setText('uhi', '—');
    setText('area', '—');
    histo?.childNodes.forEach((bar) => { (bar as HTMLElement).style.height = '0%'; });
    setHTML(`big-${openId}`, meanTile('—'));
  }

  async function resetSim() {
    if (appDisposed || !state.base) return;
    await initSimHost();
    if (appDisposed || !simHost || !state.base) return;
    /* Re-read the sun before every reset, so the FIRST simulation of the session
       is already at the right elevation. `sunNow` starts at 0 purely as a "live
       mode is on" sentinel; without this the opening frame would run night
       physics at noon and then visibly flip when the stats tick corrected it. */
    refreshNowSun();
    const p = M.currentParams({ ...state, clock: scenarioClock() });
    const layers = M.applyInterventions(state.base, state.iv, state.spatial, state.climate.parkRadiusM);
    state.greenG = M.computeGreenG(layers);
    const request: WardSimRequest = {
      ward: state.ward,
      generation: ++simGeneration,
      grid: { n: simN(), cellMeters: cache[state.ward].sizeM / simN() },
      sizeM: cache[state.ward].sizeM,
      layers, params: p, settleSteps: RESET_BURST, thresholdC: 40,
    };
    latestSimRequest = request;
    let snapshot: HeatSimSnapshot;
    const tReset = performance.now();
    try {
      snapshot = await simHost.reset(request);
    } catch (error) {
      /* THE HOST ITSELF REJECTED — the one failure that may demote it. */
      if (latestSimRequest?.generation !== request.generation) return;
      if (demoteSimHost()) void resetSim();
      else console.warn('Heat simulation unavailable:', error);
      return;
    }
    if (STREAM_TOOLS) streamTimings.reset.push(Math.round(performance.now() - tReset));
    if (presentSnapshot(request, snapshot)) {
      lastSimulationAt = performance.now();
      requestRuntimeFrame('render');
    }
  }

  /**
   * DRAW A SNAPSHOT, OR DROP IT — NEVER DEMOTE FOR IT.
   *
   * A snapshot is drawn only if it is the latest request's, for the ward on screen,
   * on that ward's grid. Anything the drawing throws (`refreshStats`, `bridgeField`,
   * the core field, the relief upload) is the CONSUMER's fault: the frame is
   * dropped and logged, and the engine stays. These used to share a catch with the
   * host's own rejection, so one RangeError in a painter demoted the GPU to CPU
   * STATIC for the rest of the session (audit C2).
   */
  function presentSnapshot(request: WardSimRequest, snapshot: HeatSimSnapshot): boolean {
    if (appDisposed || latestSimRequest?.generation !== snapshot.generation) return false;
    if (request.ward !== state.ward || !isCurrentSnapshot(snapshot, request.generation, currentWardSizeM)) return false;
    try {
      latestSnapshot = snapshot;
      refreshStats(snapshot);
      bridgeField(snapshot.field);
    } catch (error) {
      console.warn('Heat field frame dropped:', error);
    }
    return true;
  }

  /* ── live ambient (Met Norway direct; production proxies via /api/ambient) ── */
  /** met.no's forecast reading per ward — the FALLBACK since 2026-10-07. */
  const liveCache: Record<string, M.Ambient> = {};
  /* ── observed "now": the airport METAR (founder decision 2, 2026-10-07) ──
     met.no's forecast said fair while Kolkata airport reported rain, and the page
     drew a 46.7 °C surface in it. "Now" is the nearest airport's report when it is
     fresh (src/lib/weather/observed.ts); met.no's reading is the fallback when it
     is stale or absent, and lends any figure a report is silent on. Reports are
     cached per CITY: every ward of a city reads the same airports. */
  const metarCache: Record<string, { fetchedMs: number; reports: Metar[] }> = {};
  /** The observation behind `state.live`, or null when met.no is in charge. */
  let observed: ObservedNow | null = null;
  /** Re-read the airport this often. Reports are half-hourly; the CDN holds 10 min. */
  const METAR_POLL_MS = 10 * 60_000;

  function composeLive(name: AreaKey): M.Ambient | null {
    const metno = liveCache[name] ?? null;
    const w = wardOf(name), city = splitKey(name).city;
    const cached = metarCache[city];
    const byStation: Record<string, Metar[]> = {};
    for (const m of cached?.reports ?? []) (byStation[m.station] ??= []).push(m);
    const ranked = rankStations(city, w.lat, w.lon);
    /* The night-air table's offset for this month is CARRIED on the observation, never
       subtracted here: composition happens on load and every 10 minutes, but what is night is
       decided by the sun at the moment the model runs. currentParams subtracts it in the "Now"
       night branch only (nightAirAppliedK), so scenarios and the dawn/dusk flip are right. */
    const nowMs = now();
    observed = cached
      ? observedNow(byStation, ranked, nowMs,
        { cloudPct: metno?.cloud ?? null, rh: metno?.rh ?? null, windMs: metno?.wind ?? null },
        (icao) => nightAirMonthOffsetK(icao, nowMs))
      : null;
    /* A stale airport hands "now" to met.no WITH the rain's memory: the surface keeps
       drying from where it was rather than snapping back to the dry model. */
    return observed?.ambient ?? fallbackAmbient(metno, byStation, ranked, now());
  }

  async function fetchMetar(name: AreaKey, force: boolean): Promise<void> {
    const city = splitKey(name).city;
    const stations = METAR_STATIONS[city];
    if (!stations?.length) return;
    const c = metarCache[city];
    if (!force && c && now() - c.fetchedMs < METAR_POLL_MS) return;
    const ids = stations.map((s) => s.icao).sort().join(',');
    const r = await fetch(`/api/metar?ids=${ids}`);
    if (!r.ok) throw new Error('metar ' + r.status);
    /* The report's AGE is judged on this clock too. Recorded, not applied: two
       responses racing to set one clock is nondeterminism (fetchLive decides). */
    metarServedMs = servedAt(r);
    const body = await r.json() as { fetchedAt?: unknown; reports?: unknown };
    const ref = typeof body.fetchedAt === 'string' ? Date.parse(body.fetchedAt) : NaN;
    if (!Number.isFinite(ref) || !Array.isArray(body.reports)) throw new Error('metar: unexpected body');
    const reports: Metar[] = [];
    for (const x of body.reports as unknown[]) {
      const raw = (x as { raw?: unknown } | null)?.raw;
      const m = typeof raw === 'string' ? parseMetar(raw, ref) : null;
      if (m) reports.push(m);
    }
    metarCache[city] = { fetchedMs: now(), reports };
  }
  /* ── live-reading freshness dial ──
     met.no publishes hourly, so a reading is at worst an hour behind reality by
     construction: FRESH covers that. Past two hours the sim is running on
     weather that has had time to change, and past six it is a different day's
     shape — the ring goes red and says so rather than pulsing green forever. */
  const AGE_FRESH_MIN = 90, AGE_STALE_MIN = 360;

  /* THE CITY'S ZONE, FROM THE SCOPE — not a constant here.
     This line used to read `const WARD_TZ = 'Asia/Kolkata'` under a comment
     arguing that a fixed +5:30 offset "is the first thing that breaks when a
     European or East Asian ward is added". The argument was right and the fix was
     half-done: a hardcoded ZONE breaks one city sooner than a hardcoded offset
     does, and it breaks quietly — Dubai would have shown Kolkata's hour, weekday
     and meridiem under a tooltip claiming the live reading was valid at an IST
     time, with nothing anywhere to disagree with it.
     `SCOPE`, not `resolve(state.ward)`: the zone is a CITY fact and the tab strip
     never leaves the city, so re-reading it per switch would only add a second
     place for it to be wrong. */
  const WARD_TZ = SCOPE.city.tz;
  /* THE SCENARIO'S MOMENT, in the ward's own zone. The fallback air temperature is a
     month × hour climatology now, so the physics has to be told when it is modelling.
     "Now" (sunNow non-null) uses the real local hour; the two canonical views use the
     hours their chips print — 13:00 peak, 22:00 retained — in the current month.
     The hour rule is the shared `representativeSolarHour` (sun-lighting.ts), never a second copy. */
  function scenarioClock(): M.ScenarioClock {
    const local = wardMonthHour(now(), WARD_TZ);
    /* CLOCK hour here, not solar: the IMD normals are clock-based. The sun is placed
       from `wardSolarHour()` through the same rule, which is why the argument name
       reads "solar" — ~20 min apart, never printed, and replaced by any live reading. */
    return { month: local.month, hour: representativeSolarHour(state.sunNow, local.hour, state.phase) };
  }
  const wardClock = new Intl.DateTimeFormat('en-GB', {
    timeZone: WARD_TZ, hour: '2-digit', minute: '2-digit', hour12: false,
  });
  /* TWELVE-HOUR FOR THE DIAL, TWENTY-FOUR EVERYWHERE ELSE.
     The face carries a stacked AM/PM pair, which only means anything against a
     12-hour reading — and for a heat instrument "is it the middle of the night
     there" is the most load-bearing fact about a temperature, which 24-hour
     buries in a leading digit. `wardClock` stays 24-hour because the tooltip and
     the validity hour are records, not glanceable state.
     `hourCycle: 'h12'` and not `hour12: true`: the latter emits "24" for
     midnight under some ICU builds, which would render a 24:07 clock face. */
  const wardFaceFmt = new Intl.DateTimeFormat('en-US', {
    timeZone: WARD_TZ, hour: 'numeric', minute: '2-digit', hourCycle: 'h12',
  });
  /* Digits only. A 12-hour format emits "1:39 PM", and the stacked pair beside
     the digits already says PM — printing it twice is the one thing the stacked
     indicator exists to avoid. formatToParts drops the dayPeriod without
     string-slicing a locale-dependent suffix. */
  const wardFace = (d: Date) => wardFaceFmt.formatToParts(d)
    .filter(p => p.type === 'hour' || p.type === 'minute' || p.type === 'literal')
    .map(p => p.value).join('').trim();
  /* CLOCK FORMAT IS THE READER'S, AND IT PERSISTS.
     Twelve-hour is the default because the stacked meridiem is what makes the
     face glanceable, but half the world reads 24-hour and a scientist reading a
     thermal instrument may well prefer it. localStorage rather than session:
     this is a preference about the person, not about the visit, and having to
     re-set it every time would make the toggle feel broken. Both accesses are
     guarded — storage throws outright in some privacy modes, and a clock is not
     worth taking the page down for. */
  const H12_KEY = 'delta:heat-clock-h12';
  let hour12 = true;
  try { hour12 = localStorage.getItem(H12_KEY) !== '0'; } catch { /* default stands */ }

  /* The ward's weekday, three letters, uppercased at the call site rather than
     by CSS so screen readers get the real word and not a styled abbreviation. */
  const wardDay = new Intl.DateTimeFormat('en-US', { timeZone: WARD_TZ, weekday: 'short' });
  const wardHour24 = new Intl.DateTimeFormat('en-GB', {
    timeZone: WARD_TZ, hour: '2-digit', hourCycle: 'h23',
  });

  /* CLOCK SKEW, MEASURED FROM THE SAME REQUEST.
     The reading's age is (now - validAt), and `now` comes from the visitor's
     machine — so a device with a wrong clock reports a wrong age and gets the
     wrong freshness colour. Rather than add a time API (a second network
     dependency, its own failure mode, to learn something the browser already
     believes), take it from the `Date` header met.no already sends with the
     forecast. Same request, no extra byte, and it is the authority on when the
     reading was served. */
  let clockSkewMs = 0;
  const now = () => Date.now() + clockSkewMs;
  /** `Date + Age` from one of our own functions: "now" at the edge, or NaN. */
  function servedAt(r: Response): number {
    const dateHdr = Date.parse(r.headers.get('date') ?? '');
    const ageSec = Number(r.headers.get('age')) || 0;
    return dateHdr + ageSec * 1000;
  }
  /** Adopt a server instant as the page clock. Ignored under 2 min. */
  function adoptServerClock(served: number): void {
    if (!Number.isFinite(served)) return;
    const skew = served - Date.now();
    clockSkewMs = Math.abs(skew) > 120_000 ? skew : 0;
  }
  /** The last /api/metar response's server instant, used only when met.no has none. */
  let metarServedMs = NaN;

  function ageMinutes(iso: string | undefined): number | null {
    if (!iso) return null;
    const t = Date.parse(iso);
    return Number.isFinite(t) ? Math.max(0, (now() - t) / 60000) : null;
  }

  /**
   * THE WARD'S OWN CONTROLS, REVEALED BY THE WARD.
   *
   * These used to hang off `state.live` inside `paintClock`, under a comment
   * saying both are "meaningless until a ward has actually loaded" — which is
   * true, and is not the condition that was written. A ward loads from its own
   * artefacts; the live reading is a separate fetch to met.no that supplies the
   * boundary conditions and nothing else. So met.no being down, rate-limiting, or
   * answering through a proxy that 500s took away two features that never
   * depended on it: the canopy the ward already shipped, and ground-truth
   * photography already downloaded. The map drew the trees; the control that
   * toggles them was hidden.
   *
   * `state.base` IS the ward: it is assigned once the ward's rasters resolve, and
   * a refused or failed load leaves it null, which is exactly when these should
   * stay hidden. The Mapillary token stays ANDed in for street view, so the
   * feature still disappears cleanly when it has tree-shaken out of the build.
   */
  /**
   * SAY WHAT THE WARD FIGURES ARE TAKEN OVER, and credit the boundary.
   *
   * With a polygon the readouts are the polygon's (refreshStats), the map shows the
   * square, and nothing else on screen would tell a reader which of the two a
   * number describes. The boundary is CC BY-SA, so wherever it is drawn its
   * attribution is ON SCREEN too — written from the artefact, never typed here —
   * in three places, because each of the others is hidden somewhere:
   *   · the scope line under the mean (#wardScope), in the readout panel, which is
   *     on screen at every width — the one place a phone shows it;
   *   · the map's attribution control, bottom-right (desktop; phones hide it);
   *   · the legend's credit line (#attrWard; below the fold on desktop, hidden on
   *     phones — it was the ONLY credit until the pre-ship audit, 2026-10-03).
   */
  function paintWardScope(): void {
    const scope = el('wardScope'), credit = el('attrWard');
    if (scope) {
      scope.hidden = wardMask === null;
      scope.innerHTML = wardMask
        ? `Inside ${wardMask.name} (${(wardMask.areaM2 / 1e6).toFixed(2)} km²) · the faint ground around it is context`
          + ` · <span class="ward-credit">boundary © DataMeet, <a href="${wardMask.licenceUri}" target="_blank" rel="noopener noreferrer">CC BY-SA 2.5 IN</a></span>`
        : '';
    }
    if (credit) {
      credit.hidden = wardMask === null;
      credit.textContent = wardMask ? `Ward boundary © DataMeet (${wardMask.licence}) · ` : '';
    }
    /* The CITY's own required credit (3D BAG: bottom-right of a browsable map) first, then the ward boundary's. Null for
       Kolkata and Bengaluru, so their control is exactly what it was. */
    setMapCredit(joinMapCredits(CITY_MAP_CREDIT[SCOPE.city.id], wardMask
      ? `Ward boundary © DataMeet, <a href="${wardMask.licenceUri}" target="_blank" rel="noopener noreferrer">CC BY-SA 2.5 IN</a>`
      : null));
  }

  function paintWardTools(): void {
    const ready = state.base !== null;
    const vegw = el('vegw');
    if (vegw) vegw.hidden = !ready;
    const svw = el('svw');
    if (svw) svw.hidden = !(ready && MLY_TOKEN);
  }

  function paintClock() {
    /* The shell is a <div> since the tile split into two buttons; casting it to
       HTMLButtonElement compiled fine and would have been a lie the day someone
       reached for .disabled on it. */
    const btn = el('clockw');
    if (!btn) return;
    const L = state.live;
    btn.hidden = !L;
    if (!L) return;

    const mins = ageMinutes(L.validAt);
    const bar = el('clockBar');

    /* THE BIG DIGITS ARE THE WARD'S CLOCK, NOT THE READING'S HOUR.
       They used to be the reading's validity hour, which was arithmetically
       right and read as a broken clock: it showed 00:30 while Kolkata said
       01:29, because a 19:00Z reading IS 00:30 IST. Nobody reads a large time
       as "the hour of the observation" — they read it as "the time". So the
       clock says the time, and the reading's age qualifies it underneath. */
    const at = new Date(now());
    /* One switch, two formatters already built — the 24-hour one is `wardClock`,
       which the tooltip has always used, so no third Intl instance is created. */
    setText('clockTime', hour12 ? wardFace(at) : wardClock.format(at));
    btn.dataset.h12 = String(hour12);
    /* Uppercased here, not by CSS: text-transform styles the glyphs but leaves
       the accessible name as "Mon", and this string also lands in the title. */
    const dayLabel = wardDay.format(at).toUpperCase();
    setText('clockDay', dayLabel);
    /* Meridiem from an explicit h23 read rather than parsing the 12-hour string
       — no locale surprises, and midnight is 00 rather than 12 or 24. */
    const pm = Number(wardHour24.format(at)) >= 12;
    el('clockAm')?.classList.toggle('on', !pm);
    el('clockPm')?.classList.toggle('on', pm);
    const face = el('clockFace');
    /* aria-pressed on the FACE, not the tile: the button is "24-hour clock",
       pressed when 24-hour is showing. The label names the destination so a
       screen-reader user is told what activating it will do, not what it is. */
    face?.setAttribute('aria-pressed', String(!hour12));
    face?.setAttribute('aria-label', hour12
      ? `${Unit()} clock, ${dayLabel} ${wardFace(at)} ${pm ? 'PM' : 'AM'}. Switch to 24-hour.`
      : `${Unit()} clock, ${dayLabel} ${wardClock.format(at)}, 24-hour. Switch to 12-hour.`);

    if (mins === null) {
      /* Unknown age must not render as fresh: empty bar, nothing claimed. */
      btn.dataset.age = 'unknown';
      setText('clockAgeLab', 'age —');
      el('clockAge')?.setAttribute('aria-label',
        'Live reading age unknown. Activate to fetch current conditions.');
      bar?.setAttribute('style', 'transform:scaleX(0)');
      btn.title = `${Unit()} clock (${WARD_TZ}) — ${dayLabel} ${wardClock.format(at)}. Live reading age unknown. Activate to re-read.`;
      return;
    }

    /* The bar empties as the reading ages: full at zero, gone at stale. */
    bar?.setAttribute('style', `transform:scaleX(${Math.max(0, 1 - mins / AGE_STALE_MIN).toFixed(3)})`);
    btn.dataset.age = mins <= AGE_FRESH_MIN ? 'fresh'
      : mins <= AGE_STALE_MIN ? 'aging' : 'stale';

    const label = mins < 60 ? `${Math.round(mins)}m` : `${Math.floor(mins / 60)}h`;
    setText('clockAgeLab', `read ${label} ago`);
    /* The visible text is "read 11m ago", which states a fact and not an
       action. The button needs to say what activating it DOES. */
    el('clockAge')?.setAttribute('aria-label',
      `Live reading is ${label} old. Activate to fetch current conditions.`);
    const validLocal = wardClock.format(new Date(Date.parse(L.validAt!)));
    /* The DAY is in the name because the digits are the ward's, not the
       reader's: at 18:30 in London this face says 12:00 AM, and only the
       weekday reveals that Kolkata is already on the next day. */
    btn.title = `${Unit()} clock (${WARD_TZ}) — ${dayLabel} ${wardClock.format(at)}. `
      + `The live reading driving this simulation `
      + `is valid for ${validLocal} and is ${label} old. `
      + 'The map itself shows a modelled phase, not a time of day. Activate to re-read.';
  }

  /** "11:30 IST" — the ward's own clock and zone abbreviation. */
  const wardHm = new Intl.DateTimeFormat('en-GB', { timeZone: WARD_TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZoneName: 'short' });
  const istLike = (iso: string) => wardHm.format(new Date(Date.parse(iso))).replace('GMT+5:30', 'IST');

  function paintWeatherLine(L: M.Ambient | null): void {
    /* OBOS v2 (spec C9): the observation this line paints, and its station's reports,
       for the v2 Weather screen. Additive: nothing listens in v1. */
    const wxCity = splitKey(state.ward).city;
    document.dispatchEvent(new CustomEvent('obos:observed', { detail: { observed, reports: observed
      ? (metarCache[wxCity]?.reports ?? []).filter((m) => m.station === observed!.station.icao).sort((a, b) => Date.parse(a.time) - Date.parse(b.time))
      : [] } }));
    const line = el('wxLine');
    setText('liveSrc', observed ? `Air now · ${observed.station.name} (${Math.round(observed.km)} km)`
      : L ? 'Air now · Met Norway forecast' : 'Air now · no reading');
    if (!line) return;
    if (!L) { line.hidden = true; line.textContent = ''; return; }
    line.hidden = false;
    const esc = (t: string) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
    if (observed) {
      const wx = describeWeather(observed);
      const parts = [
        `${esc(wx.text)} at ${esc(observed.station.name)} (<b>${Math.round(observed.km)} km</b>)`
          + ` at <b>${esc(istLike(observed.latest.time))}</b>`,
      ];
      if (wx.effect) parts.push(esc(wx.effect));
      /* Short on purpose: the rail must keep the legend above its fold at 1280x720
         (solar-pane.spec). Every clause is still here: what, where, how far, when,
         what the model does, and that the ward is not the airport. */
      /* Said only while the model really is running on the lowered air (Now, after dark). */
      /* `phase` too: before the first refreshNowSun() `sunNow` is still the 0 sentinel. */
      const adjK = state.phase === 'night' ? M.nightAirAppliedK(state) : 0;
      if (adjK > 0) parts.push(`Map uses air ${adjK.toFixed(1)} °C below the airport at night (calibration)`);
      parts.push(`may differ over ${esc(placeWords(splitKey(state.ward).city, resolve(state.ward).area.name).over)}`);
      /* The pictograph is an image with a name, not decoration: screen readers get
         "Rain", sighted readers the glyph, and the sentence never depends on it. */
      line.innerHTML = `<i class="wx-ico" role="img" aria-label="${esc(wx.iconLabel)}" title="${esc(wx.iconLabel)}">${wx.icon}</i>`
        + parts.join(' · ');
      return;
    }
    /* No usable airport report: say so, and say what is standing in for it. */
    const why = METAR_STATIONS[splitKey(state.ward).city]?.length
      ? 'no airport report in 90 min' : 'no airport report for this city';
    const drying = (L.observed?.wet ?? 0) > 0 ? ' · surfaces drying after rain' : '';
    line.innerHTML = `Met Norway forecast${L.validAt ? ` (<b>${esc(istLike(L.validAt))}</b>)` : ''} · ${why}${drying}`;
  }

  function paintLive() {
    const L = state.live;
    /* A METAR carries whole degrees; printing "31.0" would claim a tenth it does not have. */
    const dp = observed ? 0 : 1;
    /* `(-0.4).toFixed(0)` is "-0": round first, then read a zero as zero (an Amsterdam winter reaches it). */
    const shown = (x: number): string => fixed(x, dp);
    setText('liveT', L ? shown(L.tAir) : '—'); setText('liveFeel', L ? shown(L.feels) : '—');
    paintWeatherLine(L);
    setText('liveRH', L ? String(Math.round(L.rh)) : '—'); setText('liveWind', L ? L.wind.toFixed(1) : '—');
    /* The dot claims "live"; it may only do so while the reading still is.

       AN UNKNOWN AGE IS NOT A FRESH ONE, and this line used to say it was:
       `mins === null || mins <= AGE_STALE_MIN` lit the dot when `ageMinutes`
       could not date the reading at all. `paintClock` had already settled the
       question thirty lines above — grey tile, "age —", bar emptied, under the
       comment "Unknown age must not render as fresh: empty bar, nothing
       claimed" — so the one element whose whole job is the word LIVE was the
       one element exempt from the rule the rest of the tile follows. On screen
       that read as a grey tile saying "age —" beside a pulsing green light.

       `validAt` is `ts.time` copied verbatim out of the upstream body and is
       optional in our own type, so a reshaped or truncated met.no response
       reaches here as a COMPLETE reading whose age is unknowable. That is the
       moment the page most needs to stop claiming currency, and it was the
       moment it started. */
    const mins = ageMinutes(L?.validAt);
    el('livedot')?.classList.toggle('on', !!L && mins !== null && mins <= AGE_STALE_MIN);
    paintClock();
  }

  const onClock = async () => {
    const btn = el('clockAge') as HTMLButtonElement | null;
    if (!btn || btn.disabled) return;
    btn.disabled = true;
    try { await fetchLive(state.ward, true); } finally { btn.disabled = false; paintClock(); }
  };
  const onFormat = () => {
    hour12 = !hour12;
    try { localStorage.setItem(H12_KEY, hour12 ? '1' : '0'); } catch { /* preference is transient */ }
    paintClock();
  };
  el('clockAge')?.addEventListener('click', onClock);
  cleanup.push(() => el('clockAge')?.removeEventListener('click', onClock));
  el('clockFace')?.addEventListener('click', onFormat);
  cleanup.push(() => el('clockFace')?.removeEventListener('click', onFormat));
  /* Age advances with the wall clock, not with any event, so it needs its own
     slow tick. One minute is far below the resolution of the thing being shown
     and costs nothing next to the sim. */
  const clockTick = window.setInterval(() => { paintClock(); refreshAir(); }, 60_000);
  cleanup.push(() => clearInterval(clockTick));
  /* `force` bypasses the session cache. Without it this fetched once per ward
     per session and never again: a tab left open overnight kept a pulsing green
     "live" dot over yesterday evening's weather, while that same reading went on
     setting the simulation's boundary conditions. The freshness dial exposes the
     age; this is how a reader acts on it. */
  /** Set by a successful met.no fetch in this round; read by fetchLive. */
  let metnoAnswered = false;
  async function fetchMetno(name: AreaKey, force = false) {
    const w = wardOf(name);
    try {
      if (force || !liveCache[name]) {
        /* Through our own function, never api.met.no directly: their terms require
           an identifying User-Agent, which a browser fetch cannot set. See api/live.js. */
        const r = await fetch(`/api/live?lat=${w.lat}&lon=${w.lon}`);
        if (!r.ok) throw new Error('met.no ' + r.status);
        /* Trust the server's clock over the visitor's for the AGE arithmetic.
           Measured before the body is read so transfer time is not counted as
           skew; a wrong device clock would otherwise silently mis-colour the
           freshness bar. Ignored unless it is large enough to matter.

           `Age` IS NOT OPTIONAL HERE. Since the reading comes through our own
           function (api/live.js) it is CDN-cached for s-maxage=600, and on a hit
           the stored `Date` is whenever the ORIGIN generated it — up to ten
           minutes old — while `Age` carries how long it has sat there. Reading
           `Date` alone would charge that cache age to the visitor's clock and
           mis-colour the very freshness bar this arithmetic exists to keep
           honest. `Date + Age` reconstructs "now" at the edge. Same-origin, so
           the header is readable without a CORS expose list. */
        adoptServerClock(servedAt(r));
        metnoAnswered = true;
        /* PARSED, NOT DESTRUCTURED. This used to read the three numbers straight
           off the body; all three are optional in met.no's schema, so a whole-but-
           short response arrived as a complete reading holding `undefined` — which
           made the heat field NaN and threw out of `paintLive`, costing the whole
           ward. `asAmbient` refuses such a body, and a refusal lands on the same
           path as an outage: `state.live` stays null, the dial says unknown rather
           than fresh, and the ward's own controls stay up.

           It also carries `validAt` — met.no's `timeseries[0].time`, the hour the
           reading is VALID FOR rather than the moment we fetched it. Those differ
           by up to an hour and only the first is a property of the data. */
        const reading = M.asAmbient(await r.json());
        if (!reading) throw new Error('met.no returned a reading with no usable numbers');
        liveCache[name] = reading;
      }
    } catch (e) { console.warn('live ambient unavailable, using fallback:', (e as Error).message); }
  }

  /**
   * Both sources, independently: the airport's observation and met.no's forecast.
   * Either may fail without costing the other, and "now" is composed from
   * whatever arrived (composeLive) — the observation when it is fresh.
   */
  async function fetchLive(name: AreaKey, force = false) {
    metnoAnswered = false; metarServedMs = NaN;
    await Promise.all([
      fetchMetno(name, force),
      fetchMetar(name, force).catch((e: unknown) => {
        console.warn('airport observation unavailable, using met.no:', (e as Error).message);
      }),
    ]);
    /* ONE CLOCK, CHOSEN, NOT RACED. met.no's Date stays the authority whenever it
       answered — exactly as before /api/metar existed; the airport function's Date
       stands in only when met.no did not. Both are our own servers, so in production
       they agree; letting the later response win made the page's clock depend on
       which landed second (seen: a stubbed April night overwritten by today). */
    if (!metnoAnswered) adoptServerClock(metarServedMs);
    if (appDisposed || state.ward !== name) return;
    const next = composeLive(name);
    if (!next) return;
    state.live = next; paintLive(); resetSim();
  }
  /* The airport reports every 30 minutes and wet surfaces change by the minute;
     re-read it on a slow tick (CDN-cached, so this is not an upstream call per
     visitor) and re-compose, which also advances the wetness. Hidden tabs skip. */
  const metarTick = window.setInterval(() => {
    if (!document.hidden && !appDisposed) void fetchLive(state.ward, true);
  }, METAR_POLL_MS);
  cleanup.push(() => clearInterval(metarTick));

  /* ── readouts ── */
  const lstColor = (t: number) => t >= 40 ? 'var(--red)' : t >= 37 ? 'var(--orange)' : t >= 33 ? 'var(--bronze)' : 'var(--cyan)';

  /**
   * Show how much to trust the number on screen. Night is calibrated against
   * ECOSTRESS for the city-wide level only (ward-to-ward detail is not validated;
   * accuracy.ts NIGHT_AIR_OFFSET_LOO_RMSE_K); daytime is only indicative, because noon
   * surface temperature depends on local insolation, cloud timing and soil
   * moisture that 50 km reanalysis forcing cannot resolve. Presenting the
   * daytime figure as decision-grade would be the real inaccuracy, so it is
   * labelled indicative and carries its measured band.
   */
  function applyConfidence() {
    /* THE ERROR BAR MOVES WITH THE SUN, because the measurement does.
       In "now" mode the reader can land on an hour no published figure covers:
       sunrise to mid-morning scored 7.54 K out-of-sample against a 4.5 K daytime
       band, since a steady-state solution cannot represent a surface that is
       shedding stored heat while the sun is already loading it. Reporting ±4.5
       there would be the one dishonest thing this page does. */
    const live = state.sunNow != null;
    const transition = live && isTransitionHour(wardSolarHour());
    /* Phase label: the clock made its absence a contradiction — a reader saw
       03:00 beside 39.4 °C and had no way to know that was the 13:00 scenario. */
    /* A scenario forcing must name itself. Without this the reader sees 39 °C
       under "modelled at 13:00" with nothing saying the air was replaced — the
       same contradiction the clock work fixed for Now. */
    setText('lstPhase', live ? 'modelled now'
      : state.heatTairC != null ? 'modelled at 13:00 · 1-in-100 heat'
      : state.phase === 'night' ? 'modelled at 22:00' : 'modelled at 13:00');
    /* THE CITY'S TIER COMES BEFORE THE WEATHER. Every figure below was measured over
       Kolkata; a geometry-tier city has none of its own, so it gets one honest line
       and no band, in any weather (scope/accuracy-claim.ts). Read from the CURRENT
       ward, not the boot scope: the ward can change in place. */
    const claim = heatAccuracyClaim(resolve(state.ward).tier, resolve(state.ward).city.id);
    paintPatternNote(claim);
    if (claim.kind === 'none') {
      /* The seasonal line is Kolkata's and stays off. The one note a non-validated city may carry
         is its own measured finding (accuracy-claim.ts CITY_CAVEATS), shown where the season line goes. */
      const seasonOff = el('seasonNote');
      if (seasonOff) {
        seasonOff.textContent = claim.caveat ?? '';
        (seasonOff as HTMLElement).hidden = claim.caveat == null;
        (seasonOff as HTMLElement).removeAttribute('title');
      }
      const noneTag = el('conf');
      if (noneTag) {
        noneTag.textContent = claim.line;
        noneTag.className = 'conf indicative';
        (noneTag as HTMLElement).title = claim.detail;
      }
      const noneLst = el('lst');
      if (noneLst) (noneLst as HTMLElement).title = claim.detail;
      return;
    }
    /* From here the claim is `band`, and only here are its figures in reach. */
    const F = claim.figures;
    /* THE SEASON CAN BREAK THE BAND (accuracy.ts SEASONAL_CAVEATS). Read in the
       ward's own calendar month, because every view — Now, 13:00, 22:00 and the
       1-in-100 heatwave — forces the physics with the current month. */
    const season = F.season(areaOf(state.ward), wardMonthHour(now(), WARD_TZ).month, state.phase, transition);
    const seasonEl = el('seasonNote');
    if (seasonEl) {
      seasonEl.textContent = season ? season.line : '';
      (seasonEl as HTMLElement).hidden = !season;
      if (season) (seasonEl as HTMLElement).title = season.detail;
    }
    const seasonChip = season ? season.chip : '';
    const seasonTip = season ? season.tip : '';
    const tag = el('conf');
    if (tag) {
      /* innerHTML, not textContent, so the FIGURES can be mono inside sans prose
         — the card's type rule (labels sans, data mono) applied to a string that
         is both. Safe by construction: every interpolated value is a number put
         through toFixed, never user or network text.
         Sentence case because .conf no longer uppercases in CSS. The chip's words live
         with the figures (scope/accuracy-claim.ts), reachable only on a `band` claim. */
      /* WET SURFACES ARE OUTSIDE EVERY PUBLISHED FIGURE. Each validation scene is a
         clear-sky satellite pass (Landsat, ECOSTRESS); not one was taken in rain, so
         no band describes a rain-relaxed field. Said on the chip, before the band. */
      /* ...AND SO IS STATION CLOUD. The band was measured with model cloud through
         the calibrated 1 − 0.6·C; an airport's oktas through Kasten & Czeplak is not
         that physics, so no band may be printed over it either. One predicate
         (M.outsideValidation) decides both, here and beside the number. */
      const outside = live ? M.outsideValidation(state.live, state.phase === 'peak') : null;
      if (outside) {
        tag.innerHTML = `Outside checked range · ${outside === 'wet' ? 'wet surfaces' : 'station cloud'}${seasonChip}`;
        tag.className = 'conf indicative';
        (tag as HTMLElement).title = outside === 'wet'
          ? `Rain at the airport is being applied to this ${unitWord()}: surfaces relax towards the `
            + `air temperature while it rains (e-folding ${M.TAU_WET_MIN} min) and re-warm after it stops `
            + `(${M.TAU_DRY_MIN} min). Every published accuracy figure was measured on clear-sky satellite passes, `
            + `so none of them covers a wet ${unitWord()}.`
          : 'The airport\'s observed cloud cuts the sun here through Kasten & Czeplak (1980). Every published '
            + 'accuracy figure was measured with model cloud through the calibrated 1 − 0.6·C, so none of them '
            + 'covers this reading. The 13:00 and 22:00 views keep the calibrated physics and their bands.';
        const lstWet = el('lst');
        if (lstWet) (lstWet as HTMLElement).title = (tag as HTMLElement).title;
        return;
      }
      const chip = F.chip(state.phase, transition, seasonChip);
      tag.innerHTML = chip.html;
      tag.className = `conf ${chip.confidence}${season ? ' seasonal' : ''}`;
      (tag as HTMLElement).title = F.tooltip(state.phase, transition, seasonTip);
      if (transition) {
        /* The sunrise window has no readout tooltip of its own, and returning here used to
           leave whatever an earlier tick set on #lst — another city's "not yet checked"
           line, after an in-place switch — standing under a chip that says otherwise. */
        const lstTransition = el('lst');
        if (lstTransition) lstTransition.removeAttribute('title');
        return;
      }
    }
    const lstEl = el('lst');
    if (lstEl) (lstEl as HTMLElement).title = F.tooltip(state.phase, false, seasonTip);
  }
  /* The legend states the limit of what its own colours mean. Written from the
     measured constant so it cannot drift from the number in accuracy.ts — the
     same reason unmeasuredNote() stopped being a hardcoded string.
     The r is Kolkata's (SPATIAL, ECOSTRESS over three wards): a city with no
     accuracy claim keeps the words and loses the figure. */
  function paintPatternNote(claim: ReturnType<typeof heatAccuracyClaim>) {
    const pn = el('patternNote');
    // Deliberately ONE line. The legend sits directly above the ward strip with
    // ~27 px of slack; a two-line note pushed the OpenStreetMap attribution
    // underneath the strip, and that line is a licence obligation, not decoration.
    // The full sentence — and n — is on the tooltip and in SPATIAL.note.
    if (!pn) return;
    if (claim.kind === 'band') {
      pn.textContent = claim.figures.pattern.text;
      pn.setAttribute('title', claim.figures.pattern.title);
    } else {
      pn.textContent = 'Block pattern illustrative';
      pn.setAttribute('title', claim.detail);
    }
  }
  paintPatternNote(heatAccuracyClaim(resolve(state.ward).tier, resolve(state.ward).city.id));
  /* Push the bounds to every consumer AND to the legend, so the printed numbers
     can never disagree with the colours above them. */
  function syncRamp(p: SimParams) {
    ramp = M.rampBounds(p, state.climate.rampHotFloorC);
    /* The legend WORDS follow the same top-of-ramp the numbers print, so they cannot
       disagree: below RAMP_WORDS_MIN the five heat-stress words give way to a relative
       pair (CSS keys on this attribute; both rows ship in the markup). */
    const words = M.rampWords(ramp[1]);
    document.querySelectorAll('[data-ramp-words]').forEach(e => e.setAttribute('data-ramp-words', words));
    const sc = el('rampSc');
    // A narrow span needs a decimal: the retained phase can be 3 K wide, where
    // whole degrees print "24 · 24 · 25 · 26 · 27" — a repeated label reads as a
    // rendering bug and tells the reader nothing about the gradient.
    const dp = ramp[1] - ramp[0] < 8 ? 1 : 0;
    if (sc) sc.innerHTML = [0, .25, .5, .75, 1]
      .map(f => `<span>${(ramp[0] + (ramp[1] - ramp[0]) * f).toFixed(dp)}</span>`).join('');
  }

  const histo = el('histo'); if (histo) for (let i = 0; i < 12; i++) histo.appendChild(document.createElement('i'));
  /** The no-plan side of the DC-URS comparison. NOT `state.iv`, which is mutated. */
  const NO_PLAN: M.Interventions = { trees: 0, roof: 0, parks: 0, facades: 0 };

  /* ── THE SCENARIO'S LAYER MEANS, HELD ACROSS TICKS ──────────────────────────
     Three numbers are all of a ward's grids that the score can see (see
     `LayerMeans`), and they only move when the ward or a slider does. The stats
     tick was rebuilding them anyway — `applyInterventions` copying two
     Float32Arrays, then two full-grid passes over 147,456 cells — every
     720–1500 ms by tier, on the same main thread as MapLibre and the renderer.

     MEASURED on MG Road's 384² grid, over the whole DC-URS block. BEFORE: 1.13 MB
     of Float32Array per tick, median 0.34 ms / p95 0.44 ms / max 1.84 ms under
     node on this machine. AFTER: no array allocation at all, median and p95 both
     0.00 ms, max 0.01 ms. The same block timed on the page itself ran 2.81 / 6.90
     / 19.5 ms before — the allocation is identical there, and the wall clock is
     what sharing a main thread with MapLibre and the renderer does to it. Against
     the project's 60 fps rule, a 19.5 ms tick is more than a whole frame.

     KEYED ON IDENTITY, NOT ON THE WRITERS. Hanging the recompute off the three
     places that move (`state.base`, `state.spatial`, the slider handler) would be
     a fourth enrolment list of exactly the kind `projectWard` was written to warn
     about — and the failure of a missed member here is a stale mean and a quietly
     wrong score, not a visible break. Comparing what the means were built FROM is
     two reference compares and four number compares, and cannot be forgotten. */
  let meansOfBase: M.LayerMeans | null = null, meansOfPlan: M.LayerMeans | null = null;
  let meansFromBase: SimLayers | null = null, meansFromSpatial: M.Spatial | null = null;
  let meansFromTrees = -1, meansFromRoof = -1, meansFromParks = -1, meansFromFacades = -1;
  function refreshScenarioMeans() {
    const layers = state.base, iv = state.iv;
    if (!layers) { meansOfBase = null; meansOfPlan = null; meansFromBase = null; return; }
    if (layers === meansFromBase && state.spatial === meansFromSpatial
      && iv.trees === meansFromTrees && iv.roof === meansFromRoof
      && iv.parks === meansFromParks && iv.facades === meansFromFacades) return;
    meansFromBase = layers; meansFromSpatial = state.spatial;
    meansFromTrees = iv.trees; meansFromRoof = iv.roof;
    meansFromParks = iv.parks; meansFromFacades = iv.facades;
    meansOfBase = M.layerMeans(layers);
    meansOfPlan = M.layerMeans(
      M.applyInterventions(layers, iv, state.spatial, state.climate.parkRadiusM));
  }

  function refreshStats(snapshot: HeatSimSnapshot | null = latestSnapshot) {
    if (!snapshot) return;
    /* THE WARD'S STATISTICS, NOT THE SQUARE'S. The solver returns stats over its
       whole domain; for an area with a polygon that domain is a square holding the
       ward and its neighbours, so the mean, the share above 40 °C and the histogram
       are re-taken over the polygon's cells (ward-mask.ts). Without a polygon the
       solver's own figures stand, untouched — no second arithmetic, no drift. */
    const t = snapshot.field;
    const st = wardMask ? fieldStats(t, wardMask, snapshot.stats.thresholdC) : snapshot.stats;
    const lst = el('lst');
    if (lst) {
      // The band is measured, not decorative: it is this model's out-of-sample
      // error against ECOSTRESS for the phase on screen. See accuracy.ts.
      // ...and no band at all on a wet ward, which no measurement covers (applyConfidence),
      // nor in a city whose tier carries no measurement (heatAccuracyClaim).
      const claim = heatAccuracyClaim(resolve(state.ward).tier, resolve(state.ward).city.id);
      const unvalidated = claim.kind !== 'band'
        || (state.sunNow != null && M.outsideValidation(state.live, state.phase === 'peak') !== null);
      lst.innerHTML = `${st.meanC.toFixed(1)}<span class="u">°C</span>`
        + (claim.kind === 'band' && !unvalidated ? `<span class="band">${claim.figures.band(state.phase)}</span>` : '');
      (lst as HTMLElement).style.color = lstColor(st.meanC);
    }
    applyConfidence();
    /* ONE CLOCK for this tick: the DC-URS block below solves the no-plan side under
       it too, and two reads of `now()` could straddle an hour. */
    const clock = scenarioClock();
    const p = M.currentParams({ ...state, clock });
    syncRamp(p);
    const uhi = greenReferenceContrastC(st.meanC, p);
    setText('uhi', `${uhi >= 0 ? '+' : ''}${uhi.toFixed(1)}°`);
    setText('area', `${(st.fracAbove * 100).toFixed(0)}%`);
    const bins = fieldHistogram(t, wardMask, ramp[0], ramp[1], 12);
    const mx = Math.max(...bins, 1);
    /* AN EMPTY BIN DRAWS NOTHING, AND THAT IS THE POINT OF A DISTRIBUTION.
       This was `Math.max(4, …)`, which gave every bin a floor whether or not any
       cell fell in it — so a band containing NO cells and a band containing a
       handful rendered identically. On a chart whose whole job is to show where
       the ward's temperatures sit, "nothing here" and "a little here" being the
       same picture is the one thing it must not do. The CSS baseline underneath
       is what keeps an empty bin legible as a bin rather than as a gap.

       The floor for a NON-empty bin stays, and is now big enough to see: one cell
       out of thousands is still a fact, and rounding it to nothing would be the
       opposite error. */
    histo?.childNodes.forEach((elm, i) => {
      const share = bins[i] / mx * 100;
      (elm as HTMLElement).style.height = bins[i] === 0 ? '0%' : `${Math.max(7, share)}%`;
    });
    const iv = state.iv;
    const cost = COSTS === null ? null : M.computeCost(iv, state.spatial, COSTS);
    const anyIv = iv.trees || iv.roof || iv.parks || iv.facades;

    /* ── DC-URS ────────────────────────────────────────────────────────────
       One score, evaluated twice: the observed baseline, and the same ward with
       the sliders' modelled changes applied. The thermal pillar keeps the ward's
       MEASURED LST and takes only the change the plan makes, solved analytically
       under this tick's forcing (see `scenarioLst`) — so a heatwave or a warming
       pathway is never scored as the plan's doing. */
    /* BY THE BARE ID. `dc-urs-inputs.json`'s `wards` object is keyed by file-stem
       ids — ballygunge, baruipur, barrackpore — so indexing it with the area key
       returns undefined. And this lookup is OPTIONAL-CHAINED: there would be no
       error, no warning and no 404, just a resilience panel reading "—" for ever
       on a page whose inputs are sitting right there in the fetched object. */
    const base = state.dcurs?.[areaOf(state.ward)];
    if (base) {
      /* THE SCENARIO LST IS THE MEASUREMENT PLUS THE PLAN, never `st.meanC`.
         Both sides are solved under this tick's forcing: `p` above, and the same
         state and clock with the sliders at zero (facades act only through Q, so the
         no-plan side must not carry their cut). The means come from `state.iv`
         rather than off `latestSimRequest`, which lags it while `resetSim` awaits
         its host — and `iv` is what the cost and the "from this plan" line below
         describe. `refreshScenarioMeans` makes that two constant-time evaluations
         and no allocation; see its note for what this cost before. */
      refreshScenarioMeans();
      const lst = anyIv && meansOfBase && meansOfPlan
        ? scenarioLst(base,
          { means: meansOfBase, params: M.currentParams({ ...state, clock, iv: NO_PLAN }) },
          { means: meansOfPlan, params: p },
          state.phase)
        : undefined;
      const scen = applyScenario(base, iv, lst, currentWardSizeM);
      const now = U.dcUrs(anyIv ? scen.inputs : base);
      const pillars = U.pillars(anyIv ? scen.inputs : base);
      const tier = U.tierFor(now);
      const floor = U.structuralFloor(base);

      setText('scoreNum', String(Math.round(now)));
      // The three pillars raw, as the Green Score's components were: a composite
      // is only auditable if you can see which part produced the number.
      setText('sGreen', `${Math.round(pillars.aci * 100)}`);
      setText('sCool', `${Math.round((1 - pillars.evi) * 100)}`);
      setText('sEff', `${Math.round((1 - pillars.thi) * 100)}`);
      el('scoreArc')?.setAttribute('stroke-dashoffset', String(97 - now * 0.97));
      el('scoreArc')?.setAttribute('stroke', tier.colour);
      const tierEl = el('scoreTier');
      if (tierEl) { tierEl.textContent = tier.label; (tierEl as HTMLElement).style.color = tier.colour; }
      // Headroom vs structural floor: what greening can still win, against what
      // no intervention can touch. This is the tool's sharpest statement.
      /* What the score does not know. Read from the data file's own provenance,
         never from a constant here: the day socio.json lands the build stamps
         `measured`, points falls to zero, and this disappears by itself. */
      const gap = U.unmeasured(base);
      const chip = el('scoreConf');
      if (chip) {
        chip.toggleAttribute('hidden', gap.points < 0.05);
        /* Shares the .conf pill with the confidence banner, so it follows the
           same rule: sentence case (CSS no longer uppercases) and the figure in
           mono. Leaving this one mono-caps beside a sans sibling looked broken. */
        chip.innerHTML = `Best case · up to <b>${gap.points.toFixed(1)} pts</b> lower`;
        (chip as HTMLElement).title = unmeasuredNote(gap.fields, gap.points);
      }
      // The error sits entirely inside exposure. Mark where it lives, in the
      // colour this instrument already uses for "not decision-grade".
      el('sCool')?.classList.toggle('soft', gap.fields.includes('socioVuln'));

      setHTML('scoreTxt', anyIv
        /* The symbol comes from COSTS, not from this template. It used to be a ₹
           typed in beside the number, which meant the country half of the scope
           knew the currency and the readout ignored it. */
        ? planScoreLine(now - U.dcUrs(base), cost, COSTS, SCOPE.country.name, tier.guidance, capitalOrNone(cost, SCOPE))
        // `headroom` is exactly invariant to the missing input — it shifts ceiling
        // and current equally — so it needs no hedge. `withheld` only ever RISES,
        // so one word makes it true instead of understated by a quarter.
        : `${floor.headroom.toFixed(0)} pts reachable · <b>${gap.points > 0.05 ? 'at least ' : ''}`
          + `${floor.withheld.toFixed(0)} withheld</b> by exposure`);
    } else if (U.RESILIENCE_SCORE_LIVE) {
      /* Withdrawn, this branch writes NOTHING: "inputs unavailable" would be false,
         and the server-rendered placeholders under the veil are already right. */
      setText('scoreNum', '—');
      setHTML('scoreTxt', 'resilience inputs unavailable');
    }
    /* `lastMean` is OURS, so it is keyed by the area key like every other cache
       here — written and read under the one shape. The DOM id beside it is NOT:
       `big-ballygunge` is authored in HeatMapStage.astro against
       src/data/wards.ts, so it takes the bare id. */
    state.lastMean[state.ward] = st.meanC;
    setHTML(`big-${areaOf(state.ward)}`, meanTile(st.meanC.toFixed(1)));
    /* Repaint the open building card from the SAME snapshot these stats came
       from. Without this it keeps whatever it read at selection time: move a
       slider or flip to night and the map recolours, the ward mean moves, and
       the card sits there quoting a temperature that is no longer true — and
       its "vs ward mean" line silently becomes wrong as well. */
    if (selected) paintCard(selected);
    /* Keep "now" actually now. The solar factor drifts continuously, so a view
       left open through sunset must follow it rather than freeze at whatever the
       sun was when the button was pressed. Cheap: trigonometry, once per stats
       tick, and resetSim only when the day/night branch actually flips. */
    if (state.sunNow != null) {
      const wasNight = state.phase === 'night';
      refreshNowSun();
      if ((state.phase === 'night') !== wasNight) resetSim();
    }
  }

  /**
   * ONE SPELLING OF A STRIP TILE — for the reading and for the blank alike.
   *
   * The unit `<span>` is markup HeatMapStage.astro authors, and the em-dash below
   * is the exact state it renders a tile in before any ward has been solved. That
   * identity is the whole claim `blankStaleWardTiles` makes: a tile this code
   * blanks must be indistinguishable from one that was never filled, or "not
   * computed" would read as some third state the reader has to interpret. Two
   * literals in two places would drift the first time either is touched.
   */
  function meanTile(value: string) { return `${value}<span>°C surface</span>`; }

  /**
   * A SCENARIO MOVED: blank every tile it just falsified, then re-solve.
   *
   * WHAT THIS FIXES, MEASURED ON THE SHIPPED BUILD. `refreshStats` writes
   * `big-{id}` for the OPEN ward only, and nothing invalidated the others when the
   * scenario changed under them. Ballygunge at 13:00 with no trees read 40.6; plant
   * 50 trees (39.3), open Baruipur, take the trees back out, flip to 22:00 — and
   * the strip read `ballygunge 39.3 · baruipur 29.9`, asserting a 9.4 K gap whose
   * honest like-for-like value was 2.4 K. The label is `°C mean` and nothing else:
   * no hour, no intervention set, so the page never says the two numbers came from
   * different worlds. A wrong number presented plausibly, in the one control that
   * exists to compare wards.
   *
   * THE IRONY IS ONE LINE ABOVE the write, in `refreshStats`: the comment there
   * describes fixing this exact staleness for the building card. The fix stopped
   * short of the tiles beside it.
   *
   * AN EM-DASH, NOT A RECOMPUTE. Re-solving all three wards would be three solves
   * on every slider drag. A tile reading "—" says "not computed under this
   * scenario", which is true, and is the state the stage already renders.
   *
   * ON SCENARIO, NEVER ON WARD. A tile computed under the CURRENT scenario is
   * still valid when you switch wards, and holding those two numbers beside each
   * other is the strip's entire value — so `loadWard` must not call this.
   *
   * THE OPEN TILE IS SPARED AND ITS CACHE ENTRY IS NOT, which looks asymmetric and
   * is deliberate. The tile is about to be overwritten by the solve this function
   * ends with, so blanking it would only flicker on every drag; `state.lastMean` is
   * read by `paintCard` for the building card's "vs ward mean" line, and a delta
   * against a mean the scenario has just falsified is wrong in exactly the way this
   * function exists to stop. An absent entry degrades that line to nothing —
   * `Number.isFinite(undefined)` is false — until the solve returns.
   */
  function applyScenarioChange() {
    state.lastMean = {};
    /* The bare id, because `big-ballygunge` is authored against src/data/wards.ts
       — the same asymmetry `refreshStats` writes the tile under. */
    const open = `big-${areaOf(state.ward)}`;
    document.querySelectorAll('#strip .ward .big').forEach((tile) => {
      if (tile.id !== open) tile.innerHTML = meanTile('—');
    });
    resetSim();
  }

  /* ── DOM helpers ── */
  /* What this page calls the open unit: "ward" in Kolkata and Bengaluru, "area" elsewhere (data/cities.ts `calledWard`); read per call so an in-place switch follows. */
  function unitWord(): 'ward' | 'area' { return resolve(state.ward).area.unit; }
  function Unit(): 'Ward' | 'Area' { return unitWord() === 'ward' ? 'Ward' : 'Area'; }
  function setText(id: string, v: string) { const e = el(id); if (e) e.textContent = v; }
  function setHTML(id: string, v: string) { const e = el(id); if (e) e.innerHTML = v; }
  /**
   * PROJECT `state.ward` ONTO EVERYTHING THAT RESTATES IT.
   *
   * THIS IS AN ENROLMENT LIST, and it is a function because the list got long
   * enough that a call chain stopped being one. `updateAddressBar` and
   * `updateStageArea` each describe themselves as "the same obligation"; so are the
   * other four, and every one of them was added to a growing chain at a single call
   * site inside `loadWard`. The chain's failure mode is not that it breaks — it is
   * that a new projection gets written, checked by hand once, and never joined to
   * it, which is how the breadcrumb and the document title came to be the only two
   * statements of the open ward on this page that nobody had ever updated.
   *
   * THE MEMBERS KEEP THEIR OWN NAMES on their own lines, so `grep updateCrumb`
   * still lands on the writer and a diff that adds a projection is one line that
   * reads as one. One function body doing all six jobs would have saved nothing and
   * hidden the list.
   *
   * `updateCompareHref` is here AND in the scenario handlers, which is right rather
   * than duplicated: the Compare deep link restates the ward and the interventions
   * both, so it is a member of two obligations.
   */
  function projectWard() {
    updateCompareHref();
    updateReportHref();
    updateAddressBar();
    updateStageArea();
    updateScopeSwitcher();
    updateCrumb();
    updateDocumentMeta();
    updateSourcesPanel();
  }

  /* The card's primary action used to be a <button> with no handler anywhere in
     src/ — it had shipped to production doing nothing at all. It now points at
     the ward's own record, which is the one per-ward artefact we can actually
     hand someone today, and the label says exactly that rather than promising a
     "report" we do not generate. */
  function updateReportHref() {
    const link = el('report-link') as HTMLAnchorElement | null;
    /* `/api/wards/[id]` is generated from src/data/wards.ts, one route per bare
       id, so the key would produce a 404 the page has no way to notice. */
    if (link) link.href = `/api/wards/${areaOf(state.ward)}/metadata.json`;
    /* A streamed area has no ward record (no /api/wards/ams-f4/ route exists), so the page's own record link is withdrawn while one is open. */
    if (link && STREAM_ON) link.toggleAttribute('hidden', foreignArea() !== null);
  }

  /**
   * Keep the URL describing the view.
   *
   * Every area has its own page now, which is the whole point of the route change —
   * a Baruipur reading can be bookmarked, sent, and cited. Switching wards by tab
   * does NOT navigate (the map, the caches and the GPU host are reused), so without
   * this the address bar would go on saying Ballygunge over Baruipur's buildings,
   * and copying the URL would hand someone a different ward than the one on screen.
   * That is precisely the failure `scope/legacy.ts` describes for Compare's deep
   * link, one level up.
   *
   * `replaceState`, not `pushState`, so the history behaviour is exactly what it was
   * before this line existed: a tab press is not a navigation and Back still leaves
   * the tool rather than walking the wards. `paired-controller.ts:241` writes the
   * Compare URL the same way, for the same reason.
   */
  function updateAddressBar() {
    if (STREAM_ON) return;     // a streamed area has no page of its own (TILED_CITY_READY is false): the stream wiring writes `?area=F4` on Canal Ring's page (streaming-host/page-wiring.ts)
    history.replaceState(history.state, '', `${areaPath(state.ward)}${window.location.search}${window.location.hash}`);   // history.state, never null: Astro's ClientRouter keeps { index, scroll } there and ignores a Back to an entry without it
  }

  /**
   * Keep `.stage[data-area]` naming the area that is actually open.
   *
   * IT IS NOT DECORATION — IT IS THE SEAM. shell/console-shell.ts cannot see this
   * closure, so the attribute is how it learns which area the instrument is
   * standing on: it decides from that whether a switch is an in-place swap or a
   * page load, and refuses a selection equal to it as a no-op.
   *
   * LEFT UNWRITTEN IT FROZE AT THE SERVER-RENDERED VALUE, and the consequence was
   * reproducible rather than rare: after switching away from the area the page
   * loaded with, THAT AREA COULD NEVER BE SELECTED AGAIN. The handler compared the
   * new value against a boot-time snapshot, matched, and returned silently — a
   * dropdown naming one ward over a map showing another, with nothing said. Two
   * hops out and back reproduced it every time.
   *
   * The neighbouring `updateScopeSwitcher` already names this failure — "its Area
   * select goes on naming the ward the page was opened at" — and repaired the
   * select's DISPLAYED value. The attribute driving the handler's LOGIC was left
   * on the same stale footing, one layer down, where it was invisible.
   *
   * WRITTEN BESIDE `updateAddressBar` BECAUSE THEY ARE THE SAME OBLIGATION: both
   * project `state.ward` outward for something that cannot read it directly, and a
   * ward switch that updates one but not the other leaves the page disagreeing
   * with itself about where it is.
   */
  function updateStageArea() {
    document.querySelector('.stage')?.setAttribute('data-area', state.ward);
  }

  /**
   * Keep the breadcrumb naming the area that is actually open.
   *
   * IT HAD NO WRITER AT ALL. `grep -rn crumb src/scripts/` found none: the crumb is
   * rendered once by HeatMapStage.astro and an in-place switch reloads nothing, so
   * after switching to Baruipur the page carried a bold "Ballygunge" in its top bar
   * about two hundred pixels from a `#pname` reading "Baruipur", with the URL
   * agreeing with the second one. Both are statements of where you are; only one of
   * them was ever updated.
   *
   * `textContent`, NOT `innerHTML`. The scope registry's area name is the
   * markup-stripped form — `#pname` is the readout that takes the ward table's
   * `<em>`-stressed wordmark, and the crumb deliberately does not — so there is
   * nothing here to parse and no reason to hand a registry string to the HTML
   * parser.
   *
   * THE COUNTRY AND CITY CELLS ARE NOT WRITTEN, and that is a fact about the switch
   * rather than an omission: `console-shell.ts` navigates rather than switching in
   * place whenever a selection would cross a city or a country, so neither cell can
   * go stale without a page load that re-renders all three.
   */
  function updateCrumb() {
    const cell = el('crumbArea');
    if (cell) cell.textContent = resolve(state.ward).area.name;
  }

  /**
   * Keep an OPEN Data-receipts panel describing the ward that is actually open.
   *
   * `renderSources` had exactly one caller — the `#srcBtn` click handler, and only
   * on its opening edge. So opening the panel and then switching ward left the
   * heading reading "Data receipts · ballygunge" over Ballygunge's rows, on a page
   * whose name, URL, breadcrumb and strip had all moved to Baruipur. It is
   * self-labelled, which is the only reason it failed semi-loudly rather than
   * silently — and a panel that names the wrong ward is worse than one that names
   * none, because it reads as an answer.
   *
   * ONLY WHILE IT IS OPEN, and that is a rule rather than an optimisation: the
   * manifest is fetched per area, so re-rendering a panel nobody is looking at would
   * spend a request on every strip click for a view that is not on screen. A closed
   * panel is re-rendered by the click that opens it, which is where it always was.
   */
  function updateSourcesPanel() {
    const panel = el('srcPanel');
    if (panel && !panel.hasAttribute('hidden')) void renderSources();
  }

  /**
   * EVERY HEAD TAG THAT RESTATES THE AREA, and which of the five values it carries.
   *
   * A LIST RATHER THAN ELEVEN ASSIGNMENTS, because the set is Base.astro's to decide
   * and it grows: the layout already prints the title three times and the canonical
   * URL twice, and the next social card added there would be one more stale
   * statement nobody thought to enrol. The guard in
   * tests/unit/heat-map-console-coherence.test.mjs reads Base.astro for every tag
   * whose value is `{title}`, `{description}`, `{canonical}`, `{ogImage}` or
   * `{ogImageAlt}` and fails if this list does not cover it — so the enrolment is checked against the layout rather
   * than against someone's memory of it.
   *
   * `document.title` is not in here because it is a property rather than an
   * attribute; it is written beside the loop, from the same string.
   */
  const WARD_META: ReadonlyArray<{ sel: string; attr: string; of: 'title' | 'description' | 'url' | 'image' | 'imageAlt' }> = [
    { sel: 'meta[name="description"]', attr: 'content', of: 'description' },
    { sel: 'link[rel="canonical"]', attr: 'href', of: 'url' },
    { sel: 'meta[property="og:title"]', attr: 'content', of: 'title' },
    { sel: 'meta[property="og:description"]', attr: 'content', of: 'description' },
    { sel: 'meta[property="og:url"]', attr: 'content', of: 'url' },
    { sel: 'meta[name="twitter:title"]', attr: 'content', of: 'title' },
    { sel: 'meta[name="twitter:description"]', attr: 'content', of: 'description' },
    { sel: 'meta[property="og:image"]', attr: 'content', of: 'image' },
    { sel: 'meta[property="og:image:alt"]', attr: 'content', of: 'imageAlt' },
    { sel: 'meta[name="twitter:image"]', attr: 'content', of: 'image' },
    { sel: 'meta[name="twitter:image:alt"]', attr: 'content', of: 'imageAlt' },
  ];

  /**
   * Keep what the DOCUMENT calls itself naming the area that is actually open.
   *
   * NOTHING IN src/ WROTE `document.title` BEFORE THIS. Meanwhile `updateAddressBar`
   * rewrites the URL on every switch — so `replaceState` was pairing the NEW url
   * with the OLD title, and a bookmark taken after a switch was filed under a ward
   * that is not on screen. The tab said Ballygunge over Baruipur's buildings, and
   * the canonical link — the one statement in this document addressed to a crawler
   * rather than a reader — pointed at a different page than the one rendered.
   *
   * THE TITLE AND DESCRIPTION COME FROM scope/page-meta.ts, which is also what the
   * route renders at build time. Re-spelling them here would put two writers on one
   * sentence, each correct on its own terms, and only a reader who had switched
   * ward would ever see them disagree.
   *
   * THE URL IS RESOLVED AGAINST THE TAG'S OWN VALUE, never rebuilt from
   * `location.origin`. `Astro.site` renders these absolute against the production
   * host, and a preview or a local build served from somewhere else must keep
   * saying what the server said — swapping only the path is what preserves that.
   *
   * A MISSING TAG IS SKIPPED RATHER THAN CREATED. `link[rel=canonical]` is absent
   * on a `noindex` page by design, and an in-place switch can only ever land on an
   * area that ships data — `tabKind` refuses the rest — so a tag that is not here
   * is one this document is deliberately without.
   */
  function updateDocumentMeta() {
    const foreign = STREAM_ON ? foreignArea() : null;
    if (foreign !== null) {
      /* A STREAMED AREA HAS NO PAGE: the address is Canal Ring's with `?area=F4`, and the tags that name the PAGE (canonical, og:url, the preview image and its alt) must go on naming Canal Ring's,
         query-free. Only what the reader sees (the tab, the description) names the open area; `resolve(state.ward)` would describe it as "registered, no artefacts". */
      const title = streamSurfaces!.title(foreign), description = streamSurfaces!.description(foreign);
      document.title = title;
      for (const { sel, attr, of } of WARD_META) {
        if (of === 'title' || of === 'description') document.head.querySelector(sel)?.setAttribute(attr, of === 'title' ? title : description);
      }
      return;
    }
    const scope = resolve(state.ward);
    const title = areaPageTitle(scope);
    const description = areaPageDescription(scope);
    const path = areaPath(state.ward);
    const imagePath = `/og/${areaOgFile(state.ward)}`;
    const imageAlt = areaOgAlt(scope.area.name, scope.city.name);
    document.title = title;
    for (const { sel, attr, of } of WARD_META) {
      const node = document.head.querySelector(sel);
      if (!node) continue;
      if (of === 'url' || of === 'image') {
        /* The preview image is addressed like the URL: the tag's own absolute value, path swapped. */
        const was = node.getAttribute(attr);
        if (was) node.setAttribute(attr, new URL(of === 'url' ? path : imagePath, was).toString());
        continue;
      }
      node.setAttribute(attr, of === 'title' ? title : of === 'imageAlt' ? imageAlt : description);
    }
  }

  /**
   * Keep the scope switcher naming the area that is actually open.
   *
   * WITHOUT THIS THE CONSOLE STATES TWO WARDS AT ONCE. A click on the ward strip
   * swaps the area in place — no page load, so nothing re-renders the switcher —
   * and its Area select goes on naming the ward the page was opened at. That is
   * the same wrong-record failure `updateReportHref` and `updateAddressBar` guard
   * against, one control over, and it is worse here because the switcher is the
   * control a reader would use to change area next.
   *
   * THE COUNTRY AND CITY SELECTS NEED THE OTHER HALF OF IT, and this is the part
   * that is not obvious. ScopeSwitcher gives the option for the group you are
   * ALREADY IN the value `current` — the whole page key, not the group's first
   * area — precisely so that choosing "Kolkata" while standing in Barrackpore does
   * not quietly move you to Ballygunge. That value is baked at render time, so
   * after an in-place switch it names the previous ward: picking your own city
   * would have walked you back to where you started. Rewriting the SELECTED
   * option's value is what keeps that promise across a switch, and the selected
   * option is the right one because switching in place never crosses a city — see
   * console-shell.ts, which navigates when it would.
   */
  function updateScopeSwitcher() {
    const key = state.ward;
    document.querySelectorAll<HTMLSelectElement>('select[data-scope]').forEach((select) => {
      if (select.dataset.scope === 'area') {
        /* Assigned only when the option EXISTS. Setting `value` to something no
           option carries silently clears the select to "", which reads as a
           control that has lost its place rather than as one naming a ward. */
        if (select.querySelector(`option[value="${key}"]`)) select.value = key;
        return;
      }
      const option = select.selectedOptions[0];
      if (option) option.value = key;
    });
    /* AND THEN SAY SO, because assigning `select.value` raises nothing.
       shell/SelectField.astro draws the words the reader actually sees over the
       top of these selects; it repaints on the select's own `change`, and there
       is no `change` here — this is a projection of `state.ward`, not a reader
       choosing something. Left unsaid, the switcher's VALUE would follow the ward
       and its VISIBLE LABEL would not: the exact two-wards-at-once failure the
       header above describes, one layer up, where it is the only part anybody can
       see. NOT a synthetic `change`: console-shell.ts answers that one by
       travelling, and it would be asked to travel to where it already is. */
    document.dispatchEvent(new Event(SELECT_SYNC_EVENT));
  }

  function updateCompareHref() {
    /* THE RAIL'S ANALYSIS SECTION, found by `data-rail` — the attribute the rail
       declares for exactly this. It used to be `#compare-mode-link` on the Compare
       tab in the stage header, and that tab is gone along with the rest of the
       second navigation. A `querySelector` for `a[data-rail]` rather than an id
       keeps the id contract from spreading into a shared component: the rail is
       rendered by every console page, and a hard-coded id in it would be a
       stage-shaped assumption living in a file the stage does not own.
       `a`, not `button`: the rail takes the href away from the section you are
       standing on, so on the compare page itself there is deliberately no link
       here to deep-link — and there is no instrument there either. */
    const link = document.querySelector<HTMLAnchorElement>('a[data-rail="analysis"]');
    if (!link) return;
    if (STREAM_ON) {
      /* COMPARE AND THE WARD BRIEF DO NOT OPEN A STREAMED AREA (they read only drawable areas, and the link would silently open Kolkata's default pair under this area's name).
         The link is withdrawn and says so; the ward brief links in the page follow it. Canal Ring's own link is exactly what it was. */
      const foreign = foreignArea();
      const briefs = document.querySelectorAll<HTMLAnchorElement>('[data-v2-brief], [data-v2-brief-link]');
      for (const a of [link, ...briefs]) {
        if (foreign === null) { a.removeAttribute('data-unavailable'); a.removeAttribute('aria-disabled'); a.removeAttribute('title'); }
        else { a.removeAttribute('href'); a.setAttribute('data-unavailable', streamSurfaces!.compareUnavailable); a.setAttribute('aria-disabled', 'true'); a.setAttribute('title', streamSurfaces!.compareUnavailable); }
      }
      if (foreign !== null) return;
    }
    const params = new URLSearchParams({
      /* ONE function decides this spelling, for the writer here and the reader in
         scenario-url.ts alike. It used to be `areaOf` plus a comment asserting what
         Compare would accept — two places agreeing by hand, and Compare's reader
         failed SOFT, so the day they disagreed the deep link would have opened the
         default pair under this ward's name with nothing raised. */
      a: toLegacyWard(state.ward),
      trees: String(Math.round(state.iv.trees / 50 * 100)),
      roof: String(Math.round(state.iv.roof / 5) * 5),
      /* NO `parks`. It was `state.iv.parks * PARK_HA / 196`, where 196 ha IS a
         1400 m ward — a hardcoded ward size on a page that now reads its own. It
         was doubly dead: no parks control is rendered, so `iv.parks` is always 0,
         and Compare's reader pins `parks` to 0 anyway (`normalizeCoverage`), which
         `serializePairedScenario` matches by emitting none. */
      facades: String(Math.round(state.iv.facades / 15 * 1000) / 10),
      phase: state.phase === 'night' ? 'retained' : 'peak',
    });
    link.href = `/heat-map/compare/?${params}`;
  }

  /* ── instrument wiring ── */
  const onEl = (node: Element | null, ev: string, fn: EventListenerOrEventListenerObject) => { if (node) { node.addEventListener(ev, fn); cleanup.push(() => node.removeEventListener(ev, fn)); } };
  /**
   * `data-w="ballygunge"` → `in/kolkata/ballygunge`, or null.
   *
   * The strip's markup is authored against src/data/wards.ts and carries BARE ids,
   * which is the right shape for it — this page opens one city, so a tile only has
   * to say which area. This is the seam that turns that into a key, and it goes
   * through `isAreaKey` rather than casting: `dataset.w` is an untrusted string, and
   * a typo in the markup must be refused here rather than becoming a fetch for a
   * file that does not exist. The city prefix comes from `splitKey`, never from
   * slicing the key — registry.ts's own note explains why re-parsing on "/" cannot
   * be right in general.
   */
  const { country: CO, city: CY } = splitKey(INITIAL_AREA);
  const areaKeyFromTab = (id: string | undefined): AreaKey | null => {
    const key = `${CO}/${CY}/${id ?? ''}`;
    return isAreaKey(key) ? key : null;
  };
  /* A streamed area is opened THROUGH THE STREAM CONTROLLER (the manager, the loader, the picker), never by `loadWard` directly: the strip's
     Canal Ring tab and the Area select both land here in the dev streaming build. Everything else is exactly what it was. */
  const openArea = (key: AreaKey): void => {
    const row = STREAM_ON && streamControl ? sheetOf(key) : null;
    if (row) streamControl!.select(row.code); else void loadWard(key);
  };
  document.querySelectorAll('#strip .ward').forEach(t => onEl(t, 'click', () => {
    nudgeOrbit();
    const key = areaKeyFromTab((t as HTMLElement).dataset.w);
    if (key) openArea(key);
  }));

  /* THE SCOPE SWITCHER ASKS; THIS ANSWERS.
     The three selects are wired by shell/console-shell.ts, which boots on every
     area page — including the ones with no instrument, where getting OFF the page
     is the only thing a scope control can do. It decides whether a key can be
     opened without a page load (`tabKind`, plus "same city"), and when it can, it
     says so here rather than reaching into this closure for `loadWard`. */
  const onOpenArea = (event: Event) => {
    const key = (event as CustomEvent<OpenAreaDetail>).detail?.key;
    /* Re-validated on arrival. A CustomEvent is a public seam — anything on the
       page can dispatch one — and this is the door into a fetch. */
    if (!isAreaKey(key)) return;
    nudgeOrbit();
    openArea(key);
  };
  document.addEventListener(OPEN_AREA_EVENT, onOpenArea);
  cleanup.push(() => document.removeEventListener(OPEN_AREA_EVENT, onOpenArea));
  onEl(el('srcBtn'), 'click', () => {
    const panel = el('srcPanel'); const btn = el('srcBtn'); if (!panel || !btn) return;
    const opening = panel.hasAttribute('hidden');
    if (opening) { renderSources(); panel.removeAttribute('hidden'); } else panel.setAttribute('hidden', '');
    btn.setAttribute('aria-expanded', String(opening));
  });
  const bindSlider = (id: string, label: string, kk: keyof M.Interventions, fmt: (v: string) => string) => {
    const s = el(id) as HTMLInputElement | null; if (!s) return;
    onEl(s, 'input', () => { setText(label, fmt(s.value)); nudgeOrbit(); });
    /* `applyScenarioChange`, not `resetSim`: a slider falsifies the OTHER wards'
       tiles as surely as it does this one's, and only this door blanks them. */
    onEl(s, 'change', () => { state.iv[kk] = +s.value; updateCompareHref(); applyScenarioChange(); });
  };
  bindSlider('ivTrees', 'v1', 'trees', v => v); bindSlider('ivRoof', 'v2', 'roof', v => v + '%');
  bindSlider('ivFacades', 'v4', 'facades', v => v);
  /* ── diurnal phase, now with a live option ──
     "Now" is not a third value of `state.phase` — every downstream consumer
     (ACCURACY lookup, bandLabel, the DC-URS day/night split, the Compare
     deep-link) is written against the binary, and widening it would mean four
     edits to say one thing. Instead it sets `state.sunNow`, and the binary phase
     is DERIVED from whether the sun is actually up. One flag, no fan-out. */
  function wardSolarHour(): number {
    /* Local SOLAR time, not clock time. The wards sit at ~88.37°E while IST is
       drawn on 82.5°E, so solar noon in Kolkata falls ~23 minutes before 12:00
       IST. Using the clock hour would put the modelled sun peak in the wrong
       place by that much, every day. */
    const lon = wardOf(state.ward)?.lon ?? 88.3659;
    const utcH = (now() / 3_600_000) % 24;
    return ((utcH + lon / 15) % 24 + 24) % 24;
  }
  function refreshNowSun() {
    if (state.sunNow === undefined || state.sunNow === null) return;
    const h = wardSolarHour();
    const doy = dayOfYearUtc(now());
    const was = state.phase;
    state.sunNow = solarElevationFactor(h, doy, wardOf(state.ward)?.lat ?? 22.55);
    state.phase = state.sunNow > M.SUN_LIT ? 'peak' : 'night';
    /* The weather line names the night-air adjustment only while it applies. */
    if (state.phase !== was) paintWeatherLine(state.live);
  }
  if (sceneSelect) {
    sceneSelect.value = sceneMode;
    onEl(sceneSelect, 'change', () => {
      selectLight(sceneLights.find(value => value === sceneSelect.value) ?? 'auto');
    });
  }
  document.querySelectorAll('#segPhase button').forEach(b => onEl(b, 'click', () => {
    /* selectPhase decides; this only applies. An unrecognised data-p returns
       null and nothing moves — not the physics, and not even the highlight,
       which is why the guard sits above the class toggle. It replaces a blind
       `as 'peak' | 'night'` cast on a raw string. */
    const sel = selectPhase((b as HTMLElement).dataset.p ?? '', heatwaveP99);
    if (!sel) return;
    // Explicitly selecting a thermal time returns the scene to its matching light.
    state.phase = sel.phase; state.sunNow = sel.sunNow; state.heatTairC = sel.heatTairC;
    if (sel.sunNow != null) refreshNowSun();
    selectLight('auto');
    document.querySelectorAll('#segPhase button').forEach(x => x.classList.toggle('on', x === b));
    paintWeatherLine(state.live);
    updateCompareHref(); applyScenarioChange();
  }));
  document.querySelectorAll('#segPath button').forEach(b => onEl(b, 'click', () => { state.path = (b as HTMLElement).dataset.p!; document.querySelectorAll('#segPath button').forEach(x => x.classList.toggle('on', x === b)); applyScenarioChange(); }));
  /* 2D Isotherm is a CAMERA state over the same 3D scene, not a different scene:
     it flattens pitch and bearing and lets the ground overlay read as a plan.
     The relief layer keeps rendering (see shouldShowRelief), which is what keeps
     the city visible from above AND keeps the renderer's pick matrix — written
     once per rendered frame — in step with the camera, so a click in isotherm
     still selects the building under the cursor and the card stays glued to it. */
  document.querySelectorAll('#modechip button').forEach(b => onEl(b, 'click', () => {
    mode = (b as HTMLElement).dataset.m === 'iso' ? 'iso' : 'relief';
    document.querySelectorAll('#modechip button').forEach(x => x.classList.toggle('on', x === b));
    if (mode === 'relief') void ensureRelief();
    syncReliefVisual(); syncRendererVisibility();
    if (mode === 'iso') { orbit = false; clearTimeout(orbitResume); map.easeTo({ pitch: 0, bearing: 0, duration: reduceMotion ? 0 : 900 }); }
    else { map.easeTo({ pitch: 60, duration: reduceMotion ? 0 : 900 }); clearTimeout(orbitResume); if (!reduceMotion) orbitResume = window.setTimeout(() => { orbit = true; requestRuntimeFrame('orbit'); }, 1100); }
  }));
  document.querySelectorAll('#tintchip button').forEach(b => onEl(b, 'click', () => { tintMode = +((b as HTMLElement).dataset.t!); document.querySelectorAll('#tintchip button').forEach(x => x.classList.toggle('on', x === b)); syncReliefVisual(); map.triggerRepaint(); }));
  function setEnv(e: string) {
    if ((e !== 'dark' && e !== 'studio') || e === env) return; env = e; const s = e === 'studio';
    document.body.classList.toggle('studio', s); opBase = s ? 0.42 : 0.5;
    syncReliefVisual();
    document.querySelectorAll('#envchip button').forEach(x => x.classList.toggle('on', (x as HTMLElement).dataset.e === e));
    /* `diff: false`, AND WITHOUT IT NONE OF THE RESTORATION EVER RUNS.
       MapLibre's default `setStyle` DIFFS the two styles and applies the result to
       the live Style object. Our two basemaps are diffable — measured: identical
       `sprite`, identical `glyphs`, and both drawn on `openmaptiles` + `ne2_shaded`
       — so the diff succeeds, and a successful diff never re-creates the Style and
       therefore never re-fires `style.load`. What the diff DOES do is drop every
       source and layer present in the old style and absent from the new one, which
       is precisely everything this app added.
       MEASURED ON THE SHIPPED BUILD: switching Dark to Clay left `getSource` and
       `getLayer` answering false for the analytical field, the road-name labels, the
       3-D relief scene AND the Mapillary coverage, with `onStyleLoad` never firing
       once. Not one layer lost — all of them, silently, from a button whose only job
       is to restyle the basemap. The handler's own comment claimed the opposite.
       A full reload is the honest cost of a control that replaces the whole basemap,
       and it is what makes `style.load` mean what this file has always assumed. */
    /* Clay's positron is recoloured to the paper palette on the way in (look-paper.ts);
       `?look=classic` keeps stock positron. */
    /* Every basemap goes through the boundary policy (country lines hidden, sub-national lines scrubbed), Clay's paper recolour first. */
    replacingStyle = true;
    map.setStyle(STYLES[e as 'dark' | 'studio'], { diff: false, transformStyle: withBoundaryPolicy(!CLASSIC && s ? paperStyle : undefined) });
  }
  document.querySelectorAll('#envchip button').forEach(b => onEl(b, 'click', () => setEnv((b as HTMLElement).dataset.e!)));
  /* ── THE SIX LAYERS, AND THE TWO CONTROLS THAT REACH TWO OF THEM ──────────────
     Trees and Street-level imagery each have a chip over the map as well as a row
     in the layer tree, and two controls over one fact is how the two come to
     disagree — the chip saying On beside an unticked box. So each is applied by
     ONE function that moves the state, the renderer, the chip AND the box, and
     both controls call it. The chips stay because they are the on-map hand: a
     reader orbiting the city should not have to open a pane to hide the trees. */

  /** Paint a `.modechip`'s two buttons from the value its `data-` attribute holds. */
  const paintChip = (chip: string, key: string, value: string): void => {
    document.querySelectorAll(`#${chip} button`).forEach((x) => {
      x.classList.toggle('on', (x as HTMLElement).dataset[key] === value);
    });
  };

  /**
   * Put a layer row's checkbox back in step with the layer.
   *
   * The checkbox is the SOURCE OF TRUTH for visibility — a click reads it and
   * nothing else — but it is not the only way a layer moves, and a box left
   * ticked over a hidden layer is the quiet lie the tree exists to prevent.
   */
  const paintLayerBox = (id: LayerId, on: boolean): void => {
    const box = document.querySelector<HTMLInputElement>(`input[data-layer="${id}"]`);
    if (box) box.checked = on;
  };

  function setTreesVisible(on: boolean): void {
    relief?.setVegetationVisible(on);
    paintChip('vegchip', 'v', on ? '1' : '0');
    paintLayerBox('green/trees', on);
    map.triggerRepaint();
  }

  function setStreetVisible(on: boolean): void {
    /* The token is checked HERE and not at the caller, because there are two
       callers: without it `addCoverage` would add a source that can never answer,
       and the tree already refuses the row on the same capability. */
    streetOn = on;
    if (on && MLY_TOKEN) addCoverage(map, MLY_TOKEN); else removeCoverage(map);
    paintChip('streetchip', 's', on ? '1' : '0');
    paintLayerBox('ground/street', on);
    map.triggerRepaint();
  }

  document.querySelectorAll('#vegchip button').forEach(b => onEl(b, 'click', () => {
    setTreesVisible((b as HTMLElement).dataset.v === '1');
  }));

  /* ── street-view: coverage overlay + click-to-view ──
     The #svw wrapper stays hidden (see paintClock) unless a Mapillary token is
     actually configured — no point offering a toggle that can never do anything. */
  document.querySelectorAll('#streetchip button').forEach((b) => onEl(b, 'click', () => {
    setStreetVisible((b as HTMLElement).dataset.s === '1');
  }));

  /**
   * ONE LAYER ID → ONE VISIBILITY CALL, and the `switch` is the point.
   *
   * `LayerId` is DERIVED from the registry in scope/layers.ts, so this switch is
   * exhaustive over it by construction: add a seventh layer there and this stops
   * compiling, HERE, naming the id it has no renderer for. The alternative — a
   * `Record<string, () => void>` lookup, or an if-chain with a shrug at the end —
   * would accept the new id, do nothing, and ship a checkbox that ticks against a
   * map that never changes. That is the exact defect the tree was built to make
   * impossible one layer up, and it would have walked straight back in here.
   *
   * FOUR OF THE SIX END ON THE RENDERER and two do not, which is a fact about what
   * they are rather than an inconsistency: the thermal field is drawn twice (a
   * shader overlay in relief, a canvas raster in isotherm) so its switch is read by
   * both, and street-level coverage is a MapLibre source rather than anything in
   * the 3-D scene.
   */
  function setLayerVisible(id: LayerId, on: boolean): void {
    switch (id) {
      case 'thermal/surface':
        surfaceOn = on;
        syncRendererVisibility(); syncReliefVisual(); map.triggerRepaint();
        break;
      case 'green/canopy':
        relief?.setCanopyVisible(on);
        break;
      case 'green/trees':
        setTreesVisible(on);
        break;
      case 'built/footprints':
        relief?.setBuildingsVisible(on);
        break;
      case 'built/heights':
        relief?.setBuildingsExtruded(on);
        break;
      case 'ground/street':
        setStreetVisible(on);
        break;
    }
  }

  /**
   * ONE HANDLER FOR ALL SIX ROWS, delegated from the tree's own container.
   *
   * THE CHECKBOX IS THE SOURCE OF TRUTH. `checked` is read off the element the
   * browser has already toggled, rather than from a variable this file keeps
   * beside it — so the two cannot drift, and a box the user has just clicked twice
   * ends where it looks like it ends. That also makes the disabled rows safe by
   * construction: a disabled input fires no `change`, cannot be focused and cannot
   * be toggled by script through a click, so a layer whose artefact does not ship
   * here can never be switched on. No second check is written for it, because a
   * second check is a second opinion.
   */
  const layerTree = document.querySelector('.tree');
  onEl(layerTree, 'change', (event) => {
    const box = (event.target as HTMLElement | null)?.closest?.('input[data-layer]');
    if (!(box instanceof HTMLInputElement)) return;
    const id = box.dataset.layer;
    /* `isLayerId`, never a cast: `dataset.layer` is a string off the DOM, and an
       id the registry has never heard of must be refused here rather than fall
       through the switch and silently do nothing. */
    if (!isLayerId(id)) return;
    nudgeOrbit();
    setLayerVisible(id, box.checked);
  });

  /**
   * Push every row's state at the renderer, in one pass.
   *
   * WHY THIS EXISTS RATHER THAN INITIAL FLAGS. The relief renderer arrives LATE —
   * `ensureRelief` imports Three at the first optional boundary — and it arrives
   * again, in effect, on every ward switch, because `rebuildWard` throws the city
   * and the trees away and builds new ones. Both times the new objects are visible
   * and full height. A visitor who unticked Building heights during the download,
   * or before switching ward, would watch the layer come back on its own.
   *
   * It reads the CHECKBOXES, not a set of variables kept beside them, for the
   * reason the change handler gives: they are the source of truth, and reading
   * them here is what keeps that true across the two moments the map is rebuilt
   * under them.
   */
  function syncLayersToRenderer(): void {
    document.querySelectorAll<HTMLInputElement>('input[data-layer]').forEach((box) => {
      const id = box.dataset.layer;
      if (isLayerId(id)) setLayerVisible(id, box.checked);
    });
  }
  map.on('click', IMAGE_LAYER_ID, (e) => {
    const id = e.features?.[0]?.properties?.id;
    if (id != null) void openStreetView(String(id));
  });
  map.on('mouseenter', IMAGE_LAYER_ID, () => { map.getCanvas().style.cursor = 'pointer'; });
  map.on('mouseleave', IMAGE_LAYER_ID, () => { map.getCanvas().style.cursor = ''; });
  onEl(el('svClose'), 'click', closeStreetView);
  onEl(el('svModal'), 'click', (e) => { if (e.target === el('svModal')) closeStreetView(); });

  /* ── budgeted simulation + grow timeline ── */
  let lastSimulationAt = 0;
  let simulationInFlight = false;
  function runRuntimeFrame(time: number): void {
    if (appDisposed || !runtimeVisible) return;
    const budget = exploreRuntimeBudget({
      visible: runtimeVisible,
      interacting: !!drag,
      reducedMotion: reduceMotion,
      deviceTier: runtimeTier,
    });
    const dragging = advanceDrag();
    const orbiting = advanceOrbit(time);
    let growing = false;
    if (streamRising && streamRise) {
      growProgress = streamRise(time);
      growing = growProgress < 1;
      if (!growing) streamRising = false;
      syncReliefVisual();
    } else if (!reduceMotion && growProgress < 1 && growStart) {
      growProgress = Math.min(1, Math.max(0, (time - growStart) / GROW_MS));
      growing = growProgress < 1;
      syncReliefVisual();
    }
    const cloudMotion = budget.allowCloudMotion && !!relief && mode !== 'iso' && (state.live?.wind ?? 0) > 0;
    const simEligible = budget.simulate && !!simHost && !!latestSimRequest && simAnimate;
    if (simEligible && !simulationInFlight && time - lastSimulationAt >= budget.simulationIntervalMs) {
      simulationInFlight = true;
      lastSimulationAt = time;
      const request = latestSimRequest!;
      void simHost!.advance(request.generation, 80).then((snapshot) => {
        if (snapshot) presentSnapshot(request, snapshot);
      }, (error) => {
        /* Only the host's own rejection reaches here; `presentSnapshot` keeps
           consumer errors to itself (audit C2). */
        console.warn('Heat simulation advance failed:', error);
        if (demoteSimHost()) void resetSim();
      }).finally(() => {
        simulationInFlight = false;
        requestRuntimeFrame('render', budget.simulationIntervalMs);
      });
    }
    if (dragging || orbiting || growing || cloudMotion) map.triggerRepaint();
    /* One policy call decides the cadence — see nextFrameDelayMs for why an
       animating frame must ask for 0 and not a nominal "60 fps" 16 ms. */
    const delay = nextFrameDelayMs({
      animating: dragging || orbiting || growing,
      cloudMotion,
      /* `&& !simulationInFlight` matters on slow hardware. Once an advance
         outlives its own interval, msUntilNextSim goes negative, clamps to 0,
         and a RESTING page asks for an immediate frame every frame — measured
         at 27/s against 1.4/s when a 900 ms advance meets a 720 ms interval,
         and pinned at the refresh rate if one never settles. No visual artefact,
         because an idle frame triggers no repaint; it is pure battery. The
         advance's own `.finally` re-arms the cadence, so nothing is lost. */
      simEligible: simEligible && !simulationInFlight,
      msUntilNextSim: budget.simulationIntervalMs - (time - lastSimulationAt),
    });
    if (delay !== null) requestRuntimeFrame('render', delay);
  }

  /* ── style rehydration + boot ── */
  /* This handler is `on`, not `once` — setEnv's setStyle re-fires it, which is
     what keeps the basemap's road layers hidden across an environment switch.
     It deliberately restores render state only: a style change must never fetch
     or replace the selected ward. */
  /**
   * EVERYTHING THIS APP PUT INTO SOMEONE ELSE'S STYLE, AND HOW TO PUT IT BACK.
   *
   * `setEnv` calls `map.setStyle(...)`, which replaces the whole style object and
   * discards every source and layer added to the old one. This handler already knew
   * that — it re-added the road-name labels and re-attached relief for exactly that
   * reason — and it did not re-add the Mapillary coverage source. So ticking
   * Street-level imagery and then switching Dark to Clay dropped the layer while
   * the chip and the checkbox both went on reading On. `addCoverage` has one caller
   * and this handler was not it.
   *
   * A LIST RATHER THAN A SEQUENCE OF RE-ADDS, so the next source added anywhere in
   * the engine is covered by enrolling it here rather than by remembering that this
   * function exists. The guard in tests/unit/heat-map-console-coherence.test.mjs
   * finds every `map.addSource(...)` in the engine tree and fails naming any that
   * this list does not.
   *
   * ORDERED, AND THE ORDER IS LOAD-BEARING. The analytical field is added before
   * relief so the 3-D scene paints over the 2-D raster rather than under it — which
   * is the same stacking `loadWard` gets by passing relief's id as `beforeId` — and
   * the labels after it so street names are never eaten by a tower.
   *
   * ONE ENTRY NAMES NO SOURCE, and that is honest rather than a gap: the relief
   * custom layer draws from the renderer's own WebGL context and adds nothing to
   * the style but itself. It is in the list because its POSITION in this sequence
   * is what the two entries around it are ordered against.
   */
  const STYLE_ADDITIONS: ReadonlyArray<{ source: string | null; restore: () => void }> = [
    {
      /* Natural Earth India-POV national lines, the replacement for the OSM country lines `applyBoundaryPolicy` hides.
         First, so every other addition paints over it; fetched lazily (only once the camera is out past z14). */
      source: NATIONAL_LINES_SOURCE,
      restore: () => ensureNationalLines(map, env),
    },
    {
      source: CORE_FIELD_SOURCE,
      restore: () => {
        const wardData = cache[state.ward];
        if (wardData) coreField.rehydrate(wardOf(state.ward), wardData.sizeM, undefined, wardMask);
      },
    },
    /* The ward outline on the 2-D path. After the field, so the line sits over it;
       before relief, which hides it whenever the 3-D scene draws its own. */
    { source: WARD_OUTLINE_SOURCE, restore: () => coreField.restoreOutline() },
    { source: null, restore: () => { attachReliefLayer(); syncRendererVisibility(); } },
    {
      /* Our own street names, in the BASEMAP's frame. */
      source: LABEL_SOURCE,
      restore: () => {
        if (!map.getSource(LABEL_SOURCE)) {
          map.addSource(LABEL_SOURCE, { type: 'geojson', data: EMPTY_LABELS as never });
        }
        if (!map.getLayer(LABEL_LAYER)) {
          map.addLayer(labelLayerSpec(env === 'studio' ? 'studio' : 'dark') as never);
        }
        const cached = labelCache[state.ward];
        if (cached) (map.getSource(LABEL_SOURCE) as maplibregl.GeoJSONSource)?.setData(cached as never);
      },
    },
    {
      /* THROUGH `setStreetVisible`, NOT `addCoverage`, so the token check and the
         two chips that report the layer's state are the same ones the user's own
         click goes through. Off is a real restore too: `removeCoverage` on a style
         that never had it is a no-op, and calling it keeps the chip in step. */
      source: COVERAGE_SOURCE,
      restore: () => setStreetVisible(streetOn),
    },
  ];

  const onStyleLoad = () => {
    replacingStyle = false;
    /* FIRST, before anything is drawn on the new style: the basemap's OSM country lines must never reach a frame. */
    applyBoundaryPolicy(map);
    for (const { restore } of STYLE_ADDITIONS) restore();
    /* NOT IN THE LIST ABOVE, because that list is about sources and layers this app
       ADDED — `setStyle({diff:false})` drops those. The sky is a property OF the
       style object, so a replaced style arrives with the spec's own defaults rather
       than with ours dropped. `appliedSky` is cleared first or the guard would
       recognise our last value and skip re-applying it to a style that no longer
       has it. */
    appliedSky = '';
    syncSky();
    /* Relief supplies metre-scaled roads, so its mode hides the corresponding
       pixel-scaled basemap geometry. Core mode restores the basemap roads. */
    syncRendererVisibility();
    map.triggerRepaint();
  };
  map.on('style.load', onStyleLoad);
  /* The national lines are fetched when the camera first goes out past z14, not at page load. */
  const onZoomForLines = () => {
    if (!wantsNationalLines(map.getZoom()) || map.getSource(NATIONAL_LINES_SOURCE)) return;
    try { ensureNationalLines(map, env); } catch { /* the style is mid-swap: its style.load restores this */ }
  };
  map.on('zoom', onZoomForLines);


  /** Streamed areas' file URLs: R2 for every area but Canal Ring (streaming/data-source.ts, one helper with the controller's `sheetUrls`). Loaded with the dev wiring. */
  let streamedAreaUrls: ((areaId: string) => AreaPaths) | null = null;
  const streamPaths = (key: AreaKey): AreaPaths => streamedAreaUrls!(splitKey(key).area);

  async function startStream(): Promise<void> {
    const [{ createCityStream }, { spawnSheetWorker }, { createHaloSimHost }, meter, wiringModule, { areaFromUrl }, { streamedAreaMeans }, { createLateStream }, dataSource, surfaces] = await Promise.all([
      import('./streaming-host/city-stream'), import('./streaming-host/sheet-worker-client'), import('./streaming/halo-sim-host'),
      glMeterReady, import('./streaming-host/page-wiring'), import('./streaming/area-page'), import('./surface-raster'), import('./streaming/late-stream'), import('./streaming/data-source'),
      import('./streaming/area-surfaces'),
    ]);
    const { wirePage, AREA_NAMES } = wiringModule;
    streamSurfaces = surfaces.createAreaSurfaces(AREA_NAMES, SCOPE.city.name);
    /* WHERE THE LAYER FILES COME FROM: the manifest (public/heat-map/data/ams-r2-manifest.json) names Cloudflare R2 for every area but Canal Ring. A manifest
       that cannot be read is not a reason to guess: every other area then fails into the loader's failed state, with the reason. */
    await dataSource.readStreamManifest((url, init) => fetch(url, init));           // a failed read is retried by the controller before every load (a Retry works; INT re-audit R4)
    streamedAreaUrls = dataSource.streamedAreaUrls;
    /* The page furniture (the loader view, the area picker, the header/URL projections) is made first: the controller's hooks feed it. */
    const stageEl = document.querySelector<HTMLElement>('.stage');
    const lateStream = createLateStream();            // a click before the controller exists is kept, not thrown at (INT audit F6)
    const wiring = stageEl ? wirePage(stageEl, lateStream) : null;
    streamRise = wiring ? (t) => wiring.riseValue(t) : null;
    streamShown = wiring ? (key, drawn) => { const row = sheetOf(key); if (row) wiring.areaShown(row.code, drawn); } : null;
    cleanup.push(() => { wiring?.dispose(); streamRise = null; streamShown = null; });
    let supply: (() => NeighbourLayers) | null = null;
    wrapHost = (host) => createHaloSimHost(host, () => supply?.() ?? null);
    await initSimHost();                                  // the device tier is final once the capability probe has run
    if (STREAM_TOOLS) {
      const asked = new URLSearchParams(window.location.search).get('streamtier');
      if (asked === 'low' || asked === 'balanced' || asked === 'full') runtimeTier = asked;
    }
    const conn = (navigator as Navigator & { connection?: EventTarget & PrefetchConnection }).connection;
    conn?.addEventListener?.('change', () => stream.networkChanged(hooks.network()));
    const keyOf = (code: SheetCode): AreaKey => sheetKey(sheetByCode(code)!);
    const hooks: CityStreamHooks = {
      tier: () => runtimeTier,                              // the device's, in either look (the classic facade has a packed variant too)
      network: () => {
        const c = (navigator as Navigator & { connection?: PrefetchConnection }).connection;
        return c?.saveData || c?.effectiveType === '2g' || c?.effectiveType === 'slow-2g' ? 'constrained' : 'fast';
      },
      relief: () => relief,
      registeredSurface: (code) => (code === 'E4' ? loadAreaSurface(keyOf(code)) : null),
      surfaceMeans: (code) => streamedAreaMeans(sheetByCode(code)!.id),
      installBundle: (code, b) => {
        const key = keyOf(code);
        cache[key] = b.ward; terrainCache[key] = b.terrain; waterCache[key] = b.water; roadsCache[key] = b.roads;
        surfaceCache[key] = b.surface; labelCache[key] = EMPTY_LABELS; provCache[key] = null; canopyCache[key] = null;
        pvCache[key] = null; maskCache[key] = null; treesStore[key] = b.trees; preparedStore[key] = b.prepared;
      },
      dropBundle: (code) => {
        const key = keyOf(code);
        for (const store of [cache, roadsCache, waterCache, terrainCache, surfaceCache, labelCache, provCache, canopyCache, pvCache, maskCache, treesStore, preparedStore] as Array<Record<string, unknown>>) delete store[key];
      },
      showSheet: async (code, prepared, ao, first, afterCommit, fly = false, rebuild = false) => {
        await loadWard(keyOf(code), { prepared, ao, first, fly: (fly || first) && !rebuild, rebuild, afterCommit });
        if (state.ward !== keyOf(code)) throw new Error(`${code} did not open`);
        /* THE LOADER HOLDS UNTIL THE BUILDINGS ARE ON SCREEN AND THE AREA HAS ITS FIRST FIGURES (the heat solve's first burst), capped, as the
           page's own chip always did. Only then is the area "opened" for the manager, so the loader's `end` is the true end. */
        await Promise.race([Promise.all([relief ? relief.buildingsReady() : Promise.resolve(), fieldArrival]), new Promise<void>((r) => window.setTimeout(r, 4000))]);
        /* the controller reports the 'sim' stage when this resolves, and tells the manager the area is open (at the commit if no loader was shown) */
      },
      setHaloSupply: (next) => { supply = next; },
      resolve: () => { void resetSim(); },
      loader: () => undefined,                              // the loader view takes the manager's loader and failure commands through `command`
      failure: () => undefined,
      warn: STREAM_TOOLS ? (message, error) => console.warn(`streaming: ${message}`, error ?? '') : () => undefined,     // a failure reaches the reader as the loader's plate; the console is for the dev build
      ...(wiring ? {
        loaderVisible: (code) => wiring.loaderVisible(code),
        command: (c) => wiring.command(c),
        stage: (code, s) => wiring.stage(code, s),
        facts: (code, f) => wiring.facts(code, f),
        dispatched: (s) => wiring.dispatched(s),
      } : {}),
    };
    const stream = createCityStream(hooks, spawnSheetWorker());
    streamControl = stream;
    setStreamTier = (next) => { if (next !== runtimeTier) { runtimeTier = next; stream.tierChanged(next); } };
    /* A GESTURE IS THE CENTRE MOVING OR A POINTER DOWN, not `isMoving()`: the idle auto-orbit turns the bearing every frame and
       fires `move` on each, which would hold a crossing off for ever. */
    let pointerDown = false, last = map.getCenter(), lastZoom = map.getZoom();
    const sendCamera = (final: boolean): void => {
      const c = map.getCenter(), z = map.getZoom();
      const moved = Math.hypot((c.lng - last.lng) * 67_977, (c.lat - last.lat) * 110_540) > 0.5 || z !== lastZoom;
      last = c; lastZoom = z;
      stream.camera(c.lng, c.lat, !final && (pointerDown || moved), null);
    };
    for (const type of ['mousedown', 'touchstart'] as const) map.on(type, () => { pointerDown = true; });
    for (const type of ['mouseup', 'touchend', 'touchcancel'] as const) map.on(type, () => { pointerDown = false; sendCamera(true); });
    map.on('move', () => sendCamera(false));
    map.on('moveend', () => sendCamera(true));
    if (STREAM_TOOLS) (window as unknown as { __obosStream?: unknown }).__obosStream = {
      report: () => stream.report(), measured: meter?.measured, timings: () => streamTimings, select: (code: string) => stream.select(code), setTier: (tier: ExploreDeviceTier) => setStreamTier?.(tier), map, state: () => ({ ward: state.ward, mean: state.lastMean }),
    };
    wiring?.dispatched(stream.managerState());
    stream.start(areaFromUrl(window.location.search) ?? 'E4');      // a refresh returns to the area in the address bar
    lateStream.bind(stream);                                        // and a choice made while the capability probe ran is applied now, over it
  }
  /* THE WARD FIRST, THEN THE SKY. `mapHasLoaded` unlocks `syncSky`, which refuses
     to touch the style before this moment because doing so stops this very event
     from firing — see the note in `syncSky`. Ordered so the instrument starts
     even if the sky call misbehaves again on a future MapLibre. */
  /* A STREAMING CHUNK THAT CANNOT BE LOADED (a flaky connection, or a deploy that replaced the hashed chunks under an open tab) must not leave Canal Ring undrawn: the page
     falls back to the classic single-area load, exactly what `?stream=0` gives (public audit S1). Anything half-built is dropped first. */
  const streamFailed = (error: unknown): void => {
    if (STREAM_TOOLS) console.warn('streaming could not start; opening the classic page', error);
    if (appDisposed || wardSession.committedWard !== null) return;      // something is already drawn: leave it
    streamControl?.dispose(); streamControl = null; streamSurfaces = null; streamShown = null; streamRise = null;
    void loadWard(INITIAL_AREA);
  };
  const onMapLoad = () => { mapHasLoaded = true; if (STREAM_ON) void startStream().catch(streamFailed); else void loadWard(INITIAL_AREA); syncSky(); };
  map.once('load', onMapLoad);
  void capsReady.then((caps) => {
    if (!appDisposed && caps.mode !== 'isotherm') void ensureRelief();   // every tier — see initSimHost
  }).catch(() => { /* initSimHost owns the documented CPU fallback */ });
  const onVis = () => {
    runtimeVisible = !document.hidden;
    if (runtimeVisible) requestRuntimeFrame('render');
    else frameScheduler.cancelPending();
  };
  document.addEventListener('visibilitychange', onVis);

  /* ── dispose ── */
  return function dispose() {
    appDisposed = true;
    wardSession.dispose();
    prefetchAbort?.abort();
    frameScheduler.dispose();
    clearTimeout(orbitResume);
    nudgeEvents.forEach(ev => cv.removeEventListener(ev, nudgeOrbit));
    cv.removeEventListener('contextmenu', noCtx);
    cv.removeEventListener('pointerdown', onDown as EventListener); cv.removeEventListener('pointermove', onMove as EventListener);
    cv.removeEventListener('pointerup', onUp); cv.removeEventListener('pointercancel', onUp);
    document.removeEventListener('visibilitychange', onVis);
    map.off('style.load', onStyleLoad); map.off('zoom', onZoomForLines); map.off('load', onMapLoad);
    cleanup.forEach(fn => fn());
    closeStreetView();
    relief?.dispose();
    coreField.dispose();
    streamControl?.dispose();
    simHost?.dispose();
    try { map.remove(); } catch { /* ignore */ }
    if (labWindow.__obosMap === map) delete labWindow.__obosMap;
    document.body.classList.remove('studio');
  };
}
