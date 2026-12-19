# India height review: research screening data

These files come from the roof-height review of the Kolkata and Hyderabad OBOS areas (method and findings: `docs/india-height-review.md`).
They are **research screening data, not verified building heights.** Nothing here is read by the site, and no number in this folder was
written into a published building row. A row is only a pointer to where a height needs checking, or a review-only roof profile.

| File | What it is |
|---|---|
| `priority.csv` | The 665 priority footprints: area, id, shipped height, height source, the model cross-check where one exists, Open Buildings 2.5D Temporal yearly height medians and roof coverage for 2021-2023, and the review flags that selected them (`large_fill`, `tall`). |
| `investigations.csv` | The same footprints joined to independent evidence (ATL03 matches, prior landmark files, GEDI intersections, whether a roof split is proposed) and the next check each one needs (`next_check`). |
| *(not committed)* `gedi-overlaps.csv` | Every GEDI L2A shot whose 25 m footprint overlaps a priority building, with the overlap fraction and the shot's values. It is held outside the repository pending legal review of laser use; `investigations.csv` carries only the count and the largest overlap fraction per building. One shot is never a verified height. |
| `laser.json` | Within-area ICESat-2 coverage and difference statistics (aggregates only). |
| `parts.geojson` | Review-only stepped-roof candidates (an upper terrace polygon with its lower and upper heights). Compiled to `src/scripts/climate-engine/explore/roof-parts.json` by `scripts/build-roof-parts.py`. |
| `counts.json` | Per-area counts of the review flags. |

Regenerate with `scripts/height-review.py`, `scripts/height-history.py`, `scripts/height-investigations.py` (`--held-out DIR` writes the per-shot table outside the repository), `scripts/fetch-height-gedi.py` and `scripts/height-laser-review.py`; they read research caches that are not committed.

## Sources and licences

- Overture Maps Foundation buildings, with OpenStreetMap contributors (ODbL): footprints and identifiers.
- Google Open Buildings 2.5D Temporal (CC BY 4.0): satellite height and presence medians.
- UT-GLOBUS: Kolkata building heights used as a cross-check. Its licence is an unresolved conflict (Zenodo states CC BY 4.0; a UCAR/NCAR record is reported as CC BY-NC 4.0); see `docs/research/2026-12-19-height-sources-survey.md`.
- NASA ICESat-2 ATL03 and GEDI L2A (NASA open data): laser returns.
