"""Per-city constants for the rooftop-PV chain, in ONE place.

    python3 scripts/_pvcity.py        # self-test

The chain (fetch-solar-forcing.py -> measure-pv-shading.py -> measure-pv-tree-shading.py ->
build-pv-yield.py) was written for Kolkata and held its numbers as module constants. A second
city needs the same names with other values, so they live here, one frozen record per city, and
each script picks its record from the ward or area id it was asked for. Kolkata's record
carries the values the modules always held, to the digit: the Kolkata artefacts are checked
byte-for-byte against a baseline, and the names other modules import (`TILT_DEG`, `YIELD_MIN`,
...) are re-exported from `KOLKATA` by the scripts that owned them.

Hyderabad's values are the ones fixed in docs/superpowers/specs/2026-12-15-hyderabad-solar-prereg.md
before any Hyderabad number existed. Do not change one without amending that spec.
"""
from __future__ import annotations

import os
import sys
from dataclasses import dataclass
from typing import Final, Literal

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import _types  # noqa: E402

CACHE_DIR: Final = os.path.expanduser("~/.cache/delta-climate")
CityKey = Literal["kolkata", "hyderabad"]


@dataclass(frozen=True, slots=True)
class PvCity:
    id: CityKey
    #: The ONE POWER point every ward/area of the city is run on.
    power_lat: float
    power_lon: float
    #: {year: {param: {YYYYMMDDHH: value}}}, LST. The met cache is POWER's own response shape,
    #: `properties.parameter.T2M`, which `build-pv-yield.py` has always read.
    solar_cache: str
    met_cache: str
    #: Optimum fixed tilt and azimuth (Global Solar Atlas OPTA).
    tilt_deg: float
    azimuth_deg: float
    #: Specific-yield sanity bracket, kWh/kWp/yr, and what stands behind it (printed and written).
    yield_min: float
    yield_max: float
    yield_reference: str
    #: Annual GHI (kWh/m2) and diffuse-fraction bounds every POWER year must sit inside.
    ghi_bounds: tuple[float, float]
    diffuse_bounds: tuple[float, float]
    #: Global Solar Atlas long-term values at the point, and where they were read.
    gsa_ghi: float
    gsa_dni: float
    gsa_dif: float
    gsa_pvout_theoretical: float
    gsa_pvout_rooftop: float
    gsa_source: str
    #: Written into the polygon artefact as `height_bias_note`.
    height_note: str
    #: The pre-registration that governs this city's run (written as `prereg`).
    prereg: str
    #: build-pv-yield.py's `packing_source` text.
    packing_source: str
    #: Kolkata has ward polygons and `inWard` flags; Hyderabad has neither.
    has_ward_polygon: bool
    #: Run the flat-ground sensitivity (terrain from <area>-terrain.json) and report it as its own block.
    ground_sensitivity: bool
    #: Read the canopy through every CHM tile the padded box touches, and refuse a missing one.
    chm_all_tiles: bool
    #: `solar-forcing` summary file name under data/calibration/.
    forcing_file: str
    #: Free-text provenance of the yield bracket, written into Hyderabad's artefacts only.
    bracket_basis: str


KOLKATA: Final = PvCity(
    id="kolkata", power_lat=22.55, power_lon=88.37,
    solar_cache=os.path.join(CACHE_DIR, "power-solar-hourly.json"),
    met_cache=os.path.join(CACHE_DIR, "power-hourly.json"),
    tilt_deg=22.0, azimuth_deg=180.0,
    yield_min=1200.0, yield_max=1450.0,
    yield_reference="GSA loss-scaled ~1346, Bhubaneswar measured ~1340",
    ghi_bounds=(1450.0, 1850.0), diffuse_bounds=(0.42, 0.62),
    gsa_ghi=1681.7, gsa_dni=1002.6, gsa_dif=963.9,
    gsa_pvout_theoretical=1408.0, gsa_pvout_rooftop=1346.0,
    gsa_source="Global Solar Atlas v2.2.68, queried 2026-08-20",
    height_note="Heights are unvalidated with a suspected LOW bias, so shadows "
                "are too short and this figure UNDERSTATES shading. A PASS is "
                "therefore safe; a FAIL means 'not detected with heights that "
                "are probably too low', not 'shading does not matter'.",
    prereg="docs/superpowers/specs/2026-08-21-pv-shading-signtest-PREREG.md",
    packing_source="Singh & Banerjee 2015 (Solar Energy), sample Mumbai "
                   "buildings, PVA 0.28-0.40, conservative end adopted. "
                   "NOT a Kolkata measurement; no Kolkata study exists. "
                   "EVERY yield scales linearly with this.",
    has_ward_polygon=True, ground_sensitivity=False, chm_all_tiles=False,
    forcing_file="solar-forcing.json", bracket_basis="")

HYDERABAD: Final = PvCity(
    id="hyderabad", power_lat=17.43, power_lon=78.41,
    solar_cache=os.path.join(CACHE_DIR, "power-solar-hourly-hyderabad.json"),
    met_cache=os.path.join(CACHE_DIR, "power-hourly-hyderabad.json"),
    tilt_deg=21.0, azimuth_deg=180.0,
    yield_min=1355.0, yield_max=1640.0,
    yield_reference="GSA PVOUT 1592 theoretical, ~1522 loss-scaled to a small rooftop; "
                    "no measured rooftop in or near Hyderabad",
    ghi_bounds=(1660.0, 2120.0), diffuse_bounds=(0.33, 0.53),
    gsa_ghi=1928.0, gsa_dni=1418.0, gsa_dif=918.1,
    gsa_pvout_theoretical=1592.0, gsa_pvout_rooftop=1522.0,
    gsa_source="Global Solar Atlas v2.2.68 (data 1.7), read 2026-12-15",
    height_note="Heights are the shipped heights in public/heat-map/data/<area>.json. Satellite "
                "median heights were checked against ICESat-2 laser returns conclusively in "
                "Jubilee Hills only; towers read low unless a published height or floor count "
                "replaced them. A low caster understates shading, so this figure leans toward "
                "more sun on the roof than the real roof gets.",
    prereg="docs/superpowers/specs/2026-12-15-hyderabad-solar-prereg.md",
    packing_source="Singh & Banerjee 2015 (Solar Energy), sample Mumbai "
                   "buildings, PVA 0.28-0.40, conservative end adopted. "
                   "NOT a Hyderabad measurement; no Hyderabad packing study is used. "
                   "EVERY yield scales linearly with this.",
    has_ward_polygon=False, ground_sensitivity=True, chm_all_tiles=True,
    forcing_file="solar-forcing-hyderabad.json",
    bracket_basis="The 1355-1640 kWh/kWp/yr bracket rests on the Global Solar Atlas alone: it is "
                  "the first screened city's bracket as ratios of that city's own GSA reference "
                  "(0.892, 1.077), applied to this city's GSA reference. No measured rooftop yield "
                  "in or near Hyderabad backs it.")

CITIES: Final[dict[CityKey, PvCity]] = {"kolkata": KOLKATA, "hyderabad": HYDERABAD}


@dataclass(frozen=True, slots=True)
class PvSite:
    """One ward or area, resolved from its id: where it is, how big its square is, and its city."""
    id: str
    lat: float
    lon: float
    footprint_m: int
    city: PvCity


def resolve(site_id: str) -> PvSite:
    """A Kolkata ward id from `_types.WARDS`, else a Hyderabad area id from `_city.AREAS`.

    Hyderabad is NOT added to `_types.WARDS`: other scripts iterate that table and would treat
    its areas as Kolkata wards. `_city` is imported only here, on the second branch, so a
    Kolkata-only caller never pays for pyproj."""
    ward = _types.WARDS.get(site_id)
    if ward is not None:
        return PvSite(ward.id, ward.centre.lat, ward.centre.lon, ward.footprint_m, KOLKATA)
    import _city
    area = _city.AREAS.get(site_id)
    if area is None or area.city != "hyderabad":
        raise SystemExit(f"{site_id!r} is neither a Kolkata ward ({sorted(_types.WARDS)}) nor a Hyderabad area")
    return PvSite(area.id, area.centre.lat, area.centre.lon, int(area.size_m), HYDERABAD)


def _self_test() -> None:
    import _city
    assert resolve("ballygunge").city is KOLKATA and resolve("baruipur").footprint_m == 1400
    hyd = [a.id for a in _city.AREAS.values() if a.city == "hyderabad"]
    assert len(hyd) == 8
    for a in hyd:
        s = resolve(a)
        assert s.city is HYDERABAD and s.footprint_m == 2800 and a not in _types.WARDS
    try:
        resolve("canal-ring")
    except SystemExit:
        pass
    else:
        raise AssertionError("an Amsterdam area must not resolve to a PV city")
    # The spec's ratios: Hyderabad's bracket is Kolkata's as ratios of the GSA reference, rounded to 5.
    for lo_hi, ref in (((KOLKATA.yield_min, KOLKATA.yield_max), KOLKATA.gsa_pvout_rooftop),
                       ((HYDERABAD.yield_min, HYDERABAD.yield_max), HYDERABAD.gsa_pvout_rooftop)):
        assert 0.88 < lo_hi[0] / ref < 0.90 and 1.07 < lo_hi[1] / ref < 1.09, (lo_hi, ref)
    assert KOLKATA.solar_cache.endswith("power-solar-hourly.json") and KOLKATA.met_cache.endswith("power-hourly.json")
    assert (HYDERABAD.tilt_deg, HYDERABAD.azimuth_deg) == (21.0, 180.0)
    for city in CITIES.values():
        assert city.yield_min < city.yield_max and city.ghi_bounds[0] < city.gsa_ghi < city.ghi_bounds[1]
        assert city.diffuse_bounds[0] < city.gsa_dif / city.gsa_ghi < city.diffuse_bounds[1]
    for forbidden in ("Kolkata", "Baruipur", "Ballygunge", "Barrackpore", "Mumbai packing study"):
        assert forbidden not in HYDERABAD.height_note + HYDERABAD.yield_reference + HYDERABAD.gsa_source
    print("_pvcity self-test: ok (ids resolve to the right city, Hyderabad stays out of WARDS, bracket ratios match the spec)")


if __name__ == "__main__":
    _self_test()
