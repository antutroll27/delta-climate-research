# Hyderabad rooftop-solar screen: Amendment 1 (polygons that are not roofs)

Date: 2026-12-16. Amends `2026-12-15-hyderabad-solar-prereg.md`, which is not edited. Committed before any yield number is regenerated under it.

## What happened, stated plainly

This rule was decided AFTER results were seen. The shading and yield records for Gachibowli-IIIT, Moosapet-Erragadda and Jubilee Hills were already written, and the polygon step had run for all eight areas, when an independent review of the largest and highest-ranked footprints found three polygons that are not roofed buildings. The review is what prompted the rule; the totals of two of the three affected areas had already been seen. The reader should weigh the rule with that in mind.

## The rule

A polygon is excluded from the yield only when its own source record, or the OpenStreetMap feature it sits on, says it is not a roofed building. Nothing else is excluded: not a polygon that merely looks odd, has an unknown height, or overlaps another.

## The three exclusions

| Area | idx | Footprint m2 | Why |
|---|---|---|---|
| jubilee-hills | 2708 | 32066.8 | OSM way 250951951, the Jubilee Hills Club grounds: club=yes, landuse=club, wrongly also building=yes. It contains a swimming pool, tennis courts, a lawn and separately mapped buildings. Tags confirmed directly. |
| gachibowli-iiit | 2038 | 6441.0 | A machine-drawn footprint (Google, confidence 0.889) lying on an OSM leisure=pitch, sport=field_hockey; artificial turf read as a roof. No height in the source. |
| hussain-sagar | 1694 | 2186.4 | A machine-drawn footprint (Google, confidence 0.897) lying on an OSM leisure=swimming_pool in a water park. No height in the source. |

Evidence: `/Volumes/OBOSLab/scratch/hyd-false-roofs/flagged.csv` (review output, kept outside the repository). The list the yield step reads is `data/cities/hyderabad/solar-not-roofs.json`; it carries each footprint area, and the step refuses to run if a polygon's area no longer matches, so a rebuilt building file cannot silently exclude the wrong roof.

## Effect on the figures

Before exclusion the three polygons stood for 897.9 kWp in Jubilee Hills (1.95 % of its 46.0 MWp), 180.3 kWp in Gachibowli-IIIT (0.82 % of 22.1 MWp) and about 61 kWp in Hussain Sagar. Each exclusion removes that roof's capacity and generation from the area's totals, means, shares and strata. The per-roof arrays keep one entry per building: an excluded roof has kWp and kWh of 0, its shading values stay as measured, and the browser file lists its index under `not_roof`. The new totals are written into the regenerated records.

## What does not change

- Shading is not re-run. The shading gates (raster against polygon, loss rising as the sun falls) are evaluated on all polygons as registered. The yield record also reports the cross-check with the excluded roofs left out, so any difference is visible.
- Nothing in the prereg moves: not a gate, tolerance, constant, grid or prediction.
- Kolkata's files are unchanged.

## Known limitations, recorded and not excluded

These stay in the figures. Each is written into the area's `known_limitations`.

- Uncertain polygons: HITEC-Madhapur 7220 (a sunken or plaza structure tagged building=retail, layer -1) and 7851 (unnamed multipolygon in a college compound); Gachibowli-IIIT 1066 (stadium ring, mostly open terracing), 626 and 1046 (unnamed building=yes, no height); Moosapet-Erragadda 14694 (unnamed multipolygon, no context, no height).
- Footprints of buildings under construction in the 2023 height source (so shown at the fill height): Financial District 1092; Kokapet-Neopolis 5471, 1175 and 4369.
- Overlapping polygons that double-count one roof: at most about 0.4 % of an area's capacity.
- Per area, the capacity-weighted shading loss is recorded beside the per-roof average, because the two differ where large roofs are shaded differently from small ones. Calibration record only.

## Addition, 2026-12-16 (later the same day; nothing above is changed)

Known limitation, kept in the figures and not excluded: Financial District 449 is a footprint of a building under construction (OSM way 1349501285, building=construction, version 1 of 2025-01-08; 7,643 m2 against our 7,642 m2, same centre). It holds 214 kWp, 0.77 % of the area, and loses 61.9 % under the standard tree mask against 2.4 % under the strict one, because the canopy map predates the building work. No total changes.
