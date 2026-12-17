import { solarDayHours } from '../sky.ts';
import type { MapLibreSky, SunPlacement } from './sun-lighting.ts';

export const sceneLights = ['auto', 'dawn', 'morning', 'day', 'evening', 'night'] as const;
export type SceneLight = typeof sceneLights[number];

/** Visual presets in local solar hours. Never pass a preview hour to the heat solver. */
export function sceneHour(mode: SceneLight, automatic: number, doy: number, lat: number): number {
  if (mode === 'auto') return automatic;
  if (mode === 'day') return 13;
  if (mode === 'night') return 22;
  const day = solarDayHours(doy, lat);
  if (!day) return automatic;
  if (mode === 'dawn') return day.sunrise - 0.24;
  if (mode === 'morning') return day.sunrise + 1.45;
  return day.sunset - 0.55;
}

const ramp = (x: number) => Math.min(1, Math.max(0, x));

/** Shared by water, window emission and the hemisphere. No camera-dependent work. */
export function sceneLight(sun: SunPlacement) {
  const e = sun.elevationDeg;
  const daylight = ramp((e + 8) / 24);
  const warmth = ramp((e + 9) / 7) * ramp((30 - e) / 20);
  const morning = sun.x > 0;
  return { daylight, warmth, morning };
}

// Fixed swatches keep setSky stable as the live clock advances.
export function previewSky(mode: SceneLight, base: MapLibreSky): MapLibreSky {
  if (mode === 'auto' || mode === 'day') return base;
  const [sky, horizon] = {
    dawn: ['#373969', '#ecacac'],
    morning: ['#719fca', '#ffe5b6'],
    evening: ['#595481', '#ffaf65'],
    night: ['#080e20', '#273858'],
  }[mode];
  return { ...base, 'sky-color': sky, 'horizon-color': horizon };
}
