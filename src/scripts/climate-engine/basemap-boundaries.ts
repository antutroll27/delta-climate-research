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
 * inside the two Himalayan windows below. OpenMapTiles carries no side attributes on admin 4, so the Azad Kashmir /
 * Gilgit-Baltistan province lines (inside India's official territory) cannot be told from Indian state lines by tag;
 * a `within` filter drops all of them inside the windows. That costs the Himalayan state lines, which no OBOS area uses.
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

/** Lon/lat windows inside which no OSM sub-national line is drawn: J&K, Ladakh, Gilgit-Baltistan, Aksai Chin; and Arunachal. */
const WINDOWS = [[72, 30, 82, 38], [90, 26, 98, 30]] as const;
const HIMALAYAN_WINDOWS = {
  type: 'MultiPolygon',
  coordinates: WINDOWS.map(([w, s, e, n]) => [[[w, s], [e, s], [e, n], [w, n], [w, s]]]),
} as const;

export type BoundaryRole = 'country' | 'subnational' | 'not-boundary';

// ── reading a style filter ──────────────────────────────────────────────────────────────────────────────────

type Props = Readonly<Record<string, number | string | undefined>>;
const UNKNOWN = Symbol('unknown');
type Val = boolean | number | string | null | typeof UNKNOWN;

/** Evaluates the subset of MapLibre filter expressions OpenMapTiles styles use. Anything else is UNKNOWN, never a guess. */
function ev(e: unknown, p: Props): Val {
  if (typeof e === 'boolean' || typeof e === 'number' || typeof e === 'string') return e;
  if (e === null) return null;
  if (!Array.isArray(e) || typeof e[0] !== 'string') return UNKNOWN;
  const [op, ...args] = e as [string, ...unknown[]];
  switch (op) {
    case 'all': {
      const vs = args.map((a) => ev(a, p));
      return vs.includes(false) ? false : vs.includes(UNKNOWN) ? UNKNOWN : true;
    }
    case 'any': {
      const vs = args.map((a) => ev(a, p));
      return vs.includes(true) ? true : vs.includes(UNKNOWN) ? UNKNOWN : false;
    }
    case '!': {
      const v = ev(args[0], p);
      return v === UNKNOWN ? UNKNOWN : !v;
    }
    case 'get': return typeof args[0] === 'string' ? (p[args[0]] ?? null) : UNKNOWN;
    case 'has': return typeof args[0] === 'string' ? p[args[0]] !== undefined : UNKNOWN;
    case 'literal': return args[0] as Val;
    case 'typeof': {
      const v = ev(args[0], p);
      return v === UNKNOWN ? UNKNOWN : typeof v === 'number' ? 'number' : typeof v === 'string' ? 'string' : 'null';
    }
    case '==': case '!=': case '>=': case '<=': case '>': case '<': {
      const a = ev(args[0], p); const b = ev(args[1], p);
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

/** `country` when the layer's filter can match an admin_level-2 feature of the `boundary` source-layer. */
export function boundaryRole(layer: LayerLike): BoundaryRole {
  if (layer['source-layer'] !== 'boundary') return 'not-boundary';
  if (layer.filter === undefined) return 'country';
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

/**
 * The style with every country-line layer hidden and every sub-national layer scrubbed. Applied to the vendored
 * styles at build time (scripts/build-map-style.mjs) and to every `setStyle` through `transformStyle`.
 */
export function scrubBoundaries(style: StyleSpecification): StyleSpecification {
  return {
    ...style,
    layers: style.layers.map((layer) => {
      const role = boundaryRole(layer as LayerLike);
      if (role === 'country') {
        return { ...layer, layout: { ...((layer as { layout?: object }).layout ?? {}), visibility: 'none' } } as LayerSpecification;
      }
      if (role === 'subnational') {
        return { ...layer, filter: subnationalFilter((layer as { filter?: unknown }).filter) } as LayerSpecification;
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
