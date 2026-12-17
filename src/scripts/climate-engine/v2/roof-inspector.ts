import type { BuildingMeta } from '../explore/building-pick.ts';
import type { RoofScene } from '../explore/solar-inspector-scene.ts';
import type { PvFile } from '../types.ts';
import { pvRanges } from '../solar-ranges.ts';
import { on, type Cleanup } from './dom.ts';

const percent = (loss: number) => (100 * loss).toFixed(1) + '%';

export function bindRoofInspector(cleanup: Cleanup, getRoof: () => { roof: BuildingMeta; pv: PvFile } | null) {
  const dialog = document.querySelector<HTMLDialogElement>('#roofInspector');
  const trigger = document.getElementById('bcInspect');
  if (!dialog || !trigger) return () => {};
  const node = (id: string) => dialog.querySelector<HTMLElement>('#ri' + id)!;
  const text = (id: string, value: string) => { node(id).textContent = value; };
  const host = node('Scene');
  const style = document.createElement('style');
  cleanup.push(() => style.remove());
  let scene: RoofScene | undefined;
  let generation = 0;
  let base = 0, high = 0;
  function dispose() {
    generation++;
    scene?.destroy();
    scene = undefined;
    host.replaceChildren();
  }
  const close = () => {
    if (dialog.open) dialog.close();
    dispose();
  };
  const update = (raised: boolean) => {
    dialog.dataset.raised = String(raised);
    node('Base').setAttribute('aria-pressed', String(!raised));
    node('Raise').setAttribute('aria-pressed', String(raised));
    text('Loss', percent(raised ? high : base));
    scene?.setRaised(raised);
  };
  on(cleanup, trigger, 'click', async () => {
    const selection = getRoof();
    if (!selection || dialog.open) return;
    const request = ++generation;
    if (!style.isConnected) {
      const css = await import('../../../styles/obos-v2/screens/roof-inspector.css?inline');
      if (generation !== request || !trigger.isConnected) return;
      style.textContent = css.default;
      document.head.append(style);
    }
    const { roof, pv } = selection;
    const i = roof.idx;
    const range = pvRanges(pv, i);
    base = pv.loss[i];
    high = pv.loss_raised[i];
    text('Area', document.getElementById('pname')?.textContent ?? '');
    const name = document.getElementById('bcId')?.textContent?.trim();
    text('Name', name && !name.startsWith('#') ? name + ' · #' + i : 'Roof #' + i);
    text('Capacity', range.kwpLow.toFixed(1) + '–' + range.kwpHigh.toFixed(1) + ' kWp');
    text('Energy', range.kwhLow.toLocaleString() + '–' + range.kwhHigh.toLocaleString() + ' kWh/yr');
    text('Min', percent(pv.loss_strict[i]));
    const scale = Math.max(.1, base, high);
    for (const [key, loss] of [['Flat', base], ['High', high]] as const) {
      text(key + 'Loss', percent(loss));
      node(key + 'Bar').style.width = (100 * loss / scale) + '%';
    }
    const diff = Math.round(base * 1000) - Math.round(high * 1000);
    text('Delta', diff === 0 ? 'Raising the panels makes no visible difference at this precision.'
      : 'Raising the panels by 2 m ' + (diff > 0 ? 'reduces' : 'increases') + ' modelled shade loss by ' +
        (Math.abs(diff) / 10).toFixed(1) + ' percentage point' + (Math.abs(diff) === 10 ? '.' : 's.'));
    const pay = document.querySelector<HTMLButtonElement>('#bcPay');
    node('Pay').hidden = !pay || pay.hidden || pay.disabled;
    text('Basis', node('Pay').hidden ? 'Too small for a useful system.' : 'Payback uses the roof-level estimate.');
    text('Help', 'Loading roof…');
    node('Detail').hidden = true;
    node('Reset').hidden = true;
    update(false);
    dialog.showModal();
    const id = ++generation;
    try {
      const { mountRoofScene } = await import('../explore/solar-inspector-scene.ts');
      if (generation !== id || !dialog.open) return;
      scene = mountRoofScene(host, roof.ring);
      scene.setRaised(dialog.dataset.raised === 'true');
      node('Reset').hidden = false;
      node('Detail').hidden = !scene.hasPanels;
      text('Help', !scene.hasPanels ? 'No panels fit this illustrative layout.' : 'Drag to orbit · Scroll or pinch to zoom');
    } catch {
      if (generation !== id) return;
      host.replaceChildren();
      text('Help', '3D preview unavailable. The roof estimates are still available.');
    }
  });
  on(cleanup, node('Raise'), 'click', () => update(true));
  on(cleanup, node('Base'), 'click', () => update(false));
  on(cleanup, node('Detail'), 'click', () => scene?.detail());
  on(cleanup, node('Reset'), 'click', () => scene?.reset());
  on(cleanup, node('Close'), 'click', close);
  on(cleanup, dialog, 'keydown', e => e.stopPropagation());
  on(cleanup, dialog, 'cancel', e => { e.preventDefault(); close(); });
  on(cleanup, node('Pay'), 'click', () => {
    close();
    document.getElementById('bcPay')?.click();
  });
  cleanup.push(close);
  return close;
}
