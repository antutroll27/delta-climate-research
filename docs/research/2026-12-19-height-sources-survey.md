# Additional building-height sources: Hyderabad and Kolkata

19 December 2026 · Desk survey. No account was opened, no terms were accepted and nothing large was downloaded. The probes were small metadata or coverage requests. No repository data file was changed by this survey.

The survey asks which other sources could give a building height that is independent of the 2023 satellite model, what licence each carries, and whether the Indian geospatial rules touch it. It is a screening of sources, not of buildings. A "use" verdict below means "worth a closer look", not "approved for the product".

## Three classes, never blurred

- **Measured.** A sensor observed the roof or surface: lidar, stereo or an interferometric surface model.
- **Modelled.** A network or regression estimated height from imagery. Open Buildings 2.5D and UT-GLOBUS, both already in use, are in this class. UT-GLOBUS's licence is an unresolved conflict between two records (see Legal review). So are 3D-GloBFP and GlobalBuildingAtlas.
- **Declared.** A person or office stated it: OSM tags, RERA records, environmental-clearance letters, permits, developer pages.

A declared height can be wrong in either direction, and a permit is a ceiling, not an as-built height. A floor count is a count, not a height. Nothing below should be copied into a building's shipped height without a second source of a different class. See the [twelve-tower evidence table](2026-12-19-twelve-towers-evidence.md) for what that means in practice.

## Verdicts

Licence lines are short quotes from the source's own page or record. "Commercial free public map" asks whether a free map published by a company may use the source.

| Source | Class | Licence line | Commercial free public map | Verdict |
|---|---|---|---|---|
| OSM `building:levels` / `height` | Declared | "licensed under the Open Data Commons Open Database License (ODbL)" (OSM copyright page) | Yes, with attribution. Share-alike may apply to a published derived database | Use with caution |
| PARIVESH / SEIAA environmental clearances | Declared | none stated on the PDFs | Cite facts per document, no bulk copy | Use with caution |
| ICESat-2 ATL03 / ATL08 v007, newer granules | Measured | NASA open data | Yes | Use, subject to the open question below |
| GEDI L2A V003 | Measured (25 m footprint) | NASA / LP DAAC open data | Yes | Use with caution; a single shot is not a height |
| 3D-GloBFP (Zenodo 11397014) | Modelled, 2020 | "license: cc-by-4.0" (record metadata) | Yes, with attribution | Use with caution |
| Telangana RERA / West Bengal RERA project pages | Declared | none stated | Manual facts only; the portal is captcha-gated | Use with caution |
| Copernicus DEM GLO-30 | Measured (30 m interferometric surface, 2010–15) | "The use rights granted under this licence are free of charge to the User." | Yes; a notice is required | Weak: towers built since 2016 are absent |
| TUM GlobalBuildingAtlas (3 m) | Modelled | height maps "CC BY-NC 4.0" | **No**, non-commercial | Ask first |
| ISRO CartoDEM / CartoDSM (Bhuvan, NRSC, NSIL) | Measured | 30 m or coarser is a free download; finer is priced and cleared | 30 m only | Ask first |
| TS-bPASS / GHMC / HMDA / KMC permits, fire NOC | Declared | none | Not open; an RTI route exists | Ask first |
| Commissioned tri-stereo or drone lidar | Measured | by contract | By contract | Ask first |
| GHSL GHS-BUILT-H R2023A | Modelled | "licensed under the Creative Commons Attribution 4.0 International (CC BY 4.0) licence" | Yes | Rule out: 100 m cells |
| WSF 3D (DLR) | Modelled | "License: CC-BY-4.0" | Yes | Rule out: 90 m cells |
| Microsoft ML footprints, height field | Modelled | "licensed by Microsoft under the CDLA Permissive 2.0" | Yes | Rule out: coverage for India not established |
| Overture `height` / `num_floors` | Declared (inherited from OSM) | The Buildings theme is ODbL; some contributing sources (Google Open Buildings, Esri) are CC BY 4.0 | Yes | Rule out: 2 heights and 4 floor counts in 65,971 Hyderabad footprints |
| JAXA AW3D30 | Measured, 2006–11 | "available to use with no charge under the following conditions" | Credit (© JAXA) required; no notify-first clause appears in the reproduced terms, but the JAXA terms page could not be reached and this is from a mirror | Rule out: predates most towers |
| FABDEM | Modelled terrain | CC BY-NC-SA 4.0 | **No** | Rule out |
| TanDEM-X 30 m EDEM / 90 m | Measured | "free of charge, but only for noncommercial and scientific purposes" | **No** | Rule out |
| PGC EarthDEM | Measured | Maxar-derived non-polar EarthDEM is released only to US federal employees and contractors and federally funded researchers, after eligibility verification | **No** | Rule out |
| AAI NOCAS | Declared ceiling (above mean sea level) | login portal | Not cleared | Rule out: no search by site |
| data.gov.in / GODL-India | Varies | "…for all lawful commercial and non-commercial purposes" | Yes | Rule out: nothing relevant |
| Wikidata `P2048` / `P1101` | Declared | CC0 | Yes | Rule out: nothing in the squares |
| Open Buildings 2.5D successor | – | – | – | None found; Temporal still ends at 2023 |

## The five that matter most for the 665 priority buildings

Ranked by how many buildings could get evidence of a different class from the satellite model.

1. **OSM tags (declared).** Inside the study squares OSM is thin: about 0.94 % of mapped Hyderabad buildings have a levels tag and 0.08 % a height tag. The 665 priorities are richer than average. 96 of them match a tagged OSM object by point-in-footprint, 94 with `building:levels` and 19 with a `height`. Across the 18 tall buildings with a height tag the median OSM-minus-satellite difference is +20.75 m, but it mixes opposite signs and causes, and it is not a correction factor. The tag author and basis are unknown, and `building:levels` may include or exclude podium and parking storeys. **A tag is a lead that selects buildings for a second source. It is never a measurement.** ODbL is already carried via Overture. If derived heights are republished as a database, share-alike may apply and counsel should look first. Attribution on the map is enough for a rendered map.
2. **Environmental-clearance letters and RERA pages (declared).** Three sampled Telangana clearance PDFs gave floor counts and built-up area, not metres. A secondary guide says Telangana RERA registrations carry a height field. These are public downloads with no reuse licence, so cite a fact with the file number and do not copy the document. The RERA search is captcha-gated and has no stated terms, so it must not be automated. Floors from these letters pair with OSM levels as two declared votes, and still need a measurement.
3. **ICESat-2 ATL03 v007, newer granules (measured).** Granules exist to at least September 2026 over both cities, and nine (Hyderabad) and twelve (Kolkata) are dated after 1 July 2025. Whether any crosses a priority roof was not tested. Expect repeat looks at fixed tracks, which add confidence on buildings already sampled but few new buildings. It is the only source here that can observe a roof elevation directly.
4. **GEDI L2A V003 (measured).** V002 ends on 10 July 2025 (CMR collection end; last granule 9–10 July 2025) and V003 continues, so there is data after the existing set. A 25 m footprint corroborates only on a large isolated roof with several consistent shots.
5. **3D-GloBFP (modelled).** 2020 footprint heights from a learned model (stated RMSE 1.9–14.6 m across 33 subregions), CC BY 4.0. It uses Microsoft/VIDA footprints, so it needs an overlap join. Its date predates many towers, and it is another learned product, so it can settle some model-disagreement cases and is not independent proof.

Commissioned tri-stereo or drone lidar would beat every item above, but it is a purchase and, at under 3 m vertical error, falls under the Indian-entity rule below.

## Why the others are ruled out

- **GHSL GHS-BUILT-H and WSF 3D** are 100 m and 90 m cell averages. They say nothing about one building.
- **Microsoft ML footprints.** The README says heights are estimated by a neural network, and its changelog records height estimates for many countries beyond the US, Europe and Australia (for example Brazil, Turkey, Sudan, Ethiopia, Saudi Arabia, South Africa, Egypt, Iran, Argentina, Peru, Nigeria and Japan). Whether India has any heights was not established.
- **Overture height and floors.** Hyderabad has 2 published heights and 4 floor counts in 65,971 footprints.
- **GlobalBuildingAtlas** is non-commercial. A free public map from a company counts as commercial use, so it needs written permission from TUM or it is left. It should not be used internally to correct a published product either.
- **FABDEM** is non-commercial and removes buildings. **TanDEM-X 30 m** is non-commercial, and GLO-30 carries the same sensor under a usable licence.
- **AW3D30** imaged 2006–2011 and misses most of the towers.
- **EarthDEM** is restricted by the imagery licence to US federal and federally funded researchers.
- **NOCAS** reports status only for a typed NOC ID, and its figure is a permitted ceiling above mean sea level, not a built height.
- **GODL-India / data.gov.in.** The licence is usable but no per-building height dataset was found for either city.
- **Wikidata** has one clock tower and a hotel in Hyderabad and four heights in Kolkata, none in the study squares.

## Indian geospatial rules

The primary source is the Department of Science and Technology guideline F.No. SM/25/02/2020 (Part-I) of 15 February 2021 on acquiring and producing geospatial data and services, published on the Survey of India and DST geospatial portals.

- **Threshold.** The guideline sets an on-site threshold of one metre horizontally and three metres vertically.
- **Finer than the threshold.** Data finer than the threshold "can only be created and/or owned by Indian Entities and must be stored and processed in India".
- **Foreign companies** may only license such data from Indian entities for serving their customers in India, through interfaces that do not pass the data through the licensee. Re-use and resale are prohibited.
- **Coarser than the threshold.** Data up to the threshold may be uploaded to a cloud, and its export is unrestricted apart from the negative-list attributes.
- A secondary law-firm summary reports a DST memorandum of 28 November 2022 that adds a ban on foreign entities capturing finer data and requires a served copy to sit on an India-located cloud. The primary PDF could not be opened and the description rests on secondary summaries, which also report that the memorandum extends to group and sister organisations. It is **not** relied on.

What would cross the line: commissioned stereo or lidar surface models (vertical error under 3 m), a 2.5 m CartoDSM, sub-metre airborne or drone lidar. All of these need an Indian-entity holder and the data kept in India.

What would not: model-derived building heights with errors of several metres (3D-GloBFP, Open Buildings, UT-GLOBUS), 30 m elevation models, and declared floor counts or heights.

### Open question: mixed-axis products

ICESat-2 and GEDI have sub-metre vertical precision but horizontal geolocation uncertainty of metres, so they sit on both sides of the threshold: vertical finer, horizontal coarser. NASA publishes them openly for the whole world and the repository already uses ICESat-2. The guideline does not say how a mixed-axis product is treated. This is a question for counsel and is not settled here. Until counsel answers, the existing committed ICESat-2 files are kept as they are and no new laser acquisition is added.

## Legal review

Licensing and Indian geospatial questions were prepared for legal review (26 questions in three groups: Indian geospatial rules, dataset licences, product and liability). That document is held for counsel outside this repository. Until counsel answers, the compliance gate (`scripts/_heights_evidence.py`, `gate`) blocks the sources listed in `data/cities/hyderabad/heights/source-terms.json` with `legalReview: requested`.

**Unresolved licence conflict: UT-GLOBUS.** The Zenodo record states CC BY 4.0, while the UCAR/NCAR record is reported as CC BY-NC 4.0. No single licence is stated here. It is a question for counsel, because the dataset is used as a Kolkata cross-check.

## Not checked

- Whether any new ICESat-2 or GEDI V003 granule crosses a priority building. Only granules in broad boxes were counted.
- India tiles of 3D-GloBFP and GlobalBuildingAtlas, the GlobalBuildingAtlas error figure (taken from a summary of the paper), and 3D-GloBFP's overlap with our footprints.
- Whether Microsoft's ML footprints carry any height in India: the coverage file was not read, and the README changelog was read only for the list of countries.
- The live Telangana and West Bengal RERA pages. The height field is from a secondary guide. No West Bengal or Kolkata permit portal was inspected beyond its home page.
- Whether the 19 OSM height tags and 94 levels tags are right. The join used point-in-footprint for Hyderabad and a 20 m distance for 14 Kolkata rows, so a few matches may be neighbouring buildings.
- The FABDEM licence as a primary record: the University of Bristol record (doi 10.5523/bris.s5hqmjcdj8yo2ibzi9b4ew3sn) is the primary source, and the licence line above was read from a community catalogue restating it. The TanDEM-X 90 m terms have been checked (scientific use only, no commercial use). The 2022 DST memorandum was not read in the original. The JAXA AW3D30 terms page itself (mirror only).
- Vertical error of Copernicus GLO-30 for India.
- Overpass counts used all object types, so a building drawn as both a way and a relation may be counted twice. They come from a mirror after the main host stopped answering.
- No TS-bPASS or KMC permit data was inspected.
