# Link-preview cards (og:image): design

Date: 2026-12-08 · Status: APPROVED by the founder (spec + all card designs)

## Problem

Every page shares one hard-coded card, `/images/og-card.jpg` (`src/layouts/Base.astro:38`). That card is text only, so a WhatsApp or LinkedIn preview looks the same for every page and says nothing about the page itself.

## Goal

Every shareable page gets a card made from its own content. The OBOS area pages show a render of their own twin. Every card uses one type system.

## The card system (approved)

The canvas is 1200×630 px. The text sits on a 56 px left and right margin.

| Element | Spec |
|---|---|
| Brand, top left | `logo-mark-96` at 44 px, then the wordmark "Delta·Climate·Research" in Mona Sans 700 30 px at −0.01em, with cyan `#6fcad6` dots. This is the logo, so it is the only text that is not Helvetica Neue. |
| Tag, top right | Helvetica Neue 600 22 px, uppercase, letter-spacing .06em, white `#f2f2ee` |
| Eyebrow | The same style as the tag, sitting 16 px above the headline |
| Headline | Helvetica Neue 700, −0.02em, line-height 1.02. The `<em>` part is weight 200. It ends in a cyan full stop. |
| Colour | Ground `#050606`, text white. The only colour is the cyan full stop and the wordmark dots. No bronze. |
| Calculator only | Paper `#ecebe6`, ink `#111414`. The full stop and the wordmark dots are teal `#2a8f9c`. |

### Cards

1. **Homepage `/`.** The hero river scan runs full-bleed behind a top and bottom scrim.
   - Eyebrow: "Research-led climate intelligence".
   - Headline: "Navigating the systems *of a changing planet*."
2. **CBAM explained `/cbam`.** A large outlined CO₂ ghost (Helvetica 200, stroke `#223032`) on faint stars.
   - Tag: "CBAM". Eyebrow: "Carbon Border Adjustment Mechanism · for exporters".
   - Headline: "The rules are still *being written*."
3. **CBAM Calculator `/cbam/cbam-calculator`.** Paper ground.
   - Tag: "Working now". Eyebrow: "Runs in your browser · no sign-up".
   - Headline: "CBAM *Calculator*." at 112 px.
   - Four steps across the bottom: Good, Origin & route, Import date, Net mass. Each step carries the calculator's own drawing from `src/scripts/cbam-ui/illustrations.ts` in ink+teal duotone. There is no factory drawing.
4. **White papers `/white-papers/<slug>` and the index.** The paper number as a thin outlined ghost on faint stars.
   - Tag: "White paper". Eyebrow: "WP/0n — <series>".
   - Headline: the title, bold then light.
   - The index card uses the same layout, with "White papers" as the headline and no number. Tag "White papers", eyebrow "Research notes", headline "White *papers*." Approved by the founder on 2026-12-08.
5. **Projects `/projects/<slug>` and the index.** Tag: "Case study". Eyebrow: "CS/0n — <field>".
   - The index card: tag "Case study", eyebrow "Case studies", headline "Ongoing *projects*." Approved by the founder on 2026-12-08.
   - Project Kolkata: the Ballygunge twin with a scrim.
   - Mangrove Blue Carbon and Sustainable Materials Trading: procedural contour lines (stroke `#1c2a2c`), as on their pages.
6. **OBOS tools:**
   - The four-city card goes on `/heat-map`. It shows the Kolkata, Bengaluru, Hyderabad and Amsterdam twins side by side. Eyebrow: "Urban heat twins · four cities". Headline: "OBOS *Urban Heat Explorer*." The city labels sit clear of the wordmark.
   - `/heat-map/compare` and `/heat-map/brief` share one card: Ballygunge beside Baruipur. Eyebrow: "Compare · paired scenario brief". Headline: "Two areas, *one package*."
7. **Area pages `/heat-map/<country>/<city>/<area>`.** The area's own twin, Dark view at 13:00 peak, with the UI hidden and a scrim.
   - Tag: "OBOS". Eyebrow: "<CITY> · Urban heat twin".
   - Headline: the area name HTML from `src/data/cities.ts` (e.g. `HITEC <em>Madhapur</em>`), so the card always matches the page.
   - Gachibowli IIIT is set all bold, with no `<em>` split: the founder chose this on 2026-12-08 because the light-weight "IIIT" read as "IIT" in small previews.
8. **Default:** team, standards, uncertainty, attribution, blog, climate-highlights and 404 (veg-styles is a dev mockup without Base.astro and carries no card). Contour lines.
   - Tag: "deltaclimate.earth". Eyebrow: "Research-led climate intelligence".
   - Headline: "Between the data *and the decision*."

Long area names (e.g. "Financial District–*Nanakramguda*") step the headline size down from 100 px until it fits in two lines within 1088 px.

## How it is built

**The cards are pre-rendered on the Mac and committed as JPGs, not generated on Vercel.**
- Helvetica Neue is a macOS system font. It is not on Vercel's Linux build machines, so the cards are rendered on the Mac.
- The twin backgrounds need a WebGL render, which also can't run on Vercel.
- Only images of the text ship. No font file is distributed.

**One script, `scripts/build-og-cards.mjs`, using the Playwright the repo already has:**
1. **Twin backgrounds.** For each `PUBLIC_AREA_KEYS` entry (not a hand-kept list), the script opens the area page on a local `astro preview` in headless Chromium.
   - Flags: `--use-angle=metal --enable-gpu --ignore-gpu-blocklist`.
   - It clicks Dark and "13:00 Peak", hides every element except the canvas, and screenshots at 1200×630.
   - It does the same once for the homepage river canvas.
   - Backgrounds are cached outside the repo, under `/Volumes/OBOSLab/og-cache/`. `--twins` re-captures them; without it, the cached ones are reused.
2. **Cards.** Each card is an HTML template string, as in the approved previews, screenshotted at 1200×630 and saved as a JPG.
   - Every file must be ≤ 300 KB. The script lowers JPG quality until it is.
   - A file name ending `-v2` (and so on) is used only when a card's design changes later. That forces WhatsApp and LinkedIn to fetch it again.
3. **Text sources:**
   - Area names, cities and paths come from `cities.ts` and the registry.
   - The papers' and projects' numbers, eyebrows and bold/light splits come from one small table in the script. The two data files don't carry the split.

**Output.** `public/og/<name>.jpg`, about 30 files: 15 areas plus the site cards. The old `public/images/og-card.jpg` and the unused `og-default.jpg` are deleted.

**Base.astro.**
- New optional props: `ogImage?: string` (a site path) and `ogImageAlt?: string`.
- The defaults are `/og/default.jpg` and the default card's headline text.
- Each page passes its own card. The dynamic routes (areas, papers, projects) build the path from their slug.
- `og:image`, `twitter:image` and the alt tags read the props.

**The `/heat-map` stub.** Today `/heat-map` is an `astro.config.mjs` `redirects` entry. The stub Astro emits has a meta-refresh, `noindex` and a canonical, but no `og:` tags, so a shared `/heat-map` link has no card at all. The fix:
- Replace the entry with `src/pages/heat-map/index.astro`.
- It emits the same three things, a meta-refresh to `DEFAULT_AREA_PATH`, `noindex` and a canonical to the destination, plus the four-city card's og and twitter tags.
- The redirect behaviour is unchanged for people. Crawlers get a card.

## Checks

One unit test, `tests/unit/og-cards.test.mjs`, run against `dist/` after a build:
- Every HTML page's `og:image` points at a file that exists.
- That file is 1200×630 JPEG and ≤ 300 KB.
- Every `PUBLIC_AREA_KEYS` area has its own card, not the default. This catches a new city shipped without a card.
- `og:image` equals `twitter:image` on every page.

Before merge, the founder pastes links from the Vercel Preview into WhatsApp. WhatsApp caches per URL, so test links carry `?v=2`.

## Out of scope

- Generating cards at request time.
- Per-sub-area cards inside Amsterdam's streamed areas: they share the Canal Ring page.
- Changing page titles or descriptions.

## Open decision for the founder

**The square crop.** WhatsApp sometimes shows a small square thumbnail instead of the wide card: in some chat layouts. That thumbnail is the centre 630×630 of the card, so a left-aligned headline is cut ("HITEC Madha…").
- **Recommendation:** keep the approved layout. The wide card is what most shares show, and the twin render still reads as a thumbnail.
- **The alternative:** move the headline block toward the centre on area cards only. That departs from the approved layout.
