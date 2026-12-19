# Height review: comparison result and saturation queue

Research artefacts for the Hyderabad 2023 baseline (`hyd-2023.1`). **Nothing here is read by the site**, nothing is shipped, and no number in this
folder is written into any building row. Both generators report; neither one rewrites a height.

| File | What it is |
|---|---|
| `calibration/manifest.json` | The pinned inputs of the comparison, each with its sha256: the eight baseline `<area>-buildings.json` files (role `model`), `icesat2-roofs.json` and `heights/current.json` (role `independent`) and `heights/source-terms.json` (role `terms`: the compliance gate's rules decide which observations count), plus the minimum sample size (30) and the height bands. `--check` also refuses a manifest whose set of inputs is not exactly the live set, so deleting a pin is refused, not skipped. |
| `calibration/result.json` | Generated. Modelled height minus independent height, per area and band: n, median difference, median absolute difference, share within 5 m, and a distribution-free 90 % interval of the median difference. A band below the minimum is `reported: false`: its numbers are null and it carries only its count `n` and a `reason`. No per-row pair (model height, independent height, difference) is published for any band. Also lists every excluded input row with its reason, and the fixed `limitations`. |
| `saturation/raster-tail.csv` | The 55 footprints that the review screens in: shipped height, and median, p98 and max of the 2023 raster over each footprint. A header comment records the sha256 of the research extract it was cut from. |
| `saturation/seeds.json` | The twelve reviewed towers, each with its status (`suspected` or `dismissed`), primary and secondary cause, confidence and a one-clause basis. A seed can only be `supported` with an observation that passes the compliance gate and exceeds the footprint p98; none does today. |
| `saturation/queue.json` | Generated. The review queue: status counts overall and per area, then one row per footprint with its signals and status, ordered supported, suspected, dismissed, then by raster maximum, then id. A `suspected` row is a lead for review, not a finding. |

## Regenerate

```
python3 scripts/height-calibration.py --write-manifest   # re-pin the inputs: only in a commit of its own, after a deliberate change to a baseline file or to heights/current.json
python3 scripts/height-calibration.py --write
python3 scripts/height-calibration.py --check            # self-test, then byte-compare result.json

python3 scripts/height-saturation-queue.py --extract <fp_stats.csv>   # research machine only; needs the full per-footprint raster statistics
python3 scripts/height-saturation-queue.py --write
python3 scripts/height-saturation-queue.py --check
```

Both `--check` commands run in CI and read only files inside the repository. Both generators are deterministic: sorted keys, two-decimal rounding, no
timestamps. The scripts write only inside their own folder (`calibration/` or `saturation/`) and nowhere else, and they never touch `data/calibration/**`.
The raw rasters and the per-footprint statistics of all 65,971 footprints stay outside the repository.

A changed baseline file stops both generators: the comparison refuses any input whose sha256 differs from the manifest, and the queue refuses a row
whose shown height differs from the extract. Re-pin and re-extract deliberately, in their own commit.

## Reading the comparison

- Band rule: a pair is in the band `lo < independent value <= hi`; the last band has no upper edge. The bands are 0–40 m, 40–94 m and above 94 m, because the laser comparison used 40 m as its upper limit and 94 m is where the raster's soft ceiling begins.
- The independent value decides the band, the difference is model minus independent, and pairs are joined by position as `check-city-frame.py` does for its laser guard: the shipped footprint containing the laser's point.
- A band with fewer than 30 pairs is not reported, the same minimum the repository applies elsewhere. The 90 % interval is the order-statistic interval of the median (exact binomial), so it assumes nothing about the shape of the differences.
- The laser file carries no per-row date, a 2019 pass predates the 2023 model epoch, and the values are sampled tracks: this is a comparison on those tracks, not a statement about any one building. The `limitations` list in `result.json` states it in fixed words.
- **The 0–40 m comparison is in-sample.** `icesat2-roofs.json` is built from the same ICESat-2 comparison files whose sha256 digests `data/cities/hyderabad/height-rule.json` lists under `input_sha256`, and that rule was fitted on laser labels up to 40 m (`fit_max_m`). The same laser data therefore chose the rule and also scores the baseline here, so the comparison is not an independent test of the model. Only the documented records in `heights/current.json` are independent of the rule, and there are too few of them to fill a band.

## Sources and licences

- Google Open Buildings 2.5D Temporal, 2023-06-30 epoch (CC BY 4.0 or ODbL 1.0 at the user's election, as `heights/source-terms.json` records it; this repository treats it under ODbL 1.0): the modelled heights and the per-footprint raster statistics. Attribution is carried in `queue.json` and `raster-tail.csv`.
- Overture Maps Foundation buildings with OpenStreetMap contributors (ODbL 1.0): footprints and identifiers, inside the baseline files.
- NASA ICESat-2 ATL03 (NASA open data): the existing `icesat2-roofs.json`. Mixed-axis laser use is an open question for legal review. This committed file is grandfathered by its exact sha256 in `data/cities/hyderabad/heights/source-terms.json`; any new laser file, and any other laser use, is refused by the compliance gate (`scripts/_heights_evidence.py`, `gate`) until counsel answers.
- The ledger `data/research/india-height-review/investigations.csv` (annual medians and coverage from the Open Buildings 2.5D Temporal product, 2021–2023): licences as stated in `data/research/india-height-review/README.md`.

No OpenStreetMap tag height, floor count, GEDI shot or per-tower laser reading is stored in any file in this folder. New use of laser readings is blocked pending legal review, so the comparison publishes aggregates only and the per-shot GEDI table of the earlier review is held outside the repository.
