/**
 * Every `/heat-map/data/…` URL the twin fetches, built in ONE place.
 *
 * THE DEFECT THIS EXISTS TO PREVENT. Sixteen call sites — heat-map-app.ts ×10,
 * ward-loader.ts ×3, surface-raster.ts ×2, provenance.ts ×1, counted with
 * `grep -rn 'heat-map/data/\${' src/scripts/climate-engine/` — interpolate a bare
 * ward id straight into a URL:
 *
 *     fetch(`/heat-map/data/${name}-trees.json`)
 *
 * That is correct exactly while an area id is ONE slug. The scope migration makes
 * the id `in/kolkata/ballygunge`, and all sixteen then ask the server for
 * `/heat-map/data/in/kolkata/ballygunge-trees.json`.
 *
 * That would be survivable if it were loud. It is not. FOURTEEN OF THE SIXTEEN
 * SWALLOW THE FAILURE — six behind `optional(...)`, five behind
 * `.catch(() => ({ ways: [] }))` or `.catch(() => null)`, two behind a `try` that
 * returns null, one behind a bare `catch` — because a ward may legitimately have
 * no water layer and no trees. Only the ward's own `.json` (heat-map-app.ts:941,
 * ward-loader.ts:32) would throw. So the map renders a city with no trees, no
 * roads and no provenance, which at a glance is indistinguishable from a city that
 * HAS been rendered, and the only evidence is 404s in a console nobody has open.
 * Silent degradation is the failure mode this codebase keeps paying for, and
 * fixing it by search-and-replace leaves the seventeenth call site free to
 * reintroduce it. Hence a choke point: once Task 4 lands, this module is the only
 * place allowed to write the string `/heat-map/data/`.
 *
 * THE URL SHAPE IS DELIBERATELY NOT THE KEY SHAPE. The key is hierarchical and
 * the files stay flat — `in/kolkata/ballygunge` reads `/heat-map/data/ballygunge.json`.
 * NOTHING ON DISK MOVES. Rearranging thirty-odd shipped artefacts into
 * country/city directories would also mean rewriting the Python emitters, the
 * STAC asset hrefs in `scripts/standards/stac.ts`, the CityJSON and ward-record
 * readers, and the freshness check that names them — real risk, and not one pixel
 * of it visible to a reader. This module is the seam where the two shapes are
 * allowed to differ, and the only one.
 *
 * NOTHING CONSUMES THIS YET. Task 3 is additive, like Task 2 before it: the
 * builder has to exist and be proven against the actual contents of
 * `public/heat-map/data/` before sixteen live fetches are pointed at it. The
 * build-time readers are a SEPARATE problem and not this module's: two of them
 * (`standards/ward-record.ts`, `standards/cityjson.ts`) resolve filesystem paths
 * under `public/`, not URLs, and `standards/stac.ts` emits hrefs rather than
 * fetching them.
 */

import type { HyderabadAreaId } from '../../../data/hyderabad-copy.ts';
import { DEFAULT_AREA, REGISTRY, splitKey, type AreaKey } from './registry.ts';

/** The tool's URL root. The one literal; the data directory and every area page compose it. */
const ROOT = '/heat-map/';

/** The served directory. */
const DATA = `${ROOT}data/`;

/**
 * Wards with an authored glTF city, and where it is served.
 *
 * A LIST RATHER THAN A PROBE, for two reasons. It keeps a Kolkata ward from
 * issuing a 404 and from downloading the GLTF/Draco chunk at all, and it lets
 * the renderer decide synchronously whether to extrude — extruding 11,025
 * bevelled footprints and then throwing them away is the cost this avoids.
 * It cannot drift from the directory: bangalore-building-model.test.mjs asserts
 * the two are equal.
 *
 * HERE, NOT IN explore/building-model.ts, which imports three.js at module scope.
 * Ward prefetch needs this answer from outside the lazy relief chunk, and asking
 * building-model would pull three.js into the main bundle. This module is
 * three-free by construction, and heat-explore-module-boundary.test.mjs walks its
 * imports transitively to keep it so. It is also the one module allowed to spell
 * a data URL; building-model.ts used to spell this one by hand.
 */
export const MODEL_WARDS: readonly string[] = ['indiranagar', 'mg-road', 'whitefield'];

export function modelPath(areaId: string): string | null {
  return MODEL_WARDS.includes(areaId) ? `${ROOT}models/${areaId}.glb` : null;
}

/**
 * THE AREAS WHOSE STATISTICS ARE TAKEN OVER AN ADMINISTRATIVE POLYGON rather than
 * over their square, by full area key. Ballygunge is KMC Ward 68 (founder,
 * 2026-10-02); the boundary artefact is written by scripts/build-ward-mask.py.
 *
 * NOT A KEY OF `AreaPaths`, on purpose, and in `modelPath`'s shape: the boundary is
 * optional per area, while every walker of `AreaPaths` (the on-disk check, the
 * prefetch plan, the layer registry) treats each key as a file every published
 * area ships. Null means the area's square IS its study area.
 */
export const WARD_MASK_AREAS: readonly string[] = ['in/kolkata/ballygunge'];

export function wardMaskPath(key: AreaKey): string | null {
  return WARD_MASK_AREAS.includes(key) ? `${DATA}${splitKey(key).area}-ward.json` : null;
}

/**
 * The surface-raster sidecar — ONE file for every area, not one per area.
 *
 * It belongs here rather than in `paths()` or `cityPaths()` because it is
 * neither per-area nor per-city: it is a single manifest keyed internally by
 * area id, carrying each raster's level (`dc-urs-scalar` or `measured`) and its
 * means. Left as a literal in surface-raster.ts it was the one hand-built data
 * URL in the engine, which is exactly what obos-scope's guard refuses.
 */
export const SURFACE_META = `${DATA}surface-meta.json`;

/**
 * The PAGE url for an area — `/heat-map/in/kolkata/ballygunge/`.
 *
 * A DIFFERENT SHAPE FROM THE DATA URLS ABOVE AND BELOW, deliberately, and this is
 * the file that is allowed to know both. The key is hierarchical and the page URL
 * follows it segment for segment, because a URL is the one place the hierarchy is
 * the point — it is what makes a view shareable, bookmarkable and linkable from a
 * deck. The artefacts stay flat (`/heat-map/data/ballygunge.json`) for the reason
 * the header gives: nothing on disk moves.
 *
 * THE TRAILING SLASH IS LOAD-BEARING. `Astro.site` + `Astro.url.pathname` build the
 * canonical link and the sitemap entry with one, because the build format is
 * `directory` and every route is emitted as `…/index.html`. An in-app href written
 * without it is a different string from the canonical it points at, and whether
 * that costs a 301 or a 404 is decided by host configuration rather than by
 * anything in this repo — Vercel and `astro preview` do not agree. So every link
 * this function emits is byte-identical to the canonical of the page it opens.
 *
 * Built from `splitKey`, never by pasting the key into the path. They happen to
 * produce the same string today; they would stop the moment a slug contained a
 * character the key tolerates and a path segment does not, and registry.ts check 8
 * is the guard that keeps that from being reachable at all.
 */
export function areaPath(key: AreaKey): string {
  const { country, city, area } = splitKey(key);
  return `${ROOT}${country}/${city}/${area}/`;
}

/** Where `/heat-map` with nothing after it goes. See `DEFAULT_AREA`. */
export const DEFAULT_AREA_PATH = areaPath(DEFAULT_AREA);

/** The eleven per-area artefacts. Names are the callers' vocabulary, not the files'. */
export interface AreaPaths {
  readonly ward: string;
  readonly terrain: string;
  readonly water: string;
  readonly roads: string;
  readonly labels: string;
  readonly provenance: string;
  readonly trees: string;
  readonly surface: string;
  readonly canopy: string;
  readonly layers: string;
  readonly pv: string;
}

/**
 * The city-level artefacts, `null` where the city declares none.
 *
 * `heatwave-percentiles.json` and `dc-urs-inputs.json` sit beside the ward files
 * under names that imply they are global. They are not. The first carries a
 * `city` key reading "Kolkata"; the second a `wards` key listing exactly
 * ballygunge, baruipur and barrackpore. Serving them to a second city would give
 * it Kolkata's heatwave percentiles — a number that is plausible, wrong, and
 * attached to nothing that would flag it. So the stems are declared per city in
 * the registry's `data` block, and a city that declares none gets `null` here
 * rather than inheriting Kolkata's by default.
 */
export interface CityPaths {
  readonly heatwave: string | null;
  readonly dcUrs: string | null;
}

/** `null` stem in, `null` URL out — a declared absence, never a guessed filename. */
const cityUrl = (stem: string | null): string | null => (stem === null ? null : `${DATA}${stem}.json`);

/* The registry read through a WIDENED view — the same move registry.ts's own
   walkers make with `COUNTRIES`, and needed for the same reason: every fact below
   is a property of the TREE, not of which countries happen to be in it today.
   Without it `Object.entries` cannot infer past the second level, because
   `cityEntry.areas` is a UNION of Kolkata's three-key object and Dubai's, with no
   index signature on either — TS gives up and hands back `unknown`, and
   `areaEntry.shipsData` becomes ts(18046). Measured, not assumed: that is the
   error `astro check` gave this file before the annotations below existed.

   The element types are DERIVED from REGISTRY, never re-declared. registry.ts
   keeps `CityEntry` and `AreaEntry` private, and hand-copying their shape here
   would create a second contract free to drift from the first — an area gains a
   field, this copy does not, and the walk quietly stops seeing it. That is the
   divergence the whole scope design was written against, so the compiler derives
   it instead. `ValuesOf` is a distributive conditional rather than a plain
   `T[keyof T]`: `keyof` over a union yields the INTERSECTION of its members' keys,
   which for `{ kolkata } | { dubai }` is `never`. The `extends unknown` splits the
   union first so each member is indexed by its own keys. */
type ValuesOf<T> = T extends unknown ? T[keyof T] : never;
type CityEntry = ValuesOf<ValuesOf<typeof REGISTRY>['cities']>;
type AreaEntry = ValuesOf<CityEntry['areas']>;

/* One walk of the registry at module load, mirroring `AREA_PARTS` next door: the
   facts are REMEMBERED rather than looked up through a widened index later. Two
   things come out of it.

   SHIPPING holds the area keys with artefacts behind them. CITY_DATA is keyed by
   "country/city" and NOT by area key, because city-level artefacts are a property
   of the city — one entry per area would be three identical copies of Kolkata's
   two stems, free to disagree with each other, which is the duplication the
   registry's own header was written against.

   CITY_DATA takes every city in the tree, including one with no areas. That makes
   it a strict superset of the cities `splitKey` can name, which is what lets the
   lookup in `cityPaths` treat a miss as impossible rather than as an absence. */
const SHIPPING = new Set<string>();
const CITY_DATA = new Map<string, CityPaths>();
for (const [country, entry] of Object.entries(REGISTRY)) {
  const cities: Readonly<Record<string, CityEntry>> = entry.cities;
  for (const [city, cityEntry] of Object.entries(cities)) {
    CITY_DATA.set(`${country}/${city}`, Object.freeze({
      heatwave: cityUrl(cityEntry.data.heatwave),
      dcUrs: cityUrl(cityEntry.data.dcUrs),
    }));
    const areas: Readonly<Record<string, AreaEntry>> = cityEntry.areas;
    for (const [areaId, areaEntry] of Object.entries(areas)) {
      /* DRAWABLE, not shipsData: this set decides whether the INSTRUMENT can
         obtain URLs. Bengaluru ships the map's six artefacts and none of the
         catalogue's five, so gating here on the catalogue flag returned null
         and the city drew nothing. See AreaEntry in registry.ts. */
      if (areaEntry.drawable) SHIPPING.add(`${country}/${city}/${areaId}`);
    }
  }
}

/**
 * THE OPTIONAL PER-AREA ARTEFACTS, and which areas DECLARE them (QA M10).
 *
 * `paths()` names eleven files for every drawable area. Six are the map's and every drawable area ships them; these five are
 * optional, and a city that does not ship one used to request it anyway and log a 404 (Hyderabad: fifteen a load, its neighbours'
 * prefetch included). Every consumer already treats a miss as "absent" (no street names, no footprint provenance, no canopy raster,
 * no solar screen, no layer manifest), so NOT REQUESTING an undeclared file changes nothing but the request.
 *
 * AN AREA ABSENT FROM `DECLARED_OPTIONAL` DECLARES ALL FIVE: Kolkata, Bengaluru and Amsterdam keep exactly today's requests (their
 * 404s included), so no frozen city moves. Only an area listed here is narrowed. `paths()` itself is unchanged (the layer registry
 * reads its URLs to decide which layer rows exist); the fetch sites ask `declaresOptional` first.
 */
export const OPTIONAL_ARTEFACTS = ['labels', 'provenance', 'canopy', 'layers', 'pv'] as const;
export type OptionalArtefact = (typeof OPTIONAL_ARTEFACTS)[number];

/**
 * HYDERABAD'S OPTIONAL ARTEFACTS, per area: each list names the optional files that area ships, and an area is listed with a file only
 * once that file is on disk (tests/unit/hyderabad-optional-artefacts.test.mjs fails for a declared file that is missing). Every area
 * ships its street names ({area}-road-labels.geojson) and footprint provenance ({area}-provenance.json). 'pv' (pv-{area}.json) turns
 * the Solar screen on for that area (the rail's Solar item, the card's solar block and the best-roofs list), and only the areas whose
 * file is on disk and passed its gate list it, which is not every area yet; the card's payback wording needs a cost basis as well (solar-cost.ts), which Hyderabad has none of. An area whose pv file failed a gate (prereg 2026-12-15)
 * must be left WITHOUT 'pv': it then keeps the disabled Solar item. No canopy raster or layer manifest ships yet.
 */
export const HYDERABAD_OPTIONAL_ARTEFACTS: Readonly<Record<HyderabadAreaId, readonly OptionalArtefact[]>> = {
  /* TRIAL (feat/hyderabad-solar-release): 'pv' only for the areas whose pv file is committed on the data branch. Add 'pv' to an area here AND in tests/fixtures/hyderabad-shipping-areas.json when its file lands. */
  'jubilee-hills': ['labels', 'provenance', 'pv'],
  'hitec-madhapur': ['labels', 'provenance'],
  'gachibowli-iiit': ['labels', 'provenance', 'pv'],
  /* wave 2: labels and provenance only until the area's pv file lands */
  'moosapet-erragadda': ['labels', 'provenance', 'pv'],
  'ameerpet-punjagutta': ['labels', 'provenance'],
  'hussain-sagar': ['labels', 'provenance'],
  'kokapet-neopolis': ['labels', 'provenance'],
  'financial-district': ['labels', 'provenance'],
};

const DECLARED_OPTIONAL: ReadonlyMap<string, readonly OptionalArtefact[]> = new Map(
  Object.entries(HYDERABAD_OPTIONAL_ARTEFACTS).map(([area, list]) => [`in/hyderabad/${area}`, list] as const),
);

/** Whether area `key` ships optional artefact `a`: true for every area that declares nothing (today's behaviour), else its list. */
export function declaresOptional(key: string, a: OptionalArtefact): boolean {
  const list = DECLARED_OPTIONAL.get(key);
  return list === undefined || list.includes(a);
}

/** Whether `key` NAMES artefact `a` in its own list, as against declaring it by default (`declaresOptional`): the difference between "this
    area was told to ship it" and "nothing was said about this area". */
export function listsOptional(key: string, a: OptionalArtefact): boolean {
  return DECLARED_OPTIONAL.get(key)?.includes(a) === true;
}

/** The URL of an optional artefact of `key` to REQUEST, or null when the area does not declare it (so nothing is fetched). */
export function optionalUrl(key: string, p: AreaPaths, a: OptionalArtefact): string | null {
  return declaresOptional(key, a) ? p[a] : null;
}

/** The dev streaming build's pointer to the Amsterdam layer files on R2 (streaming/data-source.ts); same flat directory as the files it lists. */
export const STREAM_MANIFEST = `${DATA}ams-r2-manifest.json`;
/** The same for the per-area bundles (`.obosb`, streaming/area-bundle.ts): one object per area instead of six. Missing or malformed, the loader falls back to STREAM_MANIFEST's files. */
export const STREAM_BUNDLE_MANIFEST = `${DATA}ams-r2-bundles.json`;

/**
 * The artefact URLs of a SHEET of a streamed city, by area id: the same flat directory and file names as `paths()`, for an
 * area that is not `drawable` (the sheets other than Canal Ring are nameable, not reachable, until TILED_CITY_READY) and so
 * gets `null` from `paths()`. Only whole-city streaming (streaming-host/, dev-flagged) asks for these. A sheet ships no
 * labels, provenance, canopy, layers or PV artefact; those fields are empty strings, and the streamed loader never reads them.
 */
export function streamedAreaPaths(areaId: string): AreaPaths {
  const d = `${DATA}${areaId}`;
  return {
    ward: `${d}.json`, terrain: `${d}-terrain.json`, water: `${d}-water.json`, roads: `${d}-roads.json`, labels: '',
    provenance: '', trees: `${d}-trees.json`, surface: `${d}-surface.png`, canopy: '', layers: '', pv: '',
  };
}

/**
 * Every artefact URL for one area, or `null` when the area ships none.
 *
 * THE AREA ID IS THE FILE STEM, and there is deliberately no `stem` field
 * anywhere — a reader will look for one, so: both sides come from
 * `src/data/wards.ts`. The Python pipeline emits each artefact under the ward id,
 * and `assertRegistryLogic` check 7 with `areaTableDrift` pins the registry's
 * data-shipping ids to that same table in BOTH directions, so the two cannot
 * drift apart without a test failing. A `stem` field could only ever be a second
 * copy of a name we already have, free to disagree with the first — which is
 * exactly the divergence the registry exists to stop (five Python scripts carried
 * private ward tables and were already 10–44 m apart; nothing failed).
 */
export function paths(key: AreaKey): AreaPaths | null {
  /* splitKey first, and not only for the stem. It is the one thing separating
     "registered, ships nothing" — `null`, a deliberate answer — from "not an area
     at all", which throws. Collapse the two and a mistyped key returns `null` and
     reads as a disabled city, putting the typo back in the class of faults this
     whole module was written to end. */
  const { area } = splitKey(key);

  /* Dubai is registered so it can be NAMED — the gap between its tier and
     Kolkata's IS the funding ask — but it ships nothing. Returning `null` rather
     than a URL makes it unreachable BY CONSTRUCTION: a caller that cannot obtain a
     URL cannot fire a request that 404s, and cannot half-render a city from three
     files out of eleven. That is stronger than every caller remembering to check. */
  if (!SHIPPING.has(key)) return null;

  return {
    ward: `${DATA}${area}.json`,
    terrain: `${DATA}${area}-terrain.json`,
    water: `${DATA}${area}-water.json`,
    roads: `${DATA}${area}-roads.json`,
    labels: `${DATA}${area}-road-labels.geojson`,
    provenance: `${DATA}${area}-provenance.json`,
    trees: `${DATA}${area}-trees.json`,
    surface: `${DATA}${area}-surface.png`,
    canopy: `${DATA}${area}-canopy.png`,
    layers: `${DATA}${area}-layers.json`,
    pv: `${DATA}pv-${area}.json`,
  };
}

/**
 * The city-level artefacts for the city an area belongs to.
 *
 * Total, unlike `paths`: a city always HAS a city-level answer, it is just `null`
 * for both stems when the city declares none. There is no third state to signal,
 * so there is no whole-object `null` to force every caller through a check that
 * would tell them nothing.
 */
export function cityPaths(key: AreaKey): CityPaths {
  const { country, city } = splitKey(key);
  const built = CITY_DATA.get(`${country}/${city}`);
  if (built === undefined) {
    /* Unreachable: the walk above records EVERY city in the registry, and
       `splitKey` only ever returns parts that the registry's own walk recorded, so
       a hit is guaranteed. It throws rather than falling back to
       `{ heatwave: null, dcUrs: null }` because that fallback would be
       indistinguishable from a city that legitimately declares no artefacts — the
       silent-degradation shape again, at the one place it could still get in. */
    throw new Error(`scope/paths: "${key}" names no city in the registry`);
  }
  return built;
}
