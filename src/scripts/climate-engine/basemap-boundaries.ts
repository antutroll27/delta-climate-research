/**
 * basemap-boundaries.ts — whose country lines OBOS draws.
 *
 * THE RULE. Every map OBOS publishes draws its country lines from Natural Earth's India point-of-view layer
 * (`ne_10m_admin_0_countries_ind`) and never from the OSM/OpenMapTiles de facto lines. India's Criminal Law (Amendment)
 * Act 1961 s.2(2) penalises publishing a map of India that does not conform to the Survey of India, and the OpenMapTiles
 * `boundary` layer draws the LoC and the LAC across India's official territory (measured 2026-12-06 over J&K, Ladakh,
 * Aksai Chin and Arunachal: ~1,860 km of admin_level-2 line inside the India-POV polygon at z5+, plus ~700 km of
 * `claimed_by=CN` admin_level-4 line round Arunachal). Evidence: /Volumes/OBOSLab/research/india-boundary/REPORT.md.
 *
 * TWO PARTS, AND BOTH ARE NEEDED.
 *  1. HIDE every basemap layer that can draw an admin_level-2 line, in every style (Slate/Dusk/Petrol, positron).
 *  2. DRAW our own national lines from the India-POV file instead, so the user still sees where a border is
 *     (Kolkata is ~60 km from Bangladesh; that is on screen at the lowest reachable zoom).
 *
 * LAYERS ARE FOUND BY WHAT THEY DRAW, NOT BY ID. Slate calls them `boundary_country_z0-4` and `boundary_country_z5-`;
 * positron calls them `boundary_2` and `boundary_disputed`. The next upstream release may rename again, so a layer is a
 * country line if its filter can match an admin_level-2 feature (`boundaryRole`). A filter this module cannot read is
 * treated as matching: the failure mode of an unreadable filter is a hidden line, never a drawn one.
 *
 * SUB-NATIONAL (admin_level 3-6) LINES are kept, minus anything OSM marks `disputed` or `claimed_by`, minus everything
 * inside the windows below. OpenMapTiles carries no side attributes on admin 4, so the Azad Kashmir / Gilgit-Baltistan
 * province lines (inside India's official territory) cannot be told from Indian state lines by tag; a `within` filter
 * drops all of them inside the windows. That costs the Indian lines within ~80 km of the LoC/LAC and in Arunachal.
 *
 * TEXT: no country/state/province label inside the parts of India held by Pakistan or China, no
 * text at all in Aksai Chin, no sovereignty-bearing name in the held parts (`textLayerFilter`).
 *
 * THREE.JS-FREE and erasable-syntax only: scripts/build-map-style.mjs imports this file under Node's type stripping.
 */
import type { LayerSpecification, Map as MlMap, StyleSpecification } from 'maplibre-gl';

/**
 * THE LOWEST ZOOM THE AREA MAP CAN REACH. Areas open at 15.3. At 9 the view is ~200 km wide at Kolkata's latitude
 * (~140 m per px), so the viewer still gets regional context, while the framing no longer contains the disputed
 * Himalayan frontier from any of our cities and no longer reaches the world view at which the OSM lines drew everything.
 * It is DEFENCE IN DEPTH only: Kolkata is ~60 km from Bangladesh, so a national border is still on screen at 9, which is
 * why the India-POV layer below is required and not optional.
 */
export const MAP_MIN_ZOOM = 9;

export const NATIONAL_LINES_SOURCE = 'delta-india-pov-lines';
export const NATIONAL_LINES_LAYER = 'delta-india-pov-lines';
export const NATIONAL_LINES_URL = '/heat-map/basemap/india-pov-land-boundaries.geojson';
/** The file (~110 KB gzipped) is fetched only once the camera is this far out. Areas open at 15.3, where no border is in view. */
export const NATIONAL_LINES_LOAD_BELOW_ZOOM = 14;
/**
 * The national line is drawn below this zoom only. It is Natural Earth 1:10m simplified to ~330 m in South Asia (~1.7 km
 * elsewhere): at z12 that is ~10 px at Kolkata's latitude, so past it the line would visibly miss the real frontier.
 */
export const NATIONAL_LINES_MAX_ZOOM = 12;

/**
 * Where no OSM sub-national line is drawn. (1) India's territory held by Pakistan or China (HELD_ELSEWHERE's exact parts)
 * dilated by 80 km, simplified 10 km, 0.1 deg: a `within` test on a LINE is passed only by a tile-clipped piece lying
 * wholly inside, so the polygon must contain every z9+ tile (~70 km, plus its clip buffer) that touches those parts, or a
 * Pakistani/Chinese district line crossing its edge would be drawn into PoK or Aksai Chin (measured: an 8-10 km buffer
 * let ~650 km through at z9). (2) Arunachal as a box, 90-98E x 26-30N, behind the claimed_by/disputed tags. Measured on
 * the planet tiles at tile zooms 5-9: 0 km drawn inside the held parts; Indian state lines dropped at z9 down from
 * ~2,240 km (the old 72-82E x 30-38N box) to ~340 km, all in J&K/Ladakh within 80 km of the LoC/LAC.
 */
const HIMALAYAN_WINDOWS = {"type":"MultiPolygon","coordinates":[[[[71.6,36.0],[71.8,36.6],[72.5,37.3],[74.7,37.8],[75.8,37.5],[77.8,36.3],[79.2,36.7],[80.4,36.5],[81.1,36.0],[81.2,35.4],[80.8,34.3],[79.8,33.4],[79.7,33.0],[79.4,32.7],[78.7,32.7],[78.2,33.0],[77.9,34.0],[77.5,34.4],[77.0,34.1],[76.0,33.8],[75.1,33.9],[75.1,32.5],[74.7,32.2],[74.2,32.1],[73.4,32.4],[72.9,32.8],[72.5,34.3],[72.8,35.0],[71.9,35.4],[71.6,36.0]]],[[[90,26],[98,26],[98,30],[90,30],[90,26]]]]} as const;

/**
 * INDIA'S TERRITORY HELD BY PAKISTAN OR CHINA, for the place-label rule below: PoK and Gilgit-Baltistan with the Shaksgam
 * tract, and Aksai Chin. Natural Earth 10m admin-0, India POV `IND` polygon intersected with the default (de facto) POV
 * `PAK` and `CHN` polygons, parts over 500 km^2 (the two that exist; the rest are sub-km^2 digitising slivers), buffered
 * 8 km, simplified 6 km, rounded to 0.01 deg (EPSG:7755; 78 vertices). It covers the exact parts; of the 176 country/state
 * label points in the tiles over the Himalaya it contains only "Gilgit-Baltistan" and "Azad Kashmir" (the nearest Indian
 * state label points, Jammu and Kashmir and Ladakh, lie 88 and 94 km from the exact parts). Generator and measurements:
 * /Volumes/OBOSLab/research/india-boundary/REPORT.md ("Independent audit").
 */
const HELD_ELSEWHERE = {"type":"MultiPolygon","coordinates":[[[[77.74,35.43],[77.73,35.56],[78.05,35.62],[78.63,35.92],[79.1,35.91],[79.31,36.05],[79.77,35.87],[80.05,35.9],[80.37,35.64],[80.41,35.45],[80.12,34.64],[79.92,34.59],[79.76,34.36],[79.62,34.34],[79.63,34.19],[79.45,33.96],[78.98,33.93],[79.1,33.64],[78.98,33.55],[79.0,33.28],[78.72,33.46],[78.63,33.99],[78.66,34.12],[78.9,34.28],[78.23,34.58],[77.93,35.37],[77.74,35.43]]],[[[72.46,35.85],[72.5,36.28],[72.98,36.59],[73.03,36.76],[73.66,36.78],[73.68,36.96],[74.02,36.89],[74.67,37.13],[74.89,37.04],[75.15,37.06],[75.41,36.97],[75.49,36.82],[75.78,36.78],[76.05,36.51],[76.78,36.21],[76.88,35.92],[77.53,35.7],[77.61,35.46],[77.4,35.4],[76.94,35.51],[77.14,35.12],[77.08,34.94],[76.84,34.87],[76.67,34.67],[76.06,34.6],[75.82,34.44],[74.35,34.7],[74.01,34.6],[73.88,34.38],[74.08,34.22],[73.98,34.08],[74.26,34.08],[74.36,33.97],[74.05,33.69],[74.24,33.5],[74.08,33.22],[74.41,32.99],[74.41,32.82],[74.31,32.75],[73.55,33.09],[73.49,33.89],[73.31,34.37],[73.38,34.61],[73.95,34.94],[73.99,35.08],[73.66,35.16],[73.66,35.47],[73.37,35.49],[73.07,35.67],[73.04,35.78],[72.46,35.85]]]]} as const;

export type BoundaryRole = 'country' | 'subnational' | 'not-boundary';

// ── reading a style filter ──────────────────────────────────────────────────────────────────────────────────

type Props = Readonly<Record<string, number | string | undefined>>;
const UNKNOWN = Symbol('unknown');
type Val = boolean | number | string | null | typeof UNKNOWN;

/**
 * Evaluates the subset of MapLibre filter expressions OpenMapTiles styles use. Anything else is UNKNOWN, never a guess.
 * `open`: a property the probe does not name is UNKNOWN rather than absent (the label probes name only `class`).
 */
function ev(e: unknown, p: Props, open = false): Val {
  if (typeof e === 'boolean' || typeof e === 'number' || typeof e === 'string') return e;
  if (e === null) return null;
  if (!Array.isArray(e) || typeof e[0] !== 'string') return UNKNOWN;
  const [op, ...args] = e as [string, ...unknown[]];
  switch (op) {
    case 'all': {
      const vs = args.map((a) => ev(a, p, open));
      return vs.includes(false) ? false : vs.includes(UNKNOWN) ? UNKNOWN : true;
    }
    case 'any': {
      const vs = args.map((a) => ev(a, p, open));
      return vs.includes(true) ? true : vs.includes(UNKNOWN) ? UNKNOWN : false;
    }
    case '!': {
      const v = ev(args[0], p, open);
      return v === UNKNOWN ? UNKNOWN : !v;
    }
    case 'get': return typeof args[0] !== 'string' || (open && !(args[0] in p)) ? UNKNOWN : (p[args[0]] ?? null);
    case 'has': return typeof args[0] !== 'string' || (open && !(args[0] in p)) ? UNKNOWN : p[args[0]] !== undefined;
    case 'literal': return args[0] as Val;
    case 'typeof': {
      const v = ev(args[0], p, open);
      return v === UNKNOWN ? UNKNOWN : typeof v === 'number' ? 'number' : typeof v === 'string' ? 'string' : 'null';
    }
    case '==': case '!=': case '>=': case '<=': case '>': case '<': {
      const a = ev(args[0], p, open); const b = ev(args[1], p, open);
      if (a === UNKNOWN || b === UNKNOWN) return UNKNOWN;
      if (op === '==') return a === b;
      if (op === '!=') return a !== b;
      if (typeof a !== 'number' || typeof b !== 'number') return false;
      return op === '>=' ? a >= b : op === '<=' ? a <= b : op === '>' ? a > b : a < b;
    }
    default: return UNKNOWN;
  }
}

/** Every combination of the OpenMapTiles flags that can accompany an admin_level-2 line. */
const COUNTRY_PROBES: readonly Props[] = (() => {
  const out: Props[] = [];
  for (const disputed of [undefined, 0, 1]) for (const maritime of [undefined, 0, 1]) for (const claimed_by of [undefined, 'CN', 'IN']) {
    out.push({ admin_level: 2, disputed, maritime, claimed_by });
  }
  return out;
})();

interface LayerLike { readonly id: string; readonly type?: string; readonly 'source-layer'?: string; readonly filter?: unknown; readonly layout?: unknown }

/**
 * MapLibre's own test for expression syntax (style-spec `isExpressionFilter`), restated so the main chunk does not pull in
 * the style-spec. A legacy filter such as `["==", "admin_level", 2]` is NOT an expression: `ev` would read its property
 * name as a string literal, and wrapping it in an expression `all` makes the whole style invalid (a blank map). So a
 * legacy filter is never read and never extended: the policy hides its layer instead (fail closed).
 */
export function isExpressionFilter(f: unknown): boolean {
  if (f === true || f === false) return true;
  if (!Array.isArray(f) || f.length === 0) return false;
  switch (f[0]) {
    case 'has': return f.length >= 2 && f[1] !== '$id' && f[1] !== '$type';
    case 'in': return f.length >= 3 && (typeof f[1] !== 'string' || Array.isArray(f[2]));
    case '!in': case '!has': case 'none': return false;
    case '==': case '!=': case '>': case '>=': case '<': case '<=': return f.length !== 3 || Array.isArray(f[1]) || Array.isArray(f[2]);
    case 'any': case 'all': return f.slice(1).every((c) => typeof c === 'boolean' || isExpressionFilter(c));
    default: return true;
  }
}

/** A source-layer that holds administrative boundaries under any schema we may be served (OpenMapTiles `boundary`,
 *  Shortbread `boundaries`, others' `admin`/`admin_lines`). Matching by pattern, not by the one name, fails closed. */
const BOUNDARY_SOURCE_LAYER = /bound|admin/i;

/**
 * `country` when the layer can draw an admin_level-2 feature: its filter can match one, it has no filter, its filter is
 * legacy syntax, or it reads `boundary`-like data this module does not know. Fail closed: `country` means hidden.
 */
export function boundaryRole(layer: LayerLike): BoundaryRole {
  const sl = layer['source-layer'];
  const isBoundary = (typeof sl === 'string' && BOUNDARY_SOURCE_LAYER.test(sl)) || JSON.stringify(layer.filter ?? null).includes('admin_level');
  if (!isBoundary) return 'not-boundary';
  if (sl !== 'boundary' || layer.filter === undefined || !isExpressionFilter(layer.filter)) return 'country';
  return COUNTRY_PROBES.some((p) => ev(layer.filter, p) !== false) ? 'country' : 'subnational';
}

// ── the policy, as a pure function over a style (build time, setStyle, tests) ────────────────────────────────

const WITHIN_CLAUSE = ['!', ['within', HIMALAYAN_WINDOWS]] as const;
const DISPUTE_CLAUSES = [['!=', ['get', 'disputed'], 1], ['!', ['has', 'claimed_by']]] as const;

/** The filter a sub-national layer must carry. Idempotent: a filter that already ends in the `within` clause is returned as is. */
export function subnationalFilter(filter: unknown): unknown[] {
  const clean = [...DISPUTE_CLAUSES, WITHIN_CLAUSE];
  if (Array.isArray(filter) && JSON.stringify(filter.slice(-1)[0]) === JSON.stringify(WITHIN_CLAUSE)) return filter as unknown[];
  return filter === undefined ? ['all', ...clean] : ['all', filter, ...clean];
}

/** The Aksai Chin part of HELD_ELSEWHERE (same derivation). */
const AKSAI_CHIN = {"type":"Polygon","coordinates":[[[77.74,35.43],[77.73,35.56],[78.05,35.62],[78.63,35.92],[79.1,35.91],[79.31,36.05],[79.77,35.87],[80.05,35.9],[80.37,35.64],[80.41,35.45],[80.12,34.64],[79.92,34.59],[79.76,34.36],[79.62,34.34],[79.63,34.19],[79.45,33.96],[78.98,33.93],[79.1,33.64],[78.98,33.55],[79.0,33.28],[78.72,33.46],[78.63,33.99],[78.66,34.12],[78.9,34.28],[78.23,34.58],[77.93,35.37],[77.74,35.43]]]} as const;

/**
 * Aksai Chin dilated 80 km (simplified 10 km, 0.1 deg; 17 vertices), for LINE text (river, lake and road names). `within`
 * passes a tile-clipped line piece only when the whole piece is inside, so, as for HIMALAYAN_WINDOWS, the polygon must
 * hold every z9+ tile that touches Aksai Chin. Cost: line text (not point labels) in eastern Ladakh within 80 km of the
 * LAC (Pangong, Chushul, Nubra) is not drawn; Leh and Kargil are outside it.
 */
const AKSAI_CHIN_WIDE = {"type":"Polygon","coordinates":[[[77.5,34.3],[76.9,35.3],[77.0,35.8],[77.3,36.1],[78.4,36.5],[79.3,36.7],[80.3,36.5],[81.1,35.8],[81.2,35.3],[80.8,34.4],[79.8,33.4],[79.6,32.9],[79.2,32.6],[78.6,32.7],[78.1,33.0],[77.9,34.0],[77.5,34.3]]]} as const;

/**
 * TEXT. OpenMapTiles carries OSM `place=state` points for the Pakistani-administered "Azad Kashmir" and "Gilgit-Baltistan"
 * (Slate/Dusk/Petrol draw `place_state` up to z12), and Aksai Chin is labelled entirely in Chinese: ~90 settlement names
 * (e.g. 昆玉村), lake and river names (阿克赛钦河 "Aksai Chin River", 红山湖) and road names (天神公路), measured on the planet
 * tiles 2026-12-06. Every text layer of the vector source therefore carries these rules, as filter clauses:
 *  1. NO TEXT AT ALL inside Aksai Chin: points within AKSAI_CHIN, lines within AKSAI_CHIN_WIDE, whatever the layer.
 *  2. No sovereignty-bearing name inside the held parts: a name containing Azad (Kashmir), AJK, Gilgit-Baltistan, Pakistan,
 *     Xinjiang or Tibet, in Latin, Urdu or Chinese script (not 'china', which would hide the PoK town Chinari) (e.g. the village "Rangla Azad Jammu Kashmir"), points
 *     within HELD_ELSEWHERE, lines within HIMALAYAN_WINDOWS. Ordinary local names stay: Survey of India maps name Gilgit,
 *     Skardu and Muzaffarabad, their rivers and their peaks. The cost of the substring test is a few PoK names such as
 *     Azad Pattan.
 *  3. On the layers that can draw one, no country, state or province label inside HELD_ELSEWHERE.
 * A polygon-geometry text feature (OpenMapTiles has none in these source-layers) passes neither `within`; a layer whose
 * filter is legacy syntax cannot be extended and is hidden (fail closed).
 */
const SOVEREIGN_CLAUSE = ['!', ['all', ['match', ['get', 'class'], ['country', 'state', 'province'], true, false], ['within', HELD_ELSEWHERE]]] as const;
const IS_POINT = ['match', ['geometry-type'], ['Point', 'MultiPoint'], true, false] as const;
const IS_LINE = ['match', ['geometry-type'], ['LineString', 'MultiLineString'], true, false] as const;
const SOVEREIGN_TERMS = ['azad', 'ajk', 'gilgit-baltistan', 'gilgit baltistan', 'pakistan', 'xinjiang', 'tibet', 'xizang',
  'آزاد', 'پاکستان', 'گلگت بلتستان', '中国', '新疆', '西藏'] as const;
const NAMES = ['downcase', ['concat', ...['name', 'name:latin', 'name:nonlatin', 'name_en', 'name:en', 'name_int']
  .flatMap((k) => [['coalesce', ['get', k], ''], '|'])]] as const;
/**
 * Tiles below z9 reach the screen only as the far horizon of a pitched view at the z9 floor, and their line pieces are
 * longer than AKSAI_CHIN_WIDE is wide (measured: two positron river labels at z6-z8 whose pieces run on into Xinjiang).
 * Below tile zoom 9, no line text inside this box (one z5 tile of margin round Aksai Chin).
 */
const AKSAI_CHIN_FAR = { type: 'Polygon', coordinates: [[[66, 24], [92, 24], [92, 46], [66, 46], [66, 24]]] } as const;
const TEXT_CLAUSE = ['!', ['any',
  ['all', IS_POINT, ['within', AKSAI_CHIN]],
  ['all', IS_LINE, ['within', AKSAI_CHIN_WIDE]],
  ['all', ['<', ['zoom'], 9], IS_LINE, ['within', AKSAI_CHIN_FAR]],
  ['all', ['let', 'names', NAMES, ['any', ...SOVEREIGN_TERMS.map((t) => ['in', t, ['var', 'names']])]],
    ['any', ['all', IS_POINT, ['within', HELD_ELSEWHERE]], ['all', IS_LINE, ['within', HIMALAYAN_WINDOWS]]]],
]] as const;

/** Every text layer of a vector source (place, water, waterway, road and aerodrome names, POIs, peaks, shields). */
export function isTextLayer(layer: LayerLike): boolean {
  return layer.type === 'symbol' && typeof layer['source-layer'] === 'string';
}

const SOVEREIGN_PROBES: readonly Props[] = ['country', 'state', 'province'].map((c) => ({ class: c }));

/** Whether a place-label filter can match a country, state or province point (unreadable or absent counts as can). */
function canLabelSovereign(filter: unknown): boolean {
  if (filter === undefined || !isExpressionFilter(filter)) return true;
  return SOVEREIGN_PROBES.some((p) => ev(filter, p, true) !== false);
}

/** The filter a text layer must carry: TEXT_CLAUSE, and on a `place` layer that can draw one, SOVEREIGN_CLAUSE. Idempotent. */
export function textLayerFilter(filter: unknown, sourceLayer?: string): unknown[] {
  if (Array.isArray(filter) && JSON.stringify(filter.slice(-1)[0]) === JSON.stringify(TEXT_CLAUSE)) return filter as unknown[];
  const clauses = sourceLayer === 'place' && canLabelSovereign(filter) ? [SOVEREIGN_CLAUSE, TEXT_CLAUSE] : [TEXT_CLAUSE];
  return filter === undefined ? ['all', ...clauses] : ['all', filter, ...clauses];
}

/**
 * The style with every country-line layer hidden and every sub-national layer scrubbed. Applied to the vendored
 * styles at build time (scripts/build-map-style.mjs) and to every `setStyle` through `transformStyle`.
 */
const hidden = (layer: LayerSpecification): LayerSpecification =>
  ({ ...layer, layout: { ...((layer as { layout?: object }).layout ?? {}), visibility: 'none' } }) as LayerSpecification;

export function scrubBoundaries(style: StyleSpecification): StyleSpecification {
  return {
    ...style,
    layers: style.layers.map((layer) => {
      const role = boundaryRole(layer as LayerLike);
      if (role === 'country') return hidden(layer);
      if (role === 'subnational') {
        return { ...layer, filter: subnationalFilter((layer as { filter?: unknown }).filter) } as LayerSpecification;
      }
      if (isTextLayer(layer as LayerLike)) {
        const filter = (layer as { filter?: unknown }).filter;
        if (filter !== undefined && !isExpressionFilter(filter)) return hidden(layer);
        return { ...layer, filter: textLayerFilter(filter, (layer as LayerLike)['source-layer']) } as LayerSpecification;
      }
      return layer;
    }),
  };
}

/** `transformStyle` for `map.setStyle`: runs `inner` (the paper recolour, or nothing) and then the boundary policy. */
export function withBoundaryPolicy(
  inner?: (previous: StyleSpecification | undefined, next: StyleSpecification) => StyleSpecification,
): (previous: StyleSpecification | undefined, next: StyleSpecification) => StyleSpecification {
  return (previous, next) => scrubBoundaries(inner ? inner(previous, next) : next);
}

// ── the policy, on a live map (every style.load) ────────────────────────────────────────────────────────────

/** Re-applies the policy to the loaded style. Belt and braces behind `scrubBoundaries`: it covers the very first style. */
export function applyBoundaryPolicy(map: MlMap): void {
  const style = map.getStyle();
  if (!style) return;
  for (const layer of style.layers) {
    const role = boundaryRole(layer as LayerLike);
    if (role === 'country') {
      if (map.getLayoutProperty(layer.id, 'visibility') !== 'none') map.setLayoutProperty(layer.id, 'visibility', 'none');
    } else if (role === 'subnational') {
      const next = subnationalFilter((layer as { filter?: unknown }).filter);
      if (next !== (layer as { filter?: unknown }).filter) map.setFilter(layer.id, next as never);
    } else if (isTextLayer(layer as LayerLike)) {
      const filter = (layer as { filter?: unknown }).filter;
      if (filter !== undefined && !isExpressionFilter(filter)) {
        if (map.getLayoutProperty(layer.id, 'visibility') !== 'none') map.setLayoutProperty(layer.id, 'visibility', 'none');
        continue;
      }
      const next = textLayerFilter(filter, (layer as LayerLike)['source-layer']);
      if (next !== filter) map.setFilter(layer.id, next as never);
    }
  }
}

// ── our own national lines (Natural Earth India-POV) ────────────────────────────────────────────────────────

export type Theme = 'dark' | 'studio';

/** Paint copied from the old OpenMapTiles country layers of each theme, so the line keeps its subdued look. */
export function nationalLinesLayer(theme: Theme): LayerSpecification {
  const paint = theme === 'dark'
    ? {
      'line-color': 'hsl(0,0%,23%)', 'line-opacity': 1,
      'line-width': ['interpolate', ['exponential', 1.1], ['zoom'], 3, 1, 22, 20],
      'line-blur': ['interpolate', ['linear'], ['zoom'], 0, 0.4, 22, 4],
    }
    : {
      'line-color': 'hsl(0,0%,70%)',
      'line-opacity': ['interpolate', ['linear'], ['zoom'], 0, 0.4, 4, 1],
      'line-width': ['interpolate', ['linear'], ['zoom'], 3, 1, 5, 1.2, 12, 3],
    };
  return {
    id: NATIONAL_LINES_LAYER, type: 'line', source: NATIONAL_LINES_SOURCE,
    maxzoom: NATIONAL_LINES_MAX_ZOOM,
    layout: { 'line-cap': 'round', 'line-join': 'round' }, paint,
  } as LayerSpecification;
}

/** Where the old country lines sat: just below the first symbol layer, so labels stay on top of the line. */
function firstSymbolLayerId(map: MlMap): string | undefined {
  return map.getStyle()?.layers.find((l) => l.type === 'symbol')?.id;
}

/** True once the camera is far enough out for a border to be in view. */
export function wantsNationalLines(zoom: number): boolean {
  return zoom <= NATIONAL_LINES_LOAD_BELOW_ZOOM;
}

/** Adds the India-POV line source and layer if the camera is out far enough and they are not already there. */
export function ensureNationalLines(map: MlMap, theme: Theme): void {
  if (!wantsNationalLines(map.getZoom())) return;
  if (!map.getSource(NATIONAL_LINES_SOURCE)) map.addSource(NATIONAL_LINES_SOURCE, { type: 'geojson', data: NATIONAL_LINES_URL });
  if (!map.getLayer(NATIONAL_LINES_LAYER)) map.addLayer(nationalLinesLayer(theme), firstSymbolLayerId(map));
}
