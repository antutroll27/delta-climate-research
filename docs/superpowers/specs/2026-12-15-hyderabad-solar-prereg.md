# Hyderabad rooftop-solar screen: design and pre-registration

Date: 2026-12-15. Founder go-ahead in chat the same day. Committed before any Hyderabad yield or shading number was computed.

**Seen before this was written:** NASA POWER annual GHI/DNI/DHI for 2020-2024 at 17.43 N 78.41 E, and the Global Solar Atlas (GSA) long-term values below. **Not seen:** any Hyderabad specific yield, shading loss, capacity or generation.

## Scope

All eight live areas: jubilee-hills, hitec-madhapur, gachibowli-iiit, moosapet-erragadda, ameerpet-punjagutta, hussain-sagar, kokapet-neopolis, financial-district.

The method is the shipped Kolkata chain, unchanged: `measure-pv-shading.py` (polygon sweep), `measure-pv-tree-shading.py` (0.5 m raster march, A1 mask, A2 8-connectivity, A4 grid), `build-pv-yield.py`. It stays governed by the 2026-08-21 and 2026-09-05 specs. Every constant not listed here keeps its value, including the packing factor 0.28 (range 0.28-0.40, a Mumbai sample, not a Hyderabad measurement), tau 0.30, the 200 m canopy pad, system loss 12.9 % and the NOCT and gamma values.

Kolkata outputs must stay byte-identical.

## What changes for Hyderabad, fixed here

| Constant | Kolkata | Hyderabad | Source |
|---|---|---|---|
| POWER point | 22.55, 88.37 | 17.43, 78.41 | Jubilee Hills centre, used for all eight areas |
| POWER years | 2020-2024 | 2020-2024 | same |
| Tilt / azimuth | 22 / 180 | 21 / 180 | GSA OPTA 20-21 at four points |
| GSA GHI / DNI / DIF | 1681.7 / 1002.6 / 963.9 | 1928.0 / 1418.0 / 918.1 | GSA data 1.7, layers 2.2.68, read 2026-12-15 |
| GSA PVOUT, theoretical | 1408 | 1592 | same |
| PVOUT loss-scaled to small rooftop (x 0.871/0.911) | ~1346 | ~1522 | GSA 2.0 report loss figures |
| Yield bracket, kWh/kWp/yr | 1200-1450 | **1355-1640** | Kolkata's bracket as ratios of its reference (0.892, 1.077), rounded to 5 |
| Annual GHI bounds | 1450-1850 | **1660-2120** | Kolkata's bounds as ratios of GSA GHI |
| Diffuse-fraction bounds | 0.42-0.62 | **0.33-0.53** | GSA 0.476, same offsets as Kolkata |

All eight areas use one POWER point, so sunlight cannot explain a difference between areas. Only geometry can.

Unlike Kolkata, no measured rooftop yield in or near Hyderabad backs the bracket. It rests on GSA alone and the artefact must say so.

## Heights and canopy

- Receiver and caster heights are the shipped height in `public/heat-map/data/<area>.json`. The p75 caster option is Kolkata-only and is refused for Hyderabad.
- Height note: satellite median heights were checked by laser conclusively in Jubilee Hills only; towers read low unless a published height or floor count replaced them. Low casters understate shading.
- Canopy is Meta/WRI CHM v2. Jubilee Hills straddles two tiles and must be read through the two-tile mosaic. The 200 m pad may cross a tile edge in other areas; every tile the PADDED box touches must be read. A missing tile refuses the run. It must never read as bare ground.

## Gates, per area

1. Cross-check, raster against polygon, buildings only: mean within 1.0 pp and share losing >= 5 % within 3.0 pp.
2. Shaded fraction rises as the sun falls, as in the 2026-09-05 spec (A3).
3. Specific yield inside 1355-1640. POWER GHI and diffuse fraction inside their bounds every year; peak hour label 11-13.

**An area that fails a gate does not ship a solar screen.** It keeps the current "No rooftop-solar screen for this city yet" state while the others ship. No tolerance or grid is changed to rescue an area.

## Flat ground: the one new risk

The chain puts every building on flat ground. Relief in these squares is 42-85 m, against about 12 m in Ballygunge.

- Headline: flat ground, for parity with Kolkata, and because GLO-30 is a surface model that already contains roofs and trees.
- Sensitivity, run for every area: ground = GLO-30 from `<area>-terrain.json`, Gaussian-smoothed at sigma 100 m, bilinear to the grid, edge values held across the pad. Each building stands on the mean ground under its footprint; canopy stands on local ground. Report the change in mean total loss and in the >= 3 kWp mean.
- If the absolute change in mean total loss exceeds **1.0 pp** in an area, that area's figure is stated in its on-screen note. It never replaces the headline.

## Predictions

- P1: specific yield falls in 1400-1520.
- P2: trees cost more than buildings on >= 3 kWp roofs in Jubilee Hills. No prediction elsewhere.
- P3: the flat-ground sensitivity stays within 1.0 pp in all eight areas.

Predictions are reported whether or not they hold.

## What the screen may say

- "Screening estimate" stays. The phrase "not bankable" is not used (founder, 2026-12-15).
- The strict-mask floor appears wherever the headline loss appears.
- No payback figure and no named utility until a Telangana cost basis is sourced and the founder approves it. The tariff box uses the existing "no local tariff is sourced" wording.
- Nothing on screen may call the Hyderabad figures checked, validated or calibrated.
