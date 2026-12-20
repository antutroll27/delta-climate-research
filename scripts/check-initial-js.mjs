/**
 * The heat-map core (heat-map-model + scope/resolve, ~55 kB) and three.js must not be in the
 * landing pages' INITIAL JS. The fix lives in a bundler chunk-placement rule (codeSplitting
 * group `heat-map-core` in astro.config.mjs), so a dependency bump could silently undo it.
 * Run after `astro build`: walk each page's static import graph and fail if a forbidden
 * chunk is in it. Dynamic import() is not followed.
 */
import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';

const dist = resolve('dist');
const pages = ['index.html', 'team/index.html'];
const forbidden = /^(heat-map-|resolve|three)/;
const staticRe = /(?:^|[;\s}])(?:import|export)\s*(?:[\w*{}\s,$]*?\s*from\s*)?["']([^"']+\.js)["']/g;

const target = (spec, from) => (spec.startsWith('/') ? resolve(dist, '.' + spec) : spec.startsWith('.') ? resolve(dirname(from), spec) : null);
const imports = (code, from) => [...code.matchAll(staticRe)].map((m) => target(m[1], from)).filter(Boolean);

let failed = false;
const summary = [];
for (const page of pages) {
  const file = resolve(dist, page);
  const html = readFileSync(file, 'utf8');
  const stack = [];
  for (const [, attrs, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (!/type="module"/.test(attrs)) continue;
    const src = attrs.match(/src="([^"]+)"/);
    if (src) stack.push(target(src[1], file));
    else stack.push(...imports(body, resolve(dist, 'index.html')));
  }
  for (const [tag] of html.matchAll(/<link\b[^>]*rel="modulepreload"[^>]*>/g)) {
    const href = tag.match(/href="([^"]+)"/);
    if (href) stack.push(target(href[1], file));
  }
  const seen = new Set();
  let raw = 0;
  while (stack.length) {
    const f = stack.pop();
    if (!f || seen.has(f)) continue;
    seen.add(f);
    if (!existsSync(f)) continue;
    const code = readFileSync(f, 'utf8');
    raw += Buffer.byteLength(code);
    stack.push(...imports(code, f));
  }
  // A graph of zero files means the HTML parsing went stale, not that the page is clean.
  if (raw === 0) { console.error(`check-initial-js: found no initial JS in ${page}; the script-tag parsing needs updating`); failed = true; }
  for (const f of seen) {
    if (forbidden.test(basename(f))) {
      console.error(`check-initial-js: ${page} statically loads ${basename(f)} on first paint (heat-map-*, resolve* and three* chunks must stay dynamic; check the heat-map-core codeSplitting group in astro.config.mjs)`);
      failed = true;
    }
  }
  summary.push(`${page} ${seen.size} chunks ${(raw / 1024).toFixed(1)} kB`);
}
if (failed) process.exit(1);
console.log(`check-initial-js: OK, no heat-map-*/resolve*/three* in initial JS (${summary.join('; ')})`);
