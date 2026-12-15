// src/scripts/climate-engine/v2/area-facts.ts — OBOS v2 spec C7. BUILD TIME ONLY (reads public/ with fs).
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { renderableWardById } from '../../../data/wards.ts';
import { byCity } from '../../../data/city-credits.ts';
import { splitKey, type AreaKey } from '../scope/registry.ts';

export interface AreaFacts { readonly kind: 'polygon' | 'square'; readonly areaHa: number; readonly path: string; readonly viewBox: string }

export function formatHa(ha: number): string { return ha >= 100 ? String(Math.round(ha)) : ha.toFixed(1); }

/** ring: flat [x0,y0,x1,y1,…] in ward-local metres, x east, y north ({ward}-ward.json). North-up path in a 100-high box. */
function ringPath(ring: readonly number[]): { path: string; viewBox: string } {
  const xs: number[] = [], ys: number[] = [];
  for (let i = 0; i + 1 < ring.length; i += 2) { xs.push(ring[i]); ys.push(-ring[i + 1]); }
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const k = 100 / (maxY - minY);
  const w = (maxX - minX) * k;
  const pts = xs.map((x, i) => `${((x - minX) * k).toFixed(1)} ${((ys[i] - minY) * k).toFixed(1)}`);
  return { path: `M${pts.join('L')}Z`, viewBox: `0 0 ${w.toFixed(1)} 100` };
}

export function areaFacts(id: string): AreaFacts | null {
  const ward = renderableWardById(id);
  if (!ward) return null;
  const file = resolve(`public/heat-map/data/${id}-ward.json`);
  if (existsSync(file)) {
    const mask = JSON.parse(readFileSync(file, 'utf8')) as { areaM2: number; ring: number[] };
    const { path, viewBox } = ringPath(mask.ring);
    return { kind: 'polygon', areaHa: mask.areaM2 / 1e4, path, viewBox };
  }
  return { kind: 'square', areaHa: (ward.footprintM * ward.footprintM) / 1e4, path: 'M0 0H100V100H0Z', viewBox: '0 0 100 100' };
}

/**
 * Whether a city's title card prints a stamp of the area's footprint when the area has no measured boundary (`kind: 'square'`).
 * Kolkata and Bengaluru always have (a plain study-square stamp beside the figure) and keep it unchanged. Amsterdam's canal ring has no
 * boundary polygon in the repo and no new source is taken for one, so a square would be a grey box that says nothing a reader can use;
 * a city with no row prints none. A measured boundary (`kind: 'polygon'`) is always drawn, in every city.
 */
export const STUDY_SQUARE_STAMP: Readonly<Record<string, boolean>> = byCity<boolean>({
  kolkata: true, bengaluru: true,
  /* Hyderabad's three areas are 2.8 km study squares like the Canal Ring: its 2016 wards cut across them (none IS the area), so there is no
     boundary to stamp and a square is a grey box. Explicit, though the fallback says the same, so the choice is on the page. */
  hyderabad: false,
}, false);

/**
 * How the title card sets an area's name (shell.css `.tc-brand[data-fit]`). The card is 300 px wide at 1440 x 900 and its zone chip sits at the
 * right, so a long name ran under the chip and was clipped (Hussain Sagar–Necklace Road, Financial District–Nanakramguda; measured 1440 x 900).
 * 18 or more characters shrink the type and 23 or more also wrap to a second line and lower the tag. Names under 18 characters (all of Kolkata's,
 * Bengaluru's and Amsterdam's) get no attribute, so their card is exactly as it was.
 */
export function titleFit(name: string): 'shrink' | 'wrap' | undefined {
  const n = name.length;
  return n >= 23 ? 'wrap' : n >= 18 ? 'shrink' : undefined;
}

export function showsAreaStamp(key: AreaKey, facts: AreaFacts): boolean {
  return facts.kind === 'polygon' || STUDY_SQUARE_STAMP[splitKey(key).city] === true;
}
