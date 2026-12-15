/**
 * country → city → ward. The single source of truth for what OBOS can render.
 *
 * WHY THIS REPLACES FOUR LISTS. Wards were hard-coded in src/data/wards.ts, in
 * src/scripts/climate-engine/wards.ts as a UNION TYPE, and twice more as
 * hand-written markup in HeatMapStage.astro. The union type was the blocker: it
 * made a second city a type change rather than a data change.
 *
 * COUNTRY IS MODELLED BUT NOT RENDERED. There is one country. A switcher with a
 * single entry is dead UI. Modelling it now means the control can appear when a
 * second country exists without restructuring the registry underneath it.
 *
 * THIS REGISTRY DESCRIBES WHAT EXISTS, NOT WHAT SHIPS. Bengaluru's three wards
 * are declared here before any of their artefacts are built, so the geometry,
 * raster and provenance tasks that follow have one place to name them. The
 * standards surface (STAC, CityJSON, OGC, /attribution) must NOT publish a ward
 * whose artefacts are absent — see the filter and the reasoning in wards.ts.
 */
import { requireGrid } from '../scripts/climate-engine/types.ts';
import { AMSTERDAM_AREA_WARDS } from './sheets/amsterdam-areas.ts';

export interface WardRecord {
  readonly id: string;
  /** display name; `<em>` marks the syllable the wordmark emphasises */
  readonly name: string;
  readonly zone: string;
  /** the local body whose statistical returns cover this ward */
  readonly body: string;
  /**
   * WGS-84 centre. The coordinate the ward header PRINTS is derived from these
   * by `formatLatLon` — it used to be stored alongside them as `coord`, a
   * pre-formatted duplicate, which is two sources for one fact in the file
   * whose entire purpose is being the single one.
   */
  readonly lat: number;
  readonly lon: number;
  /**
   * The frame's STANDARD PARALLEL, degrees: the latitude whose cosine scales the east axis (Area.frame_lat in
   * scripts/_city.py). ABSENT = this ward's own `lat`, which is every ward that existed before whole-city streaming
   * (their frames are bit-identical, tests/unit/frame-lat-default.test.mjs). The sheets of a tiled city set it to
   * the anchor sheet's latitude so neighbouring frames differ by an exact translation.
   */
  readonly frameLat?: number;
  /**
   * Nominal vegetation fraction — and it does NOT mean the same thing in both
   * cities, so it cannot be described in one clause. Bengaluru's rows carry
   * MEASURED Sentinel-2 fractional vegetation cover. Kolkata's carry the
   * unsourced archetype values it has always had, which the measurement
   * contradicts. Read it per row, not as a column of like quantities.
   *
   * Bengaluru's rule is pinned: `veg === Math.round(fvc_mean * 1000) / 1000` from
   * surface-meta.json (tests/unit/bengaluru-veg-measured.test.mjs), as Amsterdam's is.
   * (The three rows once all read 0.344 — Kolkata's end-member mean — until 2026-12.)
   *
   * NOTE: the field this replaces claimed to be "the thermal model's layer
   * seed" and was read by NOTHING in the solver — the solver takes vegetation from the
   * per-ward surface raster. Its only reader is the ward-strip swatch bucket in
   * HeatMapStageV2.astro. Kolkata's stored values (0.12 / 0.62 / 0.28) do
   * not match its measured fractions (0.329 / 0.447 / 0.309). Those are left
   * alone here rather than silently corrected; Bengaluru's carry the measured
   * value so the field is at least true. Removing it is its own change.
   */
  readonly veg: number;
  /** analysis footprint, metres. Must have an admitted grid. */
  readonly footprintM: number;
  /**
   * The ward strip's 44 px swatch — a CSS `background` value.
   *
   * IT LIVES HERE BECAUSE THE STRIP IS NOW GENERATED. These three gradients
   * were hand-written inline styles in HeatMapStage.astro, one per hard-coded
   * card; the moment the cards are rendered from this registry there is nowhere
   * else for a per-ward colour to come from. Kolkata's values are carried across
   * CHARACTER FOR CHARACTER from that markup, so generating the strip changes
   * nothing on screen for the city that already shipped.
   *
   * Not derived from `veg` or from the thermal model: it is an identifying mark,
   * not a reading. A swatch computed from data would be a fourth, uncalibrated
   * colour scale sitting beside the legend's five-class one.
   */
  readonly swatch: string;
}

export interface CityRecord {
  readonly id: string;
  readonly name: string;
  readonly country: string;
  /** declared instrument resolution, metres per solver cell */
  readonly cellMeters: number;
  readonly wards: readonly WardRecord[];
  /**
   * The day this city became reachable in production, ISO `YYYY-MM-DD`.
   *
   * ABSENT MEANS ESTABLISHED, not unknown. The new-city badge measures its window
   * from this date and stops announcing the city when the window passes, so the
   * announcement expires on its own rather than as a line of copy somebody has to
   * remember to delete. Kolkata has none because it has always been here.
   */
  readonly since?: string;
  /**
   * The ward to open when the city is announced, by ward id.
   *
   * NOT "the first one". Bengaluru declares indiranagar first and its landmarks
   * are in MG Road; a reader who follows an announcement should land where the
   * city is recognisable.
   */
  readonly showcase?: string;
  /**
   * TRUE for a city whose own pages promote no other city: no "NEW CITY" toast is drawn there (scripts/climate-engine/shell/new-city.ts).
   * Set for Hyderabad, the newest arrival, whose pages are the ones demonstrated to a municipal body. Absent = the toast behaves as before.
   */
  readonly promotesNothing?: boolean;
}

/**
 * The largest city that still behaves as the first three did (Hyderabad final audit S4 and NIT 1). A city with MORE areas
 * prefetches only its showcase and the two areas nearest the open one (climate-engine/ward-prefetch.ts), and the city picker
 * opens it on its showcase (climate-engine/scope/registry.ts `pickerEntryKey`). Kolkata and Bengaluru have three, so their
 * prefetch and their picker option are exactly what they were.
 */
export const SMALL_CITY_MAX_AREAS = 3;

const KOLKATA_WARDS: readonly WardRecord[] = [
  { id: 'ballygunge', name: 'Bally<em>gunge</em>', zone: 'Urban Core · Ward 68',
    body: 'Kolkata Municipal Corporation, Ward 68',
    lat: 22.522704, lon: 88.369173, veg: 0.12, footprintM: 1800,
    swatch: 'radial-gradient(circle at 40% 40%,#e5484d,#b08d57 55%,#093a3e)' },
  { id: 'baruipur', name: 'Baru<em>ipur</em>', zone: 'Peri-Urban Fringe',
    body: 'Baruipur Municipality',
    lat: 22.3654, lon: 88.4319, veg: 0.62, footprintM: 1400,
    swatch: 'radial-gradient(circle at 40% 40%,#9fb98a,#6fcad6 60%,#093a3e)' },
  { id: 'barrackpore', name: 'Barrack<em>pore</em>', zone: 'Industrial River Corridor',
    body: 'Barrackpore Municipality',
    lat: 22.7621, lon: 88.3713, veg: 0.28, footprintM: 1400,
    swatch: 'radial-gradient(circle at 40% 40%,#d46b4a,#b08d57 55%,#093a3e)' },
];

const BENGALURU_WARDS: readonly WardRecord[] = [
  { id: 'indiranagar', name: 'Indira<em>nagar</em>', zone: 'Dense Low-Rise',
    body: 'Greater Bengaluru Authority (GBA-2025)',
    lat: 12.9784, lon: 77.6408, veg: 0.401, footprintM: 2800,
    swatch: 'radial-gradient(circle at 40% 40%,#d46b4a,#9fb98a 58%,#093a3e)' },
  { id: 'mg-road', name: 'MG <em>Road</em>', zone: 'Mixed Downtown',
    body: 'Greater Bengaluru Authority (GBA-2025)',
    lat: 12.9755, lon: 77.6030, veg: 0.388, footprintM: 2800,
    swatch: 'radial-gradient(circle at 40% 40%,#e5484d,#d46b4a 55%,#093a3e)' },
  { id: 'whitefield', name: 'White<em>field</em>', zone: 'Sparse High-Rise',
    body: 'Greater Bengaluru Authority (GBA-2025)',
    lat: 12.9698, lon: 77.7500, veg: 0.370, footprintM: 2800,
    swatch: 'radial-gradient(circle at 40% 40%,#b08d57,#9fb98a 58%,#093a3e)' },
];

/**
 * AMSTERDAM, third city, geometry tier (docs: research/new-cities/PLAN-amsterdam-tokyo.md §2).
 *
 * `veg` IS MEASURED (Task A8): 0.349 is the mean fractional vegetation cover of the
 * exported Sentinel-2 raster (surface-meta.json `fvc_mean` 0.3485, 22 scenes 2021-2025 with the sun >= 40 degrees, read by reprojection
 * since 2026-11-08; it was 0.3503 from 27 scenes read by the UTM envelope; the first
 * all-season composite read 0.295, depressed by leaf-off and shadowed winter scenes),
 * and tests/unit/amsterdam-artefacts.test.mjs holds the two equal to three places.
 * `swatch` is a neutral stand-in for the founder's visual review (plan A13).
 *
 * `body` names the three stadsdelen the 2.8 km square actually covers, MEASURED by
 * intersecting it with the Gemeente Amsterdam gebieden/stadsdelen polygons
 * (api.data.amsterdam.nl, retrieved 2026-11-06): Centrum 46.3 %, Zuid 33.0 %,
 * West 20.6 %, Oost 0.1 %. See data/cities/amsterdam/sources.json.
 *
 * DRAWABLE, announced and NOT indexed (release commit, plan A13): `since` / `showcase`
 * make the NEW CITY card announce Amsterdam; `shipsData` stays false in registry.ts, so
 * the page is noindex and out of the sitemap exactly as Bengaluru's was at its launch.
 */
const AMSTERDAM_WARDS: readonly WardRecord[] = [
  { id: 'canal-ring', name: 'Canal <em>Ring</em>', zone: 'Canal Belt · Vondelpark',
    body: 'Gemeente Amsterdam (stadsdelen Centrum, Zuid, West)',
    lat: 52.3640, lon: 4.8850, veg: 0.349, footprintM: 2800,
    swatch: 'radial-gradient(circle at 40% 40%,#6fcad6,#9fb98a 58%,#093a3e)' },
  /* THE OTHER 31 STREAMED AREAS (city-streaming P2c): ward-table rows generated from the sheet pipeline's outputs by
     scripts/build-area-records.py (data/cities/amsterdam/area-records.json), every one `frameLat` = this lattice's standard
     parallel. They are `sheet: true, drawable: false` in the scope registry and TILED_CITY_READY is false, so none is routed,
     listed or published; Canal Ring (E4) stays exactly as written above and stays first (`wards[0]` is the city's resolution). */
  ...AMSTERDAM_AREA_WARDS,
];

/**
 * HYDERABAD, fourth city, geometry tier (plan: research/new-cities/hyderabad/PLAN-hyderabad-obos.md section 1.1;
 * P0-AUDIT.md section e and "Changes the build must make" 7-11).
 *
 * `body` NAMES THE 2016 GHMC WARDS ONLY, MEASURED by intersecting each 2.8 km square with the GHMC 150-ward layout
 * (OSM relations fetched 2026-12-06, agreeing with DataMeet's 2018 export to 0.1 %): Jubilee Hills is 68.4 % ward 95
 * Jubilee Hills; HITEC-Madhapur is 79.8 % ward 104 Kondapur; Gachibowli-IIIT is 73.3 % ward 105 Gachibowli plus 26.6 %
 * ward 106 Serilingampally. The 2026 reorganisation into three corporations and 300 wards has no published boundary
 * file, so no body line names a 2026 corporation or a 2026 ward; the methods card states the reorganisation and that
 * we assign no area to a corporation, in one sentence (src/data/hyderabad-copy.ts). Ward 93 Banjara Hills is 0 % of the first square (its edge is 274 m east), so the square is
 * named and keyed Jubilee Hills (founder decision D5).
 *
 * `swatch` is a neutral stand-in for the founder's visual review.
 *
 * DRAWABLE, announced and NOT indexed (release commit; AUDIT-final checklist 2, founder decision D6): `since` / `showcase` make the
 * NEW CITY card announce Hyderabad (newest arrival wins, so it takes the card from Amsterdam) and open HITEC-Madhapur;
 * `shipsData` stays false in registry.ts, so the pages are noindex and out of the sitemap, as Bengaluru's and Amsterdam's were.
 *
 * `veg` IS MEASURED: round(fvc_mean, 3) of surface-meta.json, the Sentinel-2 FVC that scripts/export-surface-rasters.py
 * wrote for each area (fvc_mean 0.3516 / 0.1904 / 0.4204); tests/unit/hyderabad-registry.test.mjs holds the two equal to
 * three places, the Amsterdam rule.
 */
const HYDERABAD_WARDS: readonly WardRecord[] = [
  { id: 'jubilee-hills', name: 'Jubilee <em>Hills</em>', zone: 'Hillside Residential',
    body: 'Hyderabad · 2016 GHMC ward 95 (Jubilee Hills)',
    lat: 17.4300, lon: 78.4100, veg: 0.352, footprintM: 2800,
    swatch: 'radial-gradient(circle at 40% 40%,#b08d57,#6fcad6 58%,#093a3e)' },
  { id: 'hitec-madhapur', name: 'HITEC <em>Madhapur</em>', zone: 'IT Corridor',
    body: 'Hyderabad · 2016 GHMC ward 104 (Kondapur)',
    lat: 17.4435, lon: 78.3772, veg: 0.190, footprintM: 2800,
    swatch: 'radial-gradient(circle at 40% 40%,#6fcad6,#b08d57 55%,#093a3e)' },
  { id: 'gachibowli-iiit', name: 'Gachibowli IIIT', zone: 'Campus · IT Fringe',
    body: 'Hyderabad · 2016 GHMC wards 105–106 (Gachibowli, Serilingampally)',
    lat: 17.4480, lon: 78.3420, veg: 0.420, footprintM: 2800,
    swatch: 'radial-gradient(circle at 40% 40%,#9fb98a,#6fcad6 58%,#093a3e)' },
  /* WAVE 2 (founder-approved names and body lines, 6 Dec 2026; research next-areas/wave2/WAVE2-PLAN.md section 2). The body
     lines name 2016 GHMC wards, MEASURED as for wave 1; Kokapet-Neopolis lies outside the 2016 limit and is named by its revenue
     mandal, and the Financial District's south edge crosses into Gandipet mandal. `veg` is round(fvc_mean, 3) of surface-meta.json
     (0.1757 / 0.2643 / 0.2035 / 0.2230 / 0.2869). Zones and swatches are neutral stand-ins for the founder's visual review. */
  { id: 'moosapet-erragadda', name: 'Moosapet–<em>Erragadda</em>', zone: 'Dense Residential',
    body: 'Hyderabad · 2016 GHMC wards 117, 101 (Moosapet, Erragadda) and 9 others',
    lat: 17.4570, lon: 78.4205, veg: 0.176, footprintM: 2800,
    swatch: 'radial-gradient(circle at 40% 40%,#8a9aa0,#6fcad6 58%,#093a3e)' },
  { id: 'ameerpet-punjagutta', name: 'Ameerpet–<em>Punjagutta</em>', zone: 'Commercial Core',
    body: 'Hyderabad · 2016 GHMC wards 98, 97 (Ameerpet, Somajiguda) and 9 others',
    lat: 17.4360, lon: 78.4475, veg: 0.264, footprintM: 2800,
    swatch: 'radial-gradient(circle at 40% 40%,#b08d57,#8a9aa0 55%,#093a3e)' },
  { id: 'hussain-sagar', name: 'Hussain Sagar–<em>Necklace Road</em>', zone: 'Lakefront',
    body: 'Hyderabad · 2016 GHMC ward 91 (Khairatabad) and 5 others',
    lat: 17.4250, lon: 78.4745, veg: 0.204, footprintM: 2800,
    swatch: 'radial-gradient(circle at 40% 40%,#6fcad6,#8a9aa0 55%,#093a3e)' },
  { id: 'kokapet-neopolis', name: 'Kokapet–<em>Neopolis</em>', zone: 'Urban Edge',
    body: 'Hyderabad · Gandipet mandal, Rangareddy · outside the 2016 GHMC limit',
    lat: 17.3920, lon: 78.3380, veg: 0.223, footprintM: 2800,
    swatch: 'radial-gradient(circle at 40% 40%,#9fb98a,#8a9aa0 58%,#093a3e)' },
  { id: 'financial-district', name: 'Financial District–<em>Nanakramguda</em>', zone: 'Office District',
    body: 'Hyderabad · 2016 GHMC ward 105 (Gachibowli) · south edge in Gandipet mandal, Rangareddy',
    lat: 17.4220, lon: 78.3440, veg: 0.287, footprintM: 2800,
    swatch: 'radial-gradient(circle at 40% 40%,#8a9aa0,#9fb98a 58%,#093a3e)' },
];

/**
 * A city's cell size is DERIVED from its wards, never typed in beside them.
 *
 * Typing it in is how the two drift: 384 cells over a 1400 m ward yields arrays
 * of exactly the right length and models 3.65 m cells that no calibration here
 * describes. `requireGrid` owns the refusal for an unadmitted ward size and
 * names the fix, so this function does not restate it — the only failure left
 * for it to catch is a city declared with no wards at all, which would
 * otherwise read `undefined.footprintM`.
 */
function declaredCellMeters(wards: readonly WardRecord[]): number {
  const first = wards[0];
  if (!first) throw new RangeError('A city must declare at least one ward to have a resolution.');
  return first.footprintM / requireGrid(first.footprintM).n;
}

export const CITIES: Record<string, CityRecord> = {
  kolkata: { id: 'kolkata', name: 'Kolkata', country: 'India',
    cellMeters: declaredCellMeters(KOLKATA_WARDS), wards: KOLKATA_WARDS },
  bengaluru: { id: 'bengaluru', name: 'Bengaluru', country: 'India',
    cellMeters: declaredCellMeters(BENGALURU_WARDS), wards: BENGALURU_WARDS,
    since: '2026-09-16', showcase: 'mg-road' },
  amsterdam: { id: 'amsterdam', name: 'Amsterdam', country: 'Netherlands',
    cellMeters: declaredCellMeters(AMSTERDAM_WARDS), wards: AMSTERDAM_WARDS,
    since: '2026-11-07', showcase: 'canal-ring' },
  hyderabad: { id: 'hyderabad', name: 'Hyderabad', country: 'India',
    cellMeters: declaredCellMeters(HYDERABAD_WARDS), wards: HYDERABAD_WARDS,
    since: '2026-12-07', showcase: 'hitec-madhapur', promotesNothing: true },
};

/**
 * Whether a city's areas are called "wards" on the page. Kolkata's and Bengaluru's are (the words those pages have always printed);
 * a Hyderabad area or an Amsterdam area is a 2.8 km study square that no official ward outlines, so those pages say "area".
 * Kolkata's text is frozen (tests/unit/fixtures/obos-v1-frozen.json): it never reaches the "area" branch.
 */
export function calledWard(cityId: string): boolean {
  return cityId === 'kolkata' || cityId === 'bengaluru';
}

export const CITY_OF: Record<string, string> = Object.fromEntries(
  Object.values(CITIES).flatMap((c) => c.wards.map((w) => [w.id, c.id])),
);

export function wardsOfCity(cityId: string): readonly WardRecord[] {
  return CITIES[cityId]?.wards ?? [];
}

export function allWards(): readonly WardRecord[] {
  return Object.values(CITIES).flatMap((c) => c.wards);
}
