/**
 * THE LINK-PREVIEW CARDS: one list, read by Base.astro, every page that has its
 * own card, scripts/build-og-cards.mjs (which renders public/og/*.jpg from it)
 * and the og-cards tests. Spec: docs/superpowers/specs/2026-12-08-og-cards-design.md.
 *
 * Headlines are HTML: the bold part plain, the light part in <em>. The template adds
 * the cyan full stop, so no headline ends in one.
 */
import { CITIES } from './cities.ts';
import { papers } from './papers.ts';
import { projects } from './projects.ts';
import { PUBLIC_AREA_KEYS, splitKey, type AreaKey } from '../scripts/climate-engine/scope/registry.ts';
import { areaOgFile as areaFile, areaOgEyebrow } from './og-paths.ts';

export type OgBackground =
  | { readonly kind: 'twin'; readonly area: AreaKey }
  | { readonly kind: 'twins'; readonly items: readonly { readonly area: AreaKey; readonly label: string }[] }
  | { readonly kind: 'river' }
  | { readonly kind: 'stars' }
  | { readonly kind: 'ghost'; readonly html: string; readonly size: number; readonly top: number }
  | { readonly kind: 'contours'; readonly cx: number; readonly cy: number; readonly rings: number; readonly seed: number }
  | { readonly kind: 'calc' }
  /** `path` is repo-relative */
  | { readonly kind: 'photo'; readonly path: string; readonly credit: string };

export interface OgCard {
  /** file name under public/og/ */
  readonly file: string;
  /** top-right label; null = none */
  readonly tag: string | null;
  readonly eyebrow: string;
  readonly headline: string;
  /** starting headline size in px; the renderer steps it down until it fits two lines */
  readonly size: number;
  readonly bg: OgBackground;
}

/** The spelling lives in og-paths.ts so the browser can share it without this file's card list. */
export const areaOgFile = (key: AreaKey): string => areaFile(key);
export const paperOgFile = (slug: string): string => `white-paper-${slug}.jpg`;
export const projectOgFile = (slug: string): string => `project-${slug}.jpg`;

/** Headline HTML → the words a reader sees: tags dropped, <br> as a space. */
export function plainText(html: string): string {
  return html.replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

function areaCard(key: AreaKey): OgCard {
  const { city, area } = splitKey(key);
  const rec = CITIES[city];
  const ward = rec?.wards.find((w) => w.id === area);
  if (!rec || !ward) throw new Error(`og-cards: no cities.ts record for ${key}`);
  return { file: areaOgFile(key), tag: 'OBOS', eyebrow: areaOgEyebrow(rec.name), headline: ward.name, size: 100, bg: { kind: 'twin', area: key } };
}

// The bold/light split is a design choice the data files do not carry; the test
// holds each one to its title so a retitled paper fails loudly instead of drifting.
export const PAPER_HEADLINE: Readonly<Record<string, string>> = {
  'soc-accounting-vm0033': 'Soil organic carbon accounting<br><em>under VM0033</em>',
  'ecostress-heat-vulnerability': 'Street-scale heat vulnerability<br><em>from ECOSTRESS</em>',
  'embodied-carbon-cbam': 'Embodied-carbon dossiers<br><em>for Indian exporters</em>',
};
export const PROJECT_CARD: Readonly<Record<string, { headline: string; size: number; bg: OgBackground }>> = {
  kolkata: { headline: 'Project <em>Kolkata</em>', size: 96, bg: { kind: 'twin', area: 'in/kolkata/ballygunge' } },
  'mangrove-blue-carbon': { headline: 'Mangrove <em>Blue Carbon</em>', size: 96, bg: { kind: 'contours', cx: 820, cy: 300, rings: 9, seed: 1.3 } },
  'materials-trading': { headline: 'Sustainable Materials<br><em>Trading</em>', size: 88, bg: { kind: 'contours', cx: 760, cy: 260, rings: 10, seed: 4.1 } },
};

function need<T>(v: T | undefined, what: string): T {
  if (v === undefined) throw new Error(`og-cards: no card text for ${what}`);
  return v;
}

export const OG_CARDS: readonly OgCard[] = [
  { file: 'home.jpg', tag: null, eyebrow: 'Research-led climate intelligence', headline: 'Navigating the systems<br><em>of a changing planet</em>', size: 80, bg: { kind: 'river' } },
  { file: 'cbam.jpg', tag: 'CBAM', eyebrow: 'Carbon Border Adjustment Mechanism · for exporters', headline: 'The rules are still<br><em>being written</em>', size: 92, bg: { kind: 'ghost', html: 'CO<span class="sub">2</span>', size: 380, top: 40 } },
  { file: 'cbam-calculator.jpg', tag: 'Working now', eyebrow: 'Runs in your browser · no sign-up', headline: 'CBAM <em>Calculator</em>', size: 112, bg: { kind: 'calc' } },
  { file: 'white-papers.jpg', tag: 'White papers', eyebrow: 'Research notes', headline: 'White <em>papers</em>', size: 96, bg: { kind: 'stars' } },
  ...papers.map((p): OgCard => ({
    file: paperOgFile(p.slug), tag: 'White paper', eyebrow: `WP/${p.id} — ${p.cat}`,
    headline: need(PAPER_HEADLINE[p.slug], `paper ${p.slug}`), size: 82,
    bg: { kind: 'ghost', html: p.id, size: 470, top: 60 },
  })),
  { file: 'blog.jpg', tag: 'Blog', eyebrow: 'Urban heat · blue carbon · embodied carbon', headline: 'Notes from<br><em>the field</em>', size: 96, bg: { kind: 'contours', cx: 860, cy: 310, rings: 10, seed: 5.2 } },
  { file: 'blog-india-cbam-ccts.jpg', tag: 'Blog', eyebrow: 'Climate policy · by Shirsha Sen', headline: 'Exploring India’s<br><em>CBAM Landscape</em>', size: 92, bg: { kind: 'photo', path: 'src/content/blog/india-cbam-ccts/cover.jpg', credit: 'Photo: NASA' } },
  { file: 'projects.jpg', tag: 'Case study', eyebrow: 'Case studies', headline: 'Ongoing <em>projects</em>', size: 96, bg: { kind: 'contours', cx: 840, cy: 300, rings: 10, seed: 3.0 } },
  ...projects.map((p): OgCard => {
    const c = need(PROJECT_CARD[p.slug], `project ${p.slug}`);
    return { file: projectOgFile(p.slug), tag: 'Case study', eyebrow: `CS/${p.id} — ${p.sub}`, headline: c.headline, size: c.size, bg: c.bg };
  }),
  { file: 'heat-map.jpg', tag: 'OBOS', eyebrow: 'Urban heat twins · four cities', headline: 'OBOS <em>Urban Heat Explorer</em>', size: 80, bg: { kind: 'twins', items: [
    { area: 'in/kolkata/ballygunge', label: 'Kolkata' }, { area: 'in/bengaluru/mg-road', label: 'Bengaluru' },
    { area: 'in/hyderabad/hitec-madhapur', label: 'Hyderabad' }, { area: 'nl/amsterdam/canal-ring', label: 'Amsterdam' },
  ] } },
  { file: 'heat-map-compare.jpg', tag: 'OBOS', eyebrow: 'Compare · paired scenario brief', headline: 'Two areas, <em>one package</em>', size: 84, bg: { kind: 'twins', items: [
    { area: 'in/kolkata/ballygunge', label: 'Ballygunge' }, { area: 'in/kolkata/baruipur', label: 'Baruipur' },
  ] } },
  { file: 'default.jpg', tag: 'deltaclimate.earth', eyebrow: 'Research-led climate intelligence', headline: 'Between the data<br><em>and the decision</em>', size: 92, bg: { kind: 'contours', cx: 900, cy: 330, rings: 11, seed: 2.2 } },
  ...PUBLIC_AREA_KEYS.map(areaCard),
];

const BY_FILE = new Map(OG_CARDS.map((c) => [c.file, c]));

/** A post's link-preview card: its own `blog-<slug>.jpg` when one has been made, else the shared blog.jpg. */
export const blogOgFile = (slug: string): string => (BY_FILE.has(`blog-${slug}.jpg`) ? `blog-${slug}.jpg` : 'blog.jpg');

/** The Base.astro props for one card. Throws at build time on an unknown file, so a typo cannot ship a broken preview. */
export function ogProps(file: string): { ogImage: string; ogImageAlt: string } {
  const card = BY_FILE.get(file);
  if (!card) throw new Error(`og-cards: no card "${file}"`);
  return { ogImage: `/og/${file}`, ogImageAlt: `${plainText(card.headline)} (${card.eyebrow})` };
}
