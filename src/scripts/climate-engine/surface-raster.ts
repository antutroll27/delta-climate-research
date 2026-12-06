/**
 * Measured per-cell vegetation and albedo, loaded from a Sentinel-2 texture.
 *
 * WHAT THIS REPLACES. `rasterWardBase` used to synthesise both layers from a
 * hash:
 *
 *     const noise = 0.5 + 0.5 * stableGridNoise01(x, y);
 *     veg[i]    = vegetationBaseline * (1 - mask) * noise;
 *     albedo[i] = 0.32 - 0.12 * mask + 0.06 * noise;
 *
 * Two of the three inputs to `eqCell` were invented. The physics was fine and
 * the ward means were roughly right, but a park and a car park differed only by
 * their hash — so every within-ward pattern the map drew was decoration.
 *
 * Sentinel-2 measures both at 10 m: 140×140 cells over a 1400 m ward, against a
 * 192×192 display grid. `scripts/export-surface-rasters.py` composites five
 * years, pins each channel's ward mean to the DC-URS scalar, and writes a PNG.
 *
 * THE LEVEL IS NOT OURS TO SET. The ward means in data/dc-urs/inputs.json are
 * what DC-URS scores on and what the specification governs. The exporter shifts
 * each channel so its mean reproduces that scalar exactly; `assertSurfaceMatches`
 * re-checks it here, in the browser, against the same inputs the score reads.
 * Pattern from measurement, level from the approved scalar.
 *
 * AND WHERE THERE WAS NO APPROVED SCALAR, THE MEASURED LEVEL WAS THE LEVEL. This
 * loader used to require a dc-urs-inputs.json record before it would keep a
 * texture at all — `if (!surface || !record) return { means, surface: null }`.
 * Kolkata's was the only such file that existed then, so for every Bengaluru
 * ward the measured raster was fetched, decoded, and then THROWN AWAY, and the
 * ward fell back to a uniform field at `fvc: 0, albedo: 0.2`.
 *
 * Zero vegetation is a HOT-BIASED fallback: `eqCell` has `- p.L * veg`, so a
 * ward with no scalar rendered warmer than the satellite says it is, plausibly,
 * and with nothing thrown anywhere. The measured 0.401 / 0.388 / 0.370 never
 * reached a pixel.
 *
 * So the gate became "is there a level we can stand behind", not "is this ward
 * in the DC-URS file" — and it still is, even though Bengaluru now HAS one
 * (`bengaluru-dc-urs-inputs.json`). A pinned ward takes its level from the
 * scalar the score reads. An unpinned ward takes the MEASURED mean the exporter
 * recorded in surface-meta.json beside the raster it describes. A ward with
 * neither still refuses the texture, because a texture whose level nothing
 * confirms is exactly the drift `assertSurfaceMatches` exists to catch.
 * Bengaluru is PINNED today — its scalar's fvc/albedo are these same measured
 * means, copied at export time — so no shipped ward takes the measured branch
 * right now; it stays live for the day a drawable city ships wards with no
 * DC-URS file of its own, which is exactly what Bengaluru was before Task 6.
 *
 * WHEN THE TEXTURE IS MISSING the caller falls back to a UNIFORM field at the
 * measured ward mean — not to noise. A flat field is an honest statement that we
 * know the average and not the pattern. Re-deriving a plausible-looking pattern
 * would put invented structure back on the map, which is the whole thing this
 * module exists to remove.
 */

import { optionalUrl, paths, cityPaths } from './scope/paths.ts';
import { splitKey, type AreaKey } from './scope/registry.ts';
import { SURFACE_META } from './scope/paths.ts';

/** Channel encoding, mirroring `quantise`/`dequantise` in the exporter. */
const VEG_LO = 0, VEG_HI = 1;
const ALB_LO = 0, ALB_HI = 0.5;

/** Only reached when dc-urs-inputs.json is unavailable — a mid-range urban value. */
const DEFAULT_ALBEDO = 0.2;

export interface SurfaceRaster {
  /** side length of the square source grid (140 for a 1400 m ward at 10 m) */
  readonly n: number;
  /** vegetation fraction per source cell, row-major, n*n */
  readonly veg: Float32Array;
  /** broadband albedo per source cell, row-major, n*n */
  readonly albedo: Float32Array;
}

/** Mean of a Float32Array — used only to verify the pinned ward level. With
 *  `cells`, only where cells[i] is non-zero: the cells the exporter pinned. */
function mean(a: Float32Array, cells?: Uint8Array | null): number {
  let total = 0, count = 0;
  for (let i = 0; i < a.length; i++) {
    if (cells && !cells[i]) continue;
    total += a[i];
    count++;
  }
  return count ? total / count : 0;
}

/**
 * The cells a ward's surface was PINNED over, in the decoded raster's own row
 * order (SOUTH-up, after `loadSurfaceRaster`'s flip), or null for the whole square.
 *
 * WHY THIS EXISTS (2026-10-02). Ballygunge became KMC Ward 68: its DC-URS scalars
 * are statistics of the ward POLYGON, and the exporter now pins the raster so its
 * mean over the polygon's cells reproduces them — pinning the whole 1800 m square
 * to a polygon scalar would slide every context cell by the ward-vs-square gap
 * (0.029 in FVC), a distortion of measured ground. The exporter records those
 * cells as `pinCells` (north-up run lengths, first run OUTSIDE) beside the raster
 * in surface-meta.json, and this check must take its mean over the SAME cells or
 * it discards a correct texture. Wards without a polygon carry no `pinCells` and
 * are checked over the whole square exactly as before.
 */
export function pinCellsSouthUp(rle: readonly number[] | undefined, n: number): Uint8Array | null {
  if (!rle) return null;
  const northUp = new Uint8Array(n * n);
  let pos = 0, inside = false;
  for (const run of rle) {
    if (inside) northUp.fill(1, pos, pos + run);
    pos += run;
    inside = !inside;
  }
  if (pos !== n * n) return null;               // malformed: fall back to the whole square
  const out = new Uint8Array(n * n);
  for (let row = 0; row < n; row++) out.set(northUp.subarray(row * n, row * n + n), (n - 1 - row) * n);
  return out;
}

/**
 * The decode half of `loadSurfaceRaster`, on a blob already fetched: the PNG into two float layers, rows flipped to the
 * simulation's south-up order. Exported so a streamed sheet (streaming-host/), whose artefacts are not registered areas and
 * so have no `paths()`, decodes with exactly the code the registered areas use. Throws on a non-square texture, as it
 * always has; the caller decides whether that is a null.
 */
export async function decodeSurfaceBlob(blob: Blob, label: string): Promise<SurfaceRaster | null> {
  const bitmap = await createImageBitmap(blob);
  const n = bitmap.width;
  // Square by construction. A non-square texture means the exporter changed
  // shape without this reader following, and sampling would silently skew.
  if (n !== bitmap.height) {
    bitmap.close();
    throw new Error(`surface texture for ${label} is ${bitmap.width}×${bitmap.height}, not square`);
  }
  const canvas = new OffscreenCanvas(n, n);
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) { bitmap.close(); return null; }
  context.drawImage(bitmap, 0, 0);
  bitmap.close();
  const { data } = context.getImageData(0, 0, n, n);

  const veg = new Float32Array(n * n);
  const albedo = new Float32Array(n * n);
  /* ROW ORDER IS FLIPPED HERE, and it is not cosmetic.

     The PNG is north-up: scripts/export-surface-rasters.py reads a north-up COG
     through rasterio and saves it unrotated, so its row 0 is the window's NORTH
     edge. That is the right convention for a geospatial raster and should stay.

     Every grid in the simulation is the opposite: `ward-raster.ts`'s `sampleY`
     is `-half + gridY * cellM`, so row 0 is the SOUTH edge — and `toCell`,
     `cellIndexAt`, `water-depth` and `cooling-surfaces` all agree with it.

     Reading the PNG row-major into that grid put vegetation and albedo in the
     MIRROR IMAGE of the cell they belong to. Every eqCell(albedo, veg, built)
     was combining a cell's real built fraction with another cell's greenery.
     Measured on the committed Ballygunge artefacts: corr(veg, built) is +0.071
     as it was loaded and −0.398 once flipped. Dense building means low
     vegetation, so only the negative one is physical.

     Flip the READER, not the exporter: the reader is the side that knows the
     simulation's row order, and flipping the PNG would make the artefact
     disagree with every other geospatial tool that opens it. */
  for (let row = 0; row < n; row++) {
    const src = row * n, dst = (n - 1 - row) * n;
    for (let col = 0; col < n; col++) {
      const s = (src + col) * 4;
      veg[dst + col] = (data[s] / 255) * (VEG_HI - VEG_LO) + VEG_LO;
      albedo[dst + col] = (data[s + 1] / 255) * (ALB_HI - ALB_LO) + ALB_LO;
    }
  }
  return { n, veg, albedo };
}

/**
 * Decode the exported PNG into two float layers.
 *
 * R carries vegetation fraction, G carries albedo, each 8-bit over its own
 * range — albedo gets 0..0.5 because land albedo cannot reach 1 and a 0..1
 * range would throw away a bit of precision for nothing.
 */
export async function loadSurfaceRaster(key: AreaKey, signal?: AbortSignal): Promise<SurfaceRaster | null> {
  /* Null in, null out — an area that ships no texture must not fire a request
     that is guaranteed to 404. Every failure here already degrades to a flat
     field at the ward mean, so a mis-built URL would be indistinguishable from a
     ward that genuinely has no measured surface. */
  const p = paths(key);
  if (p === null) return null;
  try {
    const response = await fetch(p.surface, { signal });
    if (!response.ok) return null;
    return await decodeSurfaceBlob(await response.blob(), key);
  } catch (error) {
    if ((error as Error)?.name === 'AbortError') return null;
    return null;
  }
}

/**
 * Resample a source layer onto the square display grid, bilinearly.
 *
 * 140 → 192 is an upsample, so bilinear is the honest choice: nearest would
 * introduce 1.4-cell stair-stepping that reads as real structure and is purely
 * an artefact of the resample.
 */
export function resample(source: Float32Array, sourceN: number, targetN: number): Float32Array {
  const out = new Float32Array(targetN * targetN);
  const scale = (sourceN - 1) / Math.max(1, targetN - 1);
  for (let y = 0; y < targetN; y++) {
    const sourceY = y * scale;
    const y0 = Math.min(sourceN - 1, Math.floor(sourceY));
    const y1 = Math.min(sourceN - 1, y0 + 1);
    const fy = sourceY - y0;
    for (let x = 0; x < targetN; x++) {
      const sourceX = x * scale;
      const x0 = Math.min(sourceN - 1, Math.floor(sourceX));
      const x1 = Math.min(sourceN - 1, x0 + 1);
      const fx = sourceX - x0;
      const top = source[y0 * sourceN + x0] * (1 - fx) + source[y0 * sourceN + x1] * fx;
      const bottom = source[y1 * sourceN + x0] * (1 - fx) + source[y1 * sourceN + x1] * fx;
      out[y * targetN + x] = top * (1 - fy) + bottom * fy;
    }
  }
  return out;
}

/**
 * Throw if the texture's ward mean has drifted from the scalar DC-URS scores on.
 *
 * This is the browser-side half of the exporter's invariant. It exists because
 * the two can drift independently: someone re-runs build-dcurs-inputs.py and
 * not the exporter, and the map is then drawn from one vintage of measurement
 * while the score is computed from another. Nothing about that is visible on
 * screen — both look measured — so it has to be asserted, not eyeballed.
 *
 * The tolerance is 8-bit quantisation plus the resample, which cannot move a
 * MEAN over ~19k cells by more than a small fraction of one step.
 */
export function assertSurfaceMatches(
  surface: SurfaceRaster,
  fvcTarget: number,
  albedoTarget: number,
  tolerance = 0.01,
  cells: Uint8Array | null = null,
): void {
  const vegError = Math.abs(mean(surface.veg, cells) - fvcTarget);
  const albedoError = Math.abs(mean(surface.albedo, cells) - albedoTarget);
  if (vegError > tolerance) {
    throw new Error(
      `surface texture vegetation mean ${mean(surface.veg, cells).toFixed(4)} differs from the DC-URS `
      + `input ${fvcTarget.toFixed(4)} by ${vegError.toFixed(4)}. The map and the score are `
      + `reading different measurements — re-run scripts/export-surface-rasters.py.`);
  }
  if (albedoError > tolerance) {
    throw new Error(
      `surface texture albedo mean ${mean(surface.albedo, cells).toFixed(4)} differs from the DC-URS `
      + `input ${albedoTarget.toFixed(4)} by ${albedoError.toFixed(4)}. Re-run `
      + `scripts/export-surface-rasters.py.`);
  }
}

/**
 * The measured ward means, from the same file the resilience score reads.
 *
 * Module-level cache because both entry points want it — the explorer and the
 * paired comparison — and it is one small file that never changes within a
 * session.
 */
type WardInputs = Record<string, { fvc: { value: number }; albedo: { value: number } }>;

/* Keyed by the RESOLVED URL, which is one per city: `dc-urs-inputs.json` sits
   beside the ward files under a name that implies it is global, and it is not —
   its `wards` object lists exactly ballygunge, baruipur and barrackpore. The old
   single module-level promise WAS that assumption written down, and a second city
   would have been scored on Kolkata's measured vegetation and albedo without a
   word anywhere. */
const inputsCache = new Map<string, Promise<WardInputs | null>>();

/**
 * The measured ward means for one area's CITY.
 *
 * A city that declares no inputs file resolves to null WITHOUT a request, and null
 * is what the caller turns into "fvc 0, albedo at the mid-range default, no
 * texture" — an honest absence. Falling back to Kolkata's file here would hand a
 * DEWA audience Kolkata's greenery under Dubai's name, computed cleanly, with
 * nothing on screen to flag it.
 */
function loadInputs(key: AreaKey): Promise<WardInputs | null> {
  const url = cityPaths(key).dcUrs;
  if (url === null) return Promise.resolve(null);
  let pending = inputsCache.get(url);
  if (!pending) {
    pending = fetch(url)
      .then(r => (r.ok ? r.json() : null))
      .then(j => j?.wards ?? null)
      .catch(() => null);
    inputsCache.set(url, pending);
  }
  return pending;
}

/**
 * One ward's entry in surface-meta.json — what the exporter recorded BESIDE the
 * PNG, at the moment it wrote it.
 *
 * EVERY FIELD IS OPTIONAL BECAUSE THE FILE IS ASYMMETRIC, and that asymmetry is
 * load-bearing now that something reads it. Kolkata's three entries predate
 * `level` and carry `fvc_target` / `albedo_target`; Bengaluru's carry
 * `level: "measured"` with `fvc_mean` / `albedo_mean`. The merge in
 * export-surface-rasters.py preserves old entries verbatim, so a missing `level`
 * is the NORMAL state of a pinned ward, not a corrupt file — `measuredMeans`
 * below therefore requires the key to be present and to say "measured", rather
 * than inferring a level from whichever numbers happen to be there.
 *
 * snake_case because these are the JSON keys Python wrote, not our own naming.
 */
interface SurfaceMetaEntry {
  readonly level?: string;
  readonly fvc_mean?: number;
  readonly albedo_mean?: number;
  /** the cells the level was pinned over — see `pinCellsSouthUp` */
  readonly pinCells?: { readonly rows?: string; readonly rle?: readonly number[] };
}

/** Same one-file-per-session cache as `loadInputs`, for the same reason. */
let surfaceMetaPromise: Promise<Record<string, SurfaceMetaEntry> | null> | null = null;

function loadSurfaceMeta(): Promise<Record<string, SurfaceMetaEntry> | null> {
  surfaceMetaPromise ??= fetch(SURFACE_META)
    .then(r => (r.ok ? r.json() : null))
    .then(j => j?.wards ?? null)
    .catch(() => null);
  return surfaceMetaPromise;
}

/**
 * The measured ward means for a ward with no DC-URS scalar, or null.
 *
 * Null is the answer for EVERY ward currently shipped: Kolkata's three are
 * pinned to a scalar, and so — since Task 6 — are Bengaluru's three (their
 * scalar's fvc/albedo values are these same measured means, copied at export
 * time, so reading either path gives the same number). It is also the answer
 * for a malformed or half-written entry, because the cost of being wrong is a
 * level nothing confirms, which is the drift `assertSurfaceMatches` exists to
 * catch. This function stays live for a drawable, registered city that ships
 * no DC-URS file of its own — Bengaluru's shape before Task 6 wired one in.
 */
function measuredMeans(entry: SurfaceMetaEntry | undefined): SurfaceMeans | null {
  if (entry?.level !== 'measured') return null;
  const { fvc_mean: fvc, albedo_mean: albedo } = entry;
  if (typeof fvc !== 'number' || !Number.isFinite(fvc)) return null;
  if (typeof albedo !== 'number' || !Number.isFinite(albedo)) return null;
  return { fvc, albedo };
}

/**
 * The measured means of a STREAMED area (an Amsterdam area that is not a registered, drawable page), from the same
 * surface-meta.json row the exporter wrote beside its raster, or null where there is none. The streamed loader
 * (streaming-host/) reads it so the means it hands the model are the exporter's, not recomputed from the texture.
 */
export async function streamedAreaMeans(areaId: string): Promise<SurfaceMeans | null> {
  return measuredMeans((await loadSurfaceMeta())?.[areaId]);
}

export interface WardSurface {
  readonly means: SurfaceMeans;
  readonly surface: SurfaceRaster | null;
}

/** The measured ward means DC-URS scores on. */
export interface SurfaceMeans {
  readonly fvc: number;
  readonly albedo: number;
}

/**
 * Everything the sim needs to build a measured surface for one ward.
 *
 * Pairs the texture with the ward means from dc-urs-inputs.json and verifies
 * they agree BEFORE either reaches the model. Both callers go through here so
 * the check cannot be skipped on one path and not the other — which is exactly
 * how the map and the score would end up drawn from different vintages.
 *
 * A failed check discards the texture rather than the score: flat-at-the-mean
 * is a smaller, honest loss, and it is visible as an absence of detail rather
 * than as detail that is quietly wrong.
 */
export async function loadAreaSurface(key: AreaKey, signal?: AbortSignal): Promise<WardSurface> {
  const [inputs, meta, surface] = await Promise.all([
    loadInputs(key), loadSurfaceMeta(), loadSurfaceRaster(key, signal),
  ]);
  /* INDEXED BY THE BARE AREA ID, and it has to be: the `wards` object inside
     dc-urs-inputs.json is keyed by file-stem ids (`ballygunge`), not by area keys.
     Indexing it with `in/kolkata/ballygunge` returns undefined, and the ward would
     fall through to the hot fallback below with its texture discarded — flat,
     empty, and entirely plausible. External data, so the external shape. */
  const areaId = splitKey(key).area;
  const record = inputs?.[areaId];
  /* THE DC-URS SCALAR WINS WHERE THERE IS ONE, and that ordering is what keeps
     Kolkata bit-for-bit where it was: its three wards are in inputs.json, so
     `record` is truthy and `measured` is never consulted.

     BENGALURU NOW HAS A SCALAR TOO. `bengaluru-dc-urs-inputs.json`'s fvc and
     albedo are copied verbatim from surface-meta.json's own fvc_mean/albedo_mean
     at export time — a parity `tests/unit/heat-map-surface-measured.test.mjs`
     pins — so taking the scalar path for a Bengaluru ward reads the exact same
     numbers `measured` below would. The measured path is the fallback for a
     DRAWABLE, registered city that ships NO DC-URS file of its own; that is not
     Bengaluru's route today, but it is what stood between it and the hot-biased
     fallback (`fvc: 0`, the decoded texture THROWN AWAY, the city rendering
     warm, plausible and entirely invented) before this file's fix landed.
     `surface-meta.json` records the measured means beside the raster; a ward
     with neither a scalar nor a measurement is still refused. */
  const measured = record ? null : measuredMeans(meta?.[areaId]);
  const means: SurfaceMeans = record
    ? { fvc: record.fvc.value, albedo: record.albedo.value }
    : measured ?? { fvc: 0, albedo: DEFAULT_ALBEDO };
  if (!surface || (!record && !measured)) return { means, surface: null };
  try {
    const pin = meta?.[areaId]?.pinCells;
    const cells = pin?.rows === 'north-up' ? pinCellsSouthUp(pin.rle, surface.n) : null;
    assertSurfaceMatches(surface, means.fvc, means.albedo, 0.01, cells);
    return { means, surface };
  } catch (error) {
    console.error(error);
    return { means, surface: null };
  }
}

/**
 * Canopy height per source cell, loaded from a `{ward}-canopy.png` texture.
 *
 * R channel carries height quantised over 0..CANOPY_HI metres, the same
 * north-up-PNG / south-up-grid mismatch as the surface texture applies here
 * too, so `loadCanopyRaster` applies the identical row flip.
 */
export interface CanopyRaster {
  readonly ward: string;
  /** side length of the square source grid */
  readonly n: number;
  /** quantisation ceiling in metres for this raster */
  readonly hi: number;
  /** canopy height in metres per source cell, row-major, n*n */
  readonly height: Float32Array;
}

/**
 * Quantisation ceiling for canopy height, in metres.
 *
 * CROSS-FILE CONSTANT: must match `CANOPY_HI` in `scripts/fetch-canopy.py`
 * (not yet written). If either side changes this value without the other,
 * every dequantised height silently rescales.
 */
const CANOPY_HI = 30;

/** Runtime-validate an untyped object as a CanopyRaster before it reaches the sim. */
export function asCanopyRaster(raw: unknown, ward: string): CanopyRaster | null {
  if (!raw || typeof raw !== 'object') return null;
  const d = raw as Record<string, unknown>;
  const n = d.n, hi = d.hi, height = d.height;
  if (typeof n !== 'number' || typeof hi !== 'number') return null;
  if (!(height instanceof Float32Array) || height.length !== n * n) return null;
  return { ward, n, hi, height };
}

/** Decode a canopy PNG's pixel buffer to per-cell heights (metres). Applies the
 *  mandatory PNG-north-up -> sim-grid-south-up row flip and dequantises the R
 *  channel over [0, hi]. Pure + testable (no canvas). */
export function canopyHeightsFromPixels(data: Uint8ClampedArray, n: number, hi: number): Float32Array {
  const height = new Float32Array(n * n);
  for (let row = 0; row < n; row++) {
    for (let col = 0; col < n; col++) {
      const src = (row * n + col) * 4;        // PNG row 0 = NORTH
      const dst = (n - 1 - row) * n + col;    // sim grid row 0 = SOUTH
      height[dst] = (data[src] / 255) * hi;
    }
  }
  return height;
}

/**
 * Decode the exported canopy PNG into a float height layer.
 *
 * Mirrors `loadSurfaceRaster`'s decode path and its mandatory north→south row
 * flip: the PNG is north-up on disk, the sim grid is south-up, so row 0 of
 * the source is written to row (n-1) of the output.
 */
export async function loadCanopyRaster(key: AreaKey, signal?: AbortSignal): Promise<CanopyRaster | null> {
  /* Null in, null out — see loadSurfaceRaster. A miss here degrades to no
     vegetation layer at all, which is the quietest absence on the page. */
  const p = paths(key);
  /* An area that does not declare a canopy raster (scope/paths.ts `declaresOptional`) is null without a request. */
  const url = p === null ? null : optionalUrl(key, p, 'canopy');
  if (url === null) return null;
  try {
    const response = await fetch(url, { signal });
    if (!response.ok) return null;
    const bitmap = await createImageBitmap(await response.blob());
    const n = bitmap.width;
    if (n !== bitmap.height) {
      bitmap.close();
      throw new Error(`canopy texture for ${key} is ${bitmap.width}×${bitmap.height}, not square`);
    }
    const canvas = new OffscreenCanvas(n, n);
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) { bitmap.close(); return null; }
    context.drawImage(bitmap, 0, 0);
    bitmap.close();
    const { data } = context.getImageData(0, 0, n, n);

    const height = canopyHeightsFromPixels(data, n, CANOPY_HI);
    /* The raster's own `ward` label stays the BARE id: it is a diagnostic string
       that sits alongside the same field in the trees and terrain artefacts, and
       those are emitted by the Python pipeline under the file stem. */
    const areaId = splitKey(key).area;
    return asCanopyRaster({ ward: areaId, n, hi: CANOPY_HI, height }, areaId);
  } catch (error) {
    if ((error as Error)?.name === 'AbortError') return null;
    return null;
  }
}

/** ponytail: one runnable check */
export function assertCanopyLogic(): void {
  const ok = (c: boolean, m: string) => { if (!c) throw new Error(`canopy: ${m}`); };
  ok(asCanopyRaster(null, 'x') === null, 'null rejected');
  ok(asCanopyRaster({ n: 4 }, 'x') === null, 'missing height rejected');
  ok(asCanopyRaster({ ward: 'x', n: 2, hi: 30, height: new Float32Array(3) }, 'x') === null, 'wrong length rejected');
  const good = asCanopyRaster({ ward: 'x', n: 2, hi: 30, height: new Float32Array(4).fill(5) }, 'x');
  ok(good !== null && good.height[0] === 5, 'valid accepted');
}

/** ponytail: one runnable check */
export function assertSurfaceLogic(): void {
  const a = (ok: boolean, m: string) => { if (!ok) throw new Error(`surface-raster: ${m}`); };

  // A constant field must survive resampling unchanged — the cheapest way to
  // catch an off-by-one in the bilinear index arithmetic.
  const flat = new Float32Array(4 * 4).fill(0.25);
  const up = resample(flat, 4, 8);
  a(up.every(v => Math.abs(v - 0.25) < 1e-6), 'resampling a constant must not change it');
  a(up.length === 64, 'resample must return targetN²');

  // Corners are the samples most likely to be dropped by a bad scale factor.
  const ramp = new Float32Array([0, 1, 2, 3]);   // 2×2
  const r = resample(ramp, 2, 3);
  a(Math.abs(r[0] - 0) < 1e-6, 'top-left corner must be preserved exactly');
  a(Math.abs(r[8] - 3) < 1e-6, 'bottom-right corner must be preserved exactly');
  a(Math.abs(r[4] - 1.5) < 1e-6, 'centre of a 2×2 ramp must be the mean of its corners');

  // The invariant check must actually fire — a guard that never trips is worse
  // than none, because it reads as protection.
  const fake: SurfaceRaster = { n: 2, veg: new Float32Array([0.5, 0.5, 0.5, 0.5]),
                                albedo: new Float32Array([0.2, 0.2, 0.2, 0.2]) };
  assertSurfaceMatches(fake, 0.5, 0.2);
  let threw = false;
  try { assertSurfaceMatches(fake, 0.9, 0.2); } catch { threw = true; }
  a(threw, 'a drifted vegetation mean must throw, not pass quietly');

  // Pinned over a mask: the mean is taken over the pinned cells only, and the
  // north-up run lengths land on the SOUTH-up rows the decoded raster uses.
  // 2x2, north-up mask = top row only -> south-up = the second row.
  const cells = pinCellsSouthUp([0, 2, 2], 2);
  a(cells !== null && cells[0] === 0 && cells[2] === 1 && cells[3] === 1,
    'north-up pin cells must flip onto the south-up rows');
  const split: SurfaceRaster = { n: 2, veg: new Float32Array([0.1, 0.1, 0.5, 0.5]),
                                 albedo: new Float32Array([0.2, 0.2, 0.2, 0.2]) };
  assertSurfaceMatches(split, 0.5, 0.2, 0.01, cells);
  threw = false;
  try { assertSurfaceMatches(split, 0.5, 0.2); } catch { threw = true; }
  a(threw, 'over the whole square the same texture must still be checked against the whole square');
  a(pinCellsSouthUp([1, 2], 2) === null, 'runs that do not cover the grid must not be trusted');
}
