# Blog

**Status:** built (December 2026). Plain Markdown in an Astro content collection; no MDX, no CMS.

**Why:** the SEO audit found `site:deltaclimate.earth` = 0 indexed pages. A blog is the one
mechanism that keeps adding indexable pages and gives people something to link to.

## How it works

- Posts live at `src/content/blog/<slug>/index.md`, images beside them. The folder name is the URL: `/blog/<slug>/`.
- `src/content.config.ts` holds the schema. A bad or missing field fails the build.
- **`draft` defaults to `true`.** A post goes live only when its frontmatter says `draft: false`.
  Drafts render under `npm run dev` only and are never built.
- `/blog/` is the coming-soon page (noindex, not in the sitemap) until the first post is published,
  then it becomes the list (indexable, in the sitemap). `astro.config.mjs` and
  `scripts/check-publication-contract.mjs` both read `draft: false` off the disk through
  `src/lib/blog/published.ts`, which fails closed (no explicit `false`, not published).
- `/rss.xml` lists published posts. All blog styling is in `src/styles/blog.css`.
- Out of scope on purpose: topic pages, table of contents, reading-progress bar, MDX, automatic per-post cards
  (a post gets its own card only by hand, step 4).

## How to publish a post

**The repo is public. Do not commit an article that has not been approved for release, even with
`draft: true`: the text is readable on GitHub the moment it is pushed.** Keep unapproved drafts outside
the repo and copy them in only when the post is approved.

1. Create `src/content/blog/<slug>/index.md` (lowercase, hyphens; this is the URL) and put images next to it.
2. Frontmatter:

   ```yaml
   ---
   title: "At most 70 characters"
   description: "80 to 160 characters. This is the search-result and link-preview text."
   pubDate: 2026-12-22
   updatedDate: 2027-01-05        # optional
   author: roshni-rakshit         # a team member, first-last in lowercase (src/data/team.ts)
   topic: urban-heat              # urban-heat | blue-carbon | embodied-carbon | climate-risk | policy | geospatial | field-notes
   cover: ./cover.jpg             # optional
   coverAlt: "Describe the image" # required when cover is set
   coverCredit: "Photo: ..."      # optional
   draft: false                   # the switch that publishes it
   ---
   ```

3. Body is plain Markdown: `##`/`###` headings (the title is the h1), links, lists, `>` quotes, tables,
   footnotes (`[^1]`), fenced code. Two things need a little HTML so they stay accessible. Leave the blank
   lines in:

   ```html
   <figure>

   ![Alt text](./chart.png)

   <figcaption>Figure 1. Caption.</figcaption>

   </figure>

   <div class="table-scroll" role="region" tabindex="0" aria-label="Describe the table">

   | A | B |
   | --- | --- |
   | 1 | 2 |

   </div>
   ```

4. Link card (optional): without one the post uses the shared `public/og/blog.jpg`. For its own, add a
   `blog-<slug>.jpg` entry to `OG_CARDS` in `src/data/og-cards.ts` (headline = the title) and run
   `npm run og:cards -- --only blog-<slug>.jpg` on the Mac, then commit only that new `public/og/` file.
   For the cover photo as background use `bg: { kind: 'photo', path, credit }`.
5. `npm run build`, open `/blog/<slug>/`, then `npm run check:publication`.
6. **At the first publish only:** the Blog line in `public/llms.txt` currently says "(in preparation)";
   change it to describe the live blog.
