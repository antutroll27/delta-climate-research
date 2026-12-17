import type { RoiResult, ScenarioResult } from './solar-roi.ts';

export function paintPaybackChart(host: HTMLElement, r: RoiResult | null, money: (n: number) => string): void {
  if (r === null || r.status === 'too_small') {
    host.hidden = true;
    host.replaceChildren();
    return;
  }

  const fast = [-r.fast.upfront, ...r.fast.years.map(row => row.cumulative)];
  const slow = [-r.slow.upfront, ...r.slow.years.map(row => row.cumulative)];
  const horizon = fast.length - 1;
  const previous = host.querySelector<HTMLInputElement>('input[type="range"]')?.valueAsNumber;
  const max = Math.max(0, ...fast, ...slow);
  const min = Math.min(0, ...fast, ...slow);
  const span = max - min || 1;
  const width = 480;
  const height = 154;
  const left = 30;
  const right = width - 16;
  const top = 12;
  const bottom = height - 28;
  const x = (year: number) => left + year / horizon * (right - left);
  const y = (value: number) => top + (max - value + span * .06) / (span * 1.12) * (bottom - top);
  const points = (series: number[]) => series.map((value, year) => `${x(year).toFixed(2)},${y(value).toFixed(2)}`).join(' ');
  const marker = (scenario: ScenarioResult, series: number[]) => {
    const year = scenario.paybackYear;
    return year === null ? '' : `<circle cx="${x(year)}" cy="${y(series[year])}" r="4" fill="var(--sym-solar)" stroke="var(--ink-1)"/>`;
  };
  const yearTicks = [...new Set([0, Math.round(horizon * .2), Math.round(horizon * .8), horizon])];

  host.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" width="100%" role="img"
         aria-label="Cumulative net savings. The solid curve is the faster estimate, the dashed curve is the slower estimate, and yellow dots mark payback.">
      <g fill="none" stroke="var(--line)">
        <path d="M${left} ${top}V${bottom}H${right}"/>
        <path d="M${left} ${y(0)}H${right}"/>
      </g>
      <g fill="var(--ink-2)" font-size="15">
        <text x="${left - 6}" y="${y(0) + 4}" text-anchor="end">0</text>
        ${yearTicks.map(n => `<text x="${x(n)}" y="${height - 10}" text-anchor="middle">${n}</text>`).join('')}
        <text x="${x(horizon / 2)}" y="${height - 10}" text-anchor="middle">Year</text>
      </g>
      <g fill="none" stroke="var(--ink-1)" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">
        <polyline points="${points(fast)}"/>
        <polyline points="${points(slow)}" stroke-dasharray="5 5"/>
      </g>
      ${marker(r.fast, fast)}
      ${marker(r.slow, slow)}
      <line data-payback-cursor y1="${top}" y2="${bottom}" stroke="var(--ink-2)" stroke-opacity=".45"/>
    </svg>
    <label class="sp-note">Explore by year
      <input type="range" min="0" max="${horizon}" step="1">
    </label>
    <p class="sp-note" data-payback-values></p>`;
  const svg = host.querySelector('svg')!;
  const slider = host.querySelector('input')!;
  const cursor = host.querySelector('[data-payback-cursor]')!;
  const values = host.querySelector('[data-payback-values]')!;
  function scrub(year: number): void {
    const position = String(x(year));
    cursor.setAttribute('x1', position);
    cursor.setAttribute('x2', position);
    const text = `Year ${year} · Faster ${money(fast[year])} · Slower ${money(slow[year])}`;
    values.textContent = text;
    slider.value = String(year);
    slider.setAttribute('aria-valuetext', text);
  }
  const scrubAtPointer = (event: PointerEvent) => {
    const matrix = svg.getScreenCTM();
    if (!matrix) return;
    const position = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const year = Math.round((position.x - left) / (right - left) * horizon);
    scrub(Math.min(horizon, Math.max(0, year)));
  };
  svg.addEventListener('pointerdown', scrubAtPointer);
  svg.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse' || event.buttons > 0) scrubAtPointer(event);
  });
  slider.addEventListener('input', () => scrub(slider.valueAsNumber));
  scrub(Math.min(previous ?? horizon, horizon));
  host.hidden = false;
}
