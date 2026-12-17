/**
 * THE PAYBACK SHEET'S CONTROLLER (spec 2026-09-30-solar-roi §3.3). It owns the
 * sheet's inputs, recomputes on every change, and prints through solar-copy.ts.
 * It never formats money itself (money/rate are injected) and never stores the
 * tariff: that stays the Solar pane's, and the sheet writes through it, so the
 * card, the pane and the sheet can never disagree.
 *
 * Inputs are validated HERE, before solar-roi.ts sees them (it guards only size):
 * a cost must be in (0, COST_PER_KW_MAX] (a high–low pair is swapped and the swap is
 * said), units outside (0, UNITS_MAX] mean no bill mode (and the sheet says so), and
 * the tariff goes through the pane's own handler, which refuses anything outside
 * (0, TARIFF_MAX]. A result that is still not finite is not painted (`roiFinite`).
 */
import { paintPaybackChart } from './solar-payback-chart.ts';
import type { PvFile } from './types';
import type { PaybackBasis } from './solar-cost.ts';
import { degradationFactor, computeRoi, roofKwhPerKw, roofMaxKw, defaultSizeKw, defaultSystemKw, systemMaxKw, isGross, suggestedSize, roiCsv, MIN_SYSTEM_KW,
  tariffOk, costOk, unitsOk, roiFinite, TARIFF_MAX, COST_PER_KW_MAX, UNITS_MAX,
  type Owner, type RoiResult, type ScenarioResult } from './solar-roi.ts';
import { installedCostPerKw } from './solar-cost.ts';
import { connectionOf, defaultConnection, type ConnectionId } from './solar-tariff.ts';
import { paybackText, savingText, subsidyLine, assumptionsLine, sizingText, surplusText, flatCaveat, ESTIMATE_TAG, capFirst,
  NEEDS_UNITS, grossWarning, loadLimitNote, connectionNote, daytimeRateNote } from './solar-copy.ts';

export interface SheetDeps {
  readonly el: (id: string) => HTMLElement | null;
  readonly basis: PaybackBasis;
  readonly money: (n: number) => string;
  readonly rate: (n: number) => string;
  readonly tariff: () => number | null;
  /** writes the Solar pane's tariff box and fires its input handler */
  readonly setTariff: (v: string) => void;
  readonly csvName: (idx: number) => string;
  /** opens the installer brief for the selected roof */
  readonly printBrief: () => void;
}

export interface SheetRoof { readonly idx: number; readonly pv: PvFile }

export interface PaybackSummary { readonly payback: string; readonly saving: string; readonly assume: string }

export interface PaybackSheet {
  open(roof: SheetRoof, opener: HTMLElement | null): void;
  close(): void;
  summaryFor(roof: SheetRoof): PaybackSummary | null;
  destroy(): void;
}

/** spec §5: a cost per kW outside this band is flagged "unusual" but still computed */
const UNUSUAL_LO = 20_000, UNUSUAL_HI = 150_000;
/** spec §3.3: bill mode warns when more than this share of generation is surplus */
const SURPLUS_WARN = 0.10;
/** The slider spans the household and small-business band; the number box beside it
    covers the whole roof (spec D5 refined: a 700 kW slider cannot be moved in half-kW). */
const SLIDER_MAX_KW = 20;
/** Hyderabad: a roof past 100 kW moves in 5 kW steps, so one drag crosses the whole range; the box beside it takes any size. */
const COARSE_STEP_ABOVE_KW = 100;
/** painted in place of a payback that did not compute to a finite number */
const OUT_OF_RANGE = 'Not computed: an input is out of range. Check the tariff, the cost and the units.';

export function mountPaybackSheet(d: SheetDeps): PaybackSheet {
  const { el } = d;
  const input = (id: string) => el(id) as HTMLInputElement | null;
  const H = d.basis.horizonYears.value;
  const needsUserTariff = d.basis.city === 'hyderabad';
  /** Hyderabad: connections, monthly settlement, a cost that follows size. Any other basis keeps the old sheet. */
  const settled = d.basis.settlement !== undefined;
  let owner: Owner = needsUserTariff ? 'business' : 'home';
  /** the cost the basis proposes for a size, in whole rupees so the boxes and the comparison agree */
  const defaultCost = (kw: number): [number, number] => {
    if (!settled) return [d.basis.costPerKw.value[0], d.basis.costPerKw.value[1]];
    const [lo, hi] = installedCostPerKw(d.basis, kw);
    return [Math.round(lo), Math.round(hi)];
  };
  let cost: [number, number] = defaultCost(3);
  /** the reader has typed a cost; until then the pair follows the size */
  let costEdited = false;
  /** the reader has moved the size; until then it follows the owner */
  let sizePicked = false;
  /** the electricity connection; follows owner and size until the reader picks one */
  let conn: ConnectionId = 'own';
  let connPicked = false;
  /** the last edit entered the pair high–low and it was swapped */
  let swapped = false;
  /** the cost boxes hold something that is not a positive number; the last good pair stands */
  let costBad = false;
  let units: number | null = null;
  /** the units box holds text that is not a positive number (empty is not bad: it is simple mode) */
  let unitsBad = false;
  let size = 3;
  /** the last size typed was outside [1, roof max] and was clamped */
  let clamped = false;
  let roof: SheetRoof | null = null;
  let opener: HTMLElement | null = null;
  let calculatedRate: number | null = null;
  let csvUrl = '';

  const setText = (id: string, s: string) => { const e = el(id); if (e) e.textContent = s; };
  const show = (id: string, on: boolean) => { const e = el(id); if (e) { if (on) e.removeAttribute('hidden'); else e.setAttribute('hidden', ''); } };
  const invalid = (id: string, bad: boolean) => input(id)?.setAttribute('aria-invalid', bad ? 'true' : 'false');
  const billUnits = (): number | null => (units !== null && units > 0 ? units : null);

  /** What the estimate still needs from the reader, Hyderabad only: a home needs its units, "my own rate" needs the rate. */
  function missing(): 'units' | 'tariff' | null {
    if (!settled || !roof || isGross(size, d.basis)) return null;
    if (owner === 'home' && billUnits() === null) return 'units';
    if (conn === 'own') { const t = d.tariff(); if (t === null || !tariffOk(t)) return 'tariff'; }
    return null;
  }
  function assumptionsInputs() {
    if (settled) {
      if (missing() !== null) return null;
      /* above the net-metering limit every unit is sold at the settlement rate; the rate fed in is unused */
      const tariff = isGross(size, d.basis) ? d.basis.settlement!.creditPerKwh.value : conn === 'own' ? d.tariff()! : connectionOf(conn)!.rate;
      return { owner, tariff, connection: conn };
    }
    const tariff = d.tariff();
    return tariff !== null && tariffOk(tariff) ? { owner, tariff } : null;
  }
  type AssumptionsInputs = NonNullable<ReturnType<typeof assumptionsInputs>>;
  function result(r: SheetRoof, sizeKw: number, assumptions: AssumptionsInputs): RoiResult {
    const { owner: who, tariff, connection } = assumptions;
    return computeRoi({ sizeKw, kwhPerKw: roofKwhPerKw(r.pv, r.idx), owner: who, tariff,
      connection: connection === undefined ? undefined : connectionOf(connection),
      costPerKw: cost, unitsPerMonth: billUnits(), basis: d.basis });
  }
  function assume(r: RoiResult, sizeKw: number, assumptions: AssumptionsInputs): string {
    return assumptionsLine({ ...assumptions, sizeKw, costPerKw: cost,
      subsidy: r.status === 'too_small' ? 0 : r.fast.subsidy,
      unitsPerMonth: billUnits(), basis: d.basis }, d.money, d.rate);
  }
  function clearCsv(): void {
    if (csvUrl) { URL.revokeObjectURL(csvUrl); csvUrl = ''; }
    el('spCsv')?.setAttribute('href', '#');
  }
  /** Hyderabad above its first cost band: the default comes from a tender and a regulator, not the installer guides */
  const banded = (): boolean => {
    const first = d.basis.costBands?.value[0]?.maxKw;
    return first !== undefined && first !== null && size > first;
  };
  const costSource = (): string => (settled && banded() ? d.basis.costBands!.source : d.basis.costPerKw.source);
  function costNote(): string {
    const [lo, hi] = cost;
    const def = defaultCost(size);
    const parts: string[] = [];
    if (costBad) parts.push(`A cost must be a positive number up to ${d.money(COST_PER_KW_MAX)} per kW; using the last good pair.`);
    if (swapped) parts.push('Entered high to low, so the two were swapped.');
    if (lo < UNUSUAL_LO || hi > UNUSUAL_HI) parts.push('An unusual cost per kW; still computed.');
    else if (lo === def[0] && hi === def[1]) {
      parts.push(banded()
        ? `Default ${d.money(def[0])}–${d.money(def[1])} per kW at this size, from a 2026 Telangana schools tender and an Uttarakhand regulator benchmark. The price per kW falls as the system grows. Edit it to match an installer's price.`
        : `Default ${d.money(def[0])}–${d.money(def[1])} per kW, from 2026 installer price guides. Edit it to match an installer's price.`);
    } else parts.push(`Your figures; the default was ${d.money(def[0])}–${d.money(def[1])} per kW.`);
    return parts.join(' ');
  }

  const sheet = el('solPay');
  const installed = sheet?.querySelector<HTMLElement>('[data-installed]');
  const generation = sheet?.querySelector<HTMLElement>('[data-generation]');
  const timeline = sheet?.querySelector<HTMLElement>('[data-years]');
  const net = sheet?.querySelector<HTMLElement>('[data-net]');
  const chart = sheet?.querySelector<HTMLElement>('[data-chart]');
  function paintFigures(r: RoiResult | null) {
    if (installed) installed.textContent = cost.map(price => d.money(size * price)).join(' – ');
    if (generation && roof) {
      generation.hidden = r !== null || calculatedRate !== null;
      if (!generation.hidden) {
        const kwh = roofKwhPerKw(roof.pv, roof.idx).map(yieldPerKw =>
          Math.round(size * yieldPerKw * degradationFactor(1, d.basis)).toLocaleString());
        generation.querySelector('output')!.textContent = kwh.join('–') + ' kWh';
      }
    }
    if (net) net.hidden = !r || r.status === 'too_small';
    if (chart) paintPaybackChart(chart, r, d.money);
    if (!timeline) return;
    const first = r?.fast?.paybackYear, last = r?.slow?.paybackYear;
    timeline.hidden = first == null || last == null;
    if (first == null || last == null) return;
    timeline.querySelectorAll('rect').forEach((tick, i) => {
      tick.setAttribute('fill', i + 1 < first ? 'var(--ink-1)' : i + 1 <= last ? 'var(--sym-solar)' : 'var(--line)');
    });
  }

  /** Hyderabad's controls that depend on the owner, the size and the connection. */
  function paintControls(): void {
    if (!settled || !roof) return;
    const st = d.basis.settlement!;
    const gross = isGross(size, d.basis);
    const sel = el('spConn') as unknown as HTMLSelectElement | null;
    if (sel) sel.value = conn;
    /* the rate box belongs to "My own rate" alone */
    const own = conn === 'own';
    show('spTariff', own); show('spTariffNote', own);
    sheet?.querySelector('label[for="spTariff"]')?.toggleAttribute('hidden', !own);
    const g = grossWarning(st.netMaxKw.value, st.creditPerKwh.value, d.rate);
    setText('spGross', gross ? g : '');
    show('spGross', gross);
    const c = connectionOf(conn);
    const note = gross ? '' : [c === null ? '' : daytimeRateNote(c, d.rate), connectionNote(conn, size, owner)].filter((t) => t !== '').join(' ');
    setText('spConnNote', note);
    show('spConnNote', note !== '');
    setText('spLoad', loadLimitNote(owner));
    /* the label says what the box is for; a home cannot be estimated without it */
    const home = owner === 'home';
    const lab = sheet?.querySelector('label[for="spUnits"]');
    if (lab) lab.textContent = home ? 'Use my bill: units a month (needed for a home)' : 'Use my bill (optional): units a month';
    input('spUnits')?.setAttribute('aria-required', home ? 'true' : 'false');
  }

  function paint(): void {
    if (!roof) return;
    const roofMax = roofMaxKw(roof.pv, roof.idx);
    const max = systemMaxKw(roofMax, d.basis);
    const one = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    setText('spSizeOut', (max < roofMax
      ? `${one(size)} kW; the rooftop rules cover systems up to ${one(max)} kW (this roof could take ${one(roofMax)} kW)`
      : `${size.toFixed(1)} kW, of up to ${max.toFixed(1)} kW this roof can take`)
      + (clamped ? `; sizes run from ${MIN_SYSTEM_KW} kW to ${max < roofMax ? one(max) : max.toFixed(1)} kW, so yours was clamped` : ''));
    paintControls();
    const assumptions = assumptionsInputs();
    calculatedRate = assumptions?.tariff ?? null;
    /* A sentence drops the big gold numeral style. */
    const words = (id: string, on: boolean) => el(id)?.classList.toggle('is-words', on);
    if (!assumptions) {
      paintFigures(null);
      show('spCsv', false);
      show('spPrint', false);
      setText('spPayback', missing() === 'units' ? NEEDS_UNITS : 'Enter your tariff to estimate payback.');
      setText('spSaving', '');
      words('spPayback', true);
      words('spSaving', true);
      setText('spAssume', '');
      setText('spSubsidy', owner === 'home' || owner === 'society' ? 'The residential subsidy depends on eligibility.' : subsidyLine(owner, 0, d.money));
      setText('spCostNote', costNote());
      el('spCostNote')?.setAttribute('title', costSource());
      show('spFlat', false);
      setText('spSizing', unitsBad ? `Units must be a positive number up to ${UNITS_MAX.toLocaleString()} a month.` : '');
      show('spSizing', unitsBad);
      show('spWarn', false);
      clearCsv();
      return;
    }
    const r = result(roof, size, assumptions);
    setText('spSubsidy', subsidyLine(owner, r.status === 'too_small' ? 0 : r.fast.subsidy, d.money));
    /* An overflowed figure is invalid input, never "∞": the ceilings should make this unreachable. */
    if (!roiFinite(r)) {
      paintFigures(null);
      show('spCsv', false);
      show('spPrint', false);
      setText('spPayback', OUT_OF_RANGE);
      setText('spSaving', '');
      words('spPayback', true); words('spSaving', true);
      setText('spAssume', assume(r, size, assumptions));
      clearCsv();
      return;
    }
    paintFigures(r);
    show('spCsv', true);
    show('spPrint', true);
    setText('spPayback', paybackText(r, H));
    setText('spSaving', capFirst(savingText(r, d.money, H)));
    words('spPayback', r.status !== 'ok' || r.slow.paybackYear === null);
    words('spSaving', r.status === 'too_small' || r.slow.net < 0);
    setText('spAssume', assume(r, size, assumptions));
    setText('spCostNote', costNote());
    el('spCostNote')?.setAttribute('title', costSource());
    /* Flat mode flatters a home in West Bengal (surplus earns nothing): say so, and point at the bill box. */
    const bill = billUnits();
    const gross = isGross(size, d.basis);
    const caveat = bill === null && !gross ? flatCaveat(owner, d.basis, d.rate) : '';
    setText('spFlat', caveat);
    show('spFlat', caveat !== '');
    if (gross) {
      /* every unit is sold: neither the units nor the connection change the figure */
      show('spSizing', false); show('spWarn', false);
    } else if (bill !== null && r.status !== 'too_small') {
      const own = bill * 12;
      const monthShare = d.basis.settlement?.monthShare.value;
      /* Hyderabad settles each month, so a month's extra power is judged against that month's generation */
      const share = (s: ScenarioResult) => {
        const k = s.years[0]?.kwh ?? 0;
        if (k <= 0) return 0;
        if (monthShare !== undefined) return monthShare.reduce((sum, m) => sum + Math.max(0, k * m - bill), 0) / k;
        return Math.max(0, k - own) / k;
      };
      const sizing = settled && owner !== 'home'
        ? `Your use is taken as ${bill.toLocaleString()} units in every month.`
        : sizingText(bill, suggestedSize(bill, d.basis));
      setText('spSizing', sizing);
      show('spSizing', true);
      const sh: [number, number] = [share(r.slow), share(r.fast)];
      setText('spWarn', surplusText(size, sh, assumptions.tariff, d.basis, d.rate));
      show('spWarn', Math.max(...sh) > SURPLUS_WARN);
    } else if (unitsBad) {
      setText('spSizing', `Units must be a positive number up to ${UNITS_MAX.toLocaleString()} a month; showing the simple estimate.`);
      show('spSizing', true);
      show('spWarn', false);
    } else {
      show('spSizing', false); show('spWarn', false);
    }
    /* The CSV is built on click from the figures as they are then; a stale blob is dropped. */
    clearCsv();
  }

  /* One size, two controls. The slider stops at SLIDER_MAX_KW (Hyderabad: at the roof's limit, in coarser steps for a big roof,
     and for a home still at SLIDER_MAX_KW so a 3 kW system keeps its fine steps); a bigger size typed in the box parks the thumb at
     its end while the box's value is what is computed. */
  function sliderTop(max: number): number {
    return settled && owner !== 'home' ? max : Math.min(SLIDER_MAX_KW, max);
  }
  function configSlider(max: number): void {
    const s = input('spSize');
    if (!s) return;
    if (!settled) { s.max = String(Math.min(SLIDER_MAX_KW, Math.floor(max * 2) / 2)); return; }
    const top = sliderTop(max);
    const step = top > COARSE_STEP_ABOVE_KW ? 5 : top > SLIDER_MAX_KW ? 1 : 0.5;
    /* 0 on a 5 kW step: the thumb's left end reads 1 kW, because setSize lifts anything below the minimum */
    s.step = String(step);
    s.min = step === 5 ? '0' : '1';
    s.max = String(Math.floor(top / step) * step);
  }
  /** Hyderabad: the cost pair follows the size until the reader types one */
  function followCost(): void {
    if (!settled || costEdited) return;
    cost = defaultCost(size);
    const lo = input('spCostLo'), hi = input('spCostHi');
    if (lo) lo.value = String(cost[0]);
    if (hi) hi.value = String(cost[1]);
    invalid('spCostLo', false); invalid('spCostHi', false);
    costBad = false;
    swapped = false;
  }
  /** Hyderabad: the connection follows owner and size until the reader picks one */
  function followConnection(): void {
    if (settled && !connPicked) conn = defaultConnection(owner, size);
  }
  function setSize(v: number, from: 'slider' | 'box' | 'open'): void {
    if (!roof) return;
    const max = systemMaxKw(roofMaxKw(roof.pv, roof.idx), d.basis);
    const c = Math.min(max, Math.max(MIN_SYSTEM_KW, v));
    clamped = from === 'box' && c !== v;
    size = c;
    const s = input('spSize'), n = input('spSizeNum');
    if (s && from !== 'slider') s.value = String(Math.min(size, Number(s.max) || SLIDER_MAX_KW));
    if (n && (from !== 'box' || clamped)) n.value = String(size);
    s?.setAttribute('aria-valuetext', `${size} kW`);
    n?.setAttribute('aria-invalid', 'false');
    followCost();
    followConnection();
  }
  const onSize = () => {
    const v = Number(input('spSize')?.value);
    /* a 5 kW step starts at 0, which setSize lifts to the minimum */
    if (Number.isFinite(v)) { sizePicked = true; setSize(v, 'slider'); }
    paint();
  };
  /* `change` (commit), not `input`: clamping a half-typed "5" for "50" would fight the reader */
  const onSizeNum = () => {
    const n = input('spSizeNum');
    const v = Number(n?.value);
    /* `badInput`: the browser holds text it could not parse, and reports value as '' */
    if (!n || n.validity.badInput || n.value.trim() === '' || !Number.isFinite(v)) {
      n?.setAttribute('aria-invalid', 'true');
      setText('spSizeOut', 'Size must be a number of kW; keeping the last good size.');
      return;
    }
    sizePicked = true;
    setSize(v, 'box');
    paint();
  };
  const onOwner = (e: Event) => {
    const v = (e.target as HTMLInputElement).value;
    if (v === 'home' || v === 'society' || v === 'business' || (v === 'government' && settled)) {
      owner = v;
      if (settled && roof) {
        /* the size and the connection follow the owner until the reader has chosen their own */
        if (!sizePicked) setSize(defaultSystemKw(owner, roof.pv, roof.idx, d.basis), 'open');
        followConnection();
        configSlider(systemMaxKw(roofMaxKw(roof.pv, roof.idx), d.basis));
        const s = input('spSize');
        if (s) s.value = String(Math.min(size, Number(s.max) || SLIDER_MAX_KW));
      }
      paint();
    }
  };
  const onConn = () => {
    const v = (input('spConn') as unknown as HTMLSelectElement | null)?.value;
    if (v === 'home' || v === 'lt-office' || v === 'lt-school' || v === 'ht-office' || v === 'ht-industry' || v === 'own') {
      conn = v;
      connPicked = true;
      paint();
    }
  };
  const onCost = () => {
    const a = Number(input('spCostLo')?.value), b = Number(input('spCostHi')?.value);
    const okA = costOk(a), okB = costOk(b);
    invalid('spCostLo', !okA);
    invalid('spCostHi', !okB);
    costBad = !(okA && okB);
    if (!costBad) {
      /* only an accepted entry is the reader's: a refused one leaves the cost following the size */
      costEdited = true;
      swapped = a > b;
      cost = swapped ? [b, a] : [a, b];
      /* the boxes show the pair as computed, so the note's "swapped" is visible */
      const lo = input('spCostLo'), hi = input('spCostHi');
      if (swapped && lo && hi) { lo.value = String(cost[0]); hi.value = String(cost[1]); }
    }
    paint();
  };
  const onTariff = () => {
    const raw = input('spTariff')?.value ?? '';
    const v = Number(raw);
    /* the pane's handler refuses the same values; this only marks the sheet's own box */
    invalid('spTariff', !tariffOk(v));
    d.setTariff(needsUserTariff && !tariffOk(v) ? '' : raw);
    paint();
  };
  const onUnits = () => {
    const box = input('spUnits');
    const raw = box?.value ?? '';
    const v = Number(raw);
    /* non-numeric text reads back as '' with validity.badInput set: that is bad input, not an empty box */
    const garbled = box?.validity.badInput === true;
    const ok = !garbled && raw.trim() !== '' && unitsOk(v);
    units = ok ? v : null;
    unitsBad = garbled || (raw.trim() !== '' && !ok);
    invalid('spUnits', unitsBad);
    paint();
  };
  const onCsv = (e: Event) => {
    const assumptions = assumptionsInputs();
    if (!roof || !assumptions) { e.preventDefault(); return; }
    const r = result(roof, size, assumptions);
    if (!roiFinite(r)) { e.preventDefault(); return; }
    /* every row carries the tag too: a downloaded sheet travels without the page around it */
    const csv = roiCsv(r, `${assume(r, size, assumptions)} · ${ESTIMATE_TAG}`);
    if (!csv) { e.preventDefault(); return; }
    if (!csvUrl) csvUrl = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = e.currentTarget as HTMLAnchorElement;
    a.href = csvUrl;
    a.download = d.csvName(roof.idx);
  };
  /* THE MODAL, #solBrief's pattern: everything else on the stage is inert while it is
     open. The brief is left alone: it opens FROM the sheet and must stay reachable. */
  const stageOthers = () => Array.from(document.querySelector('.stage')?.children ?? [])
    .filter((k) => k.id !== 'solPay' && k.id !== 'solBrief');
  const isOpen = () => el('solPay')?.hasAttribute('hidden') === false;
  function close(): void {
    if (!isOpen()) return;
    show('solPay', false);
    stageOthers().forEach((k) => k.removeAttribute('inert'));
    opener?.focus();
  }
  /* Escape closes the sheet and stops there: the app's window-level Escape would
     otherwise go on to deselect the roof the reader is returning to. */
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && isOpen()) { close(); e.stopPropagation(); } };
  const onPrint = () => {
    if (needsUserTariff) {
      const assumptions = assumptionsInputs();
      if (!roof || !assumptions || !roiFinite(result(roof, size, assumptions))) return;
    }
    close();
    d.printBrief();
  };

  /* #spTariff's description: when its value is refused (the ceiling is the shared one) */
  if (needsUserTariff) {
    setText('spTariffNote', `Use a rate above 0 and at most ${d.rate(TARIFF_MAX)} per kWh.`);
  } else {
    setText('spTariffNote', `Refused unless more than 0 and at most ${d.rate(TARIFF_MAX)} per kWh; the last good tariff then stands.`);
  }
  input('spSize')?.addEventListener('input', onSize);
  input('spSizeNum')?.addEventListener('change', onSizeNum);
  el('solPay')?.querySelectorAll<HTMLInputElement>('input[name="spOwner"]').forEach((r) => r.addEventListener('change', onOwner));
  input('spCostLo')?.addEventListener('change', onCost);
  input('spCostHi')?.addEventListener('change', onCost);
  input('spTariff')?.addEventListener('input', onTariff);
  input('spUnits')?.addEventListener('input', onUnits);
  el('spConn')?.addEventListener('change', onConn);
  el('spCsv')?.addEventListener('click', onCsv);
  el('spPrint')?.addEventListener('click', onPrint);
  el('spClose')?.addEventListener('click', close);
  document.addEventListener('keydown', onKey);

  return {
    open(r, from) {
      const max = roofMaxKw(r.pv, r.idx);
      if (max < MIN_SYSTEM_KW) return;
      if (!roof || roof.idx !== r.idx || roof.pv !== r.pv) {
        if (needsUserTariff) owner = 'business';
        size = settled ? defaultSystemKw(owner, r.pv, r.idx, d.basis) : defaultSizeKw(max);
        costEdited = false;
        sizePicked = false;
        /* a rate already in the pane opens the sheet on "My own rate"; otherwise the connection follows owner and size */
        connPicked = settled && d.tariff() !== null;
        conn = connPicked ? 'own' : defaultConnection(owner, size);
        if (needsUserTariff) {
          units = null;
          unitsBad = false;
          const bill = input('spUnits');
          if (bill) bill.value = '';
          invalid('spUnits', false);
        }
      }
      roof = r;
      opener = from;
      const n = input('spSizeNum');
      const top = systemMaxKw(max, d.basis);
      configSlider(top);
      if (n) n.max = String(top);
      setSize(size, 'open');
      if (settled) followCost();
      const lo = input('spCostLo'), hi = input('spCostHi');
      if (lo) lo.value = String(cost[0]);
      if (hi) hi.value = String(cost[1]);
      invalid('spCostLo', false); invalid('spCostHi', false);
      costBad = false;
      swapped = false;
      const t = input('spTariff');
      const rate = d.tariff();
      if (t) t.value = rate === null ? '' : rate.toFixed(2);
      invalid('spTariff', false);
      /* the owner the radios show is the owner computed with */
      el('solPay')?.querySelectorAll<HTMLInputElement>('input[name="spOwner"]').forEach((k) => { k.checked = k.value === owner; });
      paint();
      show('solPay', true);
      stageOthers().forEach((k) => k.setAttribute('inert', ''));
      el('spClose')?.focus();
    },
    close,
    summaryFor(r) {
      const max = roofMaxKw(r.pv, r.idx);
      if (max < MIN_SYSTEM_KW) return null;
      const sameRoof = roof?.idx === r.idx && roof.pv === r.pv;
      /* only the reader's own rate comes from the pane; a building rate does not depend on it */
      if (needsUserTariff && (!sameRoof || (conn === 'own' && calculatedRate !== d.tariff()))) return null;
      const sz = sameRoof ? size : defaultSizeKw(max);
      const assumptions = assumptionsInputs();
      if (!assumptions) return null;
      const res = result(r, sz, assumptions);
      if (!roiFinite(res)) return null;
      return { payback: paybackText(res, H), saving: savingText(res, d.money, H), assume: assume(res, sz, assumptions) };
    },
    destroy() {
      input('spSize')?.removeEventListener('input', onSize);
      input('spSizeNum')?.removeEventListener('change', onSizeNum);
      el('solPay')?.querySelectorAll<HTMLInputElement>('input[name="spOwner"]').forEach((r) => r.removeEventListener('change', onOwner));
      input('spCostLo')?.removeEventListener('change', onCost);
      input('spCostHi')?.removeEventListener('change', onCost);
      input('spTariff')?.removeEventListener('input', onTariff);
      input('spUnits')?.removeEventListener('input', onUnits);
      el('spConn')?.removeEventListener('change', onConn);
      el('spCsv')?.removeEventListener('click', onCsv);
      el('spPrint')?.removeEventListener('click', onPrint);
      el('spClose')?.removeEventListener('click', close);
      document.removeEventListener('keydown', onKey);
      if (csvUrl) URL.revokeObjectURL(csvUrl);
    },
  };
}
