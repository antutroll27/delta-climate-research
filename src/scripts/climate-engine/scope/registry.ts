/**
 * The scope registry: Country → City → Area.
 *
 * OBOS supports one city by CONSTRUCTION, not by configuration — Kolkata's three
 * wards are spelled out in module after module, and Dubai (WETEX, October 2026)
 * has nowhere to be named. This file is the spine that fixes that: it adds the
 * two layers ABOVE the ward table, and holds the things that are properties of a
 * COUNTRY (which warming pathway, which currency) or of a CITY (which Köppen
 * climate, which confidence tier, what to fall back to when the live feed is
 * down) rather than of a patch of ground.
 *
 * WHAT THIS FILE MUST NEVER BECOME: a third ward table.
 *
 * TWO exist — `src/data/wards.ts` and `WARDS` in `scripts/_types.py`, which mirrors
 * it for six Python scripts — and the comment above the Python one records what
 * happens when a table is copied rather than referenced: five scripts carried
 * private copies and they HAD ALREADY DIVERGED, `ecostress-census.py` sitting
 * 10–44 m from the others. Sub-pixel at ECOSTRESS's 70 m; four pixels at
 * Sentinel's 10 m. Nothing failed. The numbers were just quietly about slightly
 * different ground.
 *
 * There were THREE when this file was written. `src/scripts/climate-engine/wards.ts`
 * was the third — the same three wards with fewer fields and no Python mirror — and
 * Task 7 deleted it rather than adapting it, for exactly the reason above: a table
 * that is redundant has no way to be right, only a way to be not-yet-wrong. Its
 * consumers now read geography from `src/data/wards.ts` and identity from here. THE
 * COUNT GOES DOWN, never up.
 *
 * So: `src/data/wards.ts` is THE area table, and an area entry here is a
 * REFERENCE to an id that already exists there. No lat. No lon. No footprint. No
 * vegetation. Kolkata's areas carry a single flag and nothing else, because their
 * names, zones and coordinates are already written down one directory over and a
 * second copy could only ever disagree with the first. Dubai's areas carry a
 * display name because they are NOT in that table — no data ships for them yet,
 * and inventing ward-table rows for geometry we have not validated would be the
 * same mistake pointed the other way. `assertRegistryLogic` check 7 enforces the
 * boundary, and `tests/unit/obos-scope.test.mjs` reads this file's own source to
 * confirm the four banned fields never appear in it.
 *
 * NOTHING CONSUMES THIS YET. Task 2 of the scope migration is additive by design:
 * the registry has to exist and be proven correct before anything is pointed at it.
 */

/* THE PUBLISHED TABLE. An earlier attempt pointed this at RENDERABLE_WARDS so
   Bengaluru could claim shipsData — that bent the gate to fit the mistake. The
   invariant is right: an area that SHIPS DATA must be in the published ward
   table, because shipsData is what puts it in the sitemap and the catalogue. */
import { WARDS as WARD_TABLE } from '../../../data/wards.ts';
import { CITIES, SMALL_CITY_MAX_AREAS } from '../../../data/cities.ts';
import { AMSTERDAM_SHEET_AREAS, AMSTERDAM_SHEET_IDS } from '../../../data/sheets/amsterdam.ts';
import type { AirNormals } from '../types.ts';

/**
 * Path segments under `/heat-map/` that are already taken.
 *
 * A country slug is the first segment of an area key and, once routing consumes
 * this, of the URL. `/heat-map/brief` and `/heat-map/compare` are real static
 * Astro pages; `/heat-map/data/…` and `/heat-map/styles/…` are served directories
 * in `public/` (the latter holds obos-slate.json, obos-dusk.json, obos-petrol.json).
 * Astro resolves a static route before a dynamic one, so a country registered
 * under any of these names would never reach its own page — the build would
 * succeed, the tests would pass, and the route would simply render the briefing
 * for ever. Check 1 exists because that failure has no other symptom.
 */
export const RESERVED_SLUGS = ['brief', 'compare', 'data', 'styles'] as const;

/**
 * The area the tool opens on when the URL names none.
 *
 * REPLACES `INITIAL_AREA` in heat-map-app.ts, which is the point: the app used to
 * assume its own area, so the page and the instrument each held an opinion about
 * which ward was open and nothing compared them. Now every page states its area in
 * the URL and hands it to the instrument, and this is the one remaining case that
 * has no URL to read — `/heat-map` with nothing after it, which redirects here.
 *
 * Named rather than taken as `AREA_KEYS[0]`. That spelling would make the site's
 * front door a consequence of declaration order in the tree below: reorder two
 * entries for tidiness and the nav, the redirect and the Compare page's Explore
 * link all silently move to a different ward, with nothing failing anywhere. The
 * `AreaKey` annotation is what stops this from naming an area that does not exist.
 */
export const DEFAULT_AREA: AreaKey = 'in/kolkata/ballygunge';

/**
 * The confidence tiers, weakest last.
 *
 *   validated — measured against satellite observation for every area
 *   zone      — climate-zone transfer of a validated fit, not locally checked
 *   geometry  — buildings and terrain only; the physics has not been evidenced here
 *
 * The tier is the honesty label the page shows, and the GAP between Kolkata's
 * tier and Dubai's is the thing we are asking to be funded to close. It is spelled
 * as data rather than inferred from what happens to be present, so that shipping
 * an artefact by accident cannot silently promote a city.
 */
const TIERS = ['validated', 'zone', 'geometry'] as const;

export const REGISTRY = {
  in: {
    name: 'India',
    /* The NAME of the warming-pathway source: Dhara et al. 2025, PLOS Climate
       4(11):e0000724 (post-AR6 India update). Task 5's scope/resolve.ts maps this
       name to its own delta table.

       IT IS EMPHATICALLY NOT A KEY INTO `PATH_DELTA`. That table is keyed by
       SCENARIO — '2025' | 'ssp245' | 'ssp585' (heat-map-model.ts:77-81) — and
       'dhara2025' is not among them. Indexing PATH_DELTA with this would fail
       SILENTLY in the worst way available: PATH_DELTA is Record<string, number>
       and noUncheckedIndexedAccess is off, so `PATH_DELTA[pathway]` type-checks
       clean AS A NUMBER, evaluates to undefined, and propagates a NaN warming
       delta with nothing raised anywhere. A pathway name and a scenario key are
       different kinds of thing; only resolve.ts may turn one into the other. */
    pathway: 'dhara2025',
    /* Intervention unit costs, in whole rupees. Currency is a country fact, and it
       is now a READ one: `money.ts` derives the symbol, the scale words (crore and
       lakh here, millions elsewhere) and the digit grouping from this code alone.
       Until that landed, `currency` was declared and consumed by nothing while all
       three readouts pasted a ₹ in by hand.

       `park` WAS `parkCr: 1.5`, "in crore", with a ×1e7 hidden inside computeCost.

       THE FOUR COST FIGURES MATCH `COST` IN heat-map-model.ts:70 FIELD FOR FIELD,
       and have to; `currency` is registry-only, the model having no notion of one.
       computeCost multiplies each field by a DIFFERENT spatial quantity, so an
       absent field is `undefined`, its term evaluates to NaN, and NaN POISONS THE
       WHOLE TOTAL — measured: ₹110,966,666.67 becomes NaN outright, not a smaller
       plausible number. That is the good case, loud rather than quiet, and the
       `satisfies` clause below now makes it a compile error before it can happen.
       facadeM2 was in fact absent from the first draft of this entry, and is the
       largest of the four at ₹9,500/m². */
    costs: { currency: 'INR', roofM2: 150, tree: 1500, park: 15_000_000, facadeM2: 9500 },
    /* No hot-end floor on the colour ramp: India's maps keep the ramp the weather gives
       them (see the Netherlands entry for what the floor is). Null, not a number. */
    rampHotFloorC: null,
    cities: {
      kolkata: {
        koppen: 'Aw',
        tier: 'validated',
        /* THE FIFTH SCOPED CONSTANT. `WARD_TZ = 'Asia/Kolkata'` sat in
           heat-map-app.ts driving four Intl formatters, and its own comment argued
           for an IANA zone over a fixed +05:30 because an offset "is the first
           thing that breaks when a European or East Asian ward is added" — and
           then hardcoded the zone, which breaks one city sooner. A second city got
           Kolkata's clock, Kolkata's weekday and Kolkata's AM/PM, under a tooltip
           asserting the live reading was valid at an IST hour.

           IANA NAME, NEVER AN OFFSET, and check 9 enforces it rather than trusting
           this comment: Intl ACCEPTS '+05:30' and resolves it happily, so "does
           Intl take it" is not the test — the shape is. */
        tz: 'Asia/Kolkata',
        /** Monthly normals for the fallback air temperature — used only without a live reading. */
        airNormals: {
          station: 'IMD Kolkata (Alipore) 42807',
          period: '1991–2020',
          source: 'IMD, Climatological Tables of Observatories in India 1991–2020 (National Data Centre, Pune), p. 209',
          measured: true,
          maxC: [25.5, 29.4, 33.7, 35.4, 35.5, 34.1, 32.5, 32.3, 32.6, 32.3, 30.2, 26.7],
          minC: [14.3, 18.1, 22.9, 25.7, 26.8, 27.1, 26.7, 26.6, 26.3, 24.4, 20.1, 15.5],
        },
        /** pocket-park disc radius, metres — a DESIGN DEFAULT (~0.8 ha), not a measurement; see docs/evidence/park-size-tvoe-preregistration.md */
        parkRadiusM: 50,
        /** basenames under public/heat-map/data/ — artefacts, not geography */
        data: { heatwave: 'heatwave-percentiles', dcUrs: 'dc-urs-inputs' },
        /* Names, zones and coordinates deliberately absent: see the header. */
        areas: {
          ballygunge: { shipsData: true, drawable: true },
          baruipur: { shipsData: true, drawable: true },
          barrackpore: { shipsData: true, drawable: true },
        },
      },
      /* BENGALURU DRAWS BUT DOES NOT PUBLISH, and `tier` is where that is said
         out loud. It ships the instrument's artefacts — geometry, roads, water,
         trees, a measured Sentinel-2 surface raster and an authored glTF city —
         and none of the catalogue's: no provenance record, no STAC item, no
         3D Tiles tileset. `src/data/wards.ts` holds the same split as
         PUBLISHED vs RENDERABLE, measured rather than assumed.

         ONE NUMBER HERE IS BORROWED, AND IT IS NOT A MEASUREMENT ANYWHERE.
         `airNormals` is Bengaluru's own: IMD Bengaluru City 1991–2020, which put
         the old inherited 32 °C fallback up to 16 °C too hot at night.
         `parkRadiusM` (50 m) is the pocket-park disc, shared with Kolkata, and it
         is a DESIGN DEFAULT: the "efficient park size" it was once justified by
         is a unit-dependent regression slope, not an area, and could not be
         reproduced from open data. See docs/evidence/park-size-tvoe-preregistration.md. */
      bengaluru: {
        koppen: 'Aw',
        tier: 'geometry',
        tz: 'Asia/Kolkata',
        airNormals: {
          station: 'IMD Bengaluru City 43295',
          period: '1991–2020',
          source: 'IMD, Climatological Tables of Observatories in India 1991–2020 (National Data Centre, Pune), pp. 133–138',
          measured: true,
          maxC: [28.4, 30.9, 33.4, 34.1, 33.1, 29.7, 28.3, 28.1, 28.6, 28.5, 27.4, 26.9],
          minC: [16.1, 17.6, 20.2, 22.1, 21.8, 20.6, 20.1, 20.0, 20.0, 19.8, 18.3, 16.4],
        },
        parkRadiusM: 50,
        /* DC-URS inputs are Bengaluru's own file, never rows in Kolkata's:
           verify-served-data.mjs requires a layers manifest for every ward in
           dc-urs-inputs.json, and Bengaluru ships none yet. Heatwave percentiles
           stay null — none are measured for this city. */
        data: { heatwave: null, dcUrs: 'bengaluru-dc-urs-inputs' },
        /* shipsData is FALSE, and that is the honest value rather than a
           placeholder. It is the CATALOGUE's promise — `paths()` returns a URL
           for every one of eleven artefacts, obos-scope asserts each exists on
           disk, and the sitemap advertises the page. Setting it true emitted
           https://deltaclimate.earth/heat-map/in/bengaluru/indiranagar/ into the
           live sitemap for a page whose pv, terrain and layer artefacts do not
           exist — the catalogue advertising data that is not there, which is the
           precise failure src/data/wards.ts records at length.

           Bengaluru DRAWS: RENDERABLE_WARDS carries it, the instrument fetches
           {ward}.json, -roads, -trees, -water, -surface.png and the glTF, and
           check-bangalore-artefacts.py asserts all six. Registered and nameable
           here; published when its provenance, layers and tileset exist. */
        areas: {
          indiranagar: { shipsData: false, drawable: true },
          'mg-road': { shipsData: false, drawable: true },
          whitefield: { shipsData: false, drawable: true },
        },
      },
      /* HYDERABAD: DRAWABLE since the release commit (plan: research/new-cities/hyderabad/PLAN-hyderabad-obos.md section 1.1;
         AUDIT-final "release-commit checklist" 1). `shipsData` STAYS FALSE, as Bengaluru's and Canal Ring's did at their launches:
         indexing follows `publishes`, so every page is noindex and out of the sitemap with no sitemap or robots code touched, until
         the founder decides. EVERY registered Hyderabad area is drawable: the release ships the whole city at once, and
         tests/unit/hyderabad-registry.test.mjs holds that, so an area registered later must be drawable in the same commit. The
         names come from the ward table (src/data/cities.ts), as Bengaluru's do; `wards.ts` lists the city as RENDERABLE, never PUBLISHED.

         `koppen` is MEASURED, not copied: Beck et al. (2023) 1 km 1991-2020, class Aw at all three centres and at all
         twelve corners (P0-AUDIT section d). Hyderabad sits on an Aw/BSh edge (nearest BSh pixel 7.7 km from Jubilee Hills), so
         a future area further south or east must measure its own class, never inherit this one. Aw gives the tropical
         species draw, same as Kolkata and Bengaluru; no `tree_species` is needed.

         `tier: 'geometry'` is the honest launch tier (plan section 4): the heat model has passed no check here, so the
         city prints "Heat accuracy not yet checked for this city" (accuracy-claim.ts) until a pre-registered check passes and the founder
         flips it. `airNormals` is IMD Begumpet (Hyderabad) 43128, 1991-2020. `data` is null for both: DC-URS is withdrawn
         and no heatwave percentiles are measured for this city. It inherits India's pathway and INR costs. */
      hyderabad: {
        koppen: 'Aw',
        tier: 'geometry',
        tz: 'Asia/Kolkata',
        airNormals: {
          station: 'IMD Hyderabad (Begumpet) 43128',
          period: '1991–2020',
          source: 'IMD, Climatological Tables of Observatories in India 1991–2020 (National Data Centre, Pune), pp. 158–159',
          measured: true,
          maxC: [29.7, 32.5, 36.1, 38.2, 39.7, 35.1, 31.5, 30.5, 31.2, 31.4, 30.2, 29.2],
          minC: [15.9, 18.3, 21.5, 24.5, 26.6, 24.4, 22.9, 22.5, 22.3, 20.9, 17.8, 15.3],
        },
        parkRadiusM: 50,
        data: { heatwave: null, dcUrs: null },
        areas: {
          'jubilee-hills': { shipsData: false, drawable: true },
          'hitec-madhapur': { shipsData: false, drawable: true },
          'gachibowli-iiit': { shipsData: false, drawable: true },
          'moosapet-erragadda': { shipsData: false, drawable: true },
          'ameerpet-punjagutta': { shipsData: false, drawable: true },
          'hussain-sagar': { shipsData: false, drawable: true },
          'kokapet-neopolis': { shipsData: false, drawable: true },
          'financial-district': { shipsData: false, drawable: true },
        },
      },
    },
  },
  ae: {
    /* No pathway and no costs, and null rather than a plausible-looking placeholder.
       An Indian rupee figure or an India-fitted warming delta carried into Dubai
       would compute silently and read as an answer. Null cannot. */
    name: 'United Arab Emirates',
    pathway: null,
    costs: null,
    rampHotFloorC: null,
    cities: {
      dubai: {
        koppen: 'BWh',
        tier: 'geometry',
        /* UTC+4 all year, where Kolkata is UTC+5:30 — ninety minutes, which is
           exactly the size of the error the hardcode shipped. Neither city
           observes DST, so the gap is constant and a test can assert it as a
           number rather than as a string comparison that only proves the literal
           was copied. */
        tz: 'Asia/Dubai',
        /* NOT MEASURED. A flat 40 °C carried from the old scalar so the type holds;
           `measured: false` is what stops it reading as a Gulf climatology. */
        airNormals: {
          station: 'none — placeholder',
          period: 'none',
          source: 'unsourced placeholder, carried from the previous fallbackTairC',
          measured: false,
          maxC: [40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40],
          minC: [40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40],
        },
        parkRadiusM: 50,
        data: { heatwave: null, dcUrs: null },
        /* These three are NOT in src/data/wards.ts, which is why they carry a
           display name here: they are our own tiling of the city, not municipal
           units, and the descriptor says so rather than implying a ward. */
        areas: {
          creek: { shipsData: false, drawable: false, name: 'Dubai Creek', descriptor: 'area · our tiling' },
          'al-quoz': { shipsData: false, drawable: false, name: 'Al Quoz', descriptor: 'area · our tiling' },
          south: { shipsData: false, drawable: false, name: 'Dubai South', descriptor: 'area · our tiling' },
        },
      },
    },
  },
  nl: {
    /* NO PATHWAY AND NO COSTS, null rather than a plausible placeholder (founder Q1
       default, plan §8). A euro figure or a warming delta borrowed from India would
       compute silently and read as an answer. Costs stay null until the founder
       sources EUR unit costs. The readouts are null-safe (plan Task A3): the app
       resolves `costsOrNull` at mount and every capital figure branches on the
       null, saying that no cost basis is adopted rather than printing a zero or
       an Indian figure. `drawable` flipped in plan Task A12. */
    name: 'Netherlands',
    pathway: null,
    costs: null,
    /* THE HOT END OF THE COLOUR RAMP NEVER SITS BELOW 25 °C HERE, in °C. The ramp is
       not fixed: `rampBounds` evaluates it from the weather, so on a freezing morning
       it is the span of the coolest and hottest PLAUSIBLE cell, which measured in
       Amsterdam at air -1 °C before sunrise as -5.3 to +2.4 °C. The uniform 0.0 °C
       ground then painted orange-red under a legend reading Comfortable to Extreme.
       With the floor that morning reads -5.3 to 25 and 0 °C lands in the cool greens.
       It is set for the Netherlands only: a floor applied everywhere would have moved
       ordinary Indian night maps (Bengaluru 8 months a year, Kolkata Dec to Feb).
       CONSEQUENCE: colours are comparable WITHIN a country but not ACROSS countries;
       the legend always prints its numbers, so a reader is never guessing. */
    rampHotFloorC: 25,
    cities: {
      amsterdam: {
        /* MEASURED: Beck et al. (2023) 1 km Köppen-Geiger, 1991-2020 map, class
           value 15 = Cfb at the area centre and at both corners of the 2.8 km
           square. CC BY 4.0, doi:10.6084/m9.figshare.21789074.v2. */
        koppen: 'Cfb',
        tier: 'geometry',
        /* The first DST zone in the registry: UTC+1 in winter, UTC+2 in summer. */
        tz: 'Europe/Amsterdam',
        airNormals: {
          station: 'KNMI Schiphol 240',
          period: '1991–2020',
          source: 'KNMI, Schiphol (240), langjarige gemiddelden 1991-2020, klimaatatlas table klimtab_9120_240.pdf; bron: KNMI',
          measured: true,
          maxC: [6.2, 6.9, 10.1, 14.3, 17.8, 20.3, 22.5, 22.4, 19.2, 14.7, 10.0, 6.9],
          minC: [1.2, 1.0, 2.8, 5.2, 8.6, 11.3, 13.5, 13.4, 11.0, 7.7, 4.5, 1.9],
        },
        parkRadiusM: 50,
        data: { heatwave: null, dcUrs: null },
        /* DRAWABLE since plan Task A12. `shipsData` stays false: the page draws and is noindex and out of the sitemap
           (both read `publishes`) until the founder decides to index it. Its name and descriptor come from the ward table
           (src/data/wards.ts), like every other drawable area; resolve refuses an area that names itself in both places. */
        areas: {
          'canal-ring': { shipsData: false, drawable: true },
          /* THE OTHER 35 SHEETS of the whole-city tiling (city-streaming phase P1; Canal Ring is sheet E4 and stays
             exactly as written above). NAMEABLE, NOT PUBLIC: every one is `drawable: false`, so none reaches
             PUBLIC_AREA_KEYS, getStaticPaths, the sitemap or the switcher (the Dubai mechanism), and `sheet: true`
             keeps them out of the per-city area lists (`areaKeysInCity`). Generated from
             data/cities/amsterdam/sheets.json by scripts/_sheets.py; see scope/sheets.ts for the index model.
             Founder D10: they stay noindex and geometry tier until satellite validation. */
          ...AMSTERDAM_SHEET_AREAS,
        },
      },
    },
  },
} as const satisfies Record<string, CountryEntry>;

type Registry = typeof REGISTRY;

/**
 * Every registered area, as a literal union of `country/city/area`.
 *
 * DERIVED, never written out. A hand-maintained union is a fifth table, and it
 * would drift the moment someone adds a city and forgets it — the compiler would
 * keep accepting the old set and rejecting the new one, which is drift that looks
 * like a type error somewhere else entirely.
 *
 * THE `extends { areas: infer A }` IS LOAD-BEARING. The obvious spelling,
 * `Registry[C]['cities'][Y]['areas']`, does not compile: TS2536, because while the
 * mapped type is still distributing over `Y` TypeScript cannot prove that
 * `['areas']` indexes it. The conditional supplies exactly that proof. Verified
 * both directions before this shipped — `in/kolkata/ballygunge` assigns and
 * `in/kolkata/typo` does not — because a key type that compiles but accepts any
 * string is worse than none: it would make every later `AreaKey` annotation a
 * decoration.
 */
export type AreaKey = {
  [C in keyof Registry]: {
    [Y in keyof Registry[C]['cities']]:
      Registry[C]['cities'][Y] extends { areas: infer A }
        ? { [N in keyof A]: `${C & string}/${Y & string}/${N & string}` }[keyof A]
        : never
  }[keyof Registry[C]['cities']]
}[keyof Registry];

/**
 * Every registered city slug, derived from the same literal as `AreaKey` (`kolkata | bengaluru | dubai | amsterdam | ...`).
 *
 * WHY IT EXISTS. Tables keyed by city (src/data/city-credits.ts) were typed over a hand-written union that had to be kept equal to
 * `CITIES` (src/data/cities.ts) by a test. `CITIES` is the DRAWABLE catalogue and has no Dubai, so a table total over `CITIES` was
 * partial over the registry and the build threw on the Dubai pages. Keyed by this, a city added here and missing from such a table
 * is a compile error, with no cast to hide it.
 */
export type CityKey = {
  [C in keyof Registry]: keyof Registry[C]['cities'] & string
}[keyof Registry];

/**
 * The authoring contract. REGISTRY closes with
 * `as const satisfies Record<string, CountryEntry>`, and that clause is what makes
 * an incomplete entry fail HERE.
 *
 * Without it a city omitting a required field (`fallbackTairC` then, `airNormals`
 * now) compiled clean and passed all eight runtime guards — the guards walk the tree and not one of them reads that field,
 * so the omission surfaced only at the first generic consumer, tasks away, as a
 * type error naming the wrong file.
 *
 * `as const` comes FIRST and `satisfies` only checks, so the literal types survive
 * and AreaKey still derives the six exact keys instead of widening to `string`.
 * That is verified, not assumed: the negative probe still rejects
 * `in/kolkata/typo` while accepting `in/kolkata/ballygunge`.
 */
type Tier = typeof TIERS[number];

interface CountryCosts {
  /** ISO 4217. Check 10 pins the shape; `money.ts` reads it. */
  readonly currency: string;
  readonly roofM2: number;
  readonly tree: number;
  /** per hectare of pocket park, in WHOLE units of `currency` — see Costs.park */
  readonly park: number;
  readonly facadeM2: number;
}
interface AreaEntry {
  /**
   * THE CATALOGUE'S PROMISE. True means every one of `paths()`'s eleven URLs is
   * on disk, the area has a provenance record, a STAC item, a 3D Tiles tileset
   * and a pv artefact, it appears in the sitemap, and it has a row in `WARDS`.
   * Setting it true for an area that merely DRAWS put
   * https://deltaclimate.earth/heat-map/in/bengaluru/indiranagar/ into the live
   * sitemap for a page whose pv, terrain and layer files do not exist.
   */
  readonly shipsData: boolean;
  /**
   * CAN THE INSTRUMENT OPEN IT. A separate question, and Bengaluru is why.
   *
   * It ships the six the map needs — {area}.json, -roads, -trees, -water,
   * -surface.png and an authored glTF — and none of the five the catalogue
   * needs. One flag could not say that: true advertised files that are absent,
   * false returned `null` from `paths()` so the city drew nothing at all. Both
   * are wrong, in opposite directions.
   *
   * `src/data/wards.ts` already draws this line as WARDS vs RENDERABLE_WARDS,
   * and it was MEASURED: publishing Bengaluru aborts the build on ENOENT and
   * fails 27 tests. This is the same split, one layer up.
   *
   * STATED ON EVERY AREA, not optional. `paths.ts` and `resolve.ts` derive this
   * type structurally — `ValuesOf<CityEntry['areas']>` — because this interface
   * is private, so a key present on only one city is absent from the derived
   * union and reading it is a compile error. Spelling it everywhere is also the
   * honest shape: a published area necessarily draws, and Dubai's false is a
   * fact about Dubai rather than an omission.
   */
  readonly drawable: boolean;
  /**
   * A SHEET of a whole-city tiling (scope/sheets.ts), not an area a visitor chooses. Sheets are registered so the
   * scope code can NAME them, and are left out of `areaKeysInCity` so no list that already exists grows 35 rows.
   * Present (as `true`) only on the generated sheet entries; Canal Ring is sheet E4 and does not carry it.
   */
  readonly sheet?: true;
  /** present ONLY for areas absent from src/data/wards.ts — see the header */
  readonly name?: string;
  readonly descriptor?: string;
}
interface CityEntry {
  readonly koppen: string;
  /** the union, so a typo is a compile error and check 4 is the backstop */
  readonly tier: Tier;
  /** IANA zone name — `Region/Zone`, never an offset. See check 9. */
  readonly tz: string;
  readonly airNormals: AirNormals;
  readonly parkRadiusM: number;
  readonly data: { readonly heatwave: string | null; readonly dcUrs: string | null };
  readonly areas: Readonly<Record<string, AreaEntry>>;
}
interface CountryEntry {
  readonly name: string;
  readonly pathway: string | null;
  readonly costs: CountryCosts | null;
  /** hot-end floor of the colour ramp, °C; null = none (never a placeholder number) */
  readonly rampHotFloorC: number | null;
  readonly cities: Readonly<Record<string, CityEntry>>;
}

/* The walkers below read REGISTRY through this WIDENED view, never its literal
   type. Every invariant here is a property of the tree, not of which countries
   happen to be in it today, and a walk written against the literal type would
   have to be edited each time a city is added. */
const COUNTRIES: Readonly<Record<string, CountryEntry>> = REGISTRY;

interface AreaParts {
  readonly country: string;
  readonly city: CityKey;
  readonly area: string;
}

/* The flatten, and the ONLY place a key is ever taken apart.

   The parts are REMEMBERED here rather than recovered later by splitting on "/",
   and that is a correction, not a flourish. Splitting cannot be right in general:
   the key joins three slugs with two separators, so a slug that itself contains a
   "/" makes the string ambiguous and a left-to-right split silently returns the
   WRONG area — `ae/dubai/al/quoz` reads back as area "al", which exists nowhere,
   and the next property access throws a TypeError with no mention of the slug that
   caused it. That is exactly what happened the first time check 2 below was
   deliberately broken: the duplicate WAS detected, and then check 7 crashed on the
   mis-split key before a single collected FAIL line could be printed. A guard that
   is pre-empted by a crash in a later guard reports nothing at all.

   Duplicates are kept in AREA_KEYS but the map keeps the FIRST binding, which is
   what makes the loser of a collision unreachable rather than silently swapped —
   check 2 is what stops that state from shipping, and check 8 refuses the slug that
   causes it outright. */
const keys: AreaKey[] = [];
const AREA_PARTS = new Map<string, AreaParts>();
for (const [country, entry] of Object.entries(COUNTRIES)) {
  for (const [city, cityEntry] of Object.entries(entry.cities)) {
    for (const areaId of Object.keys(cityEntry.areas)) {
      const key = `${country}/${city}/${areaId}` as AreaKey;
      keys.push(key);
      if (!AREA_PARTS.has(key)) {
        /* `city as CityKey`: the same trust as `as AreaKey` above; both come from walking REGISTRY itself. */
        AREA_PARTS.set(key, Object.freeze({ country, city: city as CityKey, area: areaId }));
      }
    }
  }
}

/** Every area key, in declaration order. The runtime twin of `AreaKey`. */
export const AREA_KEYS: readonly AreaKey[] = keys;

/**
 * Membership, not shape.
 *
 * Takes `unknown` because the callers that matter are the untrusted ones — a URL
 * segment, a query parameter, a restored session value — and a signature that
 * demanded a string would push the cast to every call site, where it would be
 * written once carelessly. A key that merely LOOKS well-formed is rejected:
 * `in/kolkata/typo` has the right shape and no city behind it.
 */
export function isAreaKey(value: unknown): value is AreaKey {
  return typeof value === 'string' && AREA_PARTS.has(value);
}

/**
 * The three slugs a key was built from — looked up, never re-parsed.
 *
 * Total on `AreaKey`, and honestly so: the answer is the same object the flatten
 * recorded, so it cannot disagree with the registry however the slugs are spelled.
 * The throw is unreachable through the type, and is here for the one call site the
 * type cannot police — a value cast from a URL without `isAreaKey` first.
 */
export function splitKey(key: AreaKey): AreaParts {
  const parts = AREA_PARTS.get(key);
  if (parts === undefined) {
    throw new Error(`scope/registry: "${key}" is not a registered area key`);
  }
  return parts;
}

/** The IANA zone the key's city is registered in. For server code that needs the clock without resolving a whole scope (api/air-quality.ts). */
export function cityTz(key: AreaKey): string {
  const { country, city } = splitKey(key);
  return COUNTRIES[country]!.cities[city]!.tz;
}

/**
 * The keys sharing one key's CITY, in declaration order — including the key itself. A tiling's sheets are not
 * listed (`AreaEntry.sheet`): this is the list of areas a visitor can choose.
 *
 * Reads the parts back through `splitKey`, never by splitting the string: see the
 * note above `AREA_PARTS` for why a left-to-right split cannot be right in general.
 */
export function areaKeysInCity(key: AreaKey): readonly AreaKey[] {
  const { country, city } = splitKey(key);
  return AREA_KEYS.filter((candidate) => {
    const parts = splitKey(candidate);
    if (parts.country !== country || parts.city !== city) return false;
    /* A tiling's sheets are not areas to pick from (see AreaEntry.sheet); `sheetKeysInCity` in scope/sheets.ts is their
       list. The key itself stays in, so "including the key itself" holds even for a sheet key. */
    return candidate === key || COUNTRIES[country]!.cities[city]!.areas[parts.area]!.sheet !== true;
  });
}

/**
 * The area the city picker's option opens, given the city's PUBLIC keys in declaration order (Hyderabad final audit NIT 1).
 * A city of SMALL_CITY_MAX_AREAS or fewer opens on its first area, as the picker always has (Bengaluru keeps Indiranagar,
 * so Kolkata pages do not change); a larger one opens on its declared showcase when that is public, else its first. Pure.
 */
export function pickerEntryKey(cityKeys: readonly AreaKey[], showcase: AreaKey | null): AreaKey | null {
  const first = cityKeys[0] ?? null;
  if (cityKeys.length <= SMALL_CITY_MAX_AREAS) return first;
  return showcase !== null && cityKeys.includes(showcase) ? showcase : first;
}

/** `pickerEntryKey` for `key`'s city, from the registry's public keys and cities.ts's `showcase`. */
export function cityPickerKey(key: AreaKey, publicKeys: readonly AreaKey[]): AreaKey {
  const { country, city } = splitKey(key);
  const inCity = publicKeys.filter((k) => { const p = splitKey(k); return p.country === country && p.city === city; });
  const showcase = CITIES[city]?.showcase;
  return pickerEntryKey(inCity, showcase === undefined ? null : `${country}/${city}/${showcase}` as AreaKey) ?? key;
}

/**
 * Pure half of `nextDistinctArea`, separate for the reason `areaTableDrift` is:
 * so the case this registry does NOT yet contain — a city with exactly one area —
 * can be exercised before it is real.
 *
 * Null, not the key back. A caller handed its own key would build a comparison of
 * an area against itself, which `assertPairedResult` refuses and no reader wants;
 * null makes the absence a thing the caller has to answer for.
 */
export function nextDistinctKey(cityKeys: readonly AreaKey[], key: AreaKey): AreaKey | null {
  return cityKeys.find((candidate) => candidate !== key) ?? null;
}

/**
 * A DIFFERENT area in the SAME city, or null when the city has only one.
 *
 * Same city is the whole point. This replaces `nextDistinctWard`, which searched a
 * three-slug list that was Kolkata by construction, so the constraint was free.
 * Over the registry it is not: `AREA_KEYS.find(k => k !== key)` would happily pair
 * Ballygunge against Al Quoz — two cities, two climates, two currencies, and Dubai
 * shipping no artefacts at all, so the second half of the comparison would fail to
 * load while the first rendered. Confining the search to the city is what keeps the
 * fallback a comparison rather than a category error.
 */
export function nextDistinctArea(key: AreaKey): AreaKey | null {
  return nextDistinctKey(areaKeysInCity(key), key);
}

/** Every area id that ships data, anywhere in the registry — not just Kolkata's. */
export function drawableAreaIds(): readonly string[] {
  const ids: string[] = [];
  for (const entry of Object.values(COUNTRIES)) {
    for (const cityEntry of Object.values(entry.cities)) {
      for (const [areaId, areaEntry] of Object.entries(cityEntry.areas)) {
        if (areaEntry.drawable) ids.push(areaId);
      }
    }
  }
  return ids;
}

/** Is this area one the INSTRUMENT can open? Falls back to the catalogue flag. */
export function isDrawable(country: string, city: string, area: string): boolean {
  const entry = COUNTRIES[country]?.cities[city]?.areas[area];
  if (entry === undefined) return false;
  return entry.drawable;
}

/**
 * THE PUBLIC GATE. The areas that get a page, a sitemap entry, a switcher option
 * and a link anywhere on the site. Everything that PUBLISHES an area reads this;
 * `AREA_KEYS` is the full registry and stays the right list for code that must be
 * able to NAME an area without publishing it (the scope resolver, the tests, the
 * Dubai entries the scope code relies on).
 *
 * DERIVED FROM `drawable`, not from a new flag. A second list ("public countries")
 * would be one more thing free to drift from the registry, and `drawable` already
 * says the right thing: "can the instrument open this area". An area it cannot
 * open has nothing to show but a placeholder naming the city and its tier, and
 * the founder's decision (2026-09-05, re-confirmed 2026-11-06) is that Dubai has
 * no public surface at all. Dubai is the only non-drawable area, so the gate
 * excludes exactly it, and Bengaluru (drawable, not published to the catalogue)
 * is untouched. NOT `shipsData`: that would also drop Bengaluru's three pages.
 *
 * To put a not-yet-drawable city on the site as a placeholder again, this is the
 * one line to change.
 */
export const PUBLIC_AREA_KEYS: readonly AreaKey[] = AREA_KEYS.filter((key) => {
  const { country, city, area } = splitKey(key);
  return isDrawable(country, city, area);
});

/** Membership in `PUBLIC_AREA_KEYS`, for untrusted input (a URL path segment). */
export function isPublicArea(value: unknown): value is AreaKey {
  return isAreaKey(value) && PUBLIC_AREA_KEYS.includes(value);
}

export function shippingAreaIds(): readonly string[] {
  const ids: string[] = [];
  for (const entry of Object.values(COUNTRIES)) {
    for (const cityEntry of Object.values(entry.cities)) {
      for (const [areaId, areaEntry] of Object.entries(cityEntry.areas)) {
        if (areaEntry.shipsData) ids.push(areaId);
      }
    }
  }
  return ids;
}

/**
 * Check 7's comparison, pure and separate so it can be exercised against
 * registries this one is not yet.
 *
 * It is separate for a reason. The first version compared the ward table against
 * `Object.keys(kolkata.areas)`, which quietly encoded "the ward table IS Kolkata's
 * area set" — a premise this file's own header denies. The first non-Kolkata area
 * to ship data would have failed it spuriously, and nothing in the shipped
 * registry could have caught that, because no such area exists YET. Pulling the
 * comparison out lets the Dubai case be tested before it is real.
 *
 * Both directions matter. An area shipping data with no row in the ward table has
 * no coordinates behind it; a row in the table that no area ships describes ground
 * the twin does not model. Returns null when the two agree.
 */
export function areaTableDrift(
  shippingIds: readonly string[], tableIds: readonly string[],
): string | null {
  const shipping = [...new Set(shippingIds)].sort().join(', ');
  const table = [...new Set(tableIds)].sort().join(', ');
  if (shipping === table) return null;
  return `the registry ships data for [${shipping}] but src/data/wards.ts describes `
    + `[${table}] — these must name the same ground. Five Python scripts once `
    + 'diverged this way and nothing failed';
}

/**
 * THE TILED-CITY SWITCH. False until the sheet-index surface (city-streaming phase P5) exists: while it is false the
 * registry check (assertRegistryLogic, check 11) FAILS any area that is both `sheet: true` and `drawable: true`, so a
 * sheet cannot be made a routable page by accident. P5 flips it, in the same change that adds the index plate, the
 * bottom sheet and the grouped switcher. It is a plain constant, not a query flag: a flag cannot gate a static route
 * (P1 audit F3).
 */
export const TILED_CITY_READY: boolean = false;

/**
 * The sheet flag's invariant, pure so a bad tree can be shown to fail (tests/unit/amsterdam-sheets.test.mjs).
 *
 * `sheet: true` removes an area from every per-city list (`areaKeysInCity`), so on an area that is NOT a sheet of a
 * tiled city it would silently drop a real area from the switcher, the comparison and the catalogue. It is allowed
 * only on a tiled city's sheets: `tiled` maps "country/city" to the ids of that city's sheets, written by hand for
 * Canal Ring (E4, which carries no flag) and generated for the rest. Both directions: every flagged area is a sheet
 * of its city, and every generated sheet other than E4 is flagged (else a sheet would appear in the lists).
 * Returns the failure messages; empty when the tree agrees.
 */
export function sheetFlagProblems(
  tree: Readonly<Record<string, { readonly cities: Readonly<Record<string, { readonly areas: Readonly<Record<string, { readonly sheet?: true; readonly drawable?: boolean }>> }>> }>>,
  tiled: Readonly<Record<string, readonly string[]>>,
  anchorId: string,
  tiledCityReady: boolean = TILED_CITY_READY,
): string[] {
  const out: string[] = [];
  for (const [country, entry] of Object.entries(tree)) {
    for (const [city, cityEntry] of Object.entries(entry.cities)) {
      const sheets = tiled[`${country}/${city}`];
      for (const [areaId, area] of Object.entries(cityEntry.areas)) {
        if (area.sheet === true) {
          /* F2, second half (P1 audit): `sheet` and `drawable` TOGETHER need the index surface. A drawable sheet is a page
             anyone can reach by URL whose only way to its siblings is the area list the `sheet` flag removes it from, so
             until the sheet index (phase P5) can be used to move between sheets the registry refuses the combination. */
          if (area.drawable === true && !tiledCityReady) {
            out.push(`"${country}/${city}/${areaId}" is a drawable sheet but TILED_CITY_READY is false — a sheet page would exist `
              + 'with no index surface to reach its siblings (phase P5 flips the switch)');
          }
          if (sheets === undefined) {
            out.push(`"${country}/${city}/${areaId}" carries sheet: true but ${country}/${city} is not a tiled city — `
              + 'the flag would silently drop a real area from every list');
          } else if (!sheets.includes(areaId) || areaId === anchorId) {
            out.push(`"${country}/${city}/${areaId}" carries sheet: true but is ${areaId === anchorId ? 'the anchor sheet, which is written by hand and unflagged' : 'not in the sheet table'}`);
          }
        } else if (sheets !== undefined && sheets.includes(areaId) && areaId !== anchorId) {
          out.push(`"${country}/${city}/${areaId}" is a sheet of the table but is not flagged sheet: true — it would join the area lists`);
        }
      }
      for (const id of sheets ?? []) {
        if (!(id in cityEntry.areas)) out.push(`sheet "${country}/${city}/${id}" is in the sheet table but not registered`);
      }
    }
  }
  return out;
}

/**
 * Runnable self-check. Every assertion here guards a failure that is SILENT —
 * one that ships green and shows a wrong page rather than throwing.
 *
 *   node --import tsx -e "import('./registry.ts').then(m=>m.assertRegistryLogic())"
 *
 * Failures are collected rather than thrown on first sight: when a registry edit
 * breaks three invariants, seeing one and re-running is three round trips, and
 * the second and third are the ones that tend to be the real mistake.
 */
export function assertRegistryLogic(): void {
  const failures: string[] = [];
  const need = (ok: boolean, msg: string): void => { if (!ok) failures.push(msg); };

  /* 1 · A country slug that collides with a real route is unreachable for ever,
     and nothing anywhere reports it. See RESERVED_SLUGS. */
  const reserved: readonly string[] = RESERVED_SLUGS;
  for (const country of Object.keys(COUNTRIES)) {
    need(!reserved.includes(country),
      `country slug "${country}" is a reserved route under /heat-map/ — Astro resolves `
      + 'the static page first, so this country could never be reached');
  }

  /* 2 · The key is a flat string with "/" as its separator, so (country, city,
     area) → key is a bijection only while no slug contains a "/". Let one through
     and two different places answer to one key; the loser is silently unreachable,
     and which one loses depends on declaration order.

     Precisely what this proves, since the file should not overstate it: an object
     literal cannot carry the same key twice, so a duplicate is reachable ONLY via a
     slug containing a "/" — meaning check 2 never fires alone, always alongside
     check 8. It is kept for two reasons. It names the CONSEQUENCE where check 8
     names the cause, and AREA_KEYS need not always come from one literal: a
     migration that concatenated legacy aliases could duplicate with no slash at
     all, and then check 2 would be the only thing watching. */
  const seen = new Set<string>();
  for (const key of AREA_KEYS) {
    need(!seen.has(key),
      `duplicate area key "${key}" — two entries flatten to the same key, so one of `
      + 'them is unreachable. Check for a "/" inside a slug');
    seen.add(key);
  }

  /* 3 · A flattening that returns nothing makes isAreaKey reject EVERY key,
     including the three that ship real data. No other check here can see it:
     each of them iterates areas, so all of them pass vacuously. */
  need(AREA_KEYS.length > 0,
    'AREA_KEYS is empty — no area is registered, so isAreaKey would reject every key');

  const tiers: readonly string[] = TIERS;
  for (const [country, entry] of Object.entries(COUNTRIES)) {
    for (const [city, cityEntry] of Object.entries(entry.cities)) {
      /* 4 · A mistyped tier is not a runtime error. It falls through every switch
         to the default branch — and a default shows the MOST confident label, so
         a typo fails in the direction of overclaiming. */
      need(tiers.includes(cityEntry.tier),
        `${country}/${city} has tier "${cityEntry.tier}", which is not one of `
        + `${tiers.join(' | ')} — an unknown tier falls through to the default label, `
        + 'which overclaims');

      const areaIds = Object.keys(cityEntry.areas);

      /* 5 · "validated" is the strongest claim the page can make, and it is a claim
         about the WHOLE city. One area without measured data behind it and the
         label is false for that area while reading true for all of them. */
      if (cityEntry.tier === 'validated') {
        for (const areaId of areaIds) {
          need(cityEntry.areas[areaId].shipsData,
            `${country}/${city} claims tier "validated" but area "${areaId}" ships no `
            + 'data — a city may only claim validation its areas can each support');
        }
      }

      /* 6 · A city with no areas produces no keys, so it is unreachable while still
         appearing in every count and every menu built from the registry. */
      need(areaIds.length > 0, `${country}/${city} has no areas — it can never be reached`);
    }
  }

  /* 7 · THE ANTI-DIVERGENCE CHECK. src/data/wards.ts is the one area table; this
     registry references it. Read against it rather than trusted, because the
     defect being prevented is precisely the one that leaves both files internally
     consistent and quietly about different ground. */
  const tableIds = WARD_TABLE.map((w) => w.id);
  /* Walks the tree rather than the keys. Going back through a key would make this
     check depend on check 2 having already passed, and a check that only works on
     a healthy registry is no use on a broken one — see the note above AREA_PARTS. */
  for (const [country, entry] of Object.entries(COUNTRIES)) {
    for (const [city, cityEntry] of Object.entries(entry.cities)) {
      for (const [areaId, areaEntry] of Object.entries(cityEntry.areas)) {
        if (!areaEntry.shipsData) continue;
        need(tableIds.includes(areaId),
          `"${country}/${city}/${areaId}" ships data but "${areaId}" is not in `
          + 'src/data/wards.ts — an area that ships data must be described there, not here');
      }
    }
  }
  /* Against EVERY data-shipping area in the registry, not against Kolkata's.
     Kolkata is merely the only city shipping data TODAY, and hard-coding that made
     the two halves of this check contradict each other: the first says the ward
     table must CONTAIN each shipping area, the second used to say it must EQUAL
     Kolkata's. Give Dubai's creek `shipsData: true`, add the ward row that first
     half then requires, and the second fired anyway. Loud, but wrong, and it would
     have blocked Task 3 onwards. */
  const drift = areaTableDrift(shippingAreaIds(), tableIds);
  if (drift !== null) failures.push(drift);

  /* 8 · No slug may contain a "/". Numbered last because it was added last, but it
     belongs with check 2: it is that failure's ROOT CAUSE, and it catches the half
     check 2 cannot see. A slash that happens to collide produces a duplicate key and
     check 2 fires; a LONE slash-bearing slug produces a perfectly unique key and
     sails past every check above. The converse holds too, and check 2's comment
     says so: a duplicate is unreachable WITHOUT a slash, so the two always fire
     together and check 2 never fires alone.

     It still breaks two things. The key is the URL form — routing puts these into
     /heat-map/{country}/{city}/{area} — where a slug carrying a slash silently
     becomes an extra path segment, so the route no longer matches what the registry
     thinks it registered. And `ae/dubai/al/quoz` cannot be read back by eye or by
     any consumer that parses on "/", even though splitKey itself now looks the parts
     up rather than re-deriving them. Refusing the slug is cheaper than making every
     downstream consumer slash-aware. */
  const noSlash = (kind: string, slug: string): void => {
    need(!slug.includes('/'),
      `${kind} slug "${slug}" contains a "/" — a slug is ONE path segment in `
      + '/heat-map/{country}/{city}/{area}, so a slash splits it into two and the area '
      + 'key it builds cannot be read back unambiguously');
  };
  for (const [country, entry] of Object.entries(COUNTRIES)) {
    noSlash('country', country);
    for (const [city, cityEntry] of Object.entries(entry.cities)) {
      noSlash(`city in "${country}"`, city);
      for (const areaId of Object.keys(cityEntry.areas)) {
        noSlash(`area in "${country}/${city}"`, areaId);
      }
    }
  }

  /* 9 · THE CLOCK ZONE MUST BE AN IANA NAME, and "Intl accepts it" is not that
     check. MEASURED: `new Intl.DateTimeFormat('en-GB', { timeZone: '+05:30' })`
     constructs without complaint and resolves to '+05:30', so a fixed offset —
     precisely what the old WARD_TZ comment warned against before hardcoding a zone
     anyway — would sail through a construct-and-see test and then be wrong twice a
     year in every city that keeps DST.

     `Etc/GMT-4` is refused for the same reason wearing a legal name: it is in the
     zone database but carries no transition rules, so it is an offset spelled as a
     region. What the tooltip prints is this string, so it also has to READ as a
     place to a human.

     The Intl construction stays, second: it is what catches `Asia/Kolkta`, a typo
     that has the right shape, throws RangeError from inside a formatter built at
     mount, and takes the whole instrument down on the city it was added for. */
  const IANA_NAME = /^[A-Za-z]+\/[A-Za-z0-9_+-]+$/;
  for (const [country, entry] of Object.entries(COUNTRIES)) {
    for (const [city, cityEntry] of Object.entries(entry.cities)) {
      const tz = cityEntry.tz;
      const shaped = IANA_NAME.test(tz) && !tz.startsWith('Etc/');
      need(shaped,
        `${country}/${city} declares tz "${tz}", which is not an IANA Region/Zone name — `
        + 'a fixed offset is right by luck where it is right at all, and it is the first '
        + 'thing that breaks in a city that observes DST');
      if (!shaped) continue;
      let known = true;
      try { new Intl.DateTimeFormat('en-GB', { timeZone: tz }); } catch { known = false; }
      need(known,
        `${country}/${city} declares tz "${tz}", which the zone database does not contain — `
        + 'Intl throws when the formatter is built, which is at mount, on the very city '
        + 'this entry was added for');
    }
  }

  /* 10 · THE CURRENCY CODE IS NOW LOAD-BEARING, so its shape has to be checked
     somewhere that is not a readout. `money.ts` hands it to Intl.NumberFormat,
     which throws RangeError on anything that is not a well-formed ISO 4217 code —
     inside a paint function, on a slider frame, taking the score panel down. It
     was safe to leave unchecked only while nothing read the field at all. */
  for (const [country, entry] of Object.entries(COUNTRIES)) {
    if (entry.costs === null) continue;
    need(/^[A-Z]{3}$/.test(entry.costs.currency),
      `country "${country}" declares currency "${entry.costs.currency}", which is not a `
      + 'three-letter ISO 4217 code — Intl.NumberFormat throws on it, from inside the '
      + 'cost readout rather than from here');
  }

  /* 11 · THE SHEET FLAG IS ONLY FOR A TILED CITY'S SHEETS (city-streaming F2). `sheet: true` hides an area from every
     per-city list, so on a Kolkata ward it would silently remove that ward from the switcher, the comparison and the
     catalogue, with every other check green. See sheetFlagProblems. */
  failures.push(...sheetFlagProblems(
    COUNTRIES, { 'nl/amsterdam': AMSTERDAM_SHEET_IDS }, 'canal-ring'));

  if (failures.length > 0) {
    for (const failure of failures) console.error(`FAIL ${failure}`);
    throw new Error(
      `scope/registry: ${failures.length} invariant(s) failed — see the FAIL lines above`);
  }
}
