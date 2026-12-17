import type { PvFile } from '../types.ts';
import { on, observe, type Cleanup } from './dom.ts';

export type RoofLayer = 'output' | 'shade';

/** Never plot excluded polygons or out-of-ward context as roofs with zero yield.
 * Coordinates are visual only. All numbers in the UI and CSV retain full precision. */
export function solarCoordinates(pv: Pick<PvFile, 'kwh' | 'loss'>, rows: readonly number[]): Float32Array {
  const uv = new Float32Array(pv.kwh.length * 2).fill(-1);
  for (const i of rows) {
    uv[i * 2] = Math.sqrt(Math.min(1, pv.kwh[i] / 200_000));
    uv[i * 2 + 1] = Math.min(1, pv.loss[i] / .25);
  }
  return uv;
}

export function filterRoofs(pv: Pick<PvFile, 'kwp' | 'loss'>, rows: readonly number[], minKw: number, maxLoss: number): number[] {
  return rows.filter(i => pv.kwp[i] >= minKw && pv.loss[i] <= maxLoss);
}

const TOUR_STOP_DURATION_MS = 8_000;

export function bindSolarRelief(
  root: HTMLElement, cleanup: Cleanup, repaint: () => void, rank: () => void,
  onTourEnd?: (interrupted: boolean) => void,
) {
  let layer: RoofLayer = 'output';
  const isSolarSection = () => root.dataset.section === 'solar';
  const buttons = root.querySelectorAll<HTMLButtonElement>('[data-roof-layer]');
  const legend = root.querySelector<HTMLElement>('[data-roof-scale]');
  const capacity = root.querySelector<HTMLSelectElement>('[data-roof-capacity]');
  const loss = root.querySelector<HTMLSelectElement>('[data-roof-limit]');
  const tour = root.querySelector<HTMLButtonElement>('[data-roof-tour]');
  const tourStatus = root.querySelector<HTMLElement>('[data-tour-status]');
  let timer: number | null = null;
  let selectingTourRoof = false;

  function stopTour(interrupted = true) {
    if (timer === null) return;
    window.clearTimeout(timer);
    timer = null;
    root.removeAttribute('data-roof-tour-running');
    repaint();
    if (tour) tour.textContent = 'Play roof tour';
    if (tourStatus) {
      tourStatus.hidden = true;
      tourStatus.textContent = '';
    }
    onTourEnd?.(interrupted);
  }
  function sync() {
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.roofLayer === layer));
    if (legend) legend.textContent = layer === 'output'
      ? '0 to 200+ MWh per roof per year · orange is higher output · square-root scale'
      : '0 to 25%+ annual shade loss · orange is greater loss · strict floors in roof details';
    repaint();
  }
  for (const button of buttons) on(cleanup, button, 'click', () => {
    layer = button.dataset.roofLayer === 'shade' ? 'shade' : 'output';
    sync();
  });
  on(cleanup, tour, 'click', () => {
    if (timer !== null) { stopTour(); return; }
    const roofs = [...root.querySelectorAll<HTMLTableRowElement>('#solList tr[data-idx]')].slice(0, 3);
    if (!tour || !roofs.length || !isSolarSection() || document.hidden) return;
    let index = 0;
    root.setAttribute('data-roof-tour-running', '');
    tour.textContent = 'Stop roof tour';
    function showNextRoof() {
      if (index === roofs.length) { stopTour(false); return; }
      const row = roofs[index];
      if (!isSolarSection() || !row.isConnected || document.hidden) { stopTour(); return; }
      index++;
      if (tourStatus) {
        const roofId = row.cells[0]?.textContent?.trim();
        const yieldKwh = row.cells[2]?.textContent?.trim();
        tourStatus.hidden = false;
        tourStatus.textContent = `${index} of ${roofs.length} · Roof ${roofId} · ${yieldKwh} kWh/yr`;
      }
      timer = window.setTimeout(showNextRoof, TOUR_STOP_DURATION_MS);
      selectingTourRoof = true;
      try {
        row.click();
      } finally {
        selectingTourRoof = false;
      }
    }
    showNextRoof();
  });
  on(cleanup, root, 'pointerdown', e => { if (e.target !== tour) stopTour(); }, { capture: true });
  on(cleanup, root, 'wheel', () => stopTour(), { capture: true, passive: true });
  on(cleanup, root, 'keydown', e => {
    if ((e as KeyboardEvent).key === 'Escape' || e.target !== tour) stopTour();
  }, { capture: true });
  on(cleanup, document, 'visibilitychange', () => { if (document.hidden) stopTour(); });
  for (const control of [capacity, loss]) on(cleanup, control, 'change', () => { stopTour(); rank(); });
  observe(cleanup, root, { attributes: true, attributeFilter: ['data-section', 'data-area'] }, () => {
    stopTour();
    sync();
  });
  cleanup.push(stopTour);
  return {
    isSolarSection, layer: () => layer,
    tourActive: () => selectingTourRoof,
    stopTour,
    setMapAvailable(available: boolean) {
      for (const button of buttons) {
        if (button.disabled === available) button.disabled = !available;
      }
      if (legend && legend.hidden === available) legend.hidden = !available;
    },
    limits: () => [Number(capacity?.value ?? 0), Number(loss?.value ?? 1)] as const,
    summary(count: number, kwh: number) {
      const text = root.querySelector<HTMLElement>('[data-roof-total]');
      if (text) text.textContent = count
        ? `${count.toLocaleString()} matches · ${(kwh / 1e6).toFixed(2)} GWh/yr`
        : 'No roofs match. Try a smaller capacity or allow more shade.';
      if (tour) tour.disabled = count === 0;
    },
  };
}
