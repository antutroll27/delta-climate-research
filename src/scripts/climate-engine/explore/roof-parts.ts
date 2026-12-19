/** Sparse, display-only profiles. The heat grid, PV model and inspection IDs keep one row per footprint. */
import * as THREE from 'three';
import profiles from './roof-parts.json';
import { buildRegistry, type BuildingMeta } from './building-pick.ts';

export interface Profile {
  id: string;
  row: number[];
  lower: number;
  cores: { upper: number; rings: number[][][] }[];
}

const candidates: Record<string, Record<string, Profile>> = profiles;
// A review polygon cannot become a production roof by editing its status.
// Promote only an independently surveyed profile with dated public evidence.
const published: Record<string, Record<string, Profile & { evidence: string; surveyed: string }>> = {};

export function roofParts(ward: string, rows: number[][], review: boolean): Map<number, Profile> {
  const result = new Map<number, Profile>();
  const local = ward.split('/').pop()!;
  for (const [index, profile] of Object.entries({ ...(review ? candidates[local] : {}), ...published[local] })) {
    const row = rows[Number(index)];
    if (!row || row.length !== profile.row.length || !profile.row.every((v, i) => v === row[i])) continue;
    result.set(Number(index), profile);
  }
  return result;
}

/** Keep the terrain offset, growth timing and parent centroid common to every part. */
export function steppedRoof(parent: THREE.Shape, profile: Profile) {
  const volumes = [{ shape: parent, bottom: 0, top: profile.lower }];
  const path = (ring: number[][]) => ring.map(([x, y]) => new THREE.Vector2(x, -y));
  for (const core of profile.cores) {
    const shape = new THREE.Shape(path(core.rings[0]));
    shape.holes = core.rings.slice(1).map(ring => new THREE.Path(path(ring)));
    volumes.push({ shape, bottom: profile.lower, top: core.upper });
  }
  return volumes.map(({ shape, top, bottom }) => {
    const mesh = new THREE.ExtrudeGeometry(shape, { depth: top - bottom, bevelEnabled: false });
    mesh.translate(0, 0, bottom);
    return { mesh, top };
  });
}

export function roofRegistry(rows: number[][], parts: Map<number, Profile>): BuildingMeta[] {
  const registry = buildRegistry(rows);
  if (!parts.size) return registry;
  const extra: BuildingMeta[] = [];
  for (const [i, meta] of registry.entries()) {
    const profile = parts.get(meta.idx);
    if (!profile) continue;
    registry[i] = { ...meta, h: profile.lower, stepped: true };
    for (const { upper, rings } of profile.cores) {
      const [core] = buildRegistry([[upper, ...rings[0].flat()]]);
      extra.push({ ...core, idx: meta.idx, bottom: profile.lower, stepped: true });
    }
  }
  return registry.concat(extra);
}
