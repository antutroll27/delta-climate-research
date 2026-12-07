/**
 * THE TWO SPELLINGS OF AN AREA'S LINK-PREVIEW CARD THAT THE BROWSER ALSO NEEDS:
 * the file name and the alt text.
 *
 * WHY THIS IS NOT IN og-cards.ts. The OBOS area page switches ward in place, and
 * heat-map-app.ts must move og:image and its alt with og:url. Importing og-cards.ts
 * there would pull the whole card list, the papers and the projects into the client
 * bundle for two strings. So the spelling lives here, imports NOTHING, and both
 * og-cards.ts (build time) and the instrument (browser) read it — one spelling,
 * two readers, no drift.
 */

/** `in/kolkata/baruipur` → `area-in-kolkata-baruipur.jpg`, the file under public/og/. */
export const areaOgFile = (key: string): string => `area-${key.replaceAll('/', '-')}.jpg`;

/** The card's eyebrow line, which the alt text below repeats in brackets. */
export const areaOgEyebrow = (cityName: string): string => `${cityName} · Urban heat twin`;

/** The card's alt text: the area's plain name, then its eyebrow. */
export const areaOgAlt = (areaName: string, cityName: string): string => `${areaName} (${areaOgEyebrow(cityName)})`;
