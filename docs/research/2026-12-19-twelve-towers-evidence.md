# Twelve suspected underestimated towers: evidence table

19 December 2026 · Hyderabad · Kokapet–Neopolis and Financial District.

**No height in this document is applied to any shipped building.** Every height on the OBOS map is still the 2023 baseline (`hyd-2023.1`). The findings have been reviewed; none of the twelve is promoted. This file records what the evidence is, where it came from and what it cannot show.

The twelve are the footprints in Hyderabad whose OpenStreetMap `height` tag is 95 m or more, against a shipped satellite median 10.5–30 m lower. Golf Edge A and B are 10.5 m below the tag; the other ten are 16–30 m below. The question was whether the shipped reading is too low, and if so why. Three different causes were kept apart:

- **Model saturation.** The 2023 satellite raster compresses the tallest towers near its ceiling.
- **Construction-date mismatch.** The tower was not finished when the satellite epoch (30 June 2023) was imaged.
- **Footprint aggregation.** The footprint holds a podium or low parts, which pull the median down.

A tower can have more than one cause. The table gives a primary cause and a confidence.

## How to read this document

- Heights are in metres above ground.
- "Shown" is the shipped 2023 satellite-model median for the footprint. "Upper" is the 98th percentile (p98) and the maximum of the 2023 raster inside the footprint, given as two ranges.
- Footprint areas are **Overture** areas throughout (the per-tower table gives them per footprint). The OSM outlines used in the working files are within 0.5 % of these (for example Golf Edge B 2,231 m² in OSM against 2,221 m², and bfd724ef 477 m² against 475 m²).
- The model's largest value anywhere in Hyderabad is 99.0 m. It is reached as a soft taper, not a clip.
- Three classes of evidence are kept apart, as in the [source survey](2026-12-19-height-sources-survey.md): **measured** (a sensor saw the roof), **modelled** (a network estimated it from imagery) and **declared** (a person or office stated it). A declared height can be wrong in either direction, and a permit is a ceiling, not an as-built height.
- Forum figures, OSM tags, floor counts, a single GEDI shot and the 2019 laser readings are **leads**. They select buildings for a second source. None is a height.

## Evidence table

Combines the local raster, yearly-history and laser analysis with a separate web search for identity, dates, OSM tag history and documents.

| Project (towers) | Overture ids | Shown | Upper p98 / max | OSM tag m / levels | Tag added, stated source | Independent floors | Independent metres | Complete by mid-2023 | Yearly model 2021→22→23 | Laser | Footprint | Primary cause (confidence) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Jayabheri The Peak (3) | bfd724ef, d07d3576, da43ca50 | 89 / 75 / 81 | p98 93–94, max 94–94.5 | 104.95 / 30 | 28 Dec 2023, "aerial imagery" | 29 per tower (developer page and brochure) | none | yes, on an undated developer page that gives a completion year of 2019 | noisy, non-monotone | ICESat-2 pass of 9 Feb 2019 over d07d3576 and da43ca50 (7–11 photons; returns held outside the repository); none on bfd724ef | one tower each; bfd724ef is 475 m², about half of its siblings (978 and 948 m²) | model saturation as a soft plateau near 94 m (medium for two, low for the third) |
| Jayabheri The Summit (3) | 21c2dd52, ed723f5c, edec4b5d | 78.5 / 82 / 83 | p98 90–91.5, max 90.5–92.5 | 105.07 / 31 | 28 Dec 2023, "aerial imagery" | none found | none | unknown: launch Nov 2020, developer handover Dec 2026; a forum table says topped out Sep 2021 (unreconciled) | 62–78 → 65–83 → 82–84 | none | one tower each, 983 m² | undetermined; construction-date mismatch is the live suspect (low) |
| Prestige Tranquil (4) | 10a9cab7, 162e5b1c, e3647669, fcdcf3d9 | 86 / 84 / 87 / 79.5 | p98 91–95.5, max 92–96 | 107.5 / 35 | 11 Apr 2024 per the OSM web data (Overture's last edit for fcdcf3d9 is 29 Oct 2025; the two disagree), no source | Ground + 34 (developer brochure; one tower's listing conflicts, 30 vs 34) | none | no dated source: an earlier note, not re-verified, cites a handover report of 31 Jan 2024; a registration mirror gives proposed completion 24 Sep 2026 (its other fields are unreliable) | – → 27–65 → 85–90 | none | one tower each | construction-date mismatch (medium) |
| Phoenix Golf Edge A and B (2) | 3a2550d3, c462e072 | 89.5 / 89.5 | p98 95.5–96.5, max 96–97.5 | 100 / 30 | 29 Dec 2023, no source | 30 (2011 launch news wire; consultant page says incomplete Jan 2014) | none | unknown | 92–95 → 82–91 → 92–93 | one GEDI shot overlaps B, 11 May 2021, 26 % overlap (value held outside the repository; a single shot is not a height) | A 1,327 m² and B 2,221 m²; raster low-rise share A 25 %, B 6 % | model saturation (low); B is the tower closest to the 99 m ceiling |

### What the evidence does and does not show

- **No tower has an independently documented height in metres**, as-built or permitted. 0 of 12.
- **The OSM height tags are not measurements.** They were added after the satellite epoch, cite no document, and match a forum table of figures said to come from environmental clearance letters (Summit 105.07, The Peak 104.95; Tranquil 107.15 vs the tag's 107.5; Golf Edge "100*", defined there as rounded up from 98–100). If so they are permitted heights. The forum is not an accepted source and no clearance letter was retrieved.
- **The Peak is the strongest case for a genuine underestimate.** Two of the three towers have ICESat-2 returns from 2019, before every model epoch, and an undated developer page gives a completion year of 2019. The returns are held outside the repository pending legal review of laser use, so this case cannot be reproduced from committed files, and they are not a per-building measurement. Limits: one pass, few photons, crane or mast returns not excluded, and the third tower has no return of its own.
- **Tranquil is a date problem, not a model problem.** The model's own readings climb through 2022–23.
- **Footprint aggregation is the primary cause for none of the twelve.**
- **The +20.75 m median is not a correction factor.** Among the 19 tagged footprints of the study set the difference between the tag and the 2023 raster median runs from −21 m to +49 m, with a median of 21.0 m. The earlier review's 18-building median of 20.75 m is reproduced only if the 'studio' footprint (+49 m) is left out; the earlier selection rule is not recorded in the working files. Either way the figure mixes opposite signs and causes.

Counts by primary cause: model saturation 5 (Golf Edge A and B, the three Peak towers), construction-date mismatch 4 (the four Tranquil towers), undetermined 3 (the three Summit towers), footprint aggregation 0. Every one of these is a judgement applied to the measured columns, with a confidence. "Low" means a second reviewer could reasonably choose otherwise.

## Per tower

Model readings are the raw 2023 raster over the footprint (median / p90 / p98 / max, metres). The yearly model is the review ledger's annual median with mean coverage in brackets. It is **not the same statistic** as the shipped median: the ledger reads 4 m pixels with presence ≥ 0.5, the shipped value reads 0.5 m pixels, so Golf Edge A reads 93.3 in one and 89.5 in the other. All twelve are one Overture footprint matched 1:1 to one OSM way (no `has_parts`).

| id | Project | Footprint m² | OSM way · tag m / levels · last edit | Model 2023 med / p90 / p98 / max | Yearly model 2021→22→23 (coverage) | Laser | Primary (secondary) · confidence |
|---|---|---:|---|---|---|---|---|
| 3a2550d3 | Golf Edge A | 1327 | w626328379 v2 · 100 / 30 · 2023-12-29 | 89.5 / 95.0 / 95.5 / 96.0 | 95 (0.71) → 91 (0.82) → 93 (0.72) | none | model saturation (footprint aggregation) · low |
| c462e072 | Golf Edge B | 2221 | w1235238469 v1 · 100 / 30 · 2026-03-09 | 89.5 / 95.5 / 96.5 / 97.5 | 92 (0.94) → 82 (0.84) → 92 (0.84) | GEDI 2021-05-11, 26 % overlap (value held outside the repository) | model saturation (tag doubtful) · low |
| 10a9cab7 | Tranquil | 1082 | w1271780185 v1 · 107.5 / 35 · 2024-04-11 | 86.0 / 94.0 / 94.5 / 95.5 | – (0.00) → 32 (0.30) → 90 (0.67) | none | construction-date mismatch (model saturation) · medium |
| 162e5b1c | Tranquil | 1300 | w1271780183 v1 · 107.5 / 35 · 2024-04-11 | 84.0 / 90.0 / 92.0 / 93.5 | – (0.00) → 49 (0.01) → 85 (0.57) | none | construction-date mismatch · medium |
| e3647669 | Tranquil | 1300 | w1271780182 v1 · 107.5 / 35 · 2024-04-11 | 87.0 / 94.0 / 95.5 / 96.0 | – (0.00) → 65 (0.64) → 89 (0.85) | none | construction-date mismatch (model saturation) · medium |
| fcdcf3d9 | Tranquil | 1082 | w1271780184 v1 · 107.5 / 35 · 2025-10-29 | 79.5 / 89.5 / 91.0 / 92.0 | – (0.00) → 27 (0.28) → 86 (0.43) | none | construction-date mismatch · medium |
| 21c2dd52 | Summit | 983 | w1234928444 v1 · 105.1 / 31 · 2023-12-28 | 78.5 / 88.5 / 90.0 / 90.5 | 69 (0.92) → 83 (0.78) → 82 (0.79) | none | undetermined (construction-date mismatch) · low |
| ed723f5c | Summit | 983 | w1234928446 v1 · 105.1 / 31 · 2023-12-28 | 82.0 / 90.0 / 91.0 / 92.0 | 62 (0.81) → 80 (0.74) → 83 (0.77) | none | undetermined (construction-date mismatch) · low |
| edec4b5d | Summit | 983 | w1234928445 v1 · 105.1 / 31 · 2023-12-28 | 83.0 / 90.5 / 91.5 / 92.5 | 78 (0.77) → 65 (0.87) → 84 (0.80) | none | undetermined (construction-date mismatch) · low |
| bfd724ef | The Peak | 475 | w1234909360 v1 · 105.0 / 30 · 2023-12-28 | 89.0 / 93.5 / 94.0 / 94.5 | 93 (0.91) → 79 (0.73) → 90 (0.87) | none | model saturation · low |
| d07d3576 | The Peak | 978 | w1234909359 v1 · 105.0 / 30 · 2023-12-28 | 75.0 / 92.0 / 93.0 / 94.0 | 94 (0.69) → 34 (0.35) → 84 (0.67) | ICESat-2 2019-02-09 (lead; value held outside the repository) | model saturation (footprint aggregation) · medium |
| da43ca50 | The Peak | 948 | w1136684554 v2 · 105.0 / 30 · 2023-12-28 | 81.0 / 92.5 / 93.5 / 94.0 | 85 (0.92) → 77 (0.65) → 81 (0.85) | ICESat-2 2019-02-09 (lead; value held outside the repository) | model saturation · medium |

For fcdcf3d9 the table's last-edit date (Overture) and the OSM web data's tag date (11 April 2024) disagree for the same way; neither is preferred here. The decimal tag values (104.95, 105.07) are shown rounded here. The OSM `height` tag is a declared value and is not used as a height anywhere in the baseline.

### Notes on single towers

- **Golf Edge A (3a2550d3).** The 2021 median of 95.4 already sits at the soft taper, and the three yearly readings plateau between 90.8 and 95.4, so the tower was complete before the epoch. The footprint histogram is bimodal (7 m and 91 m, 25 % low-rise), so it also holds a low part. The tag's 100 is about 30 × 3.33 (99.9), which looks computed.
- **Golf Edge B (c462e072).** Max 97.5 and p98 96.5 are 1.5 m and 2.5 m under the 99.0 ceiling, and 2021 coverage of 0.94 says the tower was complete. One GEDI shot overlaps the footprint (centre inside, 26 % overlap, 11 May 2021). Its values are held outside the repository pending legal review of laser use, and a single shot is not a height. Nothing local supports 100 m either: the raster's own maximum is 97.5.
- **Tranquil (four towers).** The model sees no tower in 2021, 31.6 m in 2022 (coverage 0.30) and 89.9 m in 2023 (coverage 0.67) on 10a9cab7. The OSM web data gives 11 April 2024 (changeset 149873993) as the creation of all four ways with their tags, but Overture records fcdcf3d9 as version 1 with a last edit of 29 October 2025. The two sources disagree for that way and the disagreement is not resolved here. The four identical-plan siblings read 79.5–87 m, which fits different construction progress and not a shared clip. For 10a9cab7 and e3647669, p98 sits in the soft taper (94.5, 95.5), so a saturation contribution cannot be excluded. fcdcf3d9 has the lowest coverage of the four and is the least finished at the epoch.
- **Summit (three towers).** 21c2dd52 rose from 68.8 to 82.7 and then plateaued at 81.9. ed723f5c rose 62.0 → 80.0 → 83.2 and edec4b5d reads 77.8 → 65.4 → 84.1, so only 21c2dd52 shows a plateau (82.7 → 81.9, p98 90.0 and max 90.5, 8.5 m under the ceiling). Across the three towers the max readings are 6.5–8.5 m and the p98 readings 7.5–9 m under the 99.0 ceiling. Either the tag overstates (31 × 3.39 m) or the model compresses well below its ceiling. Nothing local tells the two apart. edec4b5d's 2022 reading (65.4) is below its 2021 reading (77.8). A finished tower cannot shrink, so that year is model or imagery noise.
- **The Peak (three towers).** The three siblings read 94.0 / 93.0 / 93.5 at p98 (bfd724ef, d07d3576, da43ca50) and 94.5 / 94.0 / 94.0 at max, a similar plateau 4.5–6 m under the ceiling, which points at a shared limit. d07d3576 and da43ca50 share a 2019 ICESat-2 pass whose returns are held outside the repository pending legal review of laser use. That pass is a lead: it is one pass, a handful of photons (7 and 11 in one reading, 34 and 56 in a re-reading with a different ground line), cranes are not excluded, and it predates every model epoch. bfd724ef has no laser reading of its own and its footprint is 475 m², about half of its siblings' (978 and 948 m²), which is a footprint problem separate from height. d07d3576's median (75) is dragged down by a low part (bimodal, 19 % low-rise).

### The other seven

Seven further buildings were examined as a secondary group. They are not part of the twelve, and the evidence runs the other way for most. For Vaishnavi Cynosure (tag 30 m against a model of 41), One Golden Mile (tag 66 m against a model of 72) and the hospital complex (tag 30.5 m against a model of 51.5) the model is **above** the tag. Phoenix Centaurus and the hospital complex are footprint-aggregation cases. T1 and T2 are mid-construction at the epoch. A store tagged 50 m with a satellite reading of 2.5 m has an unreliable tag. This is why a single median offset between OSM and the model must not be applied as a correction.

## Bound on saturation across Hyderabad

The empirical ceiling of the 2023 raster is **99.0 m**, the largest pixel in a full scan of all three tiles (428 million positive pixels). It is not a hard clip: pixel counts fall smoothly over the last 3 m (96.0 m: 15,478 · 97.0: 8,052 · 98.0: 2,385 · 99.0: 140), with no spike at the maximum. The highest footprint p98 anywhere is 98.5 m.

Of 59,727 footprints with usable coverage (at least 20 % positive pixels, as the shipped rule has it), **13 have p98 ≥ 97 m and 22 have max ≥ 97 m**, and 35 and 49 at the 94 m level. Compression below 94 m is not counted.

| Area | Footprints | Accepted | Max pixel in footprints (m) | p98 ≥ 97 | max ≥ 97 | p98 ≥ 94 | max ≥ 94 | median ≥ 90 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| ameerpet-punjagutta | 11937 | 11489 | 74 | 0 | 0 | 0 | 0 | 0 |
| financial-district | 3832 | 2838 | 98 | 7 | 11 | 17 | 24 | 5 |
| gachibowli-iiit | 3330 | 2763 | 83 | 0 | 0 | 0 | 0 | 0 |
| hitec-madhapur | 8289 | 7207 | 99 | 6 | 8 | 11 | 13 | 7 |
| hussain-sagar | 3533 | 3267 | 81 | 0 | 0 | 0 | 0 | 0 |
| jubilee-hills | 8422 | 7644 | 75.5 | 0 | 0 | 0 | 0 | 0 |
| kokapet-neopolis | 5778 | 4395 | 97.5 | 0 | 2 | 5 | 8 | 0 |
| moosapet-erragadda | 20850 | 20124 | 97 | 0 | 1 | 2 | 4 | 3 |

Only Financial District, HITEC–Madhapur, Kokapet and Moosapet have any. This bounds how many buildings could be hard-saturated at about 13–22 footprints, and the soft zone (within 5 m of the ceiling) at 35–49. Both counts cover footprints with a model reading, so fallback rows are by construction not in them. A footprint already compressed below 94 m is not counted: the numbers bound hard saturation, not compression.

Eleven of the twelve have p98 of 90–95.5 and max of 90.5–96. Against the same statistic elsewhere in their own squares, their p98 is 0.5–6 m **below** the highest footprint p98 (96.0 m in Kokapet and Neopolis, 97.5 m in Financial District) and their max is 1.5–7 m **below** the largest pixel in any footprint there (97.5 m and 98.0 m). A hard clip at the ceiling therefore cannot be the whole story for them. Only Golf Edge B comes close to the ceiling (p98 2.5 m and max 1.5 m under it).

Laser against model at the tall end: the earlier review compared the model with ICESat-2 returns for 10 buildings with a reading of 60 m or more. Those per-building comparisons are held outside the repository pending legal review and are not summarised here. One pair of towers is not a comparison curve and not evidence of a uniform shortfall.

## Decision rules applied

These separate the three mechanisms. They are screening rules, not tests with error rates.

- **Model saturation.** Footprint p98 ≥ 94 m (inside the taper), **and** the tower already existed before the epoch (2021 coverage ≥ 0.5 with the 2021 median within about 10 % of 2023, or an earlier laser), **and** the annual medians plateau and do not rise. "Hard" if max ≥ 97 m, "soft" otherwise. Siblings of one design reading identically points to a shared limit. Siblings reading differently points elsewhere.
- **Construction-date mismatch.** 2021 or 2022 coverage near zero, or medians rising by 10 m or more between epochs and still rising to 2023, a laser pass before the epoch that sees a low structure, and an OSM way created after the epoch. Identical-plan siblings that read differently support it. A decline between epochs is noise and is not construction.
- **Footprint aggregation.** Several OSM sources or `has_parts` in the footprint, a tower core under 40 % of the footprint, a bimodal histogram or a low-rise share of 15 % or more, and a median far below p98 while p98 and max reach the tag. None of the twelve has several OSM sources. Several show a low part in the histogram, which pulls the median and not p98.
- **Tag doubtful.** Only when no local reading supports the tag. For the twelve, max is 2.5–15.5 m under the tag (p98 3.5–16.5 m), so the tag is not contradicted by a reading above it, and for the ten towers other than Golf Edge A and B the gap exceeds 10 m. The tags look computed and not measured: 100.0 ≈ 30 × 3.33, 104.95 ≈ 30 × 3.4983, 105.07 ≈ 31 × 3.389, 107.5 ≈ 35 × 3.071. Nothing local records who set them or how.

## Where the OSM numbers likely came from

These are hypotheses, labelled as such.

1. **The tags are late and unsourced.** Heights and levels were added on 28–29 December 2023 (Golf Edge, Summit, The Peak) and 11 April 2024 (Tranquil). The changesets carry the comments "mapped gated society" (Summit, The Peak) and "mapped areas around Financial District" (Golf Edge, Tranquil); the changeset source tag reads "aerial imagery" for Summit and The Peak and is absent for Golf Edge and Tranquil, and the imagery recorded is Esri World Imagery. No changeset names a document. All are after the mid-2023 epoch, so they say nothing about the 2023 roof level by themselves.
2. **The values match an environmental-clearance-derived public list, not floors × a constant.** A September 2021 forum table lists Summit at 31 floors / 105.07 m, The Peak at 30 floors / 104.95 m, Tranquil at 35 floors / 107.15 m (OSM has 107.5) and Golf Edge at 30 floors "100*", where the table's own legend reads the asterisk as a figure rounded up from 98–100 m. So OSM's 100 is probably a rounding, not a measurement.
3. **Implication.** The OSM heights are probably permitted heights, an upper bound set before construction, not as-built roofs (the clearance letters' definition of the top was not seen). A shown median 10.5–30 m below the tag is therefore not evidence of saturation by itself.

## Limitations

What could not be determined:

- **Who built these and when they topped out.** No local record gives completion dates for the Peak and Summit towers or for Golf Edge A and B. The Tranquil entry rests on a listing whose status is unconfirmed and which gives possession as September 2026. Construction-date calls rest on the model's own epochs, lasers and OSM creation dates. Read the "complete by mid-2023" column as "no dated source", not as "no".
- **Earlier epochs.** The model's 2016–2020 rasters and any raster other than 2023 are not cached. The yearly history is the ledger's 2021–2023 annual medians only. The annual product's own ceiling cannot be measured offline (its tower medians reach 95.35 m, above the highest median of a tower-sized footprint in the 0.5 m raster, which is 93.5 m in the working report; three small footprints read 95.5–96.0: 29827c44 (38.7 m², median 95.5) and 493b9dc8 (50.9 m², 96.0) in Financial District, and 3dc7ea88 (151.7 m², 95.5) in Moosapet).
- **GEDI.** There is usable overlap for only 2 of 19 examined buildings. A single shot is not a height, and every GEDI shot within 60 m of any of them dates from 11 May 2021.
- **ICESat-2.** The re-derived roof-photon set has a pass over only 5 of the 19 buildings (Phoenix Centaurus, T1, T2, d07d3576, da43ca50), and the earlier waves' cache has a reading for four of those five (T1 only in the re-derivation). Among the twelve, only d07d3576 and da43ca50 have an ICESat-2 return. Photon counts are small, and crane or mast photons cannot be excluded. Where the earlier waves and the re-reading disagree (T2: the two readings differ by more than 10 m) the ground line was not resolved.
- **OSM tag authorship.** Overture gives way version and last-edit time, not the changeset or tag-edit date. The tags may have been added at creation from developer material.
- **Documents.** No environmental-clearance letter, RERA project page (the portal is dynamic), HMDA or TGIIC permit, fire NOC, AAI height clearance, architect or structural-engineer document was retrieved for any of the four projects. No as-built source (lidar, survey, completion or occupancy letter, facade or lift supplier) was found. No floor-to-floor height is stated for these buildings.
- **Quotes.** Only the Golf Edge news-wire and consultant-page quotes and the "three towers of 29 floors" page quote are checked byte for byte against the raw response. PDF quotes are checked in text extraction only. Forum and mirror quotes are matches in tag-stripped text. Search-tool summaries were never taken as quotes.
- **Tooling.** The Overpass service was unreachable during the web pass, so project identity relied on the OSM map API and a geocoder. One developer site failed TLS and was not forced.
- **Construction dates** (start, topping-out, occupancy) are mostly unknown.
- **Tower counts.** The September 2021 forum table lists The Summit as five towers, where OSM has three in this set. The other two were not examined. The same table lists The Peak as three, Tranquil as four and Golf Edge as two, which match.
- **Which tower is which** inside Tranquil is not determined: no source names an individual tower. Identity within a project rests on the OSM land-use polygon the towers sit inside plus a floor and tower-count match.
- **Compatibility with the anchor gates.** None of the twelve has a published metre height, and the only floors-anchor candidate (The Peak, 29 floors) lacks a *dated* completion quote. Nothing here should be promoted, and a permitted height must never become an as-built anchor.

## Next evidence that would settle each group

- **The Peak.** The environmental clearance letter or TGIIC/HMDA permit (permitted metres), and any further ICESat-2 pass after 2019 over all three towers. The AAI clearance heights are a further lead for all four projects.
- **The Summit and Tranquil.** A dated completion or occupancy record. They then belong in the updated inventory, not in the 2023 baseline.
- **Golf Edge.** A completion date and a permit order, and a check whether Tower B's footprint includes a podium.

## Provenance

- **Raster.** Google Open Buildings 2.5D Temporal, epoch 2023-06-30, band 2 (building height), three 0.5 m tiles: `0PX-jEEaiBo`, `8qaURWYP6Fk`, `f00yNfQ-CZo`. CC BY 4.0. Per-tile maximum: 99.0 / 99.0 / 94.5 m.
- **Per-footprint statistics.** All 65,971 shipped Hyderabad footprints, written as a table whose SHA-256 is `d2a44e9d940e80f919b0ac8f2d3fe38014eda20bd5a012490ff931d9c0a6e2c9`. The table itself stays outside the repository.
- **Footprints and OSM identity.** Overture Maps release `2026-11-18.0` (OSM way id, version and last-edit time come from its `sources` field). OSM API retrieval: 19 December 2026. No mapper identity was recorded.
- **Yearly history.** The review ledger's 2021–2023 annual medians and mean coverage (Earth Engine, presence ≥ 0.5, height > 2.5 m, 4 m scale): [investigations.csv](../../data/research/india-height-review/investigations.csv).
- **Laser.** ICESat-2 ATL03 v007 subsets (the earlier review's cached granules, roof photons re-read with a two-sided local ground line) and GEDI L2A V002 shots. Both are public NASA data. The per-shot and per-tower laser values are held outside the repository pending legal review, and only counts and fractions are committed. Their use is subject to the open legal question in the [source survey](2026-12-19-height-sources-survey.md).
- **Web search, 19 December 2026.** Developer pages and brochures, a 2011 news wire, a project-management consultant's page, RERA-portal mirrors (leads only), and a September 2021 forum table (a lead only, recorded separately from evidence).
- **Sources ruled out or not used as evidence.** CTBUH and the Skyscraper Center; Wikipedia lists and their mirrors; the SkyscraperCity forum (lead only); property-listing aggregators; RERA mirrors (leads only, labelled); a developer page that serves no text without scripts.
- **Not in the repository.** The raw rasters, the per-footprint table, the per-tower working files, saved web pages and OSM responses stay outside the repository. This document carries the findings, with enough identifiers (Overture id, OSM way id, tile id, date) to redo each lookup.

## Related

- [Building heights in Hyderabad and Kolkata](../india-height-review.md): the audit, the review queue and the inventories.
- [Height sources survey](2026-12-19-height-sources-survey.md): which other sources exist, their licences and what they would cross.
