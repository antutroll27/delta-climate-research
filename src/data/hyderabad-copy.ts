/**
 * Hyderabad's user-visible words about heights and wards, in ONE file so they can be audited against their sources.
 *
 * EVERY HEIGHTS SENTENCE COMES FROM /Volumes/OBOSLab/research/new-cities/hyderabad/HEIGHTS-STATEMENT.md (post-audit, 2026-12-05),
 * used exactly or shortened, and none of that file's eleven forbidden claims is made. In particular this file never says the
 * dataset "over-reads" offices, never blames the terrain for the low bias, never gives a per-building precision, never calls a
 * tall-building or Gachibowli height "validated", and never quotes CTBUH. A test (tests/unit/hyderabad-copy.test.mjs) pins
 * the forbidden phrases out and the badge rule in.
 *
 * THE BADGE. Heights are "Checked" for Banjara-Jubilee ONLY (conclusive laser check: 60 buildings, 51 with ground measured
 * without bridging gaps over 200 m). HITEC-Madhapur is "Planned": its gap-capped run is UNDERPOWERED (26 buildings), and it flips
 * only if a capped re-run reaches n >= 30 (P0-AUDIT change 13). Gachibowli-IIIT is "Planned": 11 crossings. The badge never says
 * Validated or Calibrated (founder 2026-11-09; tests/unit/accuracy-tier-gate.test.mjs).
 *
 * PURE: no fs, no DOM, so a plain-node test can import it.
 */

/** The only two words a height badge may print. */
export type HeightBadge = 'Checked' | 'Planned';

/** The Hyderabad areas, by bare id (the keys of `REGISTRY.in.cities.hyderabad.areas`). */
export type HyderabadAreaId = 'banjara-jubilee' | 'hitec-madhapur' | 'gachibowli-iiit';

export const HEIGHT_BADGE: Readonly<Record<HyderabadAreaId, HeightBadge>> = Object.freeze({
  'banjara-jubilee': 'Checked',
  'hitec-madhapur': 'Planned',
  'gachibowli-iiit': 'Planned',
});

/** HEIGHTS-STATEMENT.md "Primary sentence", verbatim. */
export const HEIGHTS_PRIMARY = 'Building heights from Google Open Buildings 2.5D (2023) were checked against NASA ICESat-2 laser returns on 127 '
  + 'buildings (116 in Banjara-Jubilee Hills and HITEC City-Madhapur, 11 in Gachibowli-IIIT). For buildings under about 40 m the '
  + 'median difference is about 3 m, three quarters are within 5 m, and the dataset reads slightly low, by about 1 m. The dataset '
  + 'cannot show heights above about 98 m, so towers taller than that use published heights.';

/** HEIGHTS-STATEMENT.md "Scope sentence", split by area (the sentence is one clause per area). */
export const HEIGHTS_SCOPE: Readonly<Record<HyderabadAreaId, string>> = Object.freeze({
  'banjara-jubilee': 'The laser check is conclusive for Banjara-Jubilee Hills (60 buildings; 51 with ground measured without bridging over gaps).',
  'hitec-madhapur': 'The laser check is consistent but not statistically powered for HITEC City-Madhapur once long bridged ground gaps are excluded (26 buildings).',
  'gachibowli-iiit': 'The Gachibowli-IIIT area had too few laser crossings (11) to be assessed.',
});

/** HEIGHTS-STATEMENT.md "Towers sentence", verbatim. */
export const HEIGHTS_TOWERS = 'For towers, Open Buildings 2.5D under-reads and tops out near 98 m (the 153 m Lodha towers read about 98 m); '
  + 'in the model, towers above about 60-90 m take published heights where we have them.';

/** HEIGHTS-STATEMENT.md "What the heights in the landmark table are", verbatim. */
export const HEIGHTS_LANDMARKS = 'Landmark heights are a best estimate from a stated ladder: published value, floor count times a use-based storey '
  + 'height, then the Open Buildings median. They are not individually laser-verified.';

/** The sentence the methods card carries about ward numbers (P0-AUDIT change 11). The `body` lines name 2016 wards only. */
export const WARD_NUMBERS_NOTE = 'Ward numbers are from GHMC\'s 2016 150-ward map. The 2026 reorganisation into three corporations and 300 wards '
  + 'has no published boundary file yet.';

export function isHyderabadAreaId(id: string): id is HyderabadAreaId {
  return Object.hasOwn(HEIGHT_BADGE, id);
}

/** The badge for an area key (`in/hyderabad/banjara-jubilee`), or null for any area that is not Hyderabad's. */
export function heightBadge(areaKey: string): HeightBadge | null {
  const [country, city, area] = areaKey.split('/');
  return country === 'in' && city === 'hyderabad' && area !== undefined && isHyderabadAreaId(area) ? HEIGHT_BADGE[area] : null;
}

/**
 * The height tooltip for a Hyderabad area: the badge, the statement, THIS area's scope clause and the towers sentence. Null for
 * any other area, so it can never reach Kolkata's tooltip (accuracy-claim.ts `heightsNote` stays Kolkata-only).
 */
export function hyderabadHeightsNote(areaKey: string): string | null {
  const badge = heightBadge(areaKey);
  if (badge === null) return null;
  const area = areaKey.split('/')[2] as HyderabadAreaId;
  return `Heights: ${badge}. ${HEIGHTS_PRIMARY} ${HEIGHTS_SCOPE[area]} ${HEIGHTS_TOWERS}`;
}
