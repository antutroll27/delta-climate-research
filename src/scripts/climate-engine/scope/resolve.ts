/**
 * Area key → everything that key means. The one place identity becomes numbers.
 *
 * WHAT THIS EXISTS FOR. Four constants used to live inside
 * `../heat-map-model.ts`, the pure physics module, and not one of them was a fact
 * about heat transfer:
 *
 *   PATH_DELTA     all-India warming deltas — a COUNTRY's adopted projection
 *   COST           four figures denominated in RUPEES — a COUNTRY's currency
 *   PARK_R_M       50 m, a pocket-park design default — a CITY's
 *   FALLBACK_TAIR  32 °C, a Kolkata climatology — a CITY's (now `airNormals`: IMD monthly normals)
 *
 * Held there, a second city could not be added without being wrong. Dubai's
 * fallback air temperature is nearer 40 °C, no Gulf warming pathway has been
 * adopted here at all, and a DEWA audience quoted rupees would be reading Kolkata's
 * economics with Dubai's name on them. None of those four failures throws. Each one
 * computes cleanly and prints a plausible number, which is the failure mode this
 * codebase keeps paying for.
 *
 * THE DIRECTION OF THE DEPENDENCY IS THE WHOLE DESIGN. This module PRODUCES a
 * `ClimateConstants`; the physics CONSUMES one and never learns whose it was.
 * `heat-map-model.ts`, `dc-urs.ts` and `sim-ts.ts` contain zero references to
 * `scope/` — not even a type import — and `tests/unit/obos-scope.test.mjs` reads the
 * model's own source to keep it that way. The shared vocabulary (`ClimateConstants`,
 * `Costs`) is declared one level down in `../types.ts`, which both halves already
 * import, precisely so neither has to import the other.
 *
 * NOTHING RE-STATES THE REGISTRY HERE. Country names come from `REGISTRY`, area
 * names from `src/data/wards.ts`, the key parts from `splitKey`. The only datum
 * this file owns is the pathway TABLE below, because a table of warming deltas is
 * not geography and has nowhere else to be.
 */
import { REGISTRY, splitKey, AREA_KEYS, type AreaKey, type CityKey } from './registry.ts';
/* THE RENDERABLE TABLE, not the published one. `label()` answers "what is this
   area called" for every area the instrument can open; `wardById` searches the
   CATALOGUE list and would throw here for a city that draws but does not yet
   publish. Both lists live in src/data/wards.ts, so check 7's "described there,
   not here" still holds. */
import { renderableWardById as wardById } from '../../../data/wards.ts';
import { calledWard } from '../../../data/cities.ts';
import type { ClimateConstants, Costs } from '../types.ts';
import { fmtMoneyOrNone, NO_LOCAL_COST_BASIS_LINE } from '../money.ts';

/* Re-exported so a consumer needs ONE import to take a scope apart. They are
   DECLARED in ../types.ts — see the header — and re-exported, never re-declared;
   a second declaration would be a second contract free to drift from the first. */
export type { ClimateConstants, Costs };

/**
 * Warming-pathway deltas by pathway NAME.
 *
 * The registry stores the name (`REGISTRY.in.pathway === 'dhara2025'`) and this is
 * the only place it becomes numbers. The registry's own comment spells out why the
 * two must not be confused: a pathway name indexed straight into a delta table
 * type-checks clean as a `number`, evaluates to `undefined`, and propagates NaN
 * warming with nothing raised anywhere.
 *
 * A country with `pathway: null` gets an EMPTY table, not a zeroed one — see
 * `ClimateConstants.pathDelta`. A country naming a pathway that is not here is an
 * authoring error and throws: silently handing back the empty table would kill the
 * warming control for that country while looking exactly like a country that had
 * declared none.
 */
interface Scenario {
  /** the key the physics indexes and the button carries as `data-p` */
  readonly key: string;
  /** what the button says */
  readonly label: string;
  /** °C added to observed air temperature */
  readonly delta: number;
}
interface Pathway {
  /**
   * The citation the page must print beside the control.
   *
   * IT LIVES WITH THE NUMBERS IT DESCRIBES. It was a `title=` attribute in
   * HeatMapStage.astro reading "All-India warming deltas from Dhara et al. 2025",
   * hardcoded above three hardcoded buttons — so a second country would have cited
   * an Indian paper for a table it had nothing to do with. Putting it in the
   * REGISTRY instead would have fixed the country half and left the other one open:
   * the registry names a pathway, this file turns that name into deltas, and a
   * citation stored a level up could name a different paper than the deltas came
   * from with nothing to notice. One record, one source line.
   */
  readonly source: string;
  /**
   * ORDERED, because the buttons are. An object keyed by scenario would put the
   * control's left-to-right order at the mercy of property-declaration order —
   * which is stable in V8 for string keys, and is still not a thing to render a UI
   * from silently.
   */
  readonly scenarios: readonly Scenario[];
}

const PATHWAYS: Record<string, Pathway> = {
  /**
   * All-India warming deltas, °C. All positive: no emissions scenario produces
   * regional cooling over India — the previous −1.2 °C "target" pathway was a
   * mitigation aspiration drawn on a physical-temperature axis and is deleted.
   * Source: Dhara et al. 2025, PLOS Climate 4(11):e0000724 (post-AR6 India update).
   *
   *   '2025'  observed baseline
   *   ssp245  SSP2-4.5, 2041–2060 all-India mean (+1.2 to +1.3)
   *   ssp585  SSP5-8.5, 2065–2094 max temperature vs 1985–2014
   */
  dhara2025: {
    source: 'All-India warming deltas from Dhara et al. 2025, PLOS Climate (post-AR6). '
      + 'No emissions scenario produces regional cooling, so there is no negative pathway.',
    scenarios: [
      { key: '2025', label: '2025', delta: 0 },
      { key: 'ssp245', label: 'SSP2-4.5 ’50', delta: 1.25 },
      { key: 'ssp585', label: 'SSP5-8.5 ’80', delta: 4.1 },
    ],
  },
};

/** The empty table, shared and frozen — one object for every pathway-less country. */
const NO_PATHWAY: Readonly<Record<string, number>> = Object.freeze({});
/** ...and the empty option list that goes with it. */
const NO_OPTIONS: readonly PathwayOption[] = Object.freeze([]);

/**
 * The confidence tier, which is the honesty label the page shows.
 *
 * Spelled out rather than derived from the tiers that HAPPEN to be in the registry
 * today: a consumer switching on this must handle every tier the vocabulary
 * defines, not only the two currently in use. The registry's `satisfies` clause
 * already refuses a tier outside its own union, and the assignment in `build()`
 * below fails to compile if that union ever grows past this one — so the two
 * cannot drift apart in silence.
 */
export type CityTier = 'validated' | 'zone' | 'geometry';

/** One warming-pathway button: what it is called, and what it selects. */
export interface PathwayOption {
  readonly key: string;
  readonly label: string;
}

/**
 * The warming control, as the page has to draw it.
 *
 * THE MARKUP USED TO OWN THIS and the physics used to fail closed against it, which
 * is the worst possible division. `HeatMapStage.astro` hardcoded three buttons —
 * `data-p="2025" | "ssp245" | "ssp585"` — under a tooltip citing an Indian paper,
 * and `pathwayDelta` correctly refuses a key that is not in the scope's table. So
 * the day a second country with a DIFFERENT populated table became selectable, its
 * page would render India's three buttons and the first click would THROW out of an
 * event handler; and a country with an empty table would render three buttons that
 * do nothing at all, under a citation for research it never adopted.
 *
 * The fail-closed lookup was never the bug. Rendering a control from a literal
 * instead of from the table that answers it was.
 */
export interface PathwayControl {
  /** in display order; EMPTY where the country has adopted no projection */
  readonly options: readonly PathwayOption[];
  /** the citation to print, or null when there is nothing to cite */
  readonly source: string | null;
  /**
   * What the control starts on, or null when there is nothing to start on.
   *
   * Stated rather than left to each reader to take `options[0]` for itself. The
   * page marks one button `on` and the instrument seeds `state.path`, and those two
   * agreeing by both spelling "the first one" is agreement by convention — the same
   * shape as the page and the app each holding their own opinion about which ward
   * was open, which is what this whole migration was called in to end.
   */
  readonly initial: string | null;
}

/** Everything an area key means, resolved once. */
export interface ResolvedScope {
  readonly key: AreaKey;
  readonly country: { readonly id: string; readonly name: string };
  readonly city: {
    /** a registered city slug (the registry's own union), so city-keyed tables are indexed without a cast */
    readonly id: CityKey;
    readonly name: string;
    readonly koppen: string;
    /**
     * The city's IANA clock zone — what the instrument's clock, weekday, meridiem
     * and freshness tooltip are all read in.
     *
     * A CITY FACT, not a ward one, which is why it sits here and not on `area`:
     * every area in a city keeps the same clock, and a per-area copy would be
     * three chances for two of them to disagree about what time it is.
     */
    readonly tz: string;
  };
  readonly area: {
    readonly id: string;
    readonly name: string;
    /** what KIND of unit this is — a ward, or a tile of our own drawing */
    readonly descriptor: string;
    /**
     * Whether the INSTRUMENT can open it — `scope/paths.ts` is the authority,
     * and since the `drawable` split that is the question 16 of this flag's 19
     * consumers actually ask: render the tool or the placeholder, enable a tab,
     * switch in place or navigate.
     */
    readonly hasData: boolean;
    /**
     * Whether the CATALOGUE publishes it — a different question, and Bengaluru
     * is why it had to be separated.
     *
     * It draws (six artefacts on disk) and publishes nothing (no provenance, no
     * STAC item, no tileset, no pv). Driving indexability off `hasData` put
     * https://deltaclimate.earth/heat-map/in/bengaluru/indiranagar/ into the live
     * sitemap for a page with no catalogue record behind it. A page can be worth
     * opening without being worth advertising.
     */
    readonly publishes: boolean;
    /** What the page calls this unit: "ward" where the city's areas are wards (Kolkata, Bengaluru), else "area" (data/cities.ts `calledWard`). */
    readonly unit: 'ward' | 'area';
  };
  readonly tier: CityTier;
  readonly climate: ClimateConstants;
  /**
   * The warming control, DERIVED FROM THE SAME RECORD as `climate.pathDelta`.
   *
   * Deliberately beside `climate` rather than inside it: `ClimateConstants` is the
   * contract the physics consumes, and a label is not something an energy balance
   * has any use for. Same record, two views — so a button cannot offer a scenario
   * the delta table does not answer, which is the exact pairing `pathwayDelta`
   * throws about.
   */
  readonly pathway: PathwayControl;
}

/* The registry read through a WIDENED view, and the element types DERIVED from it
   rather than re-declared — the same move `scope/paths.ts` makes, for the reason
   its comment gives: `registry.ts` keeps `CityEntry` and `AreaEntry` private, and a
   hand-written copy of their shape here would be a second contract free to drift.
   `ValuesOf` is a distributive conditional because `keyof` over a union yields the
   INTERSECTION of its members' keys, which for `{ kolkata } | { dubai }` is `never`. */
type ValuesOf<T> = T extends unknown ? T[keyof T] : never;
type CityEntry = ValuesOf<ValuesOf<typeof REGISTRY>['cities']>;
type AreaEntry = ValuesOf<CityEntry['areas']>;

const COUNTRIES: Readonly<Record<string, ValuesOf<typeof REGISTRY>>> = REGISTRY;

/** `Bally<em>gunge</em>` → `Ballygunge`. The `<em>` marks the wordmark's stress. */
const stripMarkup = (name: string): string => name.replace(/<[^>]*>/g, '');

/**
 * `al-quoz` → `Al Quoz`. Used for the CITY name only, which the registry does not
 * carry — deriving it from the slug is one rule, where a `name` field would be a
 * second copy of a string we already have.
 */
const titleCase = (slug: string): string => slug
  .split('-')
  .map((w) => (w.length === 0 ? w : w[0].toUpperCase() + w.slice(1)))
  .join(' ');

/**
 * The area's display name and descriptor, from whichever side of the boundary
 * owns them.
 *
 * TWO SOURCES ON PURPOSE, and the registry's header says why. Kolkata's areas are
 * rows in `src/data/wards.ts` — THE area table — so the registry stores nothing but
 * a flag for them and their names are read from there. Dubai's are not in that
 * table (no validated geometry ships for them), so inventing ward-table rows would
 * be the same divergence pointed the other way; they carry their own name here.
 *
 * The `in` narrowing is how the derived union is read without re-declaring it.
 */
function label(areaId: string, entry: AreaEntry): { name: string; descriptor: string } {
  const ward = wardById(areaId);
  if (ward !== undefined) {
    /* An area in the ward table that ALSO named itself here would be exactly the
       two-copies-of-one-name defect the registry exists to prevent — five Python
       scripts once carried private ward tables and were already 10–44 m apart, and
       nothing failed. Refuse it rather than silently preferring one. */
    if ('name' in entry) {
      throw new Error(
        `scope/resolve: area "${areaId}" is in src/data/wards.ts AND names itself in the `
        + 'registry — one name, one place. Delete the registry copy');
    }
    return { name: stripMarkup(ward.name), descriptor: ward.zone };
  }
  if (!('name' in entry) || !('descriptor' in entry)) {
    /* Unreachable in a well-formed registry, and reached at MODULE LOAD if it ever
       is — see the eager walk below. An area with no row in the ward table and no
       name of its own cannot be displayed at all, and a placeholder would put an
       id where a reader expects a place. */
    throw new Error(
      `scope/resolve: area "${areaId}" is not in src/data/wards.ts, so it must carry its `
      + 'own name and descriptor in the registry');
  }
  return { name: entry.name, descriptor: entry.descriptor };
}

interface Warming {
  readonly pathDelta: Readonly<Record<string, number>>;
  readonly control: PathwayControl;
}

/** The pathway-less answer, shared and frozen. Empty table, empty control, no citation. */
const NO_WARMING: Warming = Object.freeze({
  pathDelta: NO_PATHWAY,
  control: Object.freeze({ options: NO_OPTIONS, source: null, initial: null }),
});

/**
 * The country's warming: declared and known, declared and unknown, or absent.
 *
 * ONE PASS, TWO OUTPUTS. The delta table the physics indexes and the button list
 * the page draws are built here from the same array, in one walk, so there is no
 * arrangement in which they disagree — no button without a delta behind it, and no
 * scenario the control cannot reach. Two functions reading the same record would
 * have been nearly as good and not quite: nearly-as-good is how the markup came to
 * hold three scenario keys the table was free to stop containing.
 */
function warmingFor(countryId: string, pathway: string | null): Warming {
  if (pathway === null) return NO_WARMING;
  const record = PATHWAYS[pathway];
  if (record === undefined) {
    throw new Error(
      `scope/resolve: country "${countryId}" names warming pathway "${pathway}", which is not `
      + `in PATHWAYS (${Object.keys(PATHWAYS).join(' | ')}) — a named pathway that resolves to `
      + 'nothing would silently disable the warming control');
  }
  const pathDelta: Record<string, number> = {};
  const options: PathwayOption[] = [];
  for (const s of record.scenarios) {
    pathDelta[s.key] = s.delta;
    options.push(Object.freeze({ key: s.key, label: s.label }));
  }
  /* A REPEATED KEY IS SILENT IN EXACTLY ONE DIRECTION, which is why it is caught
     here rather than left to review. The object keeps the last delta and the array
     keeps both entries, so the control would render two buttons that look distinct,
     select the same scenario, and light up independently — and the count is the
     only place the two shapes disagree. */
  if (Object.keys(pathDelta).length !== options.length) {
    throw new Error(
      `scope/resolve: pathway "${pathway}" declares ${options.length} scenarios but only `
      + `${Object.keys(pathDelta).length} distinct keys — a repeated key renders two buttons `
      + 'that select the same delta');
  }
  return Object.freeze({
    pathDelta: Object.freeze(pathDelta),
    control: Object.freeze({
      options: Object.freeze(options),
      source: record.source,
      /* `?? null` and not `[0].key`: a pathway declaring an empty scenario list is
         an authoring error the type permits, and it must not become a TypeError
         thrown from a property access at module load. */
      initial: options[0]?.key ?? null,
    }),
  });
}

/**
 * CITIES THAT HAVE NO COST BASIS OF THEIR OWN, by "country/city". Unit costs are a COUNTRY fact in the registry (India's INR 150 per m2 of roof, 1,500 per tree,
 * 15,000,000 per hectare of park, 9,500 per m2 of facade, docs/heat-map-intervention-model.md section 5), so every Indian city used to inherit them. Those are generic
 * national rates, and the one city whose own prices are sourced is Kolkata (solar-cost.ts holds a basis for no other). Hyderabad is listed so that Compare and the brief
 * print "No local cost basis yet" there instead of a rupee figure that reads as Hyderabad's price. Bengaluru is NOT listed: its pairs are frozen (see compare-v2.ts) and
 * still print the India figures. Kolkata is never listed.
 */
const CITIES_WITHOUT_COST_BASIS: readonly string[] = ['in/hyderabad'];

function build(key: AreaKey): ResolvedScope {
  const { country: countryId, city: cityId, area: areaId } = splitKey(key);
  const countryEntry = COUNTRIES[countryId];
  const cities: Readonly<Record<string, CityEntry>> = countryEntry.cities;
  const cityEntry = cities[cityId];
  const areas: Readonly<Record<string, AreaEntry>> = cityEntry.areas;
  const areaEntry = areas[areaId];
  const { name, descriptor } = label(areaId, areaEntry);
  const warming = warmingFor(countryId, countryEntry.pathway);

  return Object.freeze({
    key,
    country: Object.freeze({ id: countryId, name: countryEntry.name }),
    city: Object.freeze({
      id: cityId, name: titleCase(cityId), koppen: cityEntry.koppen, tz: cityEntry.tz,
    }),
    /* `hasData` decides whether the page renders the INSTRUMENT or the
       ships-nothing placeholder, so it follows `drawable`. */
    area: Object.freeze({ id: areaId, name, descriptor,
      hasData: areaEntry.drawable,
      publishes: areaEntry.shipsData,
      unit: calledWard(cityId) ? 'ward' : 'area' }),
    /* Assigning the registry's literal tier into `CityTier` is the drift guard:
       widen the registry's own tier union past this one and it stops compiling. */
    tier: cityEntry.tier,
    pathway: warming.control,
    climate: Object.freeze({
      pathDelta: warming.pathDelta,
      airNormals: cityEntry.airNormals,
      parkRadiusM: cityEntry.parkRadiusM,
      /* Kept as declared, INCLUDING the null. Substituting a zero-valued Costs for
         a country that has adopted none would put a budget of nothing on screen —
         see ClimateConstants.costs and `requireCosts` below. */
      costs: CITIES_WITHOUT_COST_BASIS.includes(`${countryId}/${cityId}`) ? null : countryEntry.costs,
      /* Kept as declared, INCLUDING the null: null is "no floor", and a number
         substituted for it would move that country's colours. */
      rampHotFloorC: countryEntry.rampHotFloorC,
    }),
  });
}

/* EAGER, at module load, the same shape `registry.ts` and `scope/paths.ts` use.
   Every area is resolved once here, so an authoring error — a pathway name with no
   table, an area with no name anywhere — fails on import rather than on the first
   render that happens to touch that area. The alternative, resolving lazily, moves
   the failure to whichever city a demo opens, which is the worst possible moment.

   It also makes every scope a SHARED FROZEN OBJECT: two calls for one key return
   the same `climate`, so nothing downstream can mutate one caller's pathway table
   out from under another's. */
const SCOPES = new Map<string, ResolvedScope>(AREA_KEYS.map((k) => [k, build(k)]));

/**
 * Everything one area key means.
 *
 * Total on `AreaKey`. The throw is unreachable through the type and exists for the
 * one call site the type cannot police — a value cast in from a URL without
 * `isAreaKey` first. It throws rather than returning null because a caller handed
 * `null` here has no way to render anything true.
 */
export function resolve(key: AreaKey): ResolvedScope {
  const scope = SCOPES.get(key);
  if (scope === undefined) {
    throw new Error(`scope/resolve: "${key}" is not a registered area key`);
  }
  return scope;
}

/**
 * The costs as the country declared them, INCLUDING the null. For the readout of a
 * drawable city whose country has adopted no cost basis (the Netherlands): it prints
 * `noCostBasisLine` where a figure would have been. Never substitute a zero here.
 */
export function costsOrNull(scope: ResolvedScope): Costs | null {
  return scope.climate.costs;
}

/**
 * THE COUNTRY'S OWN CURRENCY, for formatting an amount a reader typed a rate for (the solar worth line): the country's cost entry even where the
 * CITY has no prices of its own (Hyderabad, CITIES_WITHOUT_COST_BASIS makes `climate.costs` null). It exists so the rupee symbol and the rate format
 * come from the country and never from a template, WITHOUT handing a Hyderabad page a price: only the symbol and the formatting are read from it,
 * `costsOrNull` stays the one that feeds computeCost and the plan score, and the Netherlands, which has none, is still null here.
 */
export function currencyCostsOrNull(scope: ResolvedScope): Costs | null {
  return COUNTRIES[scope.country.id].costs;
}

/**
 * A capital figure for the readout of the scope's OWN area, or the sentence that stands in for it. A country with no cost basis says so by name (the Netherlands:
 * "No cost basis for Netherlands yet"); a city with none inside a country that has one (Hyderabad, CITIES_WITHOUT_COST_BASIS) says "No local cost basis yet", because
 * naming the country there would be false. Kolkata, with prices, formats the figure exactly as `fmtMoneyOrNone` does.
 */
export function capitalOrNone(amount: number | null, scope: ResolvedScope): string {
  const costs = scope.climate.costs;
  if (costs === null && COUNTRIES[scope.country.id].costs !== null) return NO_LOCAL_COST_BASIS_LINE;
  return fmtMoneyOrNone(amount, costs, scope.country.name);
}

/**
 * The costs, or a refusal — never a zero.
 *
 * `computeCost` takes a non-null `Costs` because there is no such thing as a cost
 * in no currency, so the absence has to be dealt with SOMEWHERE. This is that
 * place: one seam, one explanation, at the point where identity enters, rather than
 * a `?? 0` in the physics that would quote every pathway-less country a budget of
 * nothing and print it as a finding.
 *
 * Today it is unreachable — the only wired scope is Kolkata, and India declares its
 * four figures. It becomes reachable the moment a second country is selectable, and
 * at that point the right answer is a readout saying "no cost basis for the UAE",
 * not a number. The type is what forces that work to be done rather than defaulted.
 *
 * The STRICT form, for callers that cannot continue without prices. A drawable
 * geometry-tier city outside India (the Netherlands: `costs: null`) must not go
 * through here: it takes `costsOrNull` and prints `noCostBasisLine` where a figure
 * would have been. Every existing caller of this function stays strict.
 */
export function requireCosts(scope: ResolvedScope): Costs {
  const costs = scope.climate.costs;
  if (costs === null) {
    throw new Error(
      `scope/resolve: ${scope.country.name} declares no intervention costs, so `
      + `"${scope.key}" has no capital-cost answer. Report it as unavailable — a zero `
      + 'would read as a budget of nothing');
  }
  return costs;
}
