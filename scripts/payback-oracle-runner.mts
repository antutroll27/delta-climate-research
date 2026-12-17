// Runs the real engine over scripts/check-payback-oracle.py's cases: node --import tsx scripts/payback-oracle-runner.mts cases.json results.json
import { readFileSync, writeFileSync } from 'node:fs';
import { computeRoi } from '../src/scripts/climate-engine/solar-roi.ts';
import { paybackBasisFor, installedCostPerKw } from '../src/scripts/climate-engine/solar-cost.ts';
import { connectionOf } from '../src/scripts/climate-engine/solar-tariff.ts';

const basis = paybackBasisFor('hyderabad');
if (basis === null) throw new Error('no Hyderabad payback basis');
const cases = JSON.parse(readFileSync(process.argv[2], 'utf8')) as any[];
const out = cases.map((c) => {
  try {
    const cost = installedCostPerKw(basis, c.size);
    const r = computeRoi({
      sizeKw: c.size, owner: c.owner, tariff: c.tariff, kwhPerKw: [c.yield_lo, c.yield_hi],
      costPerKw: [cost[0], cost[1]], unitsPerMonth: c.units, basis,
      connection: c.connection ? connectionOf(c.connection) : null,
    });
    return { ...r, cost: [cost[0], cost[1]] };
  } catch (e) { return { status: 'threw: ' + String(e) }; }
});
writeFileSync(process.argv[3], JSON.stringify(out));
