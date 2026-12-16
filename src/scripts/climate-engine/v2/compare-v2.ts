// src/scripts/climate-engine/v2/compare-v2.ts — OBOS v2 (FINAL visual V3, founder decision 19 Oct). Frame-only Compare binders.
/**
 * THE "OPEN BRIEF" LINKS. Compare's own controller keeps `[data-role="brief-link"]` (inside the workspace) pointed at the brief with the current state, but it rewrites the href only when
 * `updateInputs()` runs, and a phase change replaces the address bar without calling it: v1's link goes stale after a phase change. This binder (v2 only, read-only on the controller's
 * nodes) puts the address bar's own query on the link after a phase change, and mirrors the link onto the phone's copy: on a phone the workspace is a collapsed bottom sheet, so the stage
 * carries a second "Open brief" (`[data-v2-brief-link]`, drawn on a phone only) that always has the same destination.
 */
import { $, $$, observe, on } from './dom.ts';
import { areaPath, declaresOptional } from '../scope/paths.ts';
import { isAreaKey } from '../scope/registry.ts';
import { resolve } from '../scope/resolve.ts';
import { NO_SOLAR_REASON, sectionOf, type SectionId } from './sections.ts';
import type { ShellCtx } from './shell-ctx.ts';

export function bindCompareLinks(ctx: ShellCtx): void {
  const { root, cleanup } = ctx;
  const main = $<HTMLAnchorElement>(root, '[data-role="brief-link"]');
  const phone = $<HTMLAnchorElement>(root, '[data-v2-brief-link]');
  const mirror = (): void => { const href = main?.getAttribute('href'); if (phone && href) phone.setAttribute('href', href); };
  observe(cleanup, main, { attributes: true, attributeFilter: ['href'] }, mirror);
  /* the controller's own `change` listener (on the input) has already replaced the URL when this one (on the root, bubbling) runs */
  on(cleanup, root, 'change', (e) => {
    if (!(e.target as Element).matches('[data-input="phase"]')) return;
    main?.setAttribute('href', `/heat-map/brief/${window.location.search}`);
  });
  mirror();
}

/**
 * THE INTRO IS KOLKATA'S (QA M1, M7). PairedBenchV2.astro's intro names "Ballygunge is KMC Ward 68", true of a Kolkata pair only, and
 * says nothing about why this page's 13:00 differs from the map's: Compare runs both sides under ONE fixed illustrative forcing
 * (compare/reference-forcing.ts SCREENING_REFERENCE), the map under the city's own weather, so a Hyderabad visitor saw HITEC at
 * 45.3 °C here and 35.5 °C on the map. For a Hyderabad pair the Ballygunge sentence goes and the forcing sentence follows "one pinned
 * forcing record". The static page is untouched, so every other pair (Kolkata's included) reads exactly as before; Bengaluru's and
 * Amsterdam's pairs are frozen and still print the Kolkata sentence (add their prefix to `NO_KMC_CITIES` to fix them).
 */
export const KMC_SENTENCE = 'Ballygunge is KMC Ward 68: its figures are taken inside the ward boundary, the rest of its 1.8 km square is context.';
export const FORCING_SENTENCE = 'That record is one fixed illustrative reference, not this city\'s weather, so the temperatures here differ from the map\'s at the '
  + 'same hour: read each side\'s cooling, not its temperature.';
const NO_KMC_CITIES: readonly string[] = ['in/hyderabad/'];
const PINNED = 'one pinned forcing record.';

/** The intro paragraph for a pair whose ward A is `areaKey` (pure): unchanged unless the pair is in a city listed above. */
export function compareIntro(original: string, areaKey: string): string {
  if (!NO_KMC_CITIES.some((c) => areaKey.startsWith(c))) return original;
  return original.replace(` ${KMC_SENTENCE}`, '').replace(PINNED, `${PINNED} ${FORCING_SENTENCE}`)
    .replace('each ward’s response', 'each area’s response').replace('not a ward ranking', 'not an area ranking');   // a Hyderabad square is no ward
}

export function bindCompareIntro(ctx: ShellCtx): void {
  const { root, cleanup } = ctx;
  const select = $<HTMLSelectElement>(root, '[data-input="ward-a"]');
  const paras = [...root.querySelectorAll<HTMLElement>('[data-panel="settings"] > p.body-s, p.cmp-phone-note')]
    .filter((p) => p.textContent?.includes(KMC_SENTENCE));
  const originals = paras.map((p) => p.textContent ?? '');
  const sync = (): void => {
    const key = select?.value ?? '';
    paras.forEach((p, i) => { const want = compareIntro(originals[i] ?? '', key); if (p.textContent !== want) p.textContent = want; });
  };
  /* the controller fills the select (replaceChildren) on every state change, and a pick fires `change` */
  observe(cleanup, select, { childList: true }, sync);
  on(cleanup, select, 'change', sync);
  sync();
}

/**
 * THE MENU'S LINKS FOLLOW AREA A (Hyderabad pairs). RailV2.astro renders every item but Compare as a link to the default area's page (Ballygunge), whatever pair is
 * open, so a Hyderabad presenter who pressed Solar landed on Kolkata. For a pair in a city listed in `RAIL_FOLLOWS_A` each item opens area A's own page, on that
 * screen (`#solar`, read by shell-v2.ts), or is withdrawn with its reason where A has none: Solar where A declares no rooftop-solar file (the area page's own
 * rule, scope/paths.ts `declaresOptional`), and any screen that needs data where A ships none. Kolkata's pairs are not listed and keep the rendered links;
 * Bengaluru's and Amsterdam's are frozen (see above) and keep them too.
 */
const RAIL_FOLLOWS_A: readonly string[] = ['in/hyderabad/'];

export interface RailTarget { readonly href: string | null; readonly title: string }

/** Where menu item `id` leads for a pair whose area A is `areaKey` (pure): null leaves the item as rendered. `href: null` is an item that is not available. */
/** `declares` is the shipping declaration (scope/paths.ts); it is a parameter only so a test can stand for an area that ships no solar file, now that every real Hyderabad area does. */
export function compareRailTarget(areaKey: string, id: SectionId, declares: typeof declaresOptional = declaresOptional): RailTarget | null {
  if (!RAIL_FOLLOWS_A.some((c) => areaKey.startsWith(c)) || !isAreaKey(areaKey)) return null;
  const section = sectionOf(id);
  const scope = resolve(areaKey);
  if (section.needsData && !scope.area.hasData) return { href: null, title: `Nothing ships for ${scope.area.name}` };
  if (id === 'solar' && !declares(areaKey, 'pv')) return { href: null, title: NO_SOLAR_REASON };
  return { href: id === 'overview' ? areaPath(areaKey) : `${areaPath(areaKey)}#${id}`, title: section.label };
}

export function bindCompareRail(ctx: ShellCtx): void {
  const { root, cleanup } = ctx;
  const select = $<HTMLSelectElement>(root, '[data-input="ward-a"]');
  const items = $$<HTMLAnchorElement>(root, 'a.nav-item[data-rail-to]');
  const rendered = items.map((a) => ({ a, href: a.getAttribute('href'), title: a.getAttribute('title') }));
  const sync = (): void => {
    /* Compare: the A select. The brief has none, so its own address names area A (`a`). */
    /* The select is filled by the controller AFTER this binds, so its value is empty at first: the address names area A until it is not. */
    const fromAddress = new URLSearchParams(window.location.search).get('a') ?? '';
    const key = select && select.value !== '' ? select.value : fromAddress;
    for (const { a, href, title } of rendered) {
      const t = compareRailTarget(key, a.dataset.railTo as SectionId);
      const wantHref = t === null ? href : t.href;
      if (wantHref === null) a.removeAttribute('href'); else a.setAttribute('href', wantHref);
      a.setAttribute('title', t === null ? title ?? '' : t.title);
      if (t !== null && t.href === null) a.setAttribute('aria-disabled', 'true'); else a.removeAttribute('aria-disabled');
    }
  };
  /* the controller fills the select (replaceChildren) on every state change, and a pick fires `change` */
  observe(cleanup, select, { childList: true }, sync);
  on(cleanup, select, 'change', sync);
  sync();
}
