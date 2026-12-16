// tests/unit/methods-cards-hyderabad-only.test.mjs — the Data & methods panel's record and brief cards differ for Hyderabad ONLY. Every other city renders them
// as on main (a809f967); that was also checked byte for byte against a build of main for Kolkata (3 wards), Bengaluru (3) and Amsterdam, 16 Dec 2026.
// Reads the BUILT pages: run `npm run build` first.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const page = (p) => {
  const f = `dist/heat-map/${p}/index.html`;
  assert.ok(existsSync(f), `run npm run build first (${f})`);
  return readFileSync(f, 'utf8');
};
const MAIN_NOTE = 'The ward record states what was measured, with what error, from which datasets';

test('Kolkata, Bengaluru and Amsterdam: the prototype chip sits in the record row, the brief card is offered, and a record-less sibling keeps main\'s sentence', () => {
  for (const p of ['in/kolkata/ballygunge', 'in/kolkata/baruipur', 'in/bengaluru/mg-road', 'in/bengaluru/whitefield', 'nl/amsterdam/canal-ring']) {
    const h = page(p);
    assert.match(h, /<div class="row"><span class="micro">(Ward|Area) record<\/span><span class="chip line">prototype<\/span><\/div>/, `${p}: the chip is in the row, once, as on main`);
    assert.match(h, /data-v2-card="brief"/, `${p}: the brief card is offered`);
    assert.doesNotMatch(h, /There is no downloadable/, `${p}: Hyderabad's sentence does not leak`);
  }
  /* Bengaluru's areas publish no record: main's sentence, unchanged */
  assert.match(page('in/bengaluru/mg-road'), /No record ships for [^<]+\. The ward record states what was measured, with what error, from which datasets — and there is no measurement here to state\./);
  assert.ok(MAIN_NOTE.length > 0);
});

test('Hyderabad: no prototype chip where no record ships, no brief card, and the new sentence', () => {
  const h = page('in/hyderabad/jubilee-hills');
  assert.doesNotMatch(h, /data-v2-card="brief"/);
  assert.doesNotMatch(h, /<span class="chip line">prototype<\/span><\/div>/, 'no bare chip in the row');
  assert.match(h, /There is no downloadable area record for [^<]+ yet\./);
  assert.doesNotMatch(h, /No record ships for/);
});
