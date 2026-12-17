# Hyderabad payback v2: the shared contract

Sources and page references: /Volumes/OBOSLab/research/solar-payback-2026-12/{REPORT,SOURCES}.md and downloads/tariff/*.txt.
Every number below was checked against its document on 2026-12-17. Do not add numbers that are not here or in a cited document.

## Hard rules
- **Kolkata does not change.** Every Kolkata payback, sentence, CSV and default stays byte-identical. New behaviour is reached only when the basis carries the new optional fields (only Hyderabad's does).
- Bengaluru and Amsterdam still have no payback.
- The area pane's tariff box stays EMPTY for Hyderabad and the area "worth" figure still needs the reader's own rate. A building-type rate chosen in the sheet never writes the pane's box.
- Words: "screening estimate", "estimate, not a quote" stay. Never "validated", "calibrated", "bankable", "ward" (Hyderabad areas are "areas").
- No new dependency. No new abstraction beyond what is listed. Comments explain why, briefly.

## Facts (all cited in the basis)
1. Installed cost per kW, by size (Hyderabad only). TGREDCO = the 2026 award for 46.7 MW on Telangana government schools (2-10 kW each), Rs 297.50 crore with GST = 63,700 per kW, includes 5 years' maintenance: the only Telangana price found, used as the upper bound above 10 kW. UERC = Uttarakhand commission benchmark, Nov 2024, before the Sept 2025 GST cut.
   | up to kW | low | high |
   |---|---|---|
   | 10 | 55,000 | 70,000 (as now) |
   | 100 | 39,507 | 63,700 |
   | 500 | 37,271 | 63,700 |
   | none | 36,185 | 63,700 |
   The TOTAL cost must never fall as the system grows: total(size, end) = max(size x band rate, every smaller band's maxKw x its rate). `installedCostPerKw` returns total / size.
2. Net metering up to 500 kWp; above that the regulation names gross metering, up to 1,000 kWp (TGERC Reg. 1 of 2025, cl. 4.2, 4.4, 8.3.3). The regulation covers its own metering arrangements and does not address a system that exports nothing, so the sheet never says Telangana "allows" gross metering or a size: it says what the ESTIMATE does. Gross: every unit is priced as sold at the settlement rate.
3. Settlement is per billing month. Units beyond the month's use are paid Rs 2.57 (cl. 8.1.3(a); Proceeding TGERC/Secy/22/2025 of 29.12.2025).
4. Capacity limit: 100 % of sanctioned load for homes and government, 80 % for the rest (cl. 4.9). We do not know the load, so it is a printed note, not a calculation. A housing society's note gives both: 100 % if its connection is billed as domestic, otherwise 80 %.
5. Rates: TGERC Retail Supply Tariff Order FY 2026-27 (30.03.2026), Table 3-52 and 3-53. Energy charge only: fixed and demand charges, duty (6 paise), fuel adjustment and the true-up are left out and the sheet says so.
   - home, LT-I: up to 100 units/month: 1.95 (0-50), 3.10 (51-100); 101-200: 3.40 (0-100), 4.80 (101-200); above 200: 5.10 (0-200), 7.70 (201-300), 9.00 (301-400), 9.50 (401-800), 10.00 (above 800). The slab set is chosen by NET units (cl. 3.30.4).
   - low-voltage shop, office or public building, LT-II(B): 8.50 / 9.90 / 10.40 / 11.00 (read the slab edges, and LT-II(A) for 50 units or fewer, from the order).
   - government school or charitable institution, LT-VII(A): 8.30.
   - high-voltage office, hospital or public building, HT-II(A) 11 kV: 8.80 less 0.50 from 10 am to 6 pm = 8.30 (cl. 4.17.4, p. 273, prints 8.30). (The morning and evening peaks are worth more; leaving that out is the cautious choice.) For a high-voltage consumer cl. 8.1.3(b) offsets use in each time block with exports in the same block, so daytime exports meet daytime use.
   - high-voltage industry, HT-I(A) 11 kV: 7.65 - 0.50 = 7.15.
   - the normal rate, the rebate and the hours are DATA on the connection (`daytime`), not prose: the assumptions line and the connection note print "daytime rate ₹8.30 (₹8.80 less ₹0.50 from 10 am to 6 pm)" from them.
   - own rate: typed, as now.
6. Supply is at high voltage above 56 kW of contracted load, and solar may not exceed the load (80 % of it for a business), so the largest system on a low-voltage connection is 56 kW for government, homes and societies and 56 x 0.8 = 44.8 kW for a business: `lowVoltageLimitKw(owner)`, the ONE rule behind both `defaultConnection` and the sheet's connection note.

## Interfaces
`src/scripts/climate-engine/solar-tariff.ts` (new, engine agent):
```ts
export type ConnectionId = 'home' | 'lt-office' | 'lt-school' | 'ht-office' | 'ht-industry' | 'own';
export interface SlabSet { readonly maxUnits: number | null; readonly slabs: readonly { readonly upTo: number | null; readonly rate: number }[] }
/** rate: the value of a unit when use is far above generation (top slab for slabbed categories) */
export interface Connection { readonly id: Exclude<ConnectionId, 'own'>; readonly label: string; readonly rate: number; readonly sets: readonly SlabSet[] | null;
  /** where `rate` is a daytime rate: rate = normalRate - rebate */ readonly daytime?: { readonly normalRate: number; readonly rebate: number; readonly hours: string } }
export const HYDERABAD_CONNECTIONS: Cited<readonly Connection[]>;
export function connectionOf(id: ConnectionId): Connection | null;      // null for 'own'
export function monthlyEnergyCharge(units: number, sets: readonly SlabSet[]): number;
/** home -> 'home'; society -> 'own'; above lowVoltageLimitKw(owner) -> 'ht-office'; below it business -> 'lt-office', government -> 'lt-school'
    (8.30, the cautious value; schools are the commonest small government roofs, and the reader can switch) */
export function defaultConnection(owner: Owner, sizeKw: number): ConnectionId;
```
`solar-cost.ts`: `PaybackBasis` gains optional
```ts
readonly costBands?: Cited<readonly { readonly maxKw: number | null; readonly perKw: readonly [number, number] }[]>;
readonly settlement?: {
  readonly creditPerKwh: Cited<number>;
  readonly netMaxKw: Cited<number>;     // 500
  readonly grossMaxKw: Cited<number>;   // 1000
  readonly monthShare: Cited<readonly number[]>;   // 12 shares of a year's generation, Jan..Dec, sum 1
};
export function installedCostPerKw(basis: PaybackBasis, sizeKw: number): readonly [number, number];  // costPerKw.value when there are no bands
```
`isComplete` must check the new fields when present. `surplusCreditPerKwh` for Hyderabad becomes 2.57 with the real citation.
`solar-roi.ts`: `Owner` gains `'government'` (no subsidy). `RoiInput` gains `readonly connection?: Connection | null`. With `basis.settlement`:
 - size > netMaxKw: value = kWh x creditPerKwh, whatever the connection or use ("gross").
 - unitsPerMonth null: value = kWh x (connection?.rate ?? tariff).
 - unitsPerMonth given: month by month; used = min(month kWh, units); surplus x credit; used units are worth monthlyEnergyCharge(units) - monthlyEnergyCharge(units - used) for a slabbed connection, else used x rate.
 Without `basis.settlement` the old arithmetic runs unchanged.
```ts
export function systemMaxKw(roofMax: number, basis: PaybackBasis): number;            // min(roof, grossMaxKw) or roof
export function isGross(sizeKw: number, basis: PaybackBasis): boolean;
/** home/society: as today (3 kW). business/government with a settlement: the roof's LOW capacity, capped at netMaxKw, floored to 0.5 kW, never below the old default */
export function defaultSystemKw(owner: Owner, pv: PvRoofs, i: number, basis: PaybackBasis): number;
```
`monthShare` comes from the data agent's `scripts/hyderabad-month-share.py` (our own NASA POWER series and plane-of-array method, never the Global Solar Atlas: its licence is unclear).

## The sheet (Hyderabad)
- Owner: Home / Housing society / Government building / Business. Business stays preselected.
- New select `#spConn` "Electricity connection" with the labels, plus "My own rate". `#spTariff` is shown only for "My own rate". Default from `defaultConnection`; it follows owner and size until the reader picks one; a rate already in the pane opens the sheet on "My own rate".
- Home needs `#spUnits`: without it the sheet asks "Enter your average monthly units to estimate payback." instead of a figure. For the others units stay optional.
- Cost boxes follow `installedCostPerKw` as size changes until the reader edits them.
- Size runs to `systemMaxKw`. Above 500 kW a plain warning: "Under Telangana's rooftop solar rules, net metering stops at 500 kW. This estimate uses gross metering: all power is sold to the grid at ₹2.57 a unit." The size line reads "...; the rooftop rules cover systems up to 1,000.0 kW (this roof could take 1,045.2 kW)" and the assumptions line "gross metering, used above 500 kW: ...".
- Notes: the sanctioned-load limit for the chosen owner; for government, "No central subsidy for government buildings."
- The assumptions line names the connection, the rate or "slab rates on net units", the monthly settlement and Rs 2.57, and the cost source in plain words. It travels with the CSV and the installer brief, as now.

## File ownership (nobody edits another's files; nobody commits)
- Engine: solar-tariff.ts, solar-cost.ts, solar-roi.ts, tests/unit/{solar-tariff,solar-cost,solar-roi,hyderabad-payback-basis,hyderabad-optional-artefacts}.test.mjs
- Sheet: SolarSheets.astro, BuildingCardV2.astro, solar-payback-sheet.ts, solar-copy.ts, heat-map-app.ts, solar.css, tests/unit/{solar-copy,obos-shell,obos-v2-contract}.test.mjs
- Data and oracle: scripts/hyderabad-month-share.py, its output under data/cities/hyderabad/, scripts/check-payback-oracle.py
- Browser tests (second wave): tests/e2e/obos-v2-solar.spec.ts
