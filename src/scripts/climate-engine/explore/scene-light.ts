import { solarDayHours, solarElevationDeg } from '../sky.ts';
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

/**
 * Hours between the scene's solar hour and the nearer sunrise or sunset of that day:
 * positive with the sun up, negative after dark. Warmth and window light are read from
 * THIS, not from the sun's height, so a midday sun that is only 13 degrees up (Amsterdam
 * in December) is as neutral as one 80 degrees up in Kolkata.
 */
export function sunEdgeHours(hour: number, doy: number, lat: number): number {
  const day = solarDayHours(doy, lat);
  if (!day) return solarElevationDeg(hour, doy, lat) > 0 ? 12 : -12;   // midnight sun / polar night
  return Math.min(hour - day.sunrise, day.sunset - hour);
}

/**
 * Shared by water, window emission and the hemisphere. No camera-dependent work.
 * `edge` is `sunEdgeHours`. Daylight is full from about an hour after sunrise to an
 * hour before sunset and window light is exactly zero while it is 1; warmth is the
 * golden hour either side of the horizon crossing and zero by two hours out.
 */
export function sceneLight(sun: SunPlacement, edge: number) {
  const daylight = ramp((edge + 0.55) / 1.5);
  const warmth = ramp((edge + 0.6) / 0.45) * ramp((2 - edge) / 1.3);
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
