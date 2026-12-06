// src/lib/aqi/stations.ts
/**
 * The OBOS areas with an Air card (Kolkata's three, Bengaluru's three, Hyderabad's eight) and their
 * government monitors. Kolkata's positions verified Positions verified
 * 2026-09-26 (register AQI-R20, R21). Units come from a per-sensor table, never
 * from OpenAQ's labels, which are wrong (AQI-R31): Ballygunge's are verified against
 * OpenCity's native-unit archive; Barrackpore's CO and NO₂ are verified (magnitude,
 * NOx closure) but its SO₂ µg/m³ is INFERRED, not verified (AQI-R31). A change here
 * is a data claim: update the register in the same commit.
 */
import { localAirReady } from './local-areas.ts';
import type { AqiStation, Pollutant } from './types.ts';

export interface SensorRef { id: number; unit: 'ug_m3' | 'mg_m3' }
export interface StationEntry extends Omit<AqiStation, 'placement'> {
  /** Required here, so a registry entry outside its window cannot omit where it is. */
  placement: string | null;
  owner: string;
  /** The station's exact `<Station id>` in CPCB's CAAQMS feed (register AQI-R47a). */
  cpcb_name: string;
  /**
   * OpenAQ's sensors for the 30-day history and the fallback, or null when OBOS knows none
   * (Bengaluru: no verified OpenAQ ids; Kasturi Nagar has been silent there). With null,
   * CPCB's feed is the only source: no history, and when the feed is unusable the card
   * shows the honest unavailable state instead of a figure from elsewhere.
   */
  sensors: Readonly<Record<'pm25' | 'pm10' | 'no2' | 'so2' | 'co' | 'o3', SensorRef>> | null;
}

/** A Bengaluru monitor as CPCB's feed names and places it; `blr` adds the ward-relative distance and placement. */
type BlrStation = Pick<StationEntry, 'id' | 'name' | 'owner' | 'cpcb_name' | 'lat' | 'lon'>;
const KSPCB = 'Karnataka State Pollution Control Board', CPCB = 'Central Pollution Control Board';
const bs = (slug: string, place: string, owner: string, lat: number, lon: number): BlrStation => ({
  id: `cpcb:${slug}-bengaluru`, name: `${place}, Bengaluru`, owner,
  cpcb_name: `${place}, Bengaluru - ${owner === KSPCB ? 'KSPCB' : 'CPCB'}`, lat, lon,
});
/* The stations CPCB's feed groups under Karnataka / Bengaluru (5 Oct 2026, 02:00 and 18:00 IST), less
   Shivapura_Peenya and Jigani, which published no AQI in either capture (founder, 5 Oct 2026). */
const KASTURI_NAGAR = bs('kasturi-nagar', 'Kasturi Nagar', KSPCB, 13.003872, 77.664217);
const HOMBEGOWDA_NAGAR = bs('hombegowda-nagar', 'Hombegowda Nagar', KSPCB, 12.938539, 77.5901);
const SILK_BOARD = bs('silk-board', 'Silk Board', KSPCB, 12.917348, 77.622813);
const HEBBAL = bs('hebbal', 'Hebbal', KSPCB, 13.029152, 77.585901);
const BTM_LAYOUT = bs('btm-layout', 'BTM Layout', CPCB, 12.9135218, 77.5950804);
const JAYANAGAR = bs('jayanagar-5th-block', 'Jayanagar 5th Block', KSPCB, 12.920984, 77.584908);
const BAPUJI_NAGAR = bs('bapuji-nagar', 'Bapuji Nagar', KSPCB, 12.951913, 77.539784);
const PEENYA = bs('peenya', 'Peenya', CPCB, 13.0270199, 77.494094);
const blr = (s: BlrStation, distance_m: number, placement: string): StationEntry =>
  ({ ...s, distance_m, inside: 'outside_window', placement, sensors: null });

/* HYDERABAD (plan P3a, 2026-12-06). Station ids are CPCB's own `<Station id>` spellings, read from the 4 Dec 2026 20:00 IST
   capture of the live feed (research/new-cities/hyderabad/cpcb-feed-2026-12-04.xml; `<State id="Telangana"><City id="Hyderabad">`,
   14 stations, every id and position identical in the 27 Sep, 5 Oct and 4 Dec captures), never from a press list. The board is
   Telangana's: the feed spells it TSPCB. Kokapet published no AQI in the 4 Dec or 27 Sep captures and did in the two 5 Oct ones,
   so it stays on the ladder, where the API skips it while it is silent. IITH Kandi (about 28-35 km from every area) is past MAX_SERVE_M. */
type HydStation = Pick<StationEntry, 'id' | 'name' | 'owner' | 'cpcb_name' | 'lat' | 'lon'>;
const TGPCB = 'Telangana State Pollution Control Board';
const hs = (slug: string, place: string, lat: number, lon: number, feedPlace: string = place): HydStation => ({
  id: `cpcb:${slug}-hyderabad`, name: `${place}, Hyderabad`, owner: TGPCB,
  cpcb_name: `${feedPlace}, Hyderabad - TSPCB`, lat, lon,
});
const SANATHNAGAR = hs('sanathnagar', 'Sanathnagar', 17.4559458, 78.4332152);
const SOMAJIGUDA = hs('somajiguda', 'Somajiguda', 17.417094, 78.457437);
const KOKAPET = hs('kokapet', 'Kokapet', 17.393559, 78.339194);
const CENTRAL_UNIVERSITY = hs('central-university', 'Central University', 17.460103, 78.334361);
const ZOO_PARK = hs('zoo-park', 'Zoo Park', 17.349694, 78.451437);
const BOLLARAM = hs('bollaram-industrial-area', 'Bollaram Industrial Area', 17.518, 78.383);
const NEW_MALAKPET = hs('new-malakpet', 'New Malakpet', 17.37206, 78.50864);
const KOMPALLY = hs('kompally-municipal-office', 'Kompally Municipal Office', 17.544899, 78.486949);
const NACHARAM = hs('nacharam-tsiic-iala', 'Nacharam TSIIC IALA', 17.429398, 78.569354, 'Nacharam_TSIIC IALA');
const ICRISAT = hs('icrisat-patancheru', 'ICRISAT Patancheru', 17.5184, 78.278777);
const RAMACHANDRAPURAM = hs('ramachandrapuram', 'Ramachandrapuram', 17.528544, 78.286195);
const ECIL_KAPRA = hs('ecil-kapra', 'ECIL Kapra', 17.470431, 78.566959);
const PASHAMYLARAM = hs('ida-pashamylaram', 'IDA Pashamylaram', 17.5316895, 78.218939);
/** A Hyderabad rung: `placement` null means INSIDE the area's 3 km window (Central University stands 1.6 km from Gachibowli's centre). */
const hyd = (s: HydStation, distance_m: number, placement: string | null): StationEntry =>
  placement === null
    ? { ...s, distance_m, inside: 'window_3km', placement: null, sensors: null }
    : { ...s, distance_m, inside: 'outside_window', placement, sensors: null };

export const AREAS: Readonly<Record<string, StationEntry | null>> = {
  /* OUTSIDE ITS AREA SINCE 2026-10-02, and kept on purpose (founder, 2026-10-03).
     Ballygunge became KMC Ward 68 and its centre moved to the ward's (22.522704 N,
     88.369173 E). The WBPCB "Ballygunge" monitor stands in KMC Ward 69, about 0.9 km
     outside Ward 68: 1,657 m from the new centre and 53 m beyond the 3 km window's
     northern edge. It is still the nearest official monitor, so it is shown — as
     that, with its true distance and where it stands — rather than dropped. The
     window is NOT widened to take it in. */
  'in/kolkata/ballygunge': {
    id: 'openaq:10918', name: 'Ballygunge, Kolkata', owner: 'West Bengal Pollution Control Board',
    cpcb_name: 'Ballygunge, Kolkata - WBPCB',
    lat: 22.5367507, lon: 88.3638022, distance_m: 1657,
    inside: 'outside_window', placement: 'in KMC Ward 69, outside Ward 68',
    sensors: { pm25: { id: 12236012, unit: 'ug_m3' }, pm10: { id: 12236011, unit: 'ug_m3' }, no2: { id: 12236009, unit: 'ug_m3' },
               so2: { id: 12236014, unit: 'ug_m3' }, co: { id: 12236007, unit: 'mg_m3' }, o3: { id: 12236010, unit: 'ug_m3' } },
  },
  'in/kolkata/barrackpore': {
    id: 'openaq:3409509', name: 'SVSPA Campus, Barrackpore', owner: 'West Bengal Pollution Control Board',
    cpcb_name: 'SVSPA Campus, Barrackpore - WBPCB',
    lat: 22.7605581, lon: 88.3617589, distance_m: 995, inside: 'window_3km', placement: null,
    sensors: { pm25: { id: 12238558, unit: 'ug_m3' }, pm10: { id: 12238557, unit: 'ug_m3' }, no2: { id: 12238555, unit: 'ug_m3' },
               so2: { id: 12238560, unit: 'ug_m3' }, co: { id: 12238553, unit: 'mg_m3' }, o3: { id: 12238556, unit: 'ug_m3' } },
  },
  'in/kolkata/baruipur': null,
  /* BENGALURU (founder, 2026-10-05). No CPCB/KSPCB monitor stands inside any of the three
     3 km windows, so each ward shows the nearest monitor in CPCB's feed, labelled as that
     with its true distance (as Ballygunge). Positions are the feed's own (fixtures
     cpcb-feed-2026-10-05T0200IST and T1800IST); distances are haversine from the ward
     centres in src/data/cities.ts. The entry HERE is the ward's nearest monitor; the ones
     after it are in FALLBACKS below, and the API serves the first of the ladder that
     publishes a valid AQI this hour (pickServed). Whitefield's nearest is 10.0 km away:
     there is no maximum-distance rule, so it is shown, distance first; hiding it is the
     founder's call. No OpenAQ ids: `sensors` null. */
  'in/bengaluru/indiranagar': blr(KASTURI_NAGAR, 3803, 'in Kasturi Nagar, north-east of Indiranagar'),
  'in/bengaluru/mg-road': blr(HOMBEGOWDA_NAGAR, 4341, 'in Hombegowda Nagar, south of MG Road'),
  'in/bengaluru/whitefield': blr(KASTURI_NAGAR, 10037, 'in Kasturi Nagar, west-north-west of Whitefield'),
  /* HYDERABAD: the nearest monitor in the 4 Dec 2026 feed to each area centre in src/data/cities.ts, at the haversine distance
     (R 6,371,008.8 m). Only Gachibowli has one inside its 3 km window; the other two show the nearest monitor as that, with its
     true distance and where it stands, as Bengaluru does. Not "the area's air": the card names the distance. */
  'in/hyderabad/jubilee-hills': hyd(SANATHNAGAR, 3793, 'in Sanathnagar, north-east of Jubilee Hills'),
  'in/hyderabad/hitec-madhapur': hyd(CENTRAL_UNIVERSITY, 4905, 'at Central University, west-north-west of HITEC Madhapur'),
  'in/hyderabad/gachibowli-iiit': hyd(CENTRAL_UNIVERSITY, 1571, null),
  /* HYDERABAD WAVE 2 (same feed, same rule). Moosapet-Erragadda (Sanathnagar, 1.4 km) and Kokapet-Neopolis (Kokapet, 0.2 km) have a
     monitor inside the window; Ameerpet-Punjagutta and Hussain Sagar show Somajiguda as the nearest, outside it. The Financial District's
     nearest is Kokapet, 3.2 km from its centre in the square to the south: it is labelled the NEIGHBOURING station, with its distance
     (founder decision 9), never the district's own air. */
  'in/hyderabad/moosapet-erragadda': hyd(SANATHNAGAR, 1354, null),
  'in/hyderabad/ameerpet-punjagutta': hyd(SOMAJIGUDA, 2352, 'in Somajiguda, south-south-east of Ameerpet'),
  'in/hyderabad/hussain-sagar': hyd(SOMAJIGUDA, 2012, 'in Somajiguda, west-south-west of Hussain Sagar'),
  'in/hyderabad/kokapet-neopolis': hyd(KOKAPET, 215, null),
  'in/hyderabad/financial-district': hyd(KOKAPET, 3203, 'at the neighbouring Kokapet station, south of the Financial District'),
};

/**
 * THE FALLBACK LADDER (2026-10-05): after the ward's nearest monitor (AREAS), every other
 * Bengaluru monitor within MAX_SERVE_M, nearest first, each at its own distance and with its
 * own placement.
 * CPCB's feed drops stations for hours at a time (Kasturi Nagar was absent at 18:00 IST on
 * 5 Oct and from 19 Sep), so a ward with one station went blank while seven of its
 * neighbours reported. The API serves the first rung that publishes a valid AQI this hour
 * and labels it the nearest REPORTING monitor (`fallback`), never the nearest official one.
 * Kolkata has no ladder: its wards keep their one station and the OpenAQ fallback.
 * A change here is a data claim: update register AQI-R52 in the same commit.
 */
/**
 * No station farther than this from the ward centre is ever served (founder, 2026-10-05): past
 * it, "none of the nearby monitors is reporting" is more honest than a far station's figure.
 * Enforced at serve time (cpcb-feed.ts pickServed), not only by trimming the ladders.
 */
export const MAX_SERVE_M = 20_000;

export const FALLBACKS: Readonly<Record<string, readonly StationEntry[]>> = {
  'in/bengaluru/indiranagar': [
    blr(HOMBEGOWDA_NAGAR, 7059, 'in Hombegowda Nagar, south-west of Indiranagar'),
    blr(SILK_BOARD, 7063, 'at Silk Board, south-south-west of Indiranagar'),
    blr(HEBBAL, 8199, 'in Hebbal, north-west of Indiranagar'),
    blr(BTM_LAYOUT, 8752, 'in BTM Layout, south-west of Indiranagar'),
    blr(JAYANAGAR, 8800, 'in Jayanagar 5th Block, south-west of Indiranagar'),
    blr(BAPUJI_NAGAR, 11335, 'in Bapuji Nagar, west-south-west of Indiranagar'),
    blr(PEENYA, 16789, 'in Peenya, west-north-west of Indiranagar'),
  ],
  'in/bengaluru/mg-road': [
    blr(HEBBAL, 6247, 'in Hebbal, north-north-west of MG Road'),
    blr(JAYANAGAR, 6371, 'in Jayanagar 5th Block, south-south-west of MG Road'),
    blr(SILK_BOARD, 6813, 'at Silk Board, south-south-east of MG Road'),
    blr(BTM_LAYOUT, 6945, 'in BTM Layout, south of MG Road'),
    blr(BAPUJI_NAGAR, 7335, 'in Bapuji Nagar, west-south-west of MG Road'),
    blr(KASTURI_NAGAR, 7345, 'in Kasturi Nagar, east-north-east of MG Road'),
    blr(PEENYA, 13117, 'in Peenya, west-north-west of MG Road'),
  ],
  'in/bengaluru/whitefield': [
    blr(SILK_BOARD, 14966, 'at Silk Board, west-south-west of Whitefield'),
    blr(HOMBEGOWDA_NAGAR, 17673, 'in Hombegowda Nagar, west-south-west of Whitefield'),
    blr(BTM_LAYOUT, 17917, 'in BTM Layout, west-south-west of Whitefield'),
    blr(JAYANAGAR, 18696, 'in Jayanagar 5th Block, west-south-west of Whitefield'),
    blr(HEBBAL, 18965, 'in Hebbal, west-north-west of Whitefield'),
  ],
  /* HYDERABAD: every other monitor in the feed within MAX_SERVE_M (20 km), nearest first. 12 stations in the feed are in range
     of Jubilee Hills, 11 of HITEC-Madhapur and Gachibowli; the rest are past the ceiling. */
  'in/hyderabad/jubilee-hills': [
    hyd(SOMAJIGUDA, 5233, 'in Somajiguda, east-south-east of Jubilee Hills'),
    hyd(KOKAPET, 8536, 'in Kokapet, west-south-west of Jubilee Hills'),
    hyd(CENTRAL_UNIVERSITY, 8694, 'at Central University, west-north-west of Jubilee Hills'),
    hyd(ZOO_PARK, 9953, 'at Zoo Park, south-south-east of Jubilee Hills'),
    hyd(BOLLARAM, 10196, 'in Bollaram Industrial Area, north-north-west of Jubilee Hills'),
    hyd(NEW_MALAKPET, 12290, 'in New Malakpet, east-south-east of Jubilee Hills'),
    hyd(KOMPALLY, 15160, 'at Kompally Municipal Office, north-north-east of Jubilee Hills'),
    hyd(NACHARAM, 16906, 'in Nacharam TSIIC IALA, east of Jubilee Hills'),
    hyd(ICRISAT, 17039, 'at ICRISAT Patancheru, north-west of Jubilee Hills'),
    hyd(RAMACHANDRAPURAM, 17102, 'in Ramachandrapuram, north-west of Jubilee Hills'),
    hyd(ECIL_KAPRA, 17246, 'in ECIL Kapra, east-north-east of Jubilee Hills'),
  ],
  'in/hyderabad/hitec-madhapur': [
    hyd(SANATHNAGAR, 6101, 'in Sanathnagar, east-north-east of HITEC Madhapur'),
    hyd(KOKAPET, 6863, 'in Kokapet, south-west of HITEC Madhapur'),
    hyd(BOLLARAM, 8307, 'in Bollaram Industrial Area, north of HITEC Madhapur'),
    hyd(SOMAJIGUDA, 9004, 'in Somajiguda, east-south-east of HITEC Madhapur'),
    hyd(ZOO_PARK, 13071, 'at Zoo Park, south-east of HITEC Madhapur'),
    hyd(ICRISAT, 13354, 'at ICRISAT Patancheru, north-west of HITEC Madhapur'),
    hyd(RAMACHANDRAPURAM, 13512, 'in Ramachandrapuram, north-west of HITEC Madhapur'),
    hyd(NEW_MALAKPET, 16050, 'in New Malakpet, east-south-east of HITEC Madhapur'),
    hyd(KOMPALLY, 16205, 'at Kompally Municipal Office, north-east of HITEC Madhapur'),
    hyd(PASHAMYLARAM, 19439, 'in IDA Pashamylaram, west-north-west of HITEC Madhapur'),
  ],
  'in/hyderabad/gachibowli-iiit': [
    hyd(KOKAPET, 6061, 'in Kokapet, south of Gachibowli'),
    hyd(BOLLARAM, 8916, 'in Bollaram Industrial Area, north-north-east of Gachibowli'),
    hyd(SANATHNAGAR, 9716, 'in Sanathnagar, east of Gachibowli'),
    hyd(ICRISAT, 10307, 'at ICRISAT Patancheru, north-west of Gachibowli'),
    hyd(RAMACHANDRAPURAM, 10735, 'in Ramachandrapuram, north-north-west of Gachibowli'),
    hyd(SOMAJIGUDA, 12720, 'in Somajiguda, east-south-east of Gachibowli'),
    hyd(ZOO_PARK, 15948, 'at Zoo Park, south-east of Gachibowli'),
    hyd(PASHAMYLARAM, 16029, 'in IDA Pashamylaram, north-west of Gachibowli'),
    hyd(KOMPALLY, 18772, 'at Kompally Municipal Office, north-east of Gachibowli'),
    hyd(NEW_MALAKPET, 19594, 'in New Malakpet, east-south-east of Gachibowli'),
  ],
  /* Wave 2: the same 20 km ladder, derived from the same feed (tests/unit/hyderabad-aqi.test.mjs). */
  'in/hyderabad/moosapet-erragadda': [
    hyd(SOMAJIGUDA, 5920, 'in Somajiguda, south-east of Moosapet'),
    hyd(BOLLARAM, 7863, 'in Bollaram Industrial Area, north-north-west of Moosapet'),
    hyd(CENTRAL_UNIVERSITY, 9144, 'at Central University, west of Moosapet'),
    hyd(KOKAPET, 11143, 'in Kokapet, south-west of Moosapet'),
    hyd(KOMPALLY, 12049, 'at Kompally Municipal Office, north-east of Moosapet'),
    hyd(ZOO_PARK, 12375, 'at Zoo Park, south-south-east of Moosapet'),
    hyd(NEW_MALAKPET, 13291, 'in New Malakpet, south-east of Moosapet'),
    hyd(ECIL_KAPRA, 15606, 'in ECIL Kapra, east of Moosapet'),
    hyd(NACHARAM, 16086, 'in Nacharam TSIIC IALA, east of Moosapet'),
    hyd(RAMACHANDRAPURAM, 16314, 'in Ramachandrapuram, west-north-west of Moosapet'),
    hyd(ICRISAT, 16508, 'at ICRISAT Patancheru, west-north-west of Moosapet'),
  ],
  'in/hyderabad/ameerpet-punjagutta': [
    hyd(SANATHNAGAR, 2686, 'in Sanathnagar, north-west of Ameerpet'),
    hyd(ZOO_PARK, 9606, 'at Zoo Park, south of Ameerpet'),
    hyd(NEW_MALAKPET, 9625, 'in New Malakpet, south-east of Ameerpet'),
    hyd(BOLLARAM, 11399, 'in Bollaram Industrial Area, north-west of Ameerpet'),
    hyd(CENTRAL_UNIVERSITY, 12297, 'at Central University, west-north-west of Ameerpet'),
    hyd(KOKAPET, 12422, 'in Kokapet, west-south-west of Ameerpet'),
    hyd(KOMPALLY, 12811, 'at Kompally Municipal Office, north-north-east of Ameerpet'),
    hyd(NACHARAM, 12948, 'in Nacharam TSIIC IALA, east of Ameerpet'),
    hyd(ECIL_KAPRA, 13237, 'in ECIL Kapra, east-north-east of Ameerpet'),
    hyd(RAMACHANDRAPURAM, 19964, 'in Ramachandrapuram, west-north-west of Ameerpet'),
  ],
  'in/hyderabad/hussain-sagar': [
    hyd(SANATHNAGAR, 5570, 'in Sanathnagar, north-west of Hussain Sagar'),
    hyd(NEW_MALAKPET, 6912, 'in New Malakpet, south-south-east of Hussain Sagar'),
    hyd(ZOO_PARK, 8724, 'at Zoo Park, south-south-west of Hussain Sagar'),
    hyd(NACHARAM, 10075, 'in Nacharam TSIIC IALA, east of Hussain Sagar'),
    hyd(ECIL_KAPRA, 11032, 'in ECIL Kapra, east-north-east of Hussain Sagar'),
    hyd(KOMPALLY, 13397, 'at Kompally Municipal Office, north of Hussain Sagar'),
    hyd(BOLLARAM, 14182, 'in Bollaram Industrial Area, north-west of Hussain Sagar'),
    hyd(KOKAPET, 14776, 'in Kokapet, west-south-west of Hussain Sagar'),
    hyd(CENTRAL_UNIVERSITY, 15370, 'at Central University, west-north-west of Hussain Sagar'),
  ],
  'in/hyderabad/kokapet-neopolis': [
    hyd(CENTRAL_UNIVERSITY, 7583, 'at Central University, north of Kokapet–Neopolis'),
    hyd(SANATHNAGAR, 12353, 'in Sanathnagar, north-east of Kokapet–Neopolis'),
    hyd(ZOO_PARK, 12925, 'at Zoo Park, east-south-east of Kokapet–Neopolis'),
    hyd(SOMAJIGUDA, 12976, 'in Somajiguda, east-north-east of Kokapet–Neopolis'),
    hyd(BOLLARAM, 14801, 'in Bollaram Industrial Area, north-north-east of Kokapet–Neopolis'),
    hyd(ICRISAT, 15395, 'at ICRISAT Patancheru, north-north-west of Kokapet–Neopolis'),
    hyd(RAMACHANDRAPURAM, 16147, 'in Ramachandrapuram, north-north-west of Kokapet–Neopolis'),
    hyd(NEW_MALAKPET, 18243, 'in New Malakpet, east of Kokapet–Neopolis'),
  ],
  'in/hyderabad/financial-district': [
    hyd(CENTRAL_UNIVERSITY, 4359, 'at Central University, north-north-west of the Financial District'),
    hyd(SANATHNAGAR, 10189, 'in Sanathnagar, east-north-east of the Financial District'),
    hyd(BOLLARAM, 11448, 'in Bollaram Industrial Area, north-north-east of the Financial District'),
    hyd(SOMAJIGUDA, 12048, 'in Somajiguda, east of the Financial District'),
    hyd(ICRISAT, 12758, 'at ICRISAT Patancheru, north-north-west of the Financial District'),
    hyd(RAMACHANDRAPURAM, 13340, 'in Ramachandrapuram, north-north-west of the Financial District'),
    hyd(ZOO_PARK, 13951, 'at Zoo Park, south-east of the Financial District'),
    hyd(PASHAMYLARAM, 18020, 'in IDA Pashamylaram, north-west of the Financial District'),
    hyd(NEW_MALAKPET, 18331, 'in New Malakpet, east-south-east of the Financial District'),
  ],
};

/** The ward's ladder: its nearest monitor, then its fallbacks nearest first. Empty for an area with no station. */
export function candidatesFor(key: string): readonly StationEntry[] {
  const st = stationFor(key);
  return st ? [st, ...(FALLBACKS[key] ?? [])] : [];
}

export function isAirArea(key: string): boolean { return Object.hasOwn(AREAS, key); }
/**
 * True when the area's city has an Air card (`in/bengaluru/x` → true): the UI's one gate. The Indian cities are read from AREAS;
 * a city whose standard is its own regulator's (Amsterdam, Tokyo) counts per AREA, and only once it is DRAWABLE (local-areas.ts
 * `localAirReady`, the same question `loadAir` and the API ask), so a card is never offered beside a map that cannot be opened and
 * an area the local dispatch does not know is never sent down the CPCB path.
 */
export function isAirCity(key: string): boolean { return isCpcbAirCity(key) || localAirReady(key); }
/**
 * True only where the Air card is CPCB's (`in/bengaluru/x` → true, `nl/amsterdam/canal-ring` → false). The map key's "India AQI bands" row
 * and its CPCB wording hang on THIS, not on `isAirCity`: Amsterdam has an Air card (Luchtmeetnet's LKI) but India's bands and colours are not its.
 */
export function isCpcbAirCity(key: string): boolean {
  const prefix = key.split('/').slice(0, 2).join('/') + '/';
  return Object.keys(AREAS).some((k) => k.startsWith(prefix));
}
/**
 * The station as the wire carries it — ONE builder for every response path (OBOS's
 * own calculation, CPCB's feed, the upstream-error state), so the honest status is
 * written once and no path can go on asserting `window_3km` for a monitor that is not.
 * `fallback`: served from the ladder because a nearer monitor published no AQI this hour.
 */
export function stationPayload(st: StationEntry, fallback = false): AqiStation {
  const base = { id: st.id, name: st.name, lat: st.lat, lon: st.lon, distance_m: st.distance_m, ...(fallback ? { fallback: true as const } : {}) };
  return st.inside === 'outside_window' && st.placement
    ? { ...base, inside: 'outside_window', placement: st.placement }
    : { ...base, inside: 'window_3km' };
}
export function stationFor(key: string): StationEntry | null { return AREAS[key] ?? null; }
export const POLLUTANTS: readonly Pollutant[] = ['pm25', 'pm10', 'no2', 'so2', 'co', 'o3'];
