import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { ACCURACY, HEIGHTS, SCALE_SKILL, SPATIAL, bandLabel, unmeasuredNote } from '../../src/scripts/climate-engine/accuracy.ts';
import {
  applyInterventions, computeCost, currentParams, currentParamsForReference, eqCell, eqMean, greenScore,
} from '../../src/scripts/climate-engine/heat-map-model.ts';
import { requireGrid } from '../../src/scripts/climate-engine/types.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

test('the UI figures match the ward-scale calibration that produced them', async () => {
  // accuracy.ts mirrors a generated JSON by hand. If someone recalibrates and
  // forgets to update it, the site publishes an accuracy claim its own evidence
  // no longer supports.
  //
  // Sourced from ward-scale-fit.json, not model-accuracy.json: the latter is the
  // superseded GHS-SMOD mask calibration, which scored the model against a
  // landscape that is not the ward the product renders.
  const fit = JSON.parse(
    await readFile(join(ROOT, 'data/calibration/ward-scale-fit.json'), 'utf8'));
  const obs = JSON.parse(
    await readFile(join(ROOT, 'data/calibration/ward-observations.json'), 'utf8'));
  // model-accuracy.json is where the generated record of any drift lives.
  const accuracyJson = JSON.parse(
    await readFile(join(ROOT, 'data/calibration/model-accuracy.json'), 'utf8'));

  // ECOSTRESS ONLY. ward-observations.json now carries two instruments, and
  // accuracy.ts's figures were computed on ECOSTRESS alone — counting Landsat
  // rows against an ECOSTRESS-derived constant compares nothing to nothing.
  const eco = obs.rows.filter((r) => (r.sensor ?? 'ecostress') === 'ecostress');

  // Drift is allowed to EXIST but never to be SILENT. The evidence set grows on
  // its own: NASA POWER's hourly product lags real time, so an overpass can gain
  // its forcing months later and legitimately enter the set. What must be
  // impossible is publishing a figure whose evidence has moved without anyone
  // recording it — so a mismatch is only tolerated when measure-accuracy.py has
  // written down exactly what moved.
  const pending = accuracyJson?.ward_scale?.pending_recalibration ?? null;
  for (const [phase, key] of [['night', 'night'], ['peak', 'day']]) {
    const n = eco.filter((r) => r.phase === key).length;
    if (ACCURACY[phase].n === n) continue;
    assert.ok(pending,
      `${phase}: accuracy.ts says n=${ACCURACY[phase].n} but the ECOSTRESS set now `
      + `holds ${n} — and nothing recorded the drift. Re-run scripts/measure-accuracy.py.`);
    assert.equal(pending.ecostress_rows_now[key], n,
      `${phase}: the recorded drift (${pending.ecostress_rows_now[key]}) does not match `
      + `the file (${n}) — the record is stale, which is worse than no record.`);
    assert.equal(pending.published_in_accuracy_ts[phase], ACCURACY[phase].n,
      `${phase}: the record claims accuracy.ts publishes `
      + `${pending.published_in_accuracy_ts[phase]}, but it publishes ${ACCURACY[phase].n}.`);
  }
  // and the calibration must still be the one marked not-yet-adopted-by-hand
  assert.equal(typeof fit.meets_all_criteria !== 'undefined', true,
    'ward-scale-fit.json should record whether the fit met its stated criteria');
});

test('HEIGHTS mirrors the ICESat-2 artefact it claims to summarise', async () => {
  // Same failure mode as the ward-scale test above, on a claim that is harder to
  // sanity-check by eye: accuracy.ts carries the ICESat-2 numbers by hand, so a
  // re-run of measure-height-accuracy.py that moves the verdict or the counts
  // would otherwise leave the site publishing a height claim its own evidence no
  // longer makes. EVERY published field is pinned, not a representative few —
  // the ones most likely to be quietly "tidied" are the caveat numbers, not the
  // headline.
  const j = JSON.parse(
    await readFile(join(ROOT, 'data/calibration/icesat2-heights.json'), 'utf8'));
  const s = j.summary;

  assert.equal(HEIGHTS.verdict, s.verdict);
  assert.equal(HEIGHTS.nBuildings, s.n_buildings);
  assert.equal(HEIGHTS.minBuildings, s.min_buildings);
  assert.equal(HEIGHTS.nPasses, s.n_passes);
  assert.equal(HEIGHTS.nRgts, s.n_rgts);

  // THE ARTEFACT ITSELF MUST BE BELOW THE BAR AND SILENT. This is the pin that
  // matters most in this state: spec §5.3 admits no statistic under n = 30, so
  // if a future run publishes one, the mirror in accuracy.ts is not what should
  // change first — the verdict is. Checking the artefact rather than only
  // accuracy.ts means a bias reappearing upstream cannot slip past because
  // nobody copied it down.
  assert.equal(s.verdict === 'underpowered', s.n_buildings < s.min_buildings,
    'the artefact\'s verdict and its n must be the same fact');
  if (s.verdict === 'underpowered') {
    for (const k of Object.keys(s)) {
      assert.ok(!/bias|ci95|perm_p|ks_d/.test(k),
        `the artefact is underpowered but summary.${k} publishes a statistic anyway`);
    }
    assert.equal(j.floor_sensitivity, null,
      'floor_sensitivity is bias statistics — it must stay absent below the bar');
  }

  // The concentration caveat: which ward holds most of the cohort, and how much.
  const wards = Object.entries(j.per_ward);
  const [topWard, top] = wards.reduce((a, b) => (b[1].n_buildings > a[1].n_buildings ? b : a));
  assert.equal(HEIGHTS.topWard, topWard);
  assert.equal(HEIGHTS.topWardBuildings, top.n_buildings);
  assert.equal(
    wards.reduce((n, [, w]) => n + w.n_buildings, 0), s.n_buildings,
    'the per-ward counts must add up to the published cohort size');

  // The selection effect, recomputed from the artefact rather than trusted: the
  // note quotes this range as "the largest 7-28 % of each ward".
  const shares = Object.keys(j.excluded.buildings_in_ward).map((w) => Number(
    (100 * j.excluded.buildings_survived_erosion[w] / j.excluded.buildings_in_ward[w])
      .toFixed(1)));
  assert.equal(HEIGHTS.erosionM, j.excluded.erosion_m);
  assert.deepEqual([...HEIGHTS.survivorPctRange], [Math.min(...shares), Math.max(...shares)]);
  assert.ok(HEIGHTS.note.includes(
    `${Math.round(HEIGHTS.survivorPctRange[0])}-${Math.round(HEIGHTS.survivorPctRange[1])} %`),
    'the note quotes the survivor share to whole percent — it must be the measured one');

  // The SECOND selection, which the erosion figure alone hides: the roof-photon
  // bar removed more crossed buildings than anything else did.
  assert.equal(HEIGHTS.minRoofPhotons, j.excluded.min_roof_photons);
  assert.equal(HEIGHTS.buildingsCrossed, j.excluded.buildings_crossed_pooled);
  assert.equal(HEIGHTS.buildingsTooFewRoofPhotons, j.excluded.n_too_few_roof_ph);

  // The §5.1 pointwise relief gate (CORRECTION 2026-08-07) — the correction that
  // produced this verdict, so its counts are published and pinned like any other
  // exclusion. spec §5.4: a drop that is not counted reads as coverage.
  assert.equal(HEIGHTS.groundReliefM, j.excluded.ground_relief_m);
  assert.equal(HEIGHTS.groundWindowsGated, j.excluded.ground_windows_gated);
  assert.equal(HEIGHTS.buildingsGroundRefused, j.excluded.n_ground_refused);
  assert.ok(j.excluded.photons_over_gated_ground_windows > 0,
    'the gate refused windows but counted no photons over them — §5.4 forbids a '
    + 'silent exclusion, and a zero here would mean the ledger is not wired up');

  // The method-stability evidence: it exists, it is marked unpublished, and the
  // shipped allowance is one of the rows rather than a value nobody swept.
  const ms = j.method_stability;
  assert.equal(ms.published, false,
    'method_stability is method evidence below the bar — it must never be flagged as '
    + 'a published result');
  const shipped = ms.relief_allowances.filter((r) => r.shipped);
  assert.equal(shipped.length, 1);
  assert.equal(shipped[0].relief_m, HEIGHTS.groundReliefM);
  assert.equal(new Set(ms.relief_allowances.map((r) => r.verdict)).size, 1,
    'the note and the HEIGHTS comment both claim the relief allowance does not move '
    + 'the verdict — if that stops being true, the claim must be rewritten, not the '
    + 'allowance re-picked');
  assert.equal(shipped[0].verdict, s.verdict,
    'the shipped allowance\'s sweep row must reproduce the published verdict');

  // The floor caveat, which spec §5.3 requires to travel beside the method: the
  // 2 m roof-band floor deletes low returns and so acts on any bias positively.
  assert.equal(HEIGHTS.roofFloorM, j.excluded.roof_band_m[0]);
  assert.equal(HEIGHTS.roofPhotonsBelowFloor, j.excluded.roof_photons_below_band);

  // The fill cohort ships as a verdict and a count only — never as a number.
  assert.equal(HEIGHTS.fill.n, j.fill.n);
  assert.equal(HEIGHTS.fill.minN, j.fill.min_n);
  assert.equal(HEIGHTS.fill.verdict, j.fill.verdict);

  // Terrain: measured, gates nothing, unaffected by the ground-line correction,
  // but still must not drift from its artefact.
  assert.equal(HEIGHTS.demMinusLaserGroundM, j.terrain.dem_minus_laser_ground_m);

  // Finally, the sentences the reader actually sees must match the numbers above:
  // a rounded figure in the note is the easiest thing to leave behind.
  assert.ok(HEIGHTS.note.includes(`n = ${HEIGHTS.nBuildings} buildings`),
    'the note states n — it must be the artefact\'s n');
  assert.ok(HEIGHTS.note.includes(`minimum of ${HEIGHTS.minBuildings}`),
    'the note states the pre-registered bar — it must be the artefact\'s bar');
  assert.ok(HEIGHTS.note.includes(`${HEIGHTS.topWardBuildings} of `),
    'the note states the one-ward concentration — it must be the artefact\'s count');
  assert.ok(HEIGHTS.note.includes(`${HEIGHTS.erosionM} m erosion`),
    'the note quotes the erosion — it must be the artefact\'s erosion');
  assert.ok(HEIGHTS.note.includes(`${HEIGHTS.minRoofPhotons} roof photons`),
    'the note quotes the roof-photon bar — it must be the artefact\'s bar');

  // THE ONE FIGURE AN UNDERPOWERED VERDICT STILL PERMITS. Everything else was
  // withheld, so this is the only number in the sentence and a stale one would
  // be both invisible and the whole of what the note asserts.
  const dsm = HEIGHTS.note.match(/about ([\d.]+) m above laser ground/);
  assert.ok(dsm, 'the note must quote the DEM-minus-laser offset in those words');
  assert.ok(Math.abs(Number(dsm[1]) - j.terrain.dem_minus_laser_ground_m) < 0.05,
    `the note says ${dsm?.[1]} m but the artefact measured `
    + `${j.terrain.dem_minus_laser_ground_m} m`);

  // ... and NO other statistic may have crept into the sentence.
  assert.ok(!/\bbias(ed)?\b|\bCIs?\b|confidence interval|excludes zero/i.test(HEIGHTS.note),
    'the cohort is underpowered, so the note may not quote a difference or an interval');

  // THE TWO LITERATURE CLAUSES (2026-08-07, spec §9). Neither comes from the
  // artefact — they are properties of the instrument and of the published field,
  // so nothing upstream would notice if they were dropped. They are pinned here
  // as well as in the 'published accuracy figures never overstate' test because this is the test that reads the
  // note against what is actually known, and the failure mode is silent deletion
  // during an unrelated rewrite.
  assert.ok(/~?11 m (spot|footprint)/.test(HEIGHTS.note),
    'the note must disclose the ~11 m ATL03 footprint spot (Magruder et al. 2021, '
    + 'doi:10.1029/2020EA001414 — 10.9 ± 1.2 m measured on orbit). The 5 m erosion '
    + 'answers geolocation error, NOT the ground area each photon integrates, and the '
    + 'resulting boundary blur is ≈6 m (Wang et al. 2024, doi:10.1109/TGRS.2024.3383600)');
  assert.ok(/ordinary for this field/.test(HEIGHTS.note) && /10-80/.test(HEIGHTS.note),
    'the note must place n = 28 in its field context: published hand-checked ICESat-2 '
    + 'building-height cohorts run n ≈ 10-82 (spec §9.5), so 28 is near that median and '
    + '"underpowered" must not read as a badly failed sweep');
  // The context may NOT be turned into an argument about the bar, and the bar
  // itself is pinned to the artefact above (min_buildings), so both halves of
  // "the bar did not move" are checked rather than asserted in prose.
  assert.equal(s.min_buildings, 30,
    'the pre-registered bar is 30. It was fixed before any data existed and the '
    + '2026-08-07 literature search is explicitly not a reason to move it (spec §9.5)');
  assert.ok(!/\b(bar|minimum|threshold)\b[^.]{0,40}\b(lower|lowered|lowering|relax|relaxed|reduce|reduced|too (high|strict))\b/i
    .test(HEIGHTS.note),
    'the note argues for lowering the pre-registered bar — the field context is context '
    + 'for the reading, never a licence to move a bar that has started to bind');
});

test('daytime is never presented as more certain than night', () => {
  // RELATIONSHIPS, not literals. Pinning "± 5.0" here made this test fail on
  // every recalibration for no reason except that the numbers moved — which is
  // what a calibration is supposed to do. What must never change is the ordering
  // and the labelling.
  assert.ok(ACCURACY.peak.bandK > ACCURACY.night.bandK,
    'the daytime band must always be wider than the night band');
  assert.equal(ACCURACY.peak.confidence, 'indicative');
  assert.equal(ACCURACY.night.confidence, 'quantitative');
  assert.match(bandLabel('peak'), /^± \d+\.\d$/);
  assert.match(bandLabel('night'), /^± \d+\.\d$/);
  // the displayed band must never understate the measured error
  for (const k of ['peak', 'night']) {
    assert.ok(ACCURACY[k].bandK >= ACCURACY[k].modelRmseK,
      `${k}: displayed band understates measured RMSE`);
    assert.ok(ACCURACY[k].modelRmseK >= ACCURACY[k].ceilingRmseK,
      `${k}: model cannot beat the best predictor its own data supports`);
  }
});

test('published accuracy figures never overstate measured performance', () => {
  const a = (ok, m) => assert.ok(ok, `accuracy: ${m}`);
  for (const k of ['peak', 'night']) {
    const x = ACCURACY[k];
    // a model cannot beat the best possible predictor on the same data
    a(x.modelRmseK >= x.ceilingRmseK, `${k}: model beats the data ceiling — impossible`);
    // The shown band must never understate the error under the method the page
    // NAMES. Comparing to modelRmseK alone was the hole: it is the in-sample fit,
    // and /uncertainty describes leave-one-overpass-out. Both are checked now.
    a(x.bandK >= x.modelRmseK, `${k}: displayed band understates in-sample error`);
    a(x.bandK >= x.looOverpassRmseK, `${k}: displayed band understates OUT-OF-SAMPLE error`);
    a(x.n > 0, `${k}: no scenes behind the figure`);
  }
  // daytime must never be presented as the more certain of the two
  a(ACCURACY.peak.ceilingRmseK > ACCURACY.night.ceilingRmseK,
    'daytime ceiling should exceed night — check for an in-sample overfit');
  a(ACCURACY.peak.confidence === 'indicative', 'daytime must not claim quantitative status');

  // the note must not survive the gap closing — the exact failure it replaced
  a(unmeasuredNote([], 0) === '', 'no gap must produce no note, not a stale sentence');
  const one = unmeasuredNote(['socioVuln'], 8.75);
  a(one.includes('One indicator is') && one.includes('8.8 points'),
    'a single gap must be described in the singular, with its own point count');
  a(unmeasuredNote(['socioVuln', 'far'], 12).includes('2 indicators are'),
    'two gaps must not be described as one');

  // The spatial figures must keep saying what was measured. If a future run
  // makes the model beat the vegetation null, this assert fires and the note
  // has to be rewritten — which is the point: it must not go on claiming the
  // pattern is unvalidated after it stops being true, or the reverse.
  a(SPATIAL.n > 0, 'spatial skill must be measured over at least one ward-scene');
  a(SPATIAL.rModel < SPATIAL.rVegOnly,
    'SPATIAL.note says a vegetation map beats the model — re-measure and rewrite it '
    + 'if that is no longer the case');
  a(SCALE_SKILL.rModelNeighbourhood > SCALE_SKILL.rModelBlock,
    'the scale sweep found skill RISES with coarsening — if that inverts, re-run '
    + 'scripts/measure-scale-skill.py before touching the note');
  a(SCALE_SKILL.gapAtCoarsest < 0.05 && SCALE_SKILL.gapAtBlock < 0.05,
    'the physics-minus-vegetation gap closing would be a real result and would '
    + 'change what the map may claim — re-measure, do not edit this by hand');
  /* Since 2026-10-05 the map draws about the satellite's contrast (0.97x). The note
     must say which side of 1 it sits, because that is what a reader can SEE. */
  a(SPATIAL.amplitudeRatio < 1.0 ? SPATIAL.note.includes('understated') : SPATIAL.note.includes('wider than the satellite'),
    'the note must state which way the amplitude errs — re-run '
    + 'scripts/measure-shipped-amplitude.py rather than editing the number');
  a(SPATIAL.note.includes('neighbourhood'),
    'the note must carry the MIDDLE tier: block-scale detail is illustrative but '
    + '~300-500 m contrast is indicative at r = 0.5. Dropping it leaves the reader '
    + 'knowing only where not to trust the map, which the measurement does not require');
  a(SPATIAL.note.includes('not') && SPATIAL.note.includes('illustrative'),
    'the spatial note must state plainly that within-ward detail is not measured');

  // HEIGHTS: here the WORDING is the deliverable, and the verdict is
  // `underpowered`, which is the easiest of all outcomes to launder — either by
  // quoting a number the verdict withheld, or by letting the disclosures lapse
  // because the guard that carried them was written as "unless validated".
  //
  // SO NONE OF THESE IS AN IMPLICATION ON A VERDICT THAT IS NO LONGER HELD.
  // The previous block had five guards of the form `verdict !== 'validated' ||
  // ...`; the moment the verdict moved, all five went vacuous together while the
  // note went on making the claims they protected. The disclosures below are
  // unconditional, and the two that MUST key on the verdict key on the verdict
  // the artefact actually reports, so they fire rather than fall silent.

  // `as const` narrows these to the literals 28 and 'underpowered', so a guard
  // written against any OTHER value is a ts(2367) "no overlap" compile error
  // rather than a check. That is backwards here: these guards exist precisely to
  // fire when the values change, so they must be written against the widened
  // types. Read through these two, never through HEIGHTS directly.
  const nHeights = HEIGHTS.nBuildings;
  const heightsVerdict = HEIGHTS.verdict;
  const fillVerdict = HEIGHTS.fill.verdict;

  // 1. n AND THE VERDICT ARE THE SAME FACT, in both directions. `underpowered`
  //    means exactly "under the bar", so either half moving without the other is
  //    a mistranscription of the artefact.
  a((nHeights < HEIGHTS.minBuildings) === (heightsVerdict === 'underpowered'),
    `n = ${HEIGHTS.nBuildings} against a bar of ${HEIGHTS.minBuildings} does not agree `
    + `with the verdict "${HEIGHTS.verdict}" — re-run scripts/measure-height-accuracy.py `
    + 'and mirror what it wrote; never adjust one of the two by hand');
  // 2. BELOW THE BAR, NO STATISTIC MAY EXIST AT ALL — not in a field, not
  //    "for reference". Spec §5.3 admits none, and a number sitting beside
  //    `underpowered` gets quoted with the verdict dropped. Written over the
  //    object's own keys so that re-adding `medianBiasM` or `p65Ci95M` trips it
  //    without anyone having to remember to extend this list.
  const heightStatKeys = Object.keys(HEIGHTS).filter(
    (k) => /bias|ci95|perm[_]?p|ks[_]?d|pvalue|p_value/i.test(k));
  a(heightsVerdict !== 'underpowered' || heightStatKeys.length === 0,
    `the heights cohort is underpowered but HEIGHTS still carries `
    + `${heightStatKeys.join(', ')} — spec §5.3 publishes no bias, interval, effect size `
    + 'or p-value below the pre-registered bar');
  // 3. ... and prose may not reinstate what the fields withhold. This is the
  //    likelier failure: nobody re-adds `medianBiasM`, they write "+1.3 m" into
  //    the sentence. The relief-surface offset is deliberately NOT caught — it is a
  //    measurement of a DSM, not a statistic of this cohort — and guard 8 pins it.
  a(heightsVerdict !== 'underpowered'
    || !/\bbias(ed)?\b|\bCIs?\b|confidence interval|\b9[05] ?%|excludes zero|understate|\bp65\b|percentile|significan/i
      .test(HEIGHTS.note),
    'the heights cohort is underpowered, so the note may not quote a difference, an '
    + 'interval, a percentile or a significance claim — the verdict withheld them and '
    + 'prose must not put them back');
  // 4. the verdict must be NAMED to the reader, not merely encoded in a field
  a(heightsVerdict !== 'underpowered' || HEIGHTS.note.includes('underpowered'),
    'the note must say the word "underpowered": a reader who is not told the outcome '
    + 'will read a page of caveats as a soft yes');
  // 5. and it must say WHY n fell short. Without this the shortfall reads as bad
  //    luck — "not enough passes yet" — when it was a corrected defect in the
  //    ground reference, which is a different fact with a different remedy.
  a(heightsVerdict !== 'underpowered' || HEIGHTS.note.includes('ground reference'),
    'the note must say that the ground reference was the reason n fell short, not '
    + 'merely that it did — spec §5.1, CORRECTION 2026-08-07');
  a(!/\bvalidated\b/.test(HEIGHTS.note) || heightsVerdict === 'validated',
    'the note claims the heights are validated but the recorded verdict is not — '
    + 'rewrite the note to the verdict the artefact actually reports');

  // 6-9. THE DISCLOSURES, UNCONDITIONAL. Each is true of this instrument at
  // every n and every verdict, so none of them may hang off one.
  a(HEIGHTS.note.includes('in distribution'),
    'the heights claim must be scoped to the DISTRIBUTION. Without those words the '
    + 'sentence claims the buildings themselves were checked');
  a(HEIGHTS.note.includes('not individual buildings'),
    'the heights note must disclaim per-building accuracy — ATL03 geolocation forbids '
    + 'attribution, so no sample size ever earns that claim');
  a(HEIGHTS.note.includes('transect'),
    'the heights note must name the transect sampling frame: this is not a survey of '
    + 'the ward, only of buildings a satellite ground track happened to cross');
  a(HEIGHTS.note.includes('erosion'),
    'the note must state the 5 m erosion — it is what restricts the sample to the '
    + `largest ${HEIGHTS.survivorPctRange[0]}-${HEIGHTS.survivorPctRange[1]} % of each `
    + 'ward, and a reader who does not know it will generalise to small buildings');
  // the SECOND selection, which the old block never disclosed: 26 of the 59
  // crossed buildings were removed by the photon bar, not by the erosion
  a(HEIGHTS.note.includes(`${HEIGHTS.minRoofPhotons} roof photons`),
    `${HEIGHTS.buildingsTooFewRoofPhotons} of ${HEIGHTS.buildingsCrossed} crossed `
    + 'buildings were removed by the roof-photon bar, so it selects the sample as surely '
    + 'as the erosion does and the note must state it too');
  // 10. the one-ward concentration, unchanged
  a(HEIGHTS.topWardBuildings * 2 <= nHeights || HEIGHTS.note.includes('one ward'),
    `${HEIGHTS.topWardBuildings} of ${HEIGHTS.nBuildings} buildings sit in a single ward `
    + '— the note must say so rather than let three ward names imply three samples');
  // 11. "exactly" was true of n = 30 and is a lie at any other n
  a(nHeights === HEIGHTS.minBuildings || !HEIGHTS.note.includes('exactly'),
    `n is now ${HEIGHTS.nBuildings} against a bar of ${HEIGHTS.minBuildings}, so the `
    + 'note may no longer say the bar was hit "exactly"');
  // 12. THE RELIEF-SURFACE OFFSET. It survives the correction and is the one number the
  //     note may still quote, so it must be the artefact's — a stale figure here
  //     would be the single easiest thing to leave behind in a rewrite.
  const dsmQuoted = HEIGHTS.note.match(/about ([\d.]+) m above laser ground/);
  a(!!dsmQuoted
    && Math.abs(Number(dsmQuoted[1]) - HEIGHTS.demMinusLaserGroundM) < 0.05,
    `the note must quote the measured DEM-minus-laser offset (${HEIGHTS.demMinusLaserGroundM} m) `
    + 'as "about X m above laser ground" — it is the only figure an underpowered '
    + 'verdict still permits, so it has to be the right one');
  a(HEIGHTS.fill.n >= HEIGHTS.fill.minN || fillVerdict === 'underpowered',
    'the 2.5 m fill cohort is under its own bar and must publish as underpowered');
  // Narrow to the CLAIM, not the word. A bare /fill/i trips on "landfill" and
  // "infill", and — worse — it forbade the honest disclosure that fill-height
  // buildings were excluded, which is a disclosure, not a result.
  a(fillVerdict !== 'underpowered'
    || !/2\.5 m fill|fill value (is|of|checks)/i.test(HEIGHTS.note),
    'the fill cohort is underpowered, so the note may make no claim about the 2.5 m '
    + 'fill value — an underpowered cohort has no result to quote');
  a(!/\b(all|every|each) buildings?\b/i.test(HEIGHTS.note),
    'spec §5.4: the published wording is "along satellite transects", never "all '
    + 'buildings" — the transects see only the largest 7-28 % of a ward');
  a(!/\b(no|not) significant\b|indistinguishable|statistically identical/i.test(HEIGHTS.note),
    'no omnibus test entered the verdict rule at any n, so the note must never claim '
    + 'one cleared the heights');
  a(!/heights are (right|correct|accurate)|confirms our heights|building heights are confirmed/i
    .test(HEIGHTS.note),
    'no wording may promote a distributional match to per-building correctness');

  // 13-15. THE LITERATURE CLAUSES (2026-08-07, spec §9). Two sentences entered
  // the note from the literature search and each is guarded, because the note is
  // edited far more often than it is re-derived and an unguarded caveat is a
  // caveat with a half-life.

  // 13. THE ~11 m FOOTPRINT SPOT — unconditional, like the other disclosures: it
  //     is a property of the instrument at every n and every verdict. It is NOT
  //     the geolocation clause beside it and must not be allowed to collapse into
  //     it. Geolocation is where the photon is (3.5 ± 2.1 m, Magruder 2021,
  //     doi:10.1029/2020EA001414) and the 5 m erosion answers it; the spot is how
  //     much ground the photon integrates (10.9 ± 1.2 m, same paper) and NOTHING
  //     in this pipeline answers it — Wang 2024 (doi:10.1109/TGRS.2024.3383600)
  //     measures ≈6 m of boundary blur, removable only by deconvolution we do not
  //     do. Drop this clause and the note reads as though the erosion had covered
  //     the whole geometry problem.
  a(/~?11 m (spot|footprint)/.test(HEIGHTS.note),
    'the note must disclose the ~11 m footprint spot: the 5 m erosion answers ATL03 '
    + 'GEOLOCATION error, not the ~10.9 m ground spot each photon integrates, and a spot '
    + 'straddling a roof edge blends roof and street however well it is geolocated '
    + '(spec §9.1) — the erosion clause alone implies a coverage this method lacks');
  a(!/~?11 m (spot|footprint)/.test(HEIGHTS.note)
    || /blends?|mix(es|ed)?|straddl|blur/.test(HEIGHTS.note),
    'the footprint clause must say what the spot DOES — blend roof and street — or it '
    + 'reads as one more number rather than the limit on the claim that it is (spec §9.1)');

  // 14. THE FIELD CONTEXT FOR n. Keyed on the verdict, because it only has a job
  //     while the cohort is under the bar: 28 is near the MEDIAN of the
  //     hand-checked ICESat-2 literature (n ≈ 10-82; spec §9.5), so a reader told
  //     only "underpowered" concludes the sweep failed badly, which is false.
  a(heightsVerdict !== 'underpowered'
    || (/ordinary for this field/.test(HEIGHTS.note) && /10-80/.test(HEIGHTS.note)),
    'the note must put n in its field context — published hand-checked ICESat-2 '
    + 'building-height cohorts run 10-80 buildings (spec §9.5) — or "underpowered" reads '
    + 'as a failed sweep rather than as a bar we set high on purpose');
  // 15. ... and that context must never become the excuse. The bar is the one
  //     thing §9.5 forbids the literature to touch: it was fixed before the data
  //     existed, and a bar that moves once it binds is not a bar. So the note may
  //     state that the bar HOLDS, never that it should give.
  a(!/\b(bar|minimum|threshold)\b[^.]{0,40}\b(lower|lowered|lowering|relax|relaxed|reduce|reduced|too (high|strict))\b/i
    .test(HEIGHTS.note),
    'the note argues for moving the pre-registered bar. The field context in spec §9.5 is '
    + 'context for the READING, never a reason to lower a bar that was fixed before the '
    + 'data existed — that is the outcome-driven tuning the pre-registration prevents');
});

test('intervention model holds, including the night-ET humidity continuity', () => {
  const a = (ok, msg) => assert.ok(ok, `heat-map-model: ${msg}`);
  /* Kolkata's admitted pair, named rather than assumed: the park centres below
     ([48,48], [140,140]) and the 7.29 m `cellM` in `sp` are 1400 m / 192 cells
     facts, so this test states which ward size it is imitating. */
  const N2 = requireGrid(1400).n ** 2;
  const mk = () => ({ albedo: new Float32Array(N2), veg: new Float32Array(N2), built: new Float32Array(N2), water: new Float32Array(N2) });
  // realistic morphology: alternating building / bare-street columns (streets
  // start low-veg like real roads, so trees have somewhere to green)
  const base = mk(); const streets = [];
  for (let i = 0; i < N2; i++) { const built = (i % 2 === 0) ? 1 : 0; base.built[i] = built; base.albedo[i] = built ? 0.2 : 0.32; base.veg[i] = built ? 0 : 0.05; if (!built) streets.push(i); }
  const sp = { corridorSorted: Int32Array.from(streets), corridorKm: 40, parkCenters: [[48, 48], [140, 140]], roofM2: 5e5, facadeM2: 8e5, cellArea: 53.1, cellM: 7.29 };

  /* A TEST FIXTURE, not the constants coming back. The four scope constants left
     this module (see the note near the top) and the shipped values now live in the
     scope directory's `registry.ts`; these are inputs to a self-check, written here
     rather than imported because a physics module that had to reach for an identity
     module to check itself would have the layering backwards.

     They match Kolkata's because the physical bars asserted below — a built core
     equilibrating at 40–50 °C, cool roofs cooling the mean by 0.2 K — were measured
     against that climatology. Substitute Gulf air and the bars would need re-deriving
     rather than re-labelling. What matters for the migration is not these numbers but
     that the physics READS them, which the first block of assertions proves. */
  const climate = {
    pathDelta: { '2025': 0, ssp245: 1.25, ssp585: 4.1 },
    /* Flat by month and hour, so the physical bars below see the 32 °C they were
       derived against whatever clock a case carries. */
    airNormals: { station: 'fixture', period: 'fixture', source: 'fixture', measured: false,
      maxC: Array(12).fill(32), minC: Array(12).fill(32) },
    parkRadiusM: 50,
    rampHotFloorC: null,
    /* `XTS` IS ISO 4217'S RESERVED TEST CODE, and it is here rather than the real
       code for the same reason the note above gives about the numbers: this is a
       fixture, and the self-check never formats it. Naming a real currency would
       put a country's money inside the physics module — which is precisely what
       the money tripwire in tests/unit/obos-scope.test.mjs now refuses, and it
       would have to be waved through as an exception to keep passing. An exception
       is how a tripwire stops meaning anything. */
    costs: { currency: 'XTS', roofM2: 150, tree: 1500, park: 15_000_000, facadeM2: 9500 },
  };
  const CLOCK = { month: 4, hour: 13 };
  const p = currentParams({ live: null, phase: 'peak', path: '2025', climate, iv: { trees: 0, roof: 0, parks: 0, facades: 0 }, clock: CLOCK });

  /* ── the scope constants are READ, never remembered ───────────────────────
     The migration's whole risk is a constant that appears to move and does not —
     a parameter added, threaded, and then shadowed by a leftover literal. These
     three assertions make that impossible to ship: the answers must FOLLOW the
     scope object, and a scope naming a pathway that does not exist must be refused
     rather than quietly warmed by zero. */
  const zeroIv = { trees: 0, roof: 0, parks: 0, facades: 0 };
  const gulf = { pathDelta: {}, parkRadiusM: 50, costs: null, rampHotFloorC: null,
    airNormals: { station: 'fixture', period: 'fixture', source: 'fixture', measured: false,
      maxC: Array(12).fill(40), minC: Array(12).fill(40) } };
  const noFeed = (c) =>
    currentParams({ live: null, phase: 'peak', path: '2025', climate: c, iv: zeroIv, clock: CLOCK }).tAir;
  a(noFeed(climate) === 32 && noFeed(gulf) === 40,
    `the fallback air temperature must come from the scope (got ${noFeed(climate)}, ${noFeed(gulf)})`);
  /* An empty table is a DECLARED absence: no adopted projection, so no warming,
     whatever the control says. It must not throw — Dubai has to be reachable. */
  a(currentParams({ live: null, phase: 'peak', path: 'ssp585', climate: gulf, iv: zeroIv, clock: CLOCK }).tAir === 40,
    'a scope with no pathway must contribute zero warming, not throw');
  let refused = false;
  try { currentParams({ live: null, phase: 'peak', path: 'ssp858', climate, iv: zeroIv, clock: CLOCK }); }
  catch { refused = true; }
  a(refused, 'an unknown pathway against a POPULATED table must throw, not warm by zero');

  /* ── heatwave: a FORCING OVERRIDE, and only that ─────────────────────────
     The risk this pins down is scope creep in a substitution. The override must
     move air temperature (and the humidity that travels with it) and leave every
     other term of the forcing exactly where the plain peak scenario put it. */
  const iv0 = { trees: 0, roof: 0, parks: 0, facades: 0 };
  const live = { tAir: 30, rh: 96, wind: 3, cloud: 20, feels: 40 };
  const P99 = 38.4;
  const plain = currentParams({ live, phase: 'peak', path: '2025', climate, iv: iv0, clock: CLOCK });
  const heat = currentParams({ live, phase: 'peak', path: '2025', climate, iv: iv0, heatTairC: P99, clock: CLOCK });
  a(Math.abs(heat.tAir - P99) < 1e-9, `heatwave tAir ${heat.tAir}, expected ${P99}`);
  a(heat.sun === plain.sun && heat.wind === plain.wind && heat.Q === plain.Q,
    'heatwave changed sun, wind or Q — it may only change the air');
  a(heat.store === plain.store, 'heatwave changed the storage term');
  // hotter air holds more, so the same water is a LOWER relative humidity, and the
  // drier air evaporates harder — L must rise, never fall.
  a(heat.L > plain.L, 'heatwave should dry the air and raise the latent term');
  // the pathway composes on top rather than being replaced by the override
  const hot585 = currentParams({ live, phase: 'peak', path: 'ssp585', climate, iv: iv0, heatTairC: P99, clock: CLOCK });
  a(Math.abs(hot585.tAir - (P99 + climate.pathDelta.ssp585)) < 1e-9,
    `heatwave + ssp585 = ${hot585.tAir}, expected ${P99 + climate.pathDelta.ssp585} — the pathway was swallowed`);
  // absent, it must be exactly the old behaviour
  a(currentParams({ live, phase: 'peak', path: '2025', climate, iv: iv0, heatTairC: null, clock: CLOCK }).tAir === plain.tAir,
    'a null override changed the forcing');

  const base0 = eqMean(base, p);
  const roofed = eqMean(applyInterventions(base, { trees: 0, roof: 100, parks: 0, facades: 0 }, sp, climate.parkRadiusM), p);
  const treed = eqMean(applyInterventions(base, { trees: 50, roof: 0, parks: 0, facades: 0 }, sp, climate.parkRadiusM), p);
  a(roofed < base0 - 0.2, `cool roofs cool the mean (${base0.toFixed(1)}→${roofed.toFixed(1)})`);
  a(treed < base0 - 0.05, `trees cool the mean (${base0.toFixed(1)}→${treed.toFixed(1)})`);

  // a fully-built cell equilibrates hot (orange/red band) at default ambient
  const hotCell = eqCell(p, 0.2, 0, 1);
  a(hotCell > 40 && hotCell < 50, `built-core equilibrium plausible (got ${hotCell.toFixed(1)}°C)`);

  // costs monotonic + non-zero
  const costs = climate.costs;
  if (costs === null) throw new Error('heat-map-model: the self-check fixture must declare costs');
  const c1 = computeCost({ trees: 10, roof: 20, parks: 1, facades: 2 }, sp, costs);
  const c2 = computeCost({ trees: 20, roof: 40, parks: 2, facades: 4 }, sp, costs);
  a(c1 > 0 && c2 > c1, 'cost increases with intervention');
  /* Doubling one unit price must double that lever's share of the total, which no
     leftover module-level COST could do. */
  const dearRoofs = computeCost({ trees: 0, roof: 20, parks: 0, facades: 0 }, sp, { ...costs, roofM2: costs.roofM2 * 2 });
  a(Math.abs(dearRoofs - 2 * computeCost({ trees: 0, roof: 20, parks: 0, facades: 0 }, sp, costs)) < 1e-6,
    'the roof unit price must come from the `costs` argument');

  // score bounded, rises with cooling
  a(greenScore(0.3, 0, 0) >= 0 && greenScore(0.3, 2, 1e7) <= 100, 'score bounded 0–100');
  a(greenScore(0.4, 2, 5e7) > greenScore(0.4, 0.5, 5e7), 'score rewards cooling');

  // REGRESSION: the night ET taper must stay continuous in humidity. A hard
  // dewpoint cutoff put a 0.39 K step on park cells at RH ~86 %, right inside
  // the band Kolkata monsoon nights occupy, so the live feed jerked the map.
  const zero = { trees: 0, roof: 0, parks: 0, facades: 0 };
  let prev = NaN, worst = 0;
  for (let rh = 40; rh <= 99; rh += 0.5) {
    const np = currentParamsForReference({ tAir: 28, rh, wind: 3, cloud: 0, feels: 30 }, 'night', zero);
    const park = eqCell(np, 0.20, 0.75, 0.05);
    if (!Number.isNaN(prev)) worst = Math.max(worst, Math.abs(park - prev));
    prev = park;
  }
  a(worst < 0.1, `night ET must vary smoothly with humidity (worst step ${worst.toFixed(3)} K per 0.5 % RH)`);

  // ...and must still shut off entirely once the surface is condensing.
  //
  // THE CASE CHANGED WHEN THE STORAGE TERM LANDED, and the change is correct.
  // This used to test tAir 28 / rh 97. Under the old constants the surface was
  // dragged BELOW air by strong sky coupling, so it fell under the dewpoint and
  // ET shut off. It no longer does: the nocturnal storage release holds the
  // surface at 29.1 °C against a 27.5 °C dewpoint. That is not a regression —
  // 28 °C at 97 % RH is muggy monsoon air, and Kolkata's monsoon nights are not
  // dewy. Asserting condensation there was asserting something false that the
  // old constants happened to satisfy.
  //
  // Dew forms on a radiative-cooling winter night: cold, near-saturated, calm.
  // The taper still fires there, which is what this now checks. Verified across
  // the range: it shuts off at tAir <= 12 with rh >= 98, and tapers smoothly
  // above it rather than switching.
  const frost = currentParamsForReference({ tAir: 10, rh: 100, wind: 1, cloud: 0, feels: 10 }, 'night', zero);
  a(frost.L === 0, 'ET must reach zero once the surface is below the dewpoint');
  // and it must NOT shut off in warm humid air, where no dew forms
  const muggy = currentParamsForReference({ tAir: 28, rh: 97, wind: 3, cloud: 0, feels: 30 }, 'night', zero);
  a(muggy.L > 0, 'ET must keep running in warm humid air — a warm surface does not condense');
});
