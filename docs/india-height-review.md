# Building heights in Hyderabad and Kolkata

19 December 2026 · All 11 OBOS study squares. This audit covers the mapped footprints within each square. No inference to the full municipal boundary is warranted.

## Documented records and the 2023 baseline

**No baseline height changed.** Every height on the map, and every solar and heat product, is the 2023 analytical baseline (`hyd-2023.1`), byte-pinned by `npm run check:existing`. Nothing shipped changed in this review.

One record is held outside the baseline: the Amazon Development Center, Financial District footprint `8ff53e1e-674b-4e7b-a7a7-2cf27132a41e`. The baseline gives it 71.5 m, a satellite reading above the laser comparison range. A [September 2019 AFP report carried by NDTV](https://www.ndtv.com/india-news/49-elevators-zumba-classes-amazons-new-india-headquarters-matches-its-ambitions-2098978) describes an occupied "86-metre (282-feet) tall office building". The evidence, and its limits:

- It is a **reported whole-building height** from a news report, with no measured roof profile. The report states no range.
- The owner's page gives only floor counts (3 amenity and 12 office floors). Floor counts are recorded as observations and are never converted into a height.
- The satellite model's median over the footprint is 71.5 m, but its 98th percentile is 87.5 m, close to the reported figure. That fits a footprint that holds lower parts, which pull the median down. It is not read as a measurement of 86 m.
- The tower predates the satellite epoch, so this is not a construction-date mismatch.
- The Amazon page refuses automated clients, so the quotes were read in a [Wayback Machine snapshot of 22 April 2023](https://web.archive.org/web/20230422173135/https://www.ndtv.com/india-news/49-elevators-zumba-classes-amazons-new-india-headquarters-matches-its-ambitions-2098978).

The 86 m figure is kept as a documented record in the CURRENT inventory (see [Three inventories](#three-inventories-historical-current-planned)). It is shown only with `?heightReview=1`, as one extra line on the building card headed "Documented record" (the Amazon report is from 2019, older than the 2023 epoch, so the line does not say "newer"), and the card says that heat and solar use 71.5 m. A trial shading rerun with 86 m changed the per-roof loss of 238 of 3,832 roofs and moved the area's mean polygon loss from 6.43 % to 6.47 %. It was discarded. Whether to promote the record into a re-issued baseline is a separate decision and is not made here.

## Audit by study square

Fallback means the pipeline explicitly substituted 2.5 m. A rounded satellite reading of 2.5 m alone does not establish that. Large means a fallback footprint of at least 500 m². Tall means a satellite estimate above 40 m without a published height. UT matches require ≥50% footprint overlap. A difference above 5 m flags disagreement between estimates. It does not establish which is right. Laser counts include all eligible roof heights.

| Area | Buildings | Fallback | Large | Tall | UT matches | Δ >5 m | Split candidates | Laser |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| ameerpet-punjagutta | 11937 | 1056 | 14 | 7 | 7958 | 2272 | 0 | 22 |
| financial-district | 3832 | 1607 | 21 | 145 | 2730 | 673 | 2 | 31 |
| gachibowli-iiit | 3330 | 970 | 25 | 5 | 1925 | 510 | 0 | 9 |
| hitec-madhapur | 8289 | 2110 | 42 | 138 | 4862 | 1340 | 4 | 28 |
| hussain-sagar | 3533 | 606 | 12 | 11 | 2826 | 663 | 2 | 3 |
| jubilee-hills | 8422 | 1785 | 27 | 1 | 6789 | 1566 | 0 | 52 |
| kokapet-neopolis | 5778 | 2321 | 28 | 117 | 3909 | 674 | 0 | 23 |
| moosapet-erragadda | 20850 | 1645 | 15 | 43 | 15729 | 2947 | 0 | 3 |
| ballygunge | 7931 | 775 | 3 | 8 | 3727 | 1040 | 1 | 16 |
| baruipur | 4538 | 585 | 1 | 0 | 3756 | 190 | 0 | 2 |
| barrackpore | 4702 | 567 | 2 | 0 | 2391 | 597 | 0 | 1 |

## Review files

[Priority list](../data/research/india-height-review/priority.csv) · [Upper roof cores](../data/research/india-height-review/parts.geojson) · [Summary](../data/research/india-height-review/counts.json) · [Laser coverage](../data/research/india-height-review/laser.json)

- The local full inventory and interactive 3D comparison sit in a local `height-lab` directory outside the repository. Open `roof-review.html` locally, use the arrows to switch buildings and compare Current with Proposed split. All heights in the comparison are above local ground.
- The 665 priorities comprise 475 tall estimates and 190 large fallbacks. Coordinates are representative points within polygons. Each z column gives a conditional median in metres from Google Open Buildings at a 4 m analysis scale. Coverage is the fraction of sampled footprint area with building presence ≥0.5 and height >2.5 m. All large fallbacks had less than 50% support in 2023. Earlier years from the same model cannot establish current height. Do not infer demolition or construction from a single change.
- The segmentation pass examined valid footprints ≥500 m², removed a 3 m edge buffer, required at least 65% usable core support and 240 one-metre samples, and rejected estimates close to the raster ceiling. These samples are correlated. Effective image resolution is about 4 m. Upper cores must clear a 10 m elevation difference and spatial extent checks. Nine buildings yielded ten candidate cores. The lower/upper fields are estimated elevations in metres above ground. Their difference is the extra extrusion height. The outlines are conservative interior polygons, not surveyed edges. Compare them with dated stereo or municipal records before using them for solar shading or the default renderer.
- Attribution follows the parent data files. Sources include [Overture Maps](https://docs.overturemaps.org/guides/buildings/) and OpenStreetMap contributors (ODbL), [Google Open Buildings Temporal](https://sites.research.google/gr/open-buildings/temporal) 2023 and prior epochs, UT-GLOBUS (licence unresolved: Zenodo states CC BY 4.0, a UCAR/NCAR record is reported as CC BY-NC 4.0; see the source survey) and NASA ICESat-2 ATL03 v007. Treat derived geometry as research data and preserve upstream licensing and attribution.

## Independent comparison

Hyderabad uses both research waves with a 200 m cap on ground interpolation. Exact ID matching retained 171 of 173 rows. Two Hussain Sagar records were excluded. Only Jubilee Hills reached 30 matched buildings with laser heights up to 40 m. Its median absolute difference was 2.67 m, with 75% within 5 m across 52 buildings. This is a comparison on sampled tracks, not independent out-of-sample proof of improvement. The original fit used laser evidence. December's CMR check found no newer acquisitions in the Hyderabad windows.

For Kolkata, the older 28-building report used earlier geometry. Five of 12 Ballygunge passes failed the 0.05 m drift check against the current scene, leaving only 10 eligible roofs across the three areas. Re-reading all 12 original Ballygunge granules through the existing ranged reader and decision function retained 11. The 22 July 2020 pass had 59 confident photons against a minimum of 100. Three additional CMR candidates across Kolkata produced zero confident in-box photons. The new screening count is 19. This remains below 30, so there is no Kolkata verdict or individual height correction from laser measurements. The ranged reads are research-only. Existing committed subsets and the preregistered historical result remain intact.

## Reproduction on the research machine

Run from the OBOS worktree. The cached Kolkata GeoTIFFs were sampled with Earth Engine computePixels on 2,200 × 2,200 one-metre UTM 45N grids around each centre, height then presence. The 2023 Hyderabad TIFFs use UTM 44N. The history step needs the configured Earth Engine service account. Raw data, local extraction helpers and QA outputs are outside Git. Use a fresh output directory.

```sh
L=<local height-lab directory>
H=<local Hyderabad research directory>
python3 scripts/height-review.py --hyd <raw obheights directory> --kol "$L" --ut <UT-GLOBUS cache directory> --out "$L/recheck"
python3 scripts/height-history.py "$L/recheck"
python3 scripts/height-laser-review.py "$H" --fresh-ballygunge "$L/fresh"
python3 scripts/test-height-review.py
python3 scripts/_src_obheights.py
python3 scripts/export-city-obos.py --city hyderabad --check
node --import tsx --test tests/unit/hyderabad-*.test.mjs
```

Use the current committed footprints to interpret the candidate IDs. On a future release rerun the joins. Never carry indices across releases. The official Kolkata comparison needs a complete new extraction against the revised boundaries before replacing the public result.

## Follow-up on the 665 priorities

[Investigation ledger](../data/research/india-height-review/investigations.csv) covers 651 Hyderabad and 14 Kolkata footprints in the existing OBOS areas. Each row has a first check, not a replacement height. The screening order is:

- 190 fallback heights need a site check.
- 3 heights at or above 95 m need a sensor ceiling check.
- 185 have annual mean coverage below 0.5 in at least one year. Check imagery dates and occupancy.
- 160 have annual medians spanning more than 10 m. Check construction dates.
- 58 differ from the comparison estimate by more than 5 m.
- 69 remaining cases need as-built records.

### Independent observations

The [GEDI L2A v002](https://developers.google.com/earth-engine/datasets/catalog/LARSE_GEDI_GEDI02_A_002) search returned 2,726 quality-filtered shots around Hyderabad and 632 around Kolkata. These include areas outside the squares. We required quality_flag 1, degrade_flag 0 and sensitivity in [0,1]. The per-shot overlap table (66 footprint/shot pairs across the priority and roof-review sets, 60 distinct shots) is held outside the repository pending legal review of laser use. Only counts and fractions are committed: `gedi_intersections` and `max_gedi_overlap` in `investigations.csv`. Import shot_id as text to preserve all digits. Nominal 12.5 m radius disks intersect 51 Hyderabad and 3 Kolkata priority buildings. Only four disks fall wholly within a footprint. Overlap is the fraction of the disk inside the outline. It ignores geolocation uncertainty. RH98 describes a waveform percentile. Neither full overlap nor a high RH98 proves ground-to-roof height. Check observation date, roof identity, ground reference and construction status before use. No height changes from this screening.

### Segmented roofs

On a 3D map append `?roofReview=1` for HITEC Madhapur (4), Financial District (2), Hussain Sagar (2) or Ballygunge (1). The label indicates display estimates. Each of the ten cores picks its original building. The heat and solar inputs remain unchanged. The compiler checks footprint alignment, containment and core separation. The renderer rejects mismatched rows after refresh. The separate published registry in roof-parts.ts is empty until independent evidence documents both the geometry and the elevations. Record source, survey date, ground datum, lower roof and upper roof elevations before promotion. Revisit analytical treatment separately.

Run from the project root with the Earth Engine credentials used for compute-heights.py and the local research directory defined above.

```sh
python3 scripts/fetch-height-gedi.py "$L/gedi-full"
python3 scripts/height-investigations.py "$L/gedi-full" "$H" --held-out "$L/held-out"   # per-shot GEDI table: outside the repository
python3 scripts/build-roof-parts.py
node --import tsx --test tests/unit/india-roof-parts.test.mjs
```

## Three inventories (historical, current, planned)

Heights are held in three separate inventories so that newer evidence never rewrites the 2023 baseline.

- **Historical** is the 2023 baseline, `hyd-2023.1`: the existing `<area>-buildings.json` files and the public area files. It is not copied. It is pinned by hash, and its satellite epoch is 30 June 2023.
- **Current** is a curated list of buildings with a documented record that is better evidence than the baseline, in [`heights/current.json`](../data/cities/hyderabad/heights/current.json). An entry needs a measured or documented basis, a dated completion record and no unexplained disagreement. Today it holds one entry, the Amazon record above. Candidates that do not pass are never exported.
- **Planned** is a view generated from municipal records (permits, clearances, registrations) that give a permitted or proposed height. It is never typed by hand and never used as an as-built height. The registry, [`heights/municipal-records.json`](../data/cities/hyderabad/heights/municipal-records.json), is empty: no municipal record lands until counsel clears its source class.

The generated [inventory report](../data/research/height-review/inventory-report.json) summarises all three, with the confidence class counts for the baseline and the assessment of each current entry.

## Height confidence classes

Every height carries an evidence class, a source, the date the value was true, and an uncertainty with how it was obtained. For the baseline the class is a pure function of the rung, so no baseline number changes:

| Rung | Class | Stated uncertainty |
|---|---|---|
| Published (cited metres) | documented | none stated by the source |
| Floors (floor count × storey height) | counted | depends on storey heights; internal, never printed |
| Satellite model, within the laser comparison range | modelled | one pooled comparison, not per building |
| Satellite model, above that range | modelled, beyond range | no bound; reads low on some tall towers |
| Fallback | placeholder | none |

A **measured** class (a sensor saw the roof) exists for current entries only and is not used for any baseline row. The class shows on the building card only with `?heightReview=1`. The default card is unchanged.

Floor counts are observations. They are not compared numerically with metres and are never converted into a height. Forum figures, OSM tags, a single GEDI shot and the 2019 laser readings are leads, not heights.

## Independent-height comparison

[`scripts/height-calibration.py`](../scripts/height-calibration.py) takes a pinned manifest of inputs, joins independent heights to baseline footprints by position, and writes a deterministic [result](../data/research/height-review/calibration/result.json): the median difference, the median absolute difference, the share within 5 m and a distribution-free 90 % interval, per area and per height band. A cell with fewer than 30 buildings reports no statistics. The script reports and never writes a height. Its limits are fixed text in the result: the laser file carries no per-row observation date, a 2019 pass predates the 2023 model epoch, the comparison is on sampled tracks and not per building, and new laser acquisitions are blocked pending legal review.

### Comparison result

The comparison pairs 170 baseline buildings with an independent height; 4 more rows are excluded because their baseline height is not a modelled value. Pairs fall into three bands of the independent value, 0 to 40 m, above 40 up to 94 m and above 94 m, and each band is reported only when it holds at least 30 pairs. Two cells reach that: the 0 to 40 m band over all areas (152 pairs) and the same band in Jubilee Hills (50 pairs). Both are signed as baseline minus independent.

**The 0 to 40 m comparison is in-sample.** The ICESat-2 roof file behind it is built from the same comparison files whose digests the height rule records as its inputs (`input_sha256` in `data/cities/hyderabad/height-rule.json`, `producer` in `icesat2-roofs.json`), and that rule was fitted on laser labels up to 40 m (`fit_max_m`). The agreement in the table below is therefore not an independent test of the model. It says how the baseline sits against the laser sample that was used to choose the rule.

| Cell | Pairs | Median difference | Median absolute difference | Within 5 m | 90 % interval of the median difference |
|---|---|---|---|---|---|
| All areas, 0 to 40 m | 152 | -0.91 m | 2.74 m | 75 % | -1.50 to -0.30 m |
| Jubilee Hills, 0 to 40 m | 50 | -0.78 m | 2.67 m | 76 % | -2.49 to -0.11 m |

Every band above 40 m is not reported: the larger one holds 16 pairs over all areas (9 in Financial District, 5 in HITEC City and Madhapur, 2 in Kokapet and Neopolis) and the band above 94 m holds 2. The comparison therefore says nothing about the tall buildings that the saturation queue is about. The pair count of Jubilee Hills (50) differs from the 52 of the earlier paragraph because this pipeline pairs by position against the pinned baseline inventory, while that one matched identifiers; they are separate computations on different inputs.

To rerun, from the repository root: `python3 scripts/height-calibration.py --check` recomputes the result from the inputs pinned in `data/research/height-review/calibration/manifest.json` and fails if [result.json](../data/research/height-review/calibration/result.json) differs, and `--write` rewrites it (`--write-manifest` re-pins the inputs, in its own commit). `python3 scripts/height-saturation-queue.py --check` does the same for the queue; its `--extract` step needs the footprint statistics table that is held outside the repository. Both checks run in `npm run test:py`.

## Saturation review queue

[`scripts/height-saturation-queue.py`](../scripts/height-saturation-queue.py) lists baseline buildings that may read low because the satellite model compresses near its 99 m ceiling. It screens by upper-percentile and median readings, adds signals from the yearly history, and carries the twelve towers of the [evidence table](research/2026-12-19-twelve-towers-evidence.md) as seeded rows. The [queue](../data/research/height-review/saturation/queue.json) separates three causes: model saturation, construction-date mismatch and footprint aggregation. A row can only become "supported" with an independent observation that passes the compliance gate, and none does today. The queue holds 55 rows: 53 suspected, 2 dismissed and 0 supported. By study square the suspected rows are Financial District 24, HITEC City and Madhapur 13, Kokapet and Neopolis 11 and Moosapet and Erragadda 5; both dismissed rows are in Kokapet and Neopolis. Nothing in the queue changes a shipped height.

## Data terms and legal review

Each source has a record of its class, licence terms, restriction, Indian-threshold position and legal-review state in [`heights/source-terms.json`](../data/cities/hyderabad/heights/source-terms.json). A compliance gate in `scripts/_heights_evidence.py` refuses an observation from a non-commercial, no-redistribution or unknown source, from a source whose legal review is open (unless the committed file is byte-identical to one already shipped), from a declared source without a quote that states the value, and from the host lists the height pipeline already refuses. The sources and the open question about laser products are in the [source survey](research/2026-12-19-height-sources-survey.md). Licensing and Indian geospatial questions have been prepared for legal review and are held outside this repository.
