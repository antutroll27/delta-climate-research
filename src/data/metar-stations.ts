/**
 * The airports whose METARs set OBOS's "now", per city (founder decision 2,
 * 2026-10-07). IDENTITY, so it lives in src/data beside cities.ts and never in
 * the physics, which must not name a place.
 *
 * Coordinates are aviationweather.gov's own station records (the `lat`/`lon` it
 * returns with every report — tests/fixtures/metar), so the distance a reader is
 * shown is measured to the point the observations are filed against.
 *
 * A city absent from this table has no observed "now": met.no stays in charge.
 */
export interface MetarStation {
  readonly icao: string;
  /** What a reader calls it, for the weather line: "Dum Dum airport". */
  readonly name: string;
  readonly lat: number;
  readonly lon: number;
}

export const METAR_STATIONS: Readonly<Record<string, readonly MetarStation[]>> = Object.freeze({
  kolkata: [
    { icao: 'VECC', name: 'Dum Dum airport', lat: 22.651, lon: 88.445 },
  ],
  /* Two, and the NEARER per ward is used (by ward-centre distance from cities.ts).
     All three current wards are nearer HAL; Kempegowda serves anything north. */
  bengaluru: [
    { icao: 'VOBL', name: 'Kempegowda airport', lat: 13.205, lon: 77.704 },
    { icao: 'VOBG', name: 'HAL airport', lat: 12.949, lon: 77.663 },
  ],
  /* One: Schiphol, 8.4 km from the Canal Ring centre. The next station aviationweather.gov
     serves is Lelystad, 44 km out (docs/evidence/2026-11-07-amsterdam-observed-weather.md). */
  amsterdam: [
    { icao: 'EHAM', name: 'Schiphol airport', lat: 52.315, lon: 4.79 },
  ],
  /* Two, and the NEARER per area is used (by area-centre distance from cities.ts): Begumpet for all eight (wave 1: 6.7, 9.7 and
     13.4 km against Rajiv Gandhi at 22.0, 24.0 and 25.6 km; wave 2: Moosapet 5.1 / 24.9, Ameerpet 2.9 / 22.7, Hussain Sagar 3.2 / 21.9,
     Kokapet 15.4 / 20.1, Financial District 13.6 / 22.9 km). Begumpet (VOHY) is a city airport that goes quiet from about
     01:30 to 05:30 IST; Rajiv Gandhi (VOHS) reports through the night and is the rural reference. Coordinates are the
     stations' own aviationweather.gov records. */
  hyderabad: [
    { icao: 'VOHY', name: 'Begumpet airport', lat: 17.453, lon: 78.468 },
    { icao: 'VOHS', name: 'Rajiv Gandhi airport', lat: 17.233, lon: 78.429 },
  ],
});

/** Every station any city reads — the API's allow-list. */
export const ALL_METAR_ICAO: readonly string[] = Object.freeze(
  [...new Set(Object.values(METAR_STATIONS).flat().map((s) => s.icao))].sort());
