// @ts-check
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Drive sitemap exclusion off the same `published` flags the pages use for
// `noindex`, so the two never drift: a coming-soon page is both noindexed AND
// absent from the sitemap, and flips into both the moment its data publishes.
import { papers } from './src/data/papers.ts';
import { projects } from './src/data/projects.ts';
// Same idea, one layer up: an area page's indexability is its `shipsData` flag, so
// the sitemap reads the registry rather than keeping a list of heat-map routes.
import { areaPageIndexable } from './src/scripts/climate-engine/scope/public-routes.ts';
// Blog posts publish the same way, but live in Markdown: read their `draft: false` off the disk
// (astro:content is not available in this file). Fails closed: no explicit false, not published.
import { publishedSlugsOnDisk } from './src/lib/blog/published.ts';

/**
 * Vercel functions in `npm run dev`.
 *
 * The live-weather and Climate Clock calls go through Vercel serverless
 * functions. Vercel runs those in production — Astro's dev server does not, so
 * without this plugin `npm run dev` serves a 404 for both integrations.
 *
 * This mounts the SAME handler on Vite's connect server, adapting Vercel's
 * (req.query / res.status().json()) shape to Node's raw one. Dev only — `apply`
 * keeps it out of every build, so nothing here can reach production.
 */
/** @returns {import('vite').Plugin} */
function devApiProxies() {
  return {
    name: 'delta-dev-api-proxies',
    apply: 'serve',
    /** @param {import('vite').ViteDevServer} server */
    configureServer(server) {
      /**
       * @param {string} path
       * @param {() => Promise<{ default: (req: any, res: any) => Promise<void> }>} loadHandler
       */
      const mount = (path, loadHandler) => server.middlewares.use(path,
        /**
         * @param {import('node:http').IncomingMessage} req
         * @param {import('node:http').ServerResponse} res
         * @param {(err?: unknown) => void} next
         */
        async (req, res, next) => {
          const handler = (await loadHandler()).default;
          const url = new URL(req.url ?? '', 'http://localhost');
          const shim = {
            method: req.method,
            query: Object.fromEntries(url.searchParams),
          };
          const out = {
            /** @param {string} k @param {string} v */
            setHeader: (k, v) => res.setHeader(k, v),
            /** @param {number} code */
            status(code) { res.statusCode = code; return out; },
            /** @param {unknown} body */
            json(body) {
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify(body));
            },
          };
          try { await handler(shim, out); } catch (err) { next(err); }
        });

      mount('/api/live', () => import('./api/live.js'));
      mount('/api/climate-clock', () => import('./api/climate-clock.js'));
      // A .ts handler must go through Vite, not Node's import(): Node's strip-only
      // TypeScript rejects parameter properties (src/lib/aqi/openaq.ts), and the
      // rejected import left the request hanging.
      mount('/api/air-quality', () => /** @type {Promise<any>} */ (server.ssrLoadModule('/api/air-quality.ts')));
    },
  };
}

const publishedPosts = publishedSlugsOnDisk();

/** @param {string} page */
const sitemapFilter = (page) => {
  const path = new URL(page).pathname;
  if (path === '/climate-highlights/') return false;               // always coming-soon (no publish flag)
  if (path === '/blog/') return publishedPosts.length > 0;         // coming-soon until the first post is published
  const post = path.match(/^\/blog\/([^/]+)\/$/);
  if (post) return publishedPosts.includes(post[1]);
  if (path === '/cbam/cbam-calculator/') return false;             // coming-soon, no publish flag yet
  // /cbam is the informational half of the CBAM pair and IS meant to be indexed
  // — but only once it has the explainer copy. Until then it is noindex like any
  // other coming-soon page, and this line comes out with the placeholder.
  if (path === '/cbam/') return false;
  // THE HEAT-MAP ROUTES. /heat-map itself is no longer a view — it is a hand-written
  // forwarding stub (src/pages/heat-map/index.astro), and the startsWith test below
  // already keeps it out of the sitemap. What IS indexable is one page per area,
  // and the test is the area's own `shipsData` flag read through the registry —
  // the same mechanism as `published` above, for the same reason: `noindex` on the
  // page and absence from the sitemap are then driven by ONE fact and cannot drift.
  //
  // Kolkata's three ship measured artefacts and carry their caveats on the page.
  // Dubai's three used to have placeholder pages; the founder took Dubai off the
  // site (2026-09-05, re-confirmed 2026-11-06), so they are no longer generated at
  // all (PUBLIC_AREA_KEYS in scope/registry.ts) and areaPageIndexable says false
  // for them should one ever be offered.
  const area = areaPageIndexable(path);
  // `publishes`, not `hasData`: since Bengaluru those are different questions.
  // It DRAWS — six artefacts and an authored glTF city — and publishes none of
  // the catalogue's five, so `hasData` (which now means "the instrument can open
  // it") would put three pages with no catalogue record into the live sitemap.
  // The comment above says the test is the area's own `shipsData` flag; this is
  // the field that still means exactly that.
  if (area !== null) return area;
  // /heat-map/brief and /heat-map/compare are deep-link views of the same tool, and
  // indexing near-duplicates makes them compete with the pages they are views of.
  if (path.startsWith('/heat-map/')) return false;
  if (path === '/white-papers/') return papers.some((p) => p.published);
  if (path === '/projects/') return projects.some((p) => p.published);
  const wp = path.match(/^\/white-papers\/([^/]+)\/$/);
  if (wp) return papers.some((p) => p.slug === wp[1] && p.published);
  const pr = path.match(/^\/projects\/([^/]+)\/$/);
  if (pr) return projects.some((p) => p.slug === pr[1] && p.published);
  return true;
};

// Tailwind v4 runs through its Vite plugin. Astro 6 could not do this — the
// rolldown-vite binding it shipped was incompatible with the plugin, so Tailwind
// went via PostCSS instead. Astro 7 ships real Vite 8, where the plugin works and
// the PostCSS route does NOT: Vite 8's postcss-import resolves `@import
// "tailwindcss"` as a relative file path and the build dies with ENOENT.
// https://astro.build/config
export default defineConfig({
  site: 'https://deltaclimate.earth',
  // Astro 7 changed this default to 'jsx', which strips whitespace between
  // inline elements by JSX rules rather than HTML-aware ones. That is a silent
  // visual change on a site whose typography is deliberate, so hold the v6
  // behaviour. ponytail: drop this line to take the v7 default once the type
  // has been eyeballed against it.
  compressHTML: true,
  // Flat URLs that were already deployed and are in the nav of any cached page.
  // They redirect rather than 404.
  //
  // A `redirects` ENTRY, not `Astro.redirect` in a page: this build is static (no
  // `output` here, so Astro defaults to static) and `Astro.redirect` needs a server
  // to run on. What this emits is a prerendered stub — `dist/cbam-calculator/index.html`,
  // carrying a meta-refresh, `robots: noindex` and a canonical pointing at the
  // destination — verified against the `/cbam-calculator` entry that has been doing
  // this job here for months.
  //
  // /heat-map is NOT here: it is src/pages/heat-map/index.astro, a hand-written
  // stub with the same meta-refresh, noindex and canonical, plus the og: tags
  // Astro's stub cannot carry (the four-city link-preview card).
  redirects: {
    '/cbam-calculator': '/cbam/cbam-calculator',
  },
  integrations: [
    // Omit <lastmod> until routes have content-owned modification dates. A
    // deploy timestamp would falsely mark every page as newly updated.
    // Delta Elektron is a separate app proxied under /deltaElektron/app (vercel.json rewrites); list its home here.
    sitemap({ filter: sitemapFilter, customPages: ['https://deltaclimate.earth/deltaElektron/app'] }),
  ],
  vite: {
    plugins: [tailwindcss(), devApiProxies()],
    // CSS NESTING NEVER REACHES THE BROWSER (OBOS v2 S0 audit F1). Astro pins build.target to
    // 'esnext', so Vite's lightningcss minifier lowers nothing, and the v2 fence
    // `:where(html:not([data-ui=v2])){…}` would ship as native nesting, which Chrome/Edge <112,
    // Safari/iOS <16.5 and Firefox <117 drop whole. `include` forces ONLY the nesting transform
    // (lightningcss Features.Nesting === 1); every other stylesheet stays byte-identical.
    css: { lightningcss: { include: 1 } },
    // KEEP VITE'S CACHE OFF THIS REPO'S VOLUME.
    //
    // The working copy lives on an exFAT external disk. Vite and esbuild MMAP
    // the dependency-optimisation cache, and "Re-optimizing dependencies"
    // rewrites those files underneath the live mapping. APFS tolerates that;
    // exFAT via macOS's fskit driver does not, and the process dies with
    // `zsh: bus error` (SIGBUS) — a fault in the memory mapping, not in any JS.
    //
    // tmpdir() is APFS on macOS and /tmp on Linux, so this is correct on a
    // laptop and on the Vercel builder without branching. The only cost is an
    // occasional cold pre-bundle when the OS reaps the temp directory.
    cacheDir: join(tmpdir(), 'vite-delta-climate'),
    // Warning boundary above the LARGEST chunk we knowingly ship, so growth is
    // noisy and the warning still means something.
    //
    // 600 was set against the shared three runtime (~568 kB raw / ~142 kB gzip)
    // and was wrong from the start: /heat-map's page entry inlines maplibre-gl
    // and has always been ~797 kB raw / 214 kB gzip, so every single build
    // printed the warning and nobody could have spotted a real regression in it.
    // That chunk is deliberate — maplibre loads on /heat-map ONLY (verified
    // absent from / and /team), and it imports three from the shared chunk
    // rather than duplicating it.
    //
    // maplibre-gl 6.15 (the security upgrade) made it ~1189 kB raw / 333 kB gzip
    // (was ~927 kB / 259 kB on 4.7.1), and moved the tile-parsing worker out of the
    // bundle into its own ~505 kB raw / 147 kB gzip asset. 1250 is raised
    // deliberately, above that chunk, so the warning keeps meaning "it grew again".
    build: {
      chunkSizeWarningLimit: 1250,
      // KEEP ROLLDOWN'S RUNTIME HELPER OUT OF THE HEAT-MAP CHUNK.
      //
      // `__export` (builds module-namespace objects; render-quality needs it because
      // caps.ts and glass.ts import() it while the layout imports it statically) is
      // placed by Rolldown with whichever modules share its set of entry points. While
      // React was in the graph its entry set was evidently unique (the helper was a
      // 716-byte chunk of its own). Without React it coincided with heat-map-model.ts + scope/resolve.ts,
      // the helper moved into that chunk, and ~55 kB of heat-map code became a
      // static import of EVERY page via the layout's render-quality import. Naming the
      // two modules as a group splits them from the helper again. The group's modules
      // are otherwise unchanged; they ship in one chunk instead of two.
      rolldownOptions: {
        output: { codeSplitting: { groups: [{ name: 'heat-map-core', test: /climate-engine[\\/](?:heat-map-model|scope[\\/]resolve)\.ts$/ }] } },
      },
    },
    // Pre-bundle three + EVERY addon both WebGL scenes use (the hero river AND
    // the About ocean's code-split Water.js), so Vite optimizes once at startup
    // and never re-optimizes mid-session — which otherwise 504s ("Outdated
    // Optimize Dep") the late-loading About ocean. Including the addons next to
    // 'three' also keeps them on the SAME three instance (no duplicate-module bug).
    optimizeDeps: {
      include: [
        'three', 'gsap', 'gsap/ScrollTrigger', 'lenis', 'maplibre-gl',
        'three/examples/jsm/utils/BufferGeometryUtils.js',
        'three/examples/jsm/objects/Water.js',
        'three/examples/jsm/loaders/GLTFLoader.js',
        'three/examples/jsm/loaders/DRACOLoader.js',
        'three/examples/jsm/libs/meshopt_decoder.module.js',
        'three/examples/jsm/postprocessing/EffectComposer.js',
        'three/examples/jsm/postprocessing/RenderPass.js',
        'three/examples/jsm/postprocessing/UnrealBloomPass.js',
        'three/examples/jsm/postprocessing/OutputPass.js',
        'three/examples/jsm/environments/RoomEnvironment.js',
        // Astro's ClientRouter virtual modules. These are NOT three addons and
        // they are the actual cause of the first-load "504 Outdated Optimize
        // Dep": Vite cannot see them by static analysis, discovers them on the
        // first navigation, re-optimises and forces a reload. Naming them here
        // moves that work to startup, where nothing is waiting on it.
        'astro/virtual-modules/transitions-router.js',
        'astro/virtual-modules/transitions-types.js',
        'astro/virtual-modules/transitions-events.js',
        'astro/virtual-modules/transitions-swap-functions.js',
      ],
    },
  },
});
