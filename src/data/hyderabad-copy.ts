/**
 * Hyderabad's user-visible words about heights and wards, in ONE file so they can be audited against their sources.
 *
 * EVERY HEIGHTS SENTENCE COMES FROM /Volumes/OBOSLab/research/new-cities/hyderabad/HEIGHTS-STATEMENT.md (post-audit, 2026-12-05,
 * with Amendment 1 of 2026-12-06, which supersedes its scope sentence, Amendment 3's band wording, Amendment 4's label, Amendment 4a's
 * tooltip sentence and Amendment 5's measured-in-2023 sentence), used exactly or shortened, and none of that file's eleven forbidden claims is made. In particular this file never says the
 * dataset "over-reads" offices, never blames the terrain for the low bias, never gives a per-building precision, never calls a
 * tall-building or Gachibowli height "validated", and never quotes CTBUH. A test (tests/unit/hyderabad-copy.test.mjs) pins
 * the forbidden phrases out and the badge rule in.
 *
 * THE BADGE. Heights are "Checked" for Jubilee Hills ONLY (conclusive laser check: 61 buildings under 40 m, 52 with ground
 * measured without bridging gaps over 200 m; Amendment 1). HITEC-Madhapur is "Not yet checked": not yet enough laser crossings once
 * long bridged ground gaps are excluded (23 buildings under 40 m), and it flips only if a capped re-run reaches n >= 30 (P0-AUDIT
 * change 13). Gachibowli-IIIT is "Not yet checked": 9 crossings without bridged ground, 11 in all. The word was "Planned" until
 * HEIGHTS-STATEMENT Amendment 4 (QA M2): beside a building it read as "this building is planned". The badge never says Validated or Calibrated
 * (founder 2026-11-09; tests/unit/accuracy-tier-gate.test.mjs). It is printed ONLY beside a building on the `ob25d` rung, the
 * population the check describes (AUDIT-final B2): never beside a fill value, an unverified (> 40 m), published or floor-count height.
 *
 * WAVE 2 (Moosapet-Erragadda, Ameerpet-Punjagutta, Hussain Sagar-Necklace Road, Kokapet-Neopolis, Financial District-Nanakramguda) is
 * "Not yet checked" throughout: the capped laser run judged none of the five (HEIGHTS-STATEMENT "Amendment 4 (wave 2)", whose scope sentences are used verbatim; the label is the lead's Amendment 4).
 *
 * THE AREA NAME is "Jubilee Hills" (founder D5), id `jubilee-hills`; the same square was "Banjara-Jubilee Hills" before D5.
 *
 * PURE: no fs, no DOM, so a plain-node test can import it.
 */

import type { HSource } from '../scripts/climate-engine/scope/height-provenance.ts';

/** The only two labels a height badge may print (HEIGHTS-STATEMENT Amendment 4). */
export type HeightBadge = 'Checked' | 'Not yet checked';

/** The Hyderabad areas, by bare id (the keys of `REGISTRY.in.cities.hyderabad.areas`). */
export type HyderabadAreaId = 'jubilee-hills' | 'hitec-madhapur' | 'gachibowli-iiit'
  | 'moosapet-erragadda' | 'ameerpet-punjagutta' | 'hussain-sagar' | 'kokapet-neopolis' | 'financial-district';

/** Wave 2 (founder-approved 6 Dec 2026): the five areas after the first three. */
export const WAVE2_AREAS: readonly HyderabadAreaId[] = Object.freeze(
  ['moosapet-erragadda', 'ameerpet-punjagutta', 'hussain-sagar', 'kokapet-neopolis', 'financial-district'] as const);

/**
 * WHEN THE SATELLITE IMAGES BEHIND THE CANOPY MAP WERE TAKEN, per area (Meta's metadata for the canopy-height map; founder, 16 Dec 2026). The solar
 * screen shades roofs from that map, so it says how old the trees are: buildings and trees there have changed since. Jubilee Hills and Moosapet
 * span two capture dates. Keyed by the area union, so a ninth area without a date fails to compile.
 */
export const CANOPY_IMAGE_DATES: Readonly<Record<HyderabadAreaId, string>> = Object.freeze({
  'jubilee-hills': 'June 2019 and February 2020',
  'hitec-madhapur': 'June 2019',
  'gachibowli-iiit': 'June 2019',
  'moosapet-erragadda': 'June 2019 and February 2020',
  'ameerpet-punjagutta': 'February 2020',
  'hussain-sagar': 'February 2020',
  'kokapet-neopolis': 'June 2019',
  'financial-district': 'June 2019',
});

/**
 * HOW MANY SUN POSITIONS THE SHADING WAS WORKED OUT FOR: every daylight hour with the sun above 5 degrees on the 21st of each month
 * (scripts/measure-pv-shading.py SAMPLE_DAY and MIN_ALT_DEG). 134 in all eight areas (their `sun_hours_sampled` in
 * data/calibration/pv-shading-trees-*.json), which tests/unit/hyderabad-solar-text.test.mjs re-reads; one number because the eight agree.
 */
export const SUN_POSITIONS = 134;

/** "Trees are as seen in satellite images from June 2019; trees cut or planted since are not counted." for a Hyderabad area id; null for an unknown id. */
export function canopyDateSentence(areaId: string): string | null {
  const d = (CANOPY_IMAGE_DATES as Readonly<Record<string, string | undefined>>)[areaId];
  return d === undefined ? null : `Trees are as seen in satellite images from ${d}; trees cut or planted since are not counted.`;
}

export const HEIGHT_BADGE: Readonly<Record<HyderabadAreaId, HeightBadge>> = Object.freeze({
  'jubilee-hills': 'Checked',
  'hitec-madhapur': 'Not yet checked',
  'gachibowli-iiit': 'Not yet checked',
  /* Wave 2: all "Not yet checked" (Amendment 4, lead). The capped ICESat-2 run (next-areas/wave2/icesat2/RESULT.md) judged none of the
     five (n under 40 m without bridged ground: 3, 22, 5, 19, 22; statistics are withheld below 30). */
  'moosapet-erragadda': 'Not yet checked',
  'ameerpet-punjagutta': 'Not yet checked',
  'hussain-sagar': 'Not yet checked',
  'kokapet-neopolis': 'Not yet checked',
  'financial-district': 'Not yet checked',
});

/** HEIGHTS-STATEMENT.md Amendment 6's shipped primary sentence, verbatim (it ends at "…cannot show heights above about 98 m."). */
export const HEIGHTS_PRIMARY = 'Building heights from Google Open Buildings 2.5D (2023) were checked against NASA ICESat-2 laser returns on 127 '
  + 'buildings (116 in Jubilee Hills and HITEC City-Madhapur, 11 in Gachibowli-IIIT). For buildings under about 40 m the '
  + 'median difference is about 3 m, three quarters are within 5 m, and the dataset reads slightly low, by about 1 m. The dataset '
  + 'cannot show heights above about 98 m.';

/** HEIGHTS-STATEMENT.md Amendment 1 "Scope sentence", verbatim: one sentence per area; the wave-2 sentences are "Amendment 4 (wave 2)"'s, verbatim
 *  (scripts/_src_obheights.py `_SCOPE` writes the same words into each buildings file's heightNote). */
export const HEIGHTS_SCOPE: Readonly<Record<HyderabadAreaId, string>> = Object.freeze({
  'jubilee-hills': 'The laser check is conclusive for Jubilee Hills (61 buildings under 40 m; 52 with ground measured without bridging over gaps).',
  'hitec-madhapur': 'For HITEC City-Madhapur there are not yet enough laser crossings once long bridged ground gaps are excluded (23 buildings under 40 m).',
  'gachibowli-iiit': 'The Gachibowli-IIIT area had too few laser crossings (9 without bridged ground, 11 in all) to be assessed.',
  'moosapet-erragadda': 'The Moosapet–Erragadda area had too few laser crossings (3 buildings under 40 m without bridged ground) to be assessed.',
  'ameerpet-punjagutta': 'For Ameerpet–Punjagutta there are not yet enough laser crossings once long bridged ground gaps are excluded (22 buildings under 40 m).',
  'hussain-sagar': 'The Hussain Sagar–Necklace Road area had too few laser crossings (5 buildings under 40 m without bridged ground) to be assessed.',
  'kokapet-neopolis': 'For Kokapet–Neopolis there are not yet enough laser crossings to assess (19 buildings under 40 m without bridged ground).',
  'financial-district': 'For Financial District–Nanakramguda there are not yet enough laser crossings to assess (22 buildings under 40 m without bridged ground).',
});

/** HEIGHTS-STATEMENT.md "Towers sentence" as Amendment 8 ships it, verbatim: Amendment 2's (no CTBUH-only "153 m Lodha" figure, E5)
 *  without its second clause, since no tower takes a published height. Restore the clause only when a tower ships on the
 *  `published` or `floors` rung. */
export const HEIGHTS_TOWERS = 'For towers, Open Buildings 2.5D under-reads and tops out near 98 m.';

/**
 * HEIGHTS-STATEMENT.md Amendment 4, its tooltip rule as a sentence: what the label beside a building is OF. "Checked" and "Not yet
 * checked" both describe the AREA's laser comparison, never the building they sit beside (forbidden claim 4).
 */
export const BADGE_SCOPE = 'The check is of this area\'s heights against the laser, never of the individual building.';

/** HEIGHTS-STATEMENT.md "What the heights in the landmark table are", verbatim. */
export const HEIGHTS_LANDMARKS = 'Landmark heights are a best estimate from a stated ladder: published value, floor count times a use-based storey '
  + 'height, then the Open Buildings median. They are not individually laser-verified.';

/** HEIGHTS-STATEMENT.md Amendment 3 "Tooltip and methods", verbatim: what the card's "likely X–Y m" band means (founder D4). */
export const HEIGHTS_BAND = '8 in 10 similar buildings fall in this range — from checking satellite heights against NASA laser '
  + 'measurements and published floor counts, buildings under 40 m.';

/**
 * HEIGHTS-STATEMENT.md Amendment 5 (founder D-wave2), verbatim: part-built structures keep their measured 2023 height; no planned
 * height ships. One sentence for ALL areas, in the methods card and at the end of every buildings file's `heightNote`
 * (scripts/_src_obheights.py _AS_MEASURED).
 */
export const HEIGHTS_AS_MEASURED = 'Heights are as measured in 2023; buildings under construction then are shown at the height they had reached.';

/**
 * The ground-height sentence (founder D8), verbatim. The same words end the `note` of every Hyderabad `{area}-terrain.json`
 * (scripts/export-city-obos.py GLO30_GROUND_NOTE; tests/unit/hyderabad-artefacts.test.mjs pins the two equal).
 */
export const TERRAIN_NOTE = 'Ground height comes from a 30 m satellite surface model that includes roofs and trees; here it sits '
  + 'about 1–3 m above laser-measured ground.';

/**
 * Wave 2: the same sentence with the area's own figure (founder: "X per area from frame-guard.json"). X is frame-guard.json
 * `groundAboveLaserM` (the median height of the GLO-30 mesh above the ICESat-2 ground line at the area's samples: 1.50, 4.32, 3.14,
 * 0.42, 0.63 m) to the nearest 0.5 m, at least 0.5 m, exactly as scripts/export-city-obos.py `ground_note` writes it into each
 * `{area}-terrain.json` note; tests/unit/hyderabad-artefacts.test.mjs pins the two equal and both to frame-guard.json.
 */
export const GROUND_ABOVE_LASER_M: Readonly<Partial<Record<HyderabadAreaId, string>>> = Object.freeze({
  'moosapet-erragadda': '1.5',
  'ameerpet-punjagutta': '4.5',
  'hussain-sagar': '3',
  'kokapet-neopolis': '0.5',
  'financial-district': '0.5',
});

/** The ground sentence for an area: wave 1 keeps D8's "about 1–3 m"; a wave-2 area states its own figure. */
export function terrainNote(area: HyderabadAreaId): string {
  const x = GROUND_ABOVE_LASER_M[area];
  return x === undefined ? TERRAIN_NOTE : TERRAIN_NOTE.replace('about 1–3 m', `about ${x} m`);
}

/**
 * The one sentence the methods card carries about wards. Sources (checked 2026-12-15): the 300 wards were notified in the
 * Telangana gazette on 25 December 2025 (Telangana Today 26 Dec 2025; Deccan Chronicle 26 Dec 2025); G.O.Ms.No.55 of 11 February
 * 2026 divided them into GHMC 150, Cyberabad 76 and Malkajgiri 74 (The Hans India 12 Feb 2026; Siasat 11 Feb 2026; the order
 * number and date: GKToday, Hyderabad Mail, Siasat). It names the corporations as facts about the whole city and NEVER says which
 * one holds an area: no official text or shape puts a square inside one (tests/e2e/heat-map-hyderabad.spec.ts).
 */
export const WARD_NUMBERS_NOTE = 'Our areas are 2.8 km study squares, not official wards. The 300 wards gazetted on 25 December 2025 were divided '
  + 'among three corporations by G.O.Ms.No.55 of 11 February 2026: GHMC (150), Cyberabad (76) and Malkajgiri (74). We have found no '
  + 'published boundary file for the new wards, so we do not say which corporation an area belongs to.';

/**
 * The methods card's ward-numbers row (HeatCards.astro), for a bare area id: the sentence above for Hyderabad's areas, null for
 * every other area. NOT a caveat row: the caveat fold renders only for a `band` claim and Hyderabad's tier is `geometry`, so the
 * card prints this row on its own, whatever the claim, beside "ward boundary".
 */
export function wardsRow(area: string): { readonly k: 'Wards'; readonly v: string } | null {
  if (!isHyderabadAreaId(area)) return null;
  return { k: 'Wards', v: WARD_NUMBERS_NOTE };
}

/** The methods card's band row (HeatCards.astro), as `wardsRow`: Amendment 3's sentence for Hyderabad's areas, null elsewhere. */
export function bandRow(area: string): { readonly k: 'Height range'; readonly v: string } | null {
  return isHyderabadAreaId(area) ? { k: 'Height range', v: HEIGHTS_BAND } : null;
}

/** The methods card's measured-when row (HeatCards.astro), as `wardsRow`: Amendment 5's sentence for Hyderabad's areas, null elsewhere. */
export function asMeasuredRow(area: string): { readonly k: 'Height date'; readonly v: string } | null {
  return isHyderabadAreaId(area) ? { k: 'Height date', v: HEIGHTS_AS_MEASURED } : null;
}

/**
 * The methods card's ground row (HeatCards.astro), as `wardsRow`: the D8 sentence for Hyderabad's areas, null elsewhere. Rendered
 * with a no-break space in "1–3 m", so the desktop card never wraps "1–3" / "m"; the words are D8's, unchanged.
 */
export function terrainRow(area: string): { readonly k: 'Ground'; readonly v: string } | null {
  /* the figure and its unit never wrap apart: "1–3\u00a0m" (wave 1, as v1 ships it), "4.5\u00a0m" (wave 2) */
  return isHyderabadAreaId(area) ? { k: 'Ground', v: terrainNote(area).replace(/(\d) m above/, '$1\u00a0m above') } : null;
}

export function isHyderabadAreaId(id: string): id is HyderabadAreaId {
  return Object.hasOwn(HEIGHT_BADGE, id);
}

/** The badge for an area key (`in/hyderabad/jubilee-hills`), or null for any area that is not Hyderabad's. */
export function heightBadge(areaKey: string): HeightBadge | null {
  const [country, city, area] = areaKey.split('/');
  return country === 'in' && city === 'hyderabad' && area !== undefined && isHyderabadAreaId(area) ? HEIGHT_BADGE[area] : null;
}

/**
 * The rung the area badge speaks for: the Open Buildings median under 40 m, the population the laser comparison describes. A
 * `published` or `floors` height was not laser-checked, an `ob25d-unverified` one is above the range checked (P5: "> 40 m: Not
 * checked"), and a `fill` value is no measurement at all, so none of those may sit beside the word (HEIGHTS-STATEMENT forbidden
 * claims 4 and 7; AUDIT-final B2). Their provenance lines already say what they are.
 */
export const BADGED_SOURCE: HSource = 'ob25d';

/**
 * The building card's VISIBLE height badge for an area key and the building's rung: the label printed beside the height (`text`) and
 * the label's accessible name (`name`, e.g. "Area heights: Checked"), so a phone, which has no tooltip, still shows it. The name
 * says "Area": the check is of the area's heights against the laser, never of this building (Amendment 4; forbidden claim 4). Null for any area
 * that is not Hyderabad's, and for every rung but `ob25d` (BADGED_SOURCE).
 */
export function heightBadgeLabel(areaKey: string, source: HSource | null): { readonly text: HeightBadge; readonly name: string } | null {
  const badge = heightBadge(areaKey);
  return badge === null || source !== BADGED_SOURCE ? null : { text: badge, name: `Area heights: ${badge}` };
}

/**
 * The height tooltip for a Hyderabad area and the building's rung: the statement, THIS area's scope clause and the towers sentence,
 * area-level. It opens with the badge and what it is of ("Heights: Checked. " then BADGE_SCOPE, Amendment 4's own words) only on the
 * rung the badge is printed on, so no tooltip vouches for a building the label does not. `band` is whether the card shows "likely X–Y m" (height-provenance.ts `shownBand` is not null); only
 * then, and only on that rung, does Amendment 3's band sentence follow the badge, so "this range" always has a range beside it.
 * Null for any other area, so it can never reach Kolkata's tooltip (accuracy-claim.ts `heightsNote` stays Kolkata-only).
 */
export function hyderabadHeightsNote(areaKey: string, source: HSource | null, band: boolean): string | null {
  const badge = heightBadge(areaKey);
  if (badge === null) return null;
  const area = areaKey.split('/')[2] as HyderabadAreaId;
  const lead = source === BADGED_SOURCE ? `Heights: ${badge}. ${BADGE_SCOPE} ` : '';
  const range = source === BADGED_SOURCE && band ? `${HEIGHTS_BAND} ` : '';
  return `${lead}${range}${HEIGHTS_PRIMARY} ${HEIGHTS_SCOPE[area]} ${HEIGHTS_TOWERS}`;
}
