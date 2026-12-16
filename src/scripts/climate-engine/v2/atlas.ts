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

export function bindAtlas(root: HTMLElement, cleanup: Cleanup, repaint: () => void, rank: () => void) {
  let layer: RoofLayer = 'output';
  const active = () => root.dataset.atlas === 'on';
  const solar = () => active() && root.dataset.section === 'solar';
  const buttons = root.querySelectorAll<HTMLButtonElement>('[data-roof-layer]');
  const legend = root.querySelector<HTMLElement>('[data-roof-scale]');
  const capacity = root.querySelector<HTMLSelectElement>('[data-roof-capacity]');
  const loss = root.querySelector<HTMLSelectElement>('[data-roof-limit]');
  const tour = root.querySelector<HTMLButtonElement>('[data-roof-tour]');
  let timer = 0;
  function stop() {
    window.clearInterval(timer);
    timer = 0;
    if (tour) tour.textContent = 'Roof tour';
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
    if (timer) { stop(); return; }
    const roofs = [...root.querySelectorAll<HTMLElement>('#solList tr[data-idx]')].slice(0, 3);
    if (!tour || !roofs.length) return;
    let index = 0;
    const next = () => {
      const row = roofs[index];
      if (!solar() || !row?.isConnected || document.hidden) { stop(); return; }
      row.click();
      tour.textContent = `Stop · ${++index}/${roofs.length}`;
    };
    timer = window.setInterval(next, 6500);
    next();
  });
  on(cleanup, root, 'pointerdown', e => { if (e.target !== tour) stop(); }, { capture: true });
  on(cleanup, root, 'keydown', e => { if (e.target !== tour || (e as KeyboardEvent).key === 'Escape') stop(); });
  on(cleanup, document, 'visibilitychange', stop);
  for (const control of [capacity, loss]) on(cleanup, control, 'change', () => { stop(); rank(); });
  observe(cleanup, root, { attributes: true, attributeFilter: ['data-section', 'data-area', 'data-atlas'] }, recordsChanged);
  let wasActive = active();
  function recordsChanged() {
    stop();
    sync();
    if (active() !== wasActive) { wasActive = active(); rank(); }
  }
  cleanup.push(stop);
  return {
    active, solar, layer: () => layer,
    setMapAvailable(available: boolean) {
      for (const button of buttons) {
        if (button.disabled === available) button.disabled = !available;
      }
      if (legend && legend.hidden === available) legend.hidden = !available;
    },
    limits: () => active() ? [Number(capacity?.value ?? 0), Number(loss?.value ?? 1)] as const : [0, 1] as const,
    summary(count: number, kwh: number) {
      const text = root.querySelector<HTMLElement>('[data-roof-total]');
      if (text) text.textContent = count
        ? `${count.toLocaleString()} matches · ${(kwh / 1e6).toFixed(2)} GWh/yr`
        : 'No roofs match. Try a smaller capacity or allow more shade.';
      if (tour) tour.disabled = count === 0;
    },
  };
}
