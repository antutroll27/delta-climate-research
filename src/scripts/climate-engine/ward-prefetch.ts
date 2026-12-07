/**
 * PREFETCH THE CITY'S OTHER WARDS ONCE THE FIRST HAS LOADED.
 *
 * Measured on production (Kolkata wards) under Slow 4G: switching back to a ward
 * already visited took 393 ms; to one not yet visited, 2,238 and 2,176 ms.
 *
 * WHAT THIS BUYS, AND WHAT IT DOES NOT. Every ward file loads through a plain
 * fetch, so fetching the same URLs in the background puts their bodies in the HTTP
 * cache. The deployment sends `max-age=0, must-revalidate`, so a prefetched switch
 * still revalidates each file, but gets 304s with no body (measured in Chrome). It
 * does NOT take the 393 ms revisit path: a revisit is served from loadWard's
 * in-memory caches with no request and no parse, while a prefetched first visit
 * still parses and decodes everything.
 *
 * The cost is data the reader may never use: two sibling wards, about 3.4-4.0 MB
 * raw per Bengaluru visit. So this backs off for Save-Data and 2G, fetches one ward
 * at a time, and is aborted the moment a real ward load begins.
 *
 * A CITY WITH MORE THAN THREE AREAS WARMS PART OF ITSELF (Hyderabad final audit S4).
 * Warming every sibling was sized for three-area cities: on Hyderabad's eight it
 * fetched seven areas, about 4.1 MB gzipped per visit, and Safari exposes no
 * connection hint for the Save-Data check to read. Such a city warms its showcase
 * (cities.ts `showcase`, where the NEW CITY card and the picker land) and the two
 * areas whose centres are nearest the open one. A city of three or fewer areas
 * (Kolkata, Bengaluru) warms every sibling in declaration order, exactly as before.
 * ONCE PER VISIT, PLANNED FROM THE LANDING AREA (Fable FE re-check N4): heat-map-app.ts
 * latches `prefetchDone` after the first run that completes, so the plan is made from
 * the area open when that run started (the landing area, unless a switch aborted the
 * first run). Later switches are not re-planned: in a large city an area that is
 * near a later area but not near the landing one is fetched cold.
 * Amsterdam's sheets are not areas here (`areaKeysInCity` leaves them out; they
 * stream through streaming/sheet-manager.ts), so Canal Ring has no sibling to warm.
 *
 * Three-free on purpose, and pinned by heat-explore-module-boundary.test.mjs: the
 * model URL comes from scope/paths.ts, never from the explore model loader.
 */
import { CITIES, SMALL_CITY_MAX_AREAS } from '../../data/cities.ts';
import { areaKeysInCity, splitKey, type AreaKey } from './scope/registry.ts';
import { modelPath, optionalUrl, paths, wardMaskPath, type AreaPaths, type OptionalArtefact } from './scope/paths.ts';

export interface PrefetchConnection {
  readonly saveData?: boolean;
  readonly effectiveType?: string;
}

/** False on Save-Data, or on a connection too slow to spend data on a guess. */
export function shouldPrefetch(connection: PrefetchConnection | undefined): boolean {
  if (!connection) return true;
  if (connection.saveData) return false;
  return connection.effectiveType !== 'slow-2g' && connection.effectiveType !== '2g';
}

/**
 * The per-area files a switch to `key` fetches, so every one of them is warm: loadWard's JSON, surface-raster's two PNGs, and the
 * layers manifest that renderSources (heat-map-app.ts) re-reads on every switch. An optional file the area does not declare
 * (scope/paths.ts `declaresOptional`, QA M10) is not warmed: the switch will not ask for it, so warming it would only be a 404.
 * Every area that declares nothing keeps the full eleven, in this order.
 */
export function wardFiles(key: string, p: AreaPaths): string[] {
  const opt = (a: OptionalArtefact): string[] => { const u = optionalUrl(key, p, a); return u === null ? [] : [u]; };
  return [p.ward, p.terrain, p.water, p.roads, ...opt('labels'), ...opt('provenance'),
    p.trees, p.surface, ...opt('canopy'), ...opt('layers'), ...opt('pv')];
}

/** A city with at most this many areas warms every sibling; a larger one warms its showcase and its nearest two (S4). */
export const WARM_ALL_MAX_AREAS = SMALL_CITY_MAX_AREAS;
/** How many nearest areas a larger city warms, besides its showcase. */
export const WARM_NEAREST = 2;

export interface Centre {
  readonly lat: number;
  readonly lon: number;
}

/** Squared ground distance between two centres, in degrees of latitude (equirectangular; enough to rank areas a few km apart). */
function dist2(a: Centre, b: Centre): number {
  const dLat = a.lat - b.lat;
  const dLon = (a.lon - b.lon) * Math.cos(((a.lat + b.lat) / 2) * (Math.PI / 180));
  return dLat * dLat + dLon * dLon;
}

/**
 * The siblings of `key` to warm, in fetch order. Pure, so the rule is testable for any city shape.
 *
 * - `cityKeys.length <= WARM_ALL_MAX_AREAS`: every other key, in declaration order (unchanged behaviour).
 * - Otherwise: the showcase (when given, in the city and not `key`), then the `WARM_NEAREST` other areas whose centres are
 *   nearest `key`'s. Ties keep declaration order; an area with no known centre ranks last.
 */
export function prefetchTargets(cityKeys: readonly AreaKey[], key: AreaKey, showcase: AreaKey | null,
  centreOf: (k: AreaKey) => Centre | null): AreaKey[] {
  const others = cityKeys.filter((k) => k !== key);
  if (cityKeys.length <= WARM_ALL_MAX_AREAS) return others;
  const lead = showcase !== null && others.includes(showcase) ? [showcase] : [];
  const here = centreOf(key);
  const away = (k: AreaKey): number => {
    const c = centreOf(k);
    return here === null || c === null ? Number.POSITIVE_INFINITY : dist2(here, c);
  };
  const nearest = others
    .filter((k) => !lead.includes(k))
    .map((k, i) => ({ k, i, d: away(k) }))
    .sort((a, b) => a.d - b.d || a.i - b.i)
    .slice(0, WARM_NEAREST)
    .map((e) => e.k);
  return [...lead, ...nearest];
}

/** The registry's answer: `key`'s city, its declared showcase (cities.ts) and its ward-table centres. */
export function prefetchKeys(key: AreaKey): AreaKey[] {
  const { country, city } = splitKey(key);
  const record = CITIES[city];
  const showcase = record?.showcase === undefined ? null : `${country}/${city}/${record.showcase}` as AreaKey;
  const centreOf = (k: AreaKey): Centre | null => record?.wards.find((w) => w.id === splitKey(k).area) ?? null;
  return prefetchTargets(areaKeysInCity(key), key, showcase, centreOf);
}

/** One URL list per ward to warm (`prefetchKeys`): the files a switch to that ward fetches. */
export function prefetchPlan(key: AreaKey): string[][] {
  return prefetchKeys(key)
    .flatMap((sibling): string[][] => {
      const p = paths(sibling);
      if (p === null) return [];
      const urls = wardFiles(sibling, p);
      const model = modelPath(splitKey(sibling).area);
      const mask = wardMaskPath(sibling);
      return [[...urls, ...(model === null ? [] : [model]), ...(mask === null ? [] : [mask])]];
    });
}

/** Fetch ward by ward, each ward's files together, until done or aborted. Never rejects. */
export async function runPrefetch(plan: readonly (readonly string[])[], fetchImpl: typeof fetch,
  signal: AbortSignal): Promise<void> {
  for (const urls of plan) {
    if (signal.aborted) break;
    await Promise.allSettled(urls.map(async (url) => {
      const response = await fetchImpl(url, { signal, priority: 'low' });
      /* READ THE BODY. Chrome caches an unread body anyway (measured), but that is an
         engine detail; reading it is what guarantees a complete entry everywhere. */
      await response.arrayBuffer();
    }));
  }
}
