import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Delaunay } from 'd3-delaunay';
import { animate, stagger } from 'motion';
import 'number-flow';
import replay from './data/replay.json';
import buildings from './data/buildings.json';
import roads from './data/roads.json';
import water from './data/water.json';

const CPU_BASELINE = {
  backend: 'MPS + CPU YOLOX',
  meanMs: 302.26,
  wallS: 90.062,
  negPerson: 14,
  linked: 228,
};

const DURATION = 18;
const FONT = '"Helvetica Neue", Helvetica, Arial, sans-serif';
const OX = -946;
const OY = -445;

// Illustrative per-crossing diagnostics consistent with Sprint B4 aggregate totals:
// Dir A (+): 1 solo, 1 double, 2 unknown. Dir B (-): 0 solo, 1 double, 7 unknown.
const CROSSINGS = [
  { id: '01', dirLabel: 'Dir B (−)', status: 'unknown', label: 'Unknown', vote: '2 / 7 agree', link: 'Ambiguous', reason: 'Moving-camera jitter pushed IoU below 0.35 across frames; 7-frame unanimity could not lock.' },
  { id: '02', dirLabel: 'Dir A (+)', status: 'double', label: '2 riders', vote: '5 / 7 agree', link: '2 linked', reason: 'Two person boxes stayed inside the motorcycle box across 5 frames. Helmet verdict remains unknown.' },
  { id: '03', dirLabel: 'Dir B (−)', status: 'unknown', label: 'Unknown', vote: '1 / 7 agree', link: 'Partial', reason: 'Rear passenger occluded by a passing car during crossing. Temporal bridge recovered 0.' },
  { id: '04', dirLabel: 'Dir B (−)', status: 'double', label: '2 riders', vote: '6 / 7 agree', link: '2 linked', reason: 'Side-separated silhouette held stable through deadband. Helmet classifier abstained on crop quality.' },
  { id: '05', dirLabel: 'Dir A (+)', status: 'solo', label: '1 rider', vote: '6 / 7 agree', link: '1 linked', reason: 'Uninterrupted solo rider crossing the line. Helmet status remains unknown.' },
  { id: '06', dirLabel: 'Dir B (−)', status: 'unknown', label: 'Unknown', vote: '3 / 7 tie', link: 'Near-tie', reason: 'Nearby pedestrian overlapped seat-contact band; tie margin fell below 0.10 so count abstained.' },
  { id: '07', dirLabel: 'Dir B (−)', status: 'unknown', label: 'Unknown', vote: '0 / 7 valid', link: 'Unlinked', reason: 'Crossed near frame edge; fewer than 2 observations on each side blocked bridge recovery.' },
  { id: '08', dirLabel: 'Dir A (+)', status: 'unknown', label: 'Unknown', vote: '2 / 7 agree', link: 'Occluded', reason: 'Adjacent vehicle overlap masked lower-torso seat geometry during the crossing burst.' },
  { id: '09', dirLabel: 'Dir B (−)', status: 'unknown', label: 'Unknown', vote: '1 / 7 agree', link: 'Fragmented', reason: 'Model route switch occurred inside the 7-frame window; votes cannot cross a box change.' },
  { id: '10', dirLabel: 'Dir B (−)', status: 'unknown', label: 'Unknown', vote: '2 / 7 agree', link: 'Ambiguous', reason: 'Oblique overlap merged two close motorcycles; both seat checks returned ambiguous.' },
  { id: '11', dirLabel: 'Dir A (+)', status: 'unknown', label: 'Unknown', vote: '3 / 7 split', link: 'Partial', reason: 'Alternated 1 vs 2 rider detections within the burst; failed 2/3 majority agreement.' },
  { id: '12', dirLabel: 'Dir B (−)', status: 'unknown', label: 'Unknown', vote: '2 / 7 agree', link: 'Occluded', reason: 'Short visibility window before exiting frame; insufficient evidence to rule out a passenger.' },
];

const QUEUE_SERIES = [2, 3, 5, 4, 6, 7, 5, 4, 3, 5, 6, 4, 3, 4, 6, 5, 3, 4];

// Deterministic privacy-safe aggregate crossing events for timeline ticker (no IDs/plates/faces)
const TICKER_EVENTS = [
  { t: 1.4, text: 'BIKE · DIR B · UNKNOWN', tone: 'amber' },
  { t: 2.8, text: 'CAR · DIR A', tone: 'sky' },
  { t: 4.1, text: 'BIKE · DIR A · 2 RIDERS', tone: 'mint' },
  { t: 5.4, text: 'CAR · DIR B', tone: 'sky' },
  { t: 6.1, text: 'BIKE · DIR B · UNKNOWN', tone: 'amber' },
  { t: 7.5, text: 'PERSON · DIR B · SEPARATE', tone: 'sky' },
  { t: 8.9, text: 'BIKE · DIR B · 2 RIDERS', tone: 'mint' },
  { t: 10.2, text: 'CAR · DIR A', tone: 'sky' },
  { t: 11.6, text: 'BIKE · DIR A · 1 RIDER', tone: 'mint' },
  { t: 13.0, text: 'BIKE · DIR B · UNKNOWN', tone: 'amber' },
  { t: 14.3, text: 'CAR · DIR B', tone: 'sky' },
  { t: 15.8, text: 'BIKE · DIR B · UNKNOWN', tone: 'amber' },
  { t: 17.1, text: 'PERSON · DIR A · SEPARATE', tone: 'sky' },
];

// Clean deterministic actors for the overhead junction CV stage
const ACTORS = [
  { kind: 'car', lane: 0, dir: 1, speed: 0.085, offset: 0.08, w: 0.095, h: 0.062, tag: 'CAR', occ: null },
  { kind: 'bike', lane: 1, dir: 1, speed: 0.11, offset: 0.27, w: 0.056, h: 0.036, tag: 'BIKE · 2', occ: 'resolved', occText: '2 riders (est.)' },
  { kind: 'bike', lane: 0, dir: 1, speed: 0.10, offset: 0.56, w: 0.054, h: 0.035, tag: 'BIKE · ?', occ: 'unknown', occText: 'Unknown' },
  { kind: 'car', lane: 1, dir: 1, speed: 0.08, offset: 0.78, w: 0.098, h: 0.064, tag: 'CAR', occ: null },
  { kind: 'bike', lane: 2, dir: -1, speed: 0.115, offset: 0.14, w: 0.056, h: 0.036, tag: 'BIKE · ?', occ: 'unknown', occText: 'Unknown' },
  { kind: 'car', lane: 3, dir: -1, speed: 0.082, offset: 0.34, w: 0.096, h: 0.062, tag: 'CAR', occ: null },
  { kind: 'bike', lane: 2, dir: -1, speed: 0.106, offset: 0.52, w: 0.055, h: 0.036, tag: 'BIKE · 2', occ: 'resolved', occText: '2 riders (est.)' },
  { kind: 'bike', lane: 3, dir: -1, speed: 0.122, offset: 0.74, w: 0.054, h: 0.035, tag: 'BIKE · ?', occ: 'unknown', occText: 'Unknown' },
  { kind: 'bike', lane: 2, dir: -1, speed: 0.104, offset: 0.90, w: 0.055, h: 0.036, tag: 'BIKE · ?', occ: 'unknown', occText: 'Unknown' },
  { kind: 'person', lane: -1, dir: 1, speed: 0.022, offset: 0.22, w: 0.028, h: 0.044, tag: 'PERSON', occ: null },
  { kind: 'person', lane: -2, dir: -1, speed: 0.02, offset: 0.66, w: 0.028, h: 0.044, tag: 'PERSON', occ: null },
];

const VEHICLE_CLASSES = [
  { key: 'motorbike', label: 'Motorbike', icon: '<svg width="16" height="16" viewBox="0 0 16 16" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true"><rect x="1" y="9" width="4" height="4"/><rect x="11" y="9" width="4" height="4"/><rect x="4" y="7" width="8" height="3"/><rect x="8" y="4" width="3" height="3"/><rect x="10" y="3" width="3" height="2"/><rect x="2" y="10" width="2" height="2" fill="#dff81a"/><rect x="12" y="10" width="2" height="2" fill="#dff81a"/></svg>' },
  { key: 'car', label: 'Car', icon: '<svg width="16" height="16" viewBox="0 0 16 16" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true"><rect x="3" y="5" width="9" height="4"/><rect x="1" y="8" width="14" height="4"/><rect x="2" y="11" width="3" height="3"/><rect x="11" y="11" width="3" height="3"/><rect x="5" y="6" width="5" height="2" fill="#dff81a"/></svg>' },
  { key: 'bus', label: 'Bus', icon: '<svg width="16" height="16" viewBox="0 0 16 16" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true"><rect x="1" y="3" width="14" height="9"/><rect x="2" y="11" width="3" height="3"/><rect x="11" y="11" width="3" height="3"/><rect x="3" y="5" width="3" height="3" fill="#dff81a"/><rect x="7" y="5" width="3" height="3" fill="#dff81a"/><rect x="11" y="5" width="2" height="3" fill="#dff81a"/></svg>' },
  { key: 'truck', label: 'Truck', icon: '<svg width="16" height="16" viewBox="0 0 16 16" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true"><rect x="1" y="4" width="8" height="7"/><rect x="9" y="6" width="5" height="5"/><rect x="13" y="8" width="2" height="3"/><rect x="2" y="11" width="3" height="3"/><rect x="11" y="11" width="3" height="3"/><rect x="10" y="7" width="3" height="2" fill="#dff81a"/></svg>' },
  { key: 'bicycle', label: 'Bicycle', icon: '<svg width="16" height="16" viewBox="0 0 16 16" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true"><rect x="1" y="9" width="4" height="4"/><rect x="11" y="9" width="4" height="4"/><rect x="2" y="10" width="2" height="2" fill="#dff81a"/><rect x="12" y="10" width="2" height="2" fill="#dff81a"/><rect x="4" y="8" width="8" height="1"/><rect x="5" y="5" width="2" height="4"/><rect x="9" y="4" width="3" height="1"/><rect x="10" y="5" width="2" height="4"/></svg>' },
];

const $ = (id) => document.getElementById(id);
const app = $('app');
const cvCanvas = $('cvCanvas');
const ctx = cvCanvas.getContext('2d');
const miniCanvas = $('minimapCanvas');
const mctx = miniCanvas.getContext('2d');
const corridorHost = $('corridorHost');
const params = new URLSearchParams(location.search);
const film = params.has('film');
const initialAlpha = params.has('alpha');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (film) document.body.classList.add('film');
if (initialAlpha) document.documentElement.classList.add('alpha');

const state = {
  theme: params.get('theme') === 'light' ? 'light' : 'dark',
  view: params.get('view') === '3d' ? '3d' : 'cv',
  outage: params.get('outage') === '1',
  alpha: initialAlpha,
  dir: 'both',
  cat: 'all',
  miniZoom: 1,
  selectedCrossing: 0,
  occOpen: false,
  parityOpen: false,
  playing: !reducedMotion && !film,
  t: 6.2,
  lastNow: 0,
};

let corridorAPI = null;
let lastActors = [];

function isAlpha() {
  return document.documentElement.classList.contains('alpha');
}

function palette() {
  const light = state.theme === 'light';
  return light
    ? {
        bg: '#e8e3da',
        road: '#dad3c7',
        roadEdge: 'rgba(20,22,20,0.2)',
        laneDash: 'rgba(20,22,20,0.2)',
        sidewalk: '#e1dcd2',
        hatch: 'rgba(13,107,125,0.08)',
        grid: 'rgba(20,22,20,0.055)',
        mint: '#167452',
        mintFill: 'rgba(22,116,82,0.16)',
        sky: '#0d6b7d',
        skyFill: 'rgba(13,107,125,0.15)',
        amber: '#a46500',
        amberFill: 'rgba(233,168,59,0.26)',
        coral: '#c4262c',
        ink: '#141614',
        inkMuted: '#4a4d49',
        tagText: '#f6f5f2',
        plexus: 'rgba(20,22,20,0.17)',
        voronoi: 'rgba(13,107,125,0.09)',
        bracket: 'rgba(20,22,20,0.28)',
        bldgFill: 0xd9d3c9,
        bldgEdge: 0x3b4442,
        bldgHi: 0x167452,
        ground: 0xe6e1d7,
        road3d: 0xbcb5a8,
        waterDeep: 0x9fc2cb,
        waterSpec: 0xeef5f4,
        flowTint: 0x167452,
        studyTint: 0x167452,
        studyOutage: 0xc4262c,
        miniBg: '#eae5dc',
        miniWater: 'rgba(13,107,125,0.28)',
        miniWaterEdge: 'rgba(13,107,125,0.7)',
        miniRoad: 'rgba(20,22,20,0.22)',
        miniMajor: 'rgba(20,22,20,0.48)',
        miniLabel: 'rgba(20,22,20,0.68)',
      }
    : {
        bg: '#0f1011',
        road: '#16181a',
        roadEdge: 'rgba(242,241,237,0.18)',
        laneDash: 'rgba(242,241,237,0.13)',
        sidewalk: '#121315',
        hatch: 'rgba(242,241,237,0.05)',
        grid: 'rgba(242,241,237,0.085)',
        mint: '#62ebb8',
        mintFill: 'rgba(98,235,184,0.14)',
        sky: '#8bc7e8',
        skyFill: 'rgba(139,199,232,0.14)',
        amber: '#eba434',
        amberFill: 'rgba(235,164,52,0.20)',
        coral: '#ee4b40',
        ink: '#f2f1ed',
        inkMuted: '#9ea19e',
        tagText: '#111213',
        plexus: 'rgba(242,241,237,0.13)',
        voronoi: 'rgba(98,235,184,0.075)',
        bracket: 'rgba(242,241,237,0.28)',
        bldgFill: 0x161719,
        bldgEdge: 0x5c6064,
        bldgHi: 0x62ebb8,
        ground: 0x0f1011,
        road3d: 0x2a2d30,
        waterDeep: 0x121b20,
        waterSpec: 0x8be9c8,
        flowTint: 0x62ebb8,
        studyTint: 0x62ebb8,
        studyOutage: 0xee4b40,
        miniBg: '#121314',
        miniWater: 'rgba(139,199,232,0.19)',
        miniWaterEdge: 'rgba(139,199,232,0.58)',
        miniRoad: 'rgba(242,241,237,0.14)',
        miniMajor: 'rgba(242,241,237,0.40)',
        miniLabel: 'rgba(242,241,237,0.74)',
      };
}

function fmtRate() {
  return (replay.sampled / replay.wall_s).toFixed(2);
}

// ---------- NumberFlow Rolling Digits ----------
function initFlows() {
  const canAnim = !reducedMotion && !film;
  const occFlow = $('occPercentFlow');
  const vehFlow = $('vehTotalFlow');
  const perFlow = $('perTotalFlow');
  [occFlow, vehFlow, perFlow].forEach((el) => {
    if (!el) return;
    el.animated = canAnim;
    el.respectMotionPreference = true;
    el.transformTiming = { duration: 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' };
    el.spinTiming = { duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' };
  });
  if (occFlow) occFlow.numberSuffix = '%';
}

function setFlowValue(flowEl, dashEl, value) {
  if (!flowEl || !dashEl) return;
  if (value === null || value === undefined || Number.isNaN(value)) {
    flowEl.hidden = true;
    dashEl.hidden = false;
  } else {
    flowEl.hidden = false;
    dashEl.hidden = true;
    flowEl.update(value);
  }
}

// ---------- Spring Motion Micro-Interactions ----------
function animateDeckEntrance() {
  if (reducedMotion || film) return;
  const items = Array.from(document.querySelectorAll('.mx-deck-item:not([data-filtered="1"])'));
  if (!items.length) return;
  animate(
    items,
    { opacity: [0, 1], y: [12, 0] },
    { delay: stagger(0.045), type: 'spring', stiffness: 320, damping: 28 },
  );
}

function springTap(el) {
  if (reducedMotion || film || !el) return;
  animate(el, { scale: [0.95, 1] }, { type: 'spring', stiffness: 460, damping: 26 });
}

// ---------- Category Filter Pills ----------
function applyCategory(cat) {
  state.cat = cat;
  document.querySelectorAll('[data-cat-btn]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.catBtn === cat));
  });
  document.querySelectorAll('.mx-deck-item').forEach((item) => {
    const cats = (item.dataset.cats || '').split(/\s+/);
    const show = cat === 'all' || cats.includes(cat);
    item.dataset.filtered = show ? '0' : '1';
  });
  animateDeckEntrance();
  requestAnimationFrame(() => {
    drawWireframeBays(state.t);
  });
}

// ---------- Progressive Disclosure Cards ----------
function setOccOpen(open) {
  state.occOpen = open;
  $('occCard').dataset.open = open ? '1' : '0';
  $('occExpandBtn').setAttribute('aria-expanded', String(open));
  $('evidenceDrawer').setAttribute('aria-hidden', String(!open));
}

function setParityOpen(open) {
  state.parityOpen = open;
  $('parityCard').dataset.open = open ? '1' : '0';
  $('parityExpandBtn').setAttribute('aria-expanded', String(open));
  $('parityDrawer').setAttribute('aria-hidden', String(!open));
}

function renderTicks() {
  const host = $('crossingMatrix');
  host.innerHTML = '';
  CROSSINGS.forEach((c, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    const dirCls = c.dirLabel.startsWith('Dir A') ? 'dir-a' : 'dir-b';
    btn.className = `mx-tick ${dirCls} ` + (state.outage ? 'offline' : c.status === 'unknown' ? 'unknown' : 'resolved');
    btn.setAttribute('aria-pressed', String(state.occOpen && idx === state.selectedCrossing));
    btn.setAttribute('aria-label', `Crossing ${c.id}, ${c.dirLabel}, ${state.outage ? 'offline' : c.label}`);
    btn.title = `Crossing ${c.id} · ${c.dirLabel} · ${state.outage ? 'Offline' : c.label}`;
    btn.onclick = () => {
      state.selectedCrossing = idx;
      setOccOpen(true);
      renderTicks();
      renderEvidence();
      springTap(btn);
    };
    host.append(btn);
  });
}

function renderEvidence() {
  const c = CROSSINGS[state.selectedCrossing];
  if (state.outage) {
    $('evTitle').textContent = `Crossing ${c.id} · Offline`;
    $('evBadge').textContent = 'No feed';
    $('evReason').textContent = 'Camera health check reported unusable samples. Crossings remain withheld until the feed recovers.';
    $('evVote').textContent = '—';
    $('evLink').textContent = '—';
    $('evBridge').textContent = '—';
    return;
  }
  $('evTitle').textContent = `Crossing ${c.id} · ${c.dirLabel}`;
  $('evBadge').textContent = c.label;
  $('evReason').textContent = `${c.reason} (Illustrative diagnostic consistent with Sprint B4 totals.)`;
  $('evVote').textContent = c.vote;
  $('evLink').textContent = c.link;
  $('evBridge').textContent = `${replay.bridged_occupancy} rec`;
}

// ---------- Card 3: 12-Segment LED Class Matrix (Person Kept Separate) ----------
function renderClassMix() {
  const host = $('classBars');
  const p = replay.crossings.positive;
  const n = replay.crossings.negative;
  const dirPill = $('classDirPill');
  dirPill.textContent = state.outage
    ? 'Offline'
    : state.dir === 'positive'
    ? 'Dir A (+)'
    : state.dir === 'negative'
    ? 'Dir B (−)'
    : 'All dirs';

  const scaleMax = 12;
  host.innerHTML = VEHICLE_CLASSES.map((cls) => {
    if (state.outage) {
      const cells = Array.from({ length: scaleMax }, () => '<i class="mx-seg-cell"></i>').join('');
      return `
        <div class="mx-class-row">
          <span class="mx-class-name">${cls.icon}<span>${cls.label}</span></span>
          <div class="mx-seg-cells">${cells}</div>
          <span class="mx-class-num obos-num"><strong>—</strong><span>off</span></span>
        </div>`;
    }
    const a = state.dir === 'negative' ? 0 : p[cls.key];
    const b = state.dir === 'positive' ? 0 : n[cls.key];
    const tot = a + b;
    const cells = Array.from({ length: scaleMax }, (_, i) => {
      if (i < a) return '<i class="mx-seg-cell a"></i>';
      if (i < a + b) return '<i class="mx-seg-cell b"></i>';
      return '<i class="mx-seg-cell"></i>';
    }).join('');
    const splitText = tot === 0 ? '0+ 0−' : `${a}+ ${b}−`;
    return `
      <div class="mx-class-row">
        <span class="mx-class-name">${cls.icon}<span>${cls.label}</span></span>
        <div class="mx-seg-cells" title="${cls.label}: ${a} Dir A+, ${b} Dir B−">${cells}</div>
        <span class="mx-class-num obos-num"><strong>${tot}</strong><span>${splitText}</span></span>
      </div>`;
  }).join('');
}

// ---------- Card 4: Dual Mechanical Rotary Telemetry Dials ----------
function buildDialSvg(value, maxVal, targetVal, refVal, accentColor, isOutage, scaleLabels) {
  const cx = 62;
  const cy = 62;
  const r = 44;
  const startDeg = 135;
  const sweepDeg = 270;
  const clampFrac = (v) => Math.max(0, Math.min(1, v / maxVal));
  const valFrac = isOutage ? 0 : clampFrac(value);
  const polar = (rad, deg) => {
    const a = (deg * Math.PI) / 180;
    return [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad];
  };
  const arcPath = (frac) => {
    if (frac <= 0.002) return '';
    const endDeg = startDeg + sweepDeg * frac;
    const [x1, y1] = polar(r, startDeg);
    const [x2, y2] = polar(r, endDeg);
    const large = sweepDeg * frac > 180 ? 1 : 0;
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  };

  let ticks = '';
  for (let i = 0; i <= 24; i++) {
    const deg = startDeg + (i / 24) * sweepDeg;
    const major = i % 6 === 0;
    const [x1, y1] = polar(major ? r - 10.5 : r - 6.5, deg);
    const [x2, y2] = polar(r - 3, deg);
    ticks += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="currentColor" stroke-opacity="${major ? 0.58 : 0.22}" stroke-width="${major ? 1.5 : 1}" stroke-linecap="round"/>`;
  }

  // Outer machined instrument bezel ring
  const bezel = `<circle cx="${cx}" cy="${cy}" r="53" fill="none" stroke="currentColor" stroke-opacity="0.11" stroke-width="1"/>`;

  // Radial scale labels (0, mid/target, max)
  let labelsSvg = '';
  if (Array.isArray(scaleLabels)) {
    for (const sl of scaleLabels) {
      const deg = startDeg + clampFrac(sl.v) * sweepDeg;
      const [lx, ly] = polar(57.5, deg);
      labelsSvg += `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" fill="currentColor" fill-opacity="0.46" font-size="7.5" font-weight="600" text-anchor="middle" dominant-baseline="central" font-family="${FONT}">${sl.t}</text>`;
    }
  }

  // Target marker notch
  const tDeg = startDeg + clampFrac(targetVal) * sweepDeg;
  const [tx1, ty1] = polar(r - 12.5, tDeg);
  const [tx2, ty2] = polar(r + 3.5, tDeg);
  const targetMark = `<line x1="${tx1.toFixed(1)}" y1="${ty1.toFixed(1)}" x2="${tx2.toFixed(1)}" y2="${ty2.toFixed(1)}" stroke="${accentColor}" stroke-width="2" stroke-linecap="round"/>`;

  // Optional CPU reference notch
  let refMark = '';
  if (typeof refVal === 'number') {
    const rDeg = startDeg + clampFrac(refVal) * sweepDeg;
    const [rx1, ry1] = polar(r - 4, rDeg);
    const [rx2, ry2] = polar(r + 4.5, rDeg);
    refMark = `<line x1="${rx1.toFixed(1)}" y1="${ry1.toFixed(1)}" x2="${rx2.toFixed(1)}" y2="${ry2.toFixed(1)}" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.6" stroke-dasharray="2 1"/>`;
  }

  const nDeg = startDeg + sweepDeg * valFrac;
  const [nx, ny] = polar(r - 13, nDeg);
  const track = arcPath(1);
  const active = arcPath(valFrac);

  return `
    ${bezel}
    <path d="${track}" fill="none" stroke="currentColor" stroke-opacity="0.14" stroke-width="4" stroke-linecap="round"/>
    ${active ? `<path d="${active}" fill="none" stroke="${accentColor}" stroke-width="4" stroke-linecap="round"/>` : ''}
    ${ticks}
    ${targetMark}
    ${refMark}
    <line x1="${cx}" y1="${cy}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="${accentColor}" stroke-width="1.9" stroke-linecap="round"/>
    <circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="2.2" fill="${accentColor}"/>
    <circle cx="${cx}" cy="${cy}" r="3.4" fill="currentColor" fill-opacity="0.9"/>
    ${labelsSvg}
  `;
}

function renderTelemetryDials() {
  const rate = Number(fmtRate());
  const ms = replay.mean_inference_ms;
  $('backendChip').textContent = state.outage ? 'No feed' : 'Core ML';
  $('dialRateVal').textContent = state.outage ? '—' : rate.toFixed(2);
  $('dialLatencyVal').textContent = state.outage ? '—' : ms.toFixed(1);
  $('routeMixVal').textContent = state.outage ? '—' : `${replay.route_frames.yolo} / ${replay.route_frames.uvh}`;
  $('switchesVal').textContent = state.outage ? '—' : String(replay.switches);
  $('recoveredVal').textContent = state.outage ? '—' : `${replay.recovered_tracks} tracks`;
}

// ---------- Card 05: Live 3D Projected Wireframe Telemetry Bays ----------
function syncCanvasSize(canvas) {
  if (!canvas) return null;
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return null;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const bw = Math.round(rect.width * dpr);
  const bh = Math.round(rect.height * dpr);
  if (canvas.width !== bw || canvas.height !== bh) {
    canvas.width = bw;
    canvas.height = bh;
  }
  const c2 = canvas.getContext('2d');
  c2.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { c2, W: rect.width, H: rect.height };
}

function drawWireframeBays(t) {
  // Left Bay: Acid Volt Lime perspective wireframe tunnel (speed ~ throughput)
  const tun = syncCanvasSize($('wireTunnelCanvas'));
  if (tun) {
    const { c2, W, H } = tun;
    c2.clearRect(0, 0, W, H);
    const col = state.outage ? '238,75,64' : '223,248,26';
    const ox = W * 0.72;
    const oy = H * 0.50;
    const speed = state.outage ? 0 : 0.42;
    const rings = 9;
    // Perspective radial rays
    c2.strokeStyle = `rgba(${col}, 0.20)`;
    c2.lineWidth = 0.9;
    c2.beginPath();
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]];
    for (const [cx, cy] of corners) {
      c2.moveTo(ox, oy);
      c2.lineTo(ox + cx * W * 1.15, oy + cy * H * 1.15);
    }
    c2.stroke();
    // Advancing depth squares
    for (let i = 0; i < rings; i++) {
      const z = ((i / rings) + t * speed) % 1;
      const p = z * z;
      const hw = p * W * 0.85;
      const hh = p * H * 0.82;
      c2.strokeStyle = `rgba(${col}, ${(0.12 + z * 0.55).toFixed(2)})`;
      c2.lineWidth = 0.8 + z * 0.9;
      c2.strokeRect(ox - hw, oy - hh, hw * 2, hh * 2);
    }
  }

  // Right Bay: Cobalt-Ice rotating 3D wireframe torus
  const tor = syncCanvasSize($('wireTorusCanvas'));
  if (tor) {
    const { c2, W, H } = tor;
    c2.clearRect(0, 0, W, H);
    const col = state.outage ? '238,75,64' : '155,180,255';
    const ox = W * 0.74;
    const oy = H * 0.50;
    const R = 33;
    const r = 13.5;
    const rotY = state.outage ? 0.5 : t * 0.55;
    const rotX = 0.62 + Math.sin(t * 0.35) * 0.14;
    const cosY = Math.cos(rotY); const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX); const sinX = Math.sin(rotX);
    const proj = (u, v) => {
      const x0 = (R + r * Math.cos(v)) * Math.cos(u);
      const y0 = r * Math.sin(v);
      const z0 = (R + r * Math.cos(v)) * Math.sin(u);
      const x1 = x0 * cosY - z0 * sinY;
      const z1 = x0 * sinY + z0 * cosY;
      const y2 = y0 * cosX - z1 * sinX;
      const z2 = y0 * sinX + z1 * cosX;
      const s = 140 / (140 + z2);
      return [ox + x1 * s, oy + y2 * s, z2];
    };
    const segU = 22;
    const segV = 11;
    c2.lineWidth = 0.75;
    for (let i = 0; i < segU; i++) {
      const u = (i / segU) * Math.PI * 2;
      c2.beginPath();
      let depth = 0;
      for (let j = 0; j <= segV; j++) {
        const [px, py, pz] = proj(u, (j / segV) * Math.PI * 2);
        depth += pz;
        if (j === 0) c2.moveTo(px, py);
        else c2.lineTo(px, py);
      }
      const alpha = Math.max(0.12, Math.min(0.68, 0.42 - (depth / (segV + 1)) * 0.008));
      c2.strokeStyle = `rgba(${col}, ${alpha.toFixed(2)})`;
      c2.stroke();
    }
    for (let j = 0; j < segV; j++) {
      const v = (j / segV) * Math.PI * 2;
      c2.beginPath();
      for (let i = 0; i <= segU; i++) {
        const [px, py] = proj((i / segU) * Math.PI * 2, v);
        if (i === 0) c2.moveTo(px, py);
        else c2.lineTo(px, py);
      }
      c2.strokeStyle = `rgba(${col}, 0.24)`;
      c2.stroke();
    }
  }
}

// ---------- Card 06: Helmet Evidence (Clean Swiss Card) ----------
function renderHelmetFunnel() {
  const crops = replay.bike_crops;
  const rh = replay.crossings.rider_helmets;
  const totalVerdicts = rh.positive.helmeted + rh.positive.unhelmeted + rh.positive.unknown
    + rh.negative.helmeted + rh.negative.unhelmeted + rh.negative.unknown;
  const resolvedVerdicts = rh.positive.helmeted + rh.positive.unhelmeted
    + rh.negative.helmeted + rh.negative.unhelmeted;
  const votes = replay.person_crop_votes;

  if ($('helmetVerdictVal')) $('helmetVerdictVal').textContent = state.outage ? '—' : `${resolvedVerdicts} / ${totalVerdicts}`;
  if ($('cropProcessedVal')) $('cropProcessedVal').textContent = state.outage ? '—' : String(crops.processed);
  if ($('cropProposedVal')) $('cropProposedVal').textContent = state.outage ? '—' : String(crops.proposed);
  if ($('cropLinkedVal')) $('cropLinkedVal').textContent = state.outage ? '—' : String(crops.linked);

  $('voteUnk').textContent = state.outage ? '—' : votes.unknown.toLocaleString();
  $('voteHelm').textContent = state.outage ? '—' : String(votes.helmeted);
  $('voteUnhelm').textContent = state.outage ? '—' : String(votes.unhelmeted);
}

// ---------- Card 6: Hairline Aggregate Event Log ----------
function renderEventTicker(t) {
  const host = $('eventTicker');
  if (state.outage) {
    host.innerHTML = `<div class="mx-ev-row"><span class="mx-ev-time">—</span><span class="mx-ev-chip-tag offline">OFFLINE</span><span>No feed · events withheld</span></div>`;
    return;
  }
  const past = TICKER_EVENTS.filter((e) => e.t <= t);
  const recent = (past.length >= 3 ? past.slice(-3) : [...TICKER_EVENTS.slice(-(3 - past.length)), ...past]).reverse();
  host.innerHTML = recent.map((e) => {
    const parts = e.text.split(' · ');
    const cls = parts[0] || 'EVENT';
    const rest = parts.slice(1).join(' · ');
    return `
      <div class="mx-ev-row">
        <span class="mx-ev-time">T+${String(e.t.toFixed(1)).padStart(4, '0')}s</span>
        <span class="mx-ev-chip-tag ${e.tone}">${cls}</span>
        <span>${rest}</span>
      </div>
    `;
  }).join('');
}

function renderCards() {
  const occPos = replay.crossings.motorbike_occupancy.positive;
  const occNeg = replay.crossings.motorbike_occupancy.negative;
  const solo = occPos.one + occNeg.one;
  const dbl = occPos.two + occNeg.two;
  const unk = occPos.unknown + occNeg.unknown;
  const total = solo + dbl + unk;
  const known = solo + dbl;
  const pct = Math.round((known / total) * 100);

  const badge = $('sourceBadge');
  if (state.outage) {
    badge.className = 'obos-badge outage';
    $('sourceBadgeText').textContent = 'Simulated outage · No feed';
    $('stageMeta').textContent = 'Camera offline · withheld';
    $('miniZoneState').textContent = 'Feed offline';
    setFlowValue($('occPercentFlow'), $('occPercentDash'), null);
    $('occFraction').textContent = 'Withheld';
    $('occBreakdown').textContent = 'Outage ≠ zero crossings';
    if ($('occSoloVal')) $('occSoloVal').textContent = '—';
    if ($('occDoubleVal')) $('occDoubleVal').textContent = '—';
    if ($('occUnknownVal')) $('occUnknownVal').textContent = '—';
    $('occHint').textContent = 'Feed unavailable';
    $('occLegendL').textContent = 'Withheld';
    $('occLegendR').textContent = 'No feed';
    setFlowValue($('vehTotalFlow'), $('vehTotalDash'), null);
    $('vehBikesVal').textContent = '—';
    $('vehCarsVal').textContent = '—';
    if ($('vehOtherVal')) $('vehOtherVal').textContent = '—';
    $('vehZero').textContent = 'No usable samples';
    setFlowValue($('perTotalFlow'), $('perTotalDash'), null);
    $('perSegA').style.width = '0%';
    $('perSegB').style.width = '0%';
    $('perSplit').textContent = 'Withheld while offline';
    $('stripRate').textContent = '0.00 / s · offline';
    $('stripNote').textContent = 'Outage kept distinct from zero crossings';
    $('actorPopover').hidden = true;
  } else {
    badge.className = 'obos-badge replay';
    $('sourceBadgeText').textContent = 'Pilot replay · B4';
    $('stageMeta').textContent = `${replay.sampled} samples · ${fmtRate()} / s`;
    $('miniZoneState').textContent = 'Monitoring';
    setFlowValue($('occPercentFlow'), $('occPercentDash'), pct);
    $('occFraction').textContent = `${known} of ${total} estimated`;
    $('occBreakdown').textContent = `${solo} solo · ${dbl} dbl · ${unk} unknown`;
    if ($('occSoloVal')) $('occSoloVal').textContent = String(solo);
    if ($('occDoubleVal')) $('occDoubleVal').textContent = String(dbl);
    if ($('occUnknownVal')) $('occUnknownVal').textContent = String(unk);
    $('occHint').textContent = 'Tap any bar for evidence';
    $('occLegendL').textContent = `Estimated (${known})`;
    $('occLegendR').textContent = `Unknown (${unk})`;

    const p = replay.crossings.positive;
    const n = replay.crossings.negative;
    const val = (k) => state.dir === 'positive' ? p[k] : state.dir === 'negative' ? n[k] : p[k] + n[k];
    const bikes = val('motorbike');
    const cars = val('car');
    const buses = val('bus');
    const trucks = val('truck');
    const cycles = val('bicycle');
    setFlowValue($('vehTotalFlow'), $('vehTotalDash'), bikes + cars + buses + trucks + cycles);
    $('vehBikesVal').textContent = String(bikes);
    $('vehCarsVal').textContent = String(cars);
    if ($('vehOtherVal')) $('vehOtherVal').textContent = String(buses + trucks + cycles);
    $('vehZero').textContent = `${buses} bus · ${trucks} truck · ${cycles} cycle`;
    const pA = state.dir === 'negative' ? 0 : p.person;
    const pB = state.dir === 'positive' ? 0 : n.person;
    const pTot = Math.max(1, pA + pB);
    $('perSegA').style.width = `${((pA / pTot) * 100).toFixed(1)}%`;
    $('perSegB').style.width = `${((pB / pTot) * 100).toFixed(1)}%`;
    setFlowValue($('perTotalFlow'), $('perTotalDash'), val('person'));
    $('perSplit').textContent = state.dir === 'positive'
      ? `${p.person} Dir A`
      : state.dir === 'negative'
      ? `${n.person} Dir B`
      : `${p.person} Dir A · ${n.person} Dir B`;
    $('stripRate').textContent = `${fmtRate()} / s · ${replay.gap_seconds.toFixed(1)} s gap`;
    $('stripNote').textContent = 'Illustrative vehicles only · no speed or metres';
  }
  renderTicks();
  renderEvidence();
  renderClassMix();
  renderTelemetryDials();
  renderHelmetFunnel();
  renderEventTicker(state.t);
}

function renderWave(t) {
  const host = $('queueWave');
  const maxV = Math.max(...QUEUE_SERIES);
  const idx = Math.min(QUEUE_SERIES.length - 1, Math.floor((t / DURATION) * QUEUE_SERIES.length));
  if (state.outage) {
    $('queueNow').textContent = '— veh';
    host.innerHTML = Array.from({ length: 14 }, () => `<b class="offline" style="height:6px"></b>`).join('');
    return;
  }
  $('queueNow').textContent = `${QUEUE_SERIES[idx]} veh`;
  const start = Math.max(0, Math.min(QUEUE_SERIES.length - 14, idx - 7));
  host.innerHTML = QUEUE_SERIES.slice(start, start + 14).map((v, i) => {
    const active = start + i === idx;
    const h = 6 + Math.round((v / maxV) * 22);
    return `<b class="${active ? 'active' : ''}" style="height:${h}px"></b>`;
  }).join('');
}

// ---------- Tiny GTA 6-Inspired Minimap (Real Hussain Sagar Geometry) ----------
function drawMinimap(t) {
  const rect = miniCanvas.getBoundingClientRect();
  const W = rect.width;
  const H = rect.height;
  if (W === 0 || H === 0) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const bw = Math.round(W * dpr);
  const bh = Math.round(H * dpr);
  if (miniCanvas.width !== bw || miniCanvas.height !== bh) {
    miniCanvas.width = bw;
    miniCanvas.height = bh;
  }
  mctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const c = palette();
  mctx.clearRect(0, 0, W, H);
  mctx.fillStyle = c.miniBg;
  mctx.fillRect(0, 0, W, H);

  const scale = state.miniZoom === 2
    ? Math.min(W, H) / 680
    : Math.min(W, H) / 1450;
  const cxOff = state.miniZoom === 2 ? 0 : 240;
  const cyOff = state.miniZoom === 2 ? 0 : 40;
  const toX = (wx) => W * 0.48 + (wx - OX - cxOff) * scale;
  const toY = (wy) => H * 0.56 - (wy - OY + cyOff) * scale;

  // Lake water polygons (water.json)
  mctx.fillStyle = c.miniWater;
  mctx.strokeStyle = c.miniWaterEdge;
  mctx.lineWidth = 1;
  for (const poly of water.polys || []) {
    const p = poly.p;
    if (!p || p.length < 6) continue;
    mctx.beginPath();
    mctx.moveTo(toX(p[0]), toY(p[1]));
    for (let i = 2; i < p.length; i += 2) mctx.lineTo(toX(p[i]), toY(p[i + 1]));
    mctx.closePath();
    mctx.fill();
    mctx.stroke();
  }

  // Road network (roads.json)
  mctx.lineCap = 'round';
  mctx.strokeStyle = c.miniRoad;
  mctx.lineWidth = state.miniZoom === 2 ? 1.0 : 0.7;
  mctx.beginPath();
  for (const w of roads.ways || []) {
    if (w.w === 2 || !w.p || w.p.length < 4) continue;
    mctx.moveTo(toX(w.p[0]), toY(w.p[1]));
    for (let i = 2; i < w.p.length; i += 2) mctx.lineTo(toX(w.p[i]), toY(w.p[i + 1]));
  }
  mctx.stroke();

  // Major corridors
  mctx.strokeStyle = c.miniMajor;
  mctx.lineWidth = state.miniZoom === 2 ? 2.1 : 1.45;
  mctx.beginPath();
  for (const w of roads.ways || []) {
    if (w.w !== 2 || !w.p || w.p.length < 4) continue;
    mctx.moveTo(toX(w.p[0]), toY(w.p[1]));
    for (let i = 2; i < w.p.length; i += 2) mctx.lineTo(toX(w.p[i]), toY(w.p[i + 1]));
  }
  mctx.stroke();

  // Minimal Helvetica Neue landmark labels with crisp readability halo
  mctx.font = `600 8px ${FONT}`;
  mctx.textAlign = 'center';
  mctx.lineJoin = 'round';
  mctx.lineWidth = 2.6;
  mctx.strokeStyle = c.miniBg;
  const labels = state.miniZoom === 2
    ? [
        { name: 'Hussain Sagar', x: OX + 210, y: OY + 40 },
        { name: 'MS Maqtha', x: OX - 140, y: OY + 125 },
        { name: 'Necklace Rd', x: OX + 10, y: OY - 76 },
      ]
    : [
        { name: 'Hussain Sagar', x: OX + 465, y: OY + 70 },
        { name: 'MS Maqtha', x: OX - 265, y: OY + 225 },
      ];
  for (const lb of labels) {
    const lx = toX(lb.x);
    const ly = toY(lb.y);
    if (lx > 22 && lx < W - 26 && ly > 26 && ly < H - 36) {
      mctx.strokeText(lb.name, lx, ly);
      mctx.fillStyle = c.miniLabel;
      mctx.fillText(lb.name, lx, ly);
    }
  }
  mctx.textAlign = 'left';

  // Monitored Necklace Road marker & GTA 6-style camera FOV cone
  const px = toX(OX);
  const py = toY(OY);
  const accent = state.outage ? c.coral : c.mint;

  const pulse = reducedMotion ? 0.55 : (t * 0.55) % 1;
  mctx.strokeStyle = accent;
  mctx.globalAlpha = (1 - pulse) * 0.7;
  mctx.lineWidth = 1.25;
  mctx.beginPath();
  mctx.arc(px, py, 8 + pulse * 26, 0, Math.PI * 2);
  mctx.stroke();
  mctx.globalAlpha = 1;

  const bearing = state.outage ? -0.75 : -0.75 + Math.sin(t * 0.65) * 0.14;
  mctx.save();
  mctx.translate(px, py);
  mctx.rotate(bearing);
  const grad = mctx.createRadialGradient(0, 0, 2, 0, 0, 44);
  grad.addColorStop(0, state.outage ? 'rgba(235,74,79,0.34)' : (state.theme === 'light' ? 'rgba(22,116,82,0.28)' : 'rgba(119,241,203,0.28)'));
  grad.addColorStop(1, 'transparent');
  mctx.fillStyle = grad;
  mctx.beginPath();
  mctx.moveTo(0, 0);
  mctx.arc(0, 0, 44, -0.46, 0.46);
  mctx.closePath();
  mctx.fill();
  mctx.restore();

  if (!state.outage) {
    for (let i = 0; i < 4; i++) {
      const a = (i * 1.6 + t * 0.5) % (Math.PI * 2);
      const r = 10 + (i % 3) * 8;
      mctx.fillStyle = i % 2 === 0 ? c.mint : c.amber;
      mctx.beginPath();
      mctx.arc(px + Math.cos(a) * r, py + Math.sin(a) * r * 0.7, 2, 0, Math.PI * 2);
      mctx.fill();
    }
  }

  mctx.fillStyle = accent;
  mctx.beginPath();
  mctx.arc(px, py, 4, 0, Math.PI * 2);
  mctx.fill();
  mctx.strokeStyle = c.miniBg;
  mctx.lineWidth = 1.6;
  mctx.stroke();
}

// ---------- Overhead Junction + d3-delaunay / Voronoi CV Canvas ----------
function drawCvStage(t) {
  const rect = cvCanvas.getBoundingClientRect();
  const W = rect.width;
  const H = rect.height;
  if (W === 0 || H === 0 || state.view === '3d') return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const bw = Math.round(W * dpr);
  const bh = Math.round(H * dpr);
  if (cvCanvas.width !== bw || cvCanvas.height !== bh) {
    cvCanvas.width = bw;
    cvCanvas.height = bh;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const c = palette();
  const transparent = isAlpha();
  ctx.clearRect(0, 0, W, H);
  if (!transparent) {
    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, H);
  }

  const isDesktop = window.innerWidth > 980;
  const fx = isDesktop ? 24 : 14;
  const fy = isDesktop ? 56 : 68;
  const fw = Math.max(200, W - fx * 2);
  const fh = Math.max(120, H - (isDesktop ? 182 : 242));

  // Crisp Swiss + crosshair background grid
  ctx.strokeStyle = c.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let gx = 24; gx < W; gx += 46) {
    for (let gy = 24; gy < H; gy += 46) {
      ctx.moveTo(gx - 2.5, gy);
      ctx.lineTo(gx + 2.5, gy);
      ctx.moveTo(gx, gy - 2.5);
      ctx.lineTo(gx, gy + 2.5);
    }
  }
  ctx.stroke();

  const roadY = fy + fh * 0.17;
  const roadH = fh * 0.66;
  const laneH = roadH / 4;
  const lineX = fx + fw * 0.5;

  if (!transparent) {
    ctx.fillStyle = c.sidewalk;
    ctx.fillRect(0, roadY - fh * 0.11, W, fh * 0.11);
    ctx.fillRect(0, roadY + roadH, W, fh * 0.11);
    ctx.fillStyle = c.road;
    ctx.fillRect(0, roadY, W, roadH);
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(fx, roadY + laneH * 2, fw * 0.44, laneH * 2);
  ctx.clip();
  ctx.strokeStyle = c.hatch;
  ctx.lineWidth = 1;
  for (let hx = fx - roadH; hx < fx + fw * 0.5; hx += 15) {
    ctx.beginPath();
    ctx.moveTo(hx, roadY + laneH * 2);
    ctx.lineTo(hx + laneH * 2, roadY + roadH);
    ctx.stroke();
  }
  ctx.restore();

  ctx.strokeStyle = c.roadEdge;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, roadY); ctx.lineTo(W, roadY);
  ctx.moveTo(0, roadY + roadH); ctx.lineTo(W, roadY + roadH);
  ctx.moveTo(0, roadY + laneH * 2 - 2.5); ctx.lineTo(W, roadY + laneH * 2 - 2.5);
  ctx.moveTo(0, roadY + laneH * 2 + 2.5); ctx.lineTo(W, roadY + laneH * 2 + 2.5);
  ctx.stroke();

  ctx.save();
  ctx.setLineDash([12, 16]);
  ctx.strokeStyle = c.laneDash;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, roadY + laneH); ctx.lineTo(W, roadY + laneH);
  ctx.moveTo(0, roadY + laneH * 3); ctx.lineTo(W, roadY + laneH * 3);
  ctx.stroke();
  ctx.restore();

  ctx.font = `600 9.5px ${FONT}`;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = c.inkMuted;
  ctx.globalAlpha = 0.65;
  ctx.fillText('DIR A →', fx + 8, roadY + 12);
  ctx.fillText('← DIR B', fx + fw - 54, roadY + roadH - 12);
  ctx.globalAlpha = 1;

  if (state.outage) {
    lastActors = [];
    ctx.save();
    ctx.fillStyle = c.bg;
    ctx.globalAlpha = transparent ? 0.6 : 0.84;
    ctx.fillRect(fx, fy, fw, fh);
    ctx.restore();
    ctx.textAlign = 'center';
    ctx.fillStyle = c.coral;
    ctx.font = `600 13px ${FONT}`;
    ctx.fillText('NO USABLE SAMPLES · CAMERA CHECK FAILED', fx + fw / 2, fy + fh / 2 - 10);
    ctx.fillStyle = c.inkMuted;
    ctx.font = `400 12px ${FONT}`;
    ctx.fillText('Outage is kept distinct from zero crossings.', fx + fw / 2, fy + fh / 2 + 12);
    ctx.textAlign = 'left';
    return;
  }

  // Active actor positions
  const active = [];
  for (const a of ACTORS) {
    if (state.dir === 'positive' && a.dir < 0) continue;
    if (state.dir === 'negative' && a.dir > 0) continue;
    const raw = (a.offset + t * a.speed * a.dir) % 1;
    const normX = raw < 0 ? raw + 1 : raw;
    const bwActor = a.w * Math.min(fw, 680);
    const bhActor = a.h * Math.min(roadH * 1.45, 360);
    const cx = fx - 30 + normX * (fw + 60);
    let cy;
    if (a.lane >= 0) cy = roadY + laneH * (a.lane + 0.5);
    else if (a.lane === -1) cy = roadY - fh * 0.055;
    else cy = roadY + roadH + fh * 0.055;
    active.push({ ...a, cx, cy, bw: bwActor, bh: bhActor, x: cx - bwActor / 2, y: cy - bhActor / 2 });
  }
  lastActors = active;

  // Detect actors crossing lineX for pulse & shockwave
  const nearCross = active.filter((a) => Math.abs(a.cx - lineX) < 28);
  const pulseStrength = nearCross.length ? Math.max(...nearCross.map((a) => 1 - Math.abs(a.cx - lineX) / 28)) : 0;

  // Counting line deadband + energy pulse
  const bandW = Math.max(8, fw * 0.014) + pulseStrength * 8;
  ctx.fillStyle = c.mintFill;
  ctx.globalAlpha = 0.72 + pulseStrength * 0.28;
  ctx.fillRect(lineX - bandW / 2, roadY - 12, bandW, roadH + 24);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = c.mint;
  ctx.lineWidth = 2 + pulseStrength * 1.4;
  ctx.beginPath();
  ctx.moveTo(lineX, roadY - 14);
  ctx.lineTo(lineX, roadY + roadH + 14);
  ctx.stroke();

  ctx.fillStyle = c.mint;
  ctx.fillRect(lineX - 45, roadY - 34, 90, 17);
  ctx.fillStyle = c.tagText;
  ctx.font = `700 9px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('LINE X · 0.50', lineX, roadY - 25.5);
  ctx.textAlign = 'left';

  ctx.save();
  ctx.beginPath();
  ctx.rect(fx, fy, fw, fh);
  ctx.clip();

  // Real d3-delaunay Voronoi cells + triangulation mesh (TouchDesigner plexus look)
  const pts = active.map((a) => [a.cx, a.cy]);
  pts.push([fx + 14, roadY + 14], [fx + fw - 14, roadY + 14], [fx + 14, roadY + roadH - 14], [fx + fw - 14, roadY + roadH - 14]);
  if (pts.length >= 3) {
    const delaunay = Delaunay.from(pts);
    ctx.save();
    ctx.beginPath();
    ctx.rect(fx, roadY, fw, roadH);
    ctx.clip();
    const voronoi = delaunay.voronoi([fx, roadY, fx + fw, roadY + roadH]);
    ctx.strokeStyle = c.voronoi;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    voronoi.render(ctx);
    ctx.stroke();

    ctx.strokeStyle = c.plexus;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    delaunay.render(ctx);
    ctx.stroke();
    ctx.restore();
  }

  let n = 0;
  for (const a of active) {
    const stroke = a.kind === 'bike'
      ? (a.occ === 'resolved' ? c.mint : c.amber)
      : (a.kind === 'car' ? c.sky : c.inkMuted);
    const fill = a.kind === 'bike'
      ? (a.occ === 'resolved' ? c.mintFill : c.amberFill)
      : (a.kind === 'car' ? c.skyFill : 'rgba(159,179,181,0.12)');

    const trailLen = a.kind === 'person' ? 14 : 44;
    const grad = ctx.createLinearGradient(a.cx, a.cy, a.cx - a.dir * trailLen, a.cy);
    grad.addColorStop(0, stroke);
    grad.addColorStop(1, 'transparent');
    ctx.strokeStyle = grad;
    ctx.lineWidth = a.kind === 'person' ? 1 : 2;
    ctx.beginPath();
    ctx.moveTo(a.cx, a.cy);
    ctx.lineTo(a.cx - a.dir * trailLen, a.cy);
    ctx.stroke();

    ctx.fillStyle = fill;
    ctx.fillRect(a.x, a.y, a.bw, a.bh);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.15;
    ctx.strokeRect(a.x, a.y, a.bw, a.bh);

    ctx.fillStyle = stroke;
    ctx.beginPath();
    ctx.arc(a.cx, a.cy, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Expanding crossing shockwave ring
    const distLine = Math.abs(a.cx - lineX);
    if (distLine < 28) {
      const k = 1 - distLine / 28;
      const baseR = Math.max(a.bw, a.bh) * 0.5;
      ctx.save();
      ctx.strokeStyle = stroke;
      ctx.globalAlpha = k * 0.9;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(a.cx, a.cy, baseR + (1 - k) * 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (a.x > fx - 8 && a.x + a.bw < fx + fw + 8) {
      n++;
      const suppressMobilePerson = !isDesktop && a.kind === 'person' && Math.abs(a.cx - lineX) < 58;
      if (!suppressMobilePerson) {
        const tab = a.kind === 'bike' ? `${String(n).padStart(2, '0')} · ${a.tag}` : a.tag;
        ctx.font = `700 8.5px ${FONT}`;
        const tw = ctx.measureText(tab).width + 9;
        ctx.fillStyle = stroke;
        ctx.fillRect(a.x, a.y - 13, tw, 13);
        ctx.fillStyle = c.tagText;
        ctx.fillText(tab, a.x + 4.5, a.y - 6.5);
      }
    }
  }
  ctx.restore();
}

// ---------- Privacy-Safe Canvas Actor Inspection ----------
function showActorPopover(a) {
  const pop = $('actorPopover');
  const labelMap = { car: 'Car', bike: 'Motorbike', person: 'Person (separate)' };
  $('apClass').textContent = labelMap[a.kind] || a.kind;
  $('apDir').textContent = a.dir > 0 ? 'Dir A (+)' : 'Dir B (−)';
  const occEl = $('apOcc');
  if (a.kind === 'bike') {
    occEl.textContent = a.occ === 'resolved' ? a.occText : 'Unknown';
    occEl.dataset.tone = a.occ === 'resolved' ? 'mint' : 'amber';
    $('apNote').textContent = a.occ === 'resolved'
      ? 'Estimated from 7-frame window. Aggregate track · no ID or plate stored.'
      : 'Abstained on overlap/jitter. Aggregate track · no ID or plate stored.';
  } else if (a.kind === 'person') {
    occEl.textContent = 'Separate';
    occEl.dataset.tone = 'neutral';
    $('apNote').textContent = 'Never summed with vehicle counts. Aggregate track · no ID or plate stored.';
  } else {
    occEl.textContent = 'Tracked';
    occEl.dataset.tone = 'neutral';
    $('apNote').textContent = 'Aggregate track · no ID or plate stored.';
  }
  pop.hidden = false;
  springTap(pop);
}

// ---------- Lazy Three.js Wireframe 3D Corridor + GLSL Ports of unreal/*.hlsl ----------
function bootCorridor() {
  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(34, 1, 2, 3200);
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(1.75, window.devicePixelRatio || 1));
  corridorHost.append(renderer.domElement);

  const controls = new OrbitControls(cam, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.maxPolarAngle = 1.38;
  controls.minPolarAngle = 0.25;
  controls.minDistance = 180;
  controls.maxDistance = 950;

  const radius = 430;
  const fillMat = new T.MeshBasicMaterial({ transparent: true, opacity: 0.92, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const edgeMat = new T.LineBasicMaterial({ transparent: true, opacity: 0.58 });
  const hiFillMat = new T.MeshBasicMaterial({ transparent: true, opacity: 0.28, depthWrite: false });
  const hiEdgeMat = new T.LineBasicMaterial({ transparent: true, opacity: 0.95 });
  const groundMat = new T.MeshBasicMaterial({ transparent: true, opacity: 0.95 });
  const roadMat = new T.LineBasicMaterial({ transparent: true, opacity: 0.42 });

  const ground = new T.Mesh(new T.PlaneGeometry(1400, 1400), groundMat);
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  let grid = new T.GridHelper(1200, 24, 0x3a3d40, 0x222426);
  grid.position.y = 0.2;
  grid.material.transparent = true;
  grid.material.opacity = 0.28;
  scene.add(grid);

  // Shader 1: LakeNormal.hlsl GLSL port on real Hussain Sagar polygons (water.json)
  const lakeMat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uDeepColor: { value: new T.Color(0x082a30) },
      uSpecColor: { value: new T.Color(0x77f1cb) },
      uOpacity: { value: 0.88 },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uDeepColor;
      uniform vec3 uSpecColor;
      uniform float uOpacity;
      varying vec3 vWorldPos;
      void main() {
        vec2 XY = vWorldPos.xz;
        float dist = length(cameraPosition - vWorldPos);
        float fineFade = clamp(1.0 - (dist - 160.0) / 560.0, 0.0, 1.0);
        vec2 d0 = normalize(vec2(0.47, 0.88));
        vec2 d1 = normalize(vec2(-0.71, 0.70));
        vec2 d2 = normalize(vec2(0.16, 1.0));
        vec2 d3 = normalize(vec2(0.97, -0.24));
        vec4 k = 6.2831853 / vec4(42.0, 19.0, 7.8, 3.2);
        vec4 phase = k * vec4(dot(XY, d0), dot(XY, d1), dot(XY, d2), dot(XY, d3))
                   - sqrt(9.81 * k) * uTime * 0.65;
        vec4 amp = vec4(0.18, 0.09, 0.045 * fineFade, 0.018 * fineFade);
        vec4 s = k * amp * cos(phase);
        vec2 slope = s.x * d0 + s.y * d1 + s.z * d2 + s.w * d3;
        vec3 N = normalize(vec3(-slope.x, 1.0, -slope.y));
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(vec3(0.45, 0.75, 0.35));
        float spec = pow(max(dot(reflect(-L, N), V), 0.0), 16.0);
        float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
        vec3 col = mix(uDeepColor, uSpecColor, clamp(fres * 0.34 + spec * 0.42, 0.0, 1.0));
        gl_FragColor = vec4(col, uOpacity);
      }
    `,
  });
  const lakeGroup = new T.Group();
  for (const poly of water.polys || []) {
    const p = poly.p;
    if (!p || p.length < 6) continue;
    const shape = new T.Shape();
    for (let i = 0; i < p.length; i += 2) {
      const px = p[i] - OX;
      const py = -(OY - p[i + 1]);
      if (i === 0) shape.moveTo(px, py);
      else shape.lineTo(px, py);
    }
    shape.closePath();
    const wg = new T.ShapeGeometry(shape);
    wg.rotateX(-Math.PI / 2);
    const wm = new T.Mesh(wg, lakeMat);
    wm.position.y = 0.35;
    lakeGroup.add(wm);
  }
  scene.add(lakeGroup);

  // Buildings
  const fillGroup = new T.Group();
  const edgeGroup = new T.Group();
  scene.add(fillGroup, edgeGroup);

  buildings.b.forEach(([h, ...pts], idx) => {
    if (pts.length < 6) return;
    const cx = pts[0] - OX;
    const cz = OY - pts[1];
    if (Math.hypot(cx, cz) > radius) return;
    const shape = new T.Shape();
    for (let i = 0; i < pts.length; i += 2) {
      const px = pts[i] - OX;
      const py = -(OY - pts[i + 1]);
      if (i === 0) shape.moveTo(px, py);
      else shape.lineTo(px, py);
    }
    shape.closePath();
    const geom = new T.ExtrudeGeometry(shape, { depth: Math.max(4, h), bevelEnabled: false });
    geom.rotateX(-Math.PI / 2);
    const isHero = idx === 1427 || Math.hypot(cx + 47, cz + 72) < 34;
    fillGroup.add(new T.Mesh(geom, isHero ? hiFillMat : fillMat));
    edgeGroup.add(new T.LineSegments(new T.EdgesGeometry(geom, 24), isHero ? hiEdgeMat : edgeMat));
  });

  // Major roads + Shader 2: FlowLight.hlsl GLSL port ribbons
  const roadVerts = [];
  const ribPos = [];
  const ribDist = [];
  const ribAcross = [];
  const halfW = 1.8;

  roads.ways.forEach((w) => {
    if (w.w !== 2) return;
    const pts = [];
    for (let i = 0; i < w.p.length; i += 2) {
      pts.push(new T.Vector3(w.p[i] - OX, 1.2, OY - w.p[i + 1]));
    }
    if (!pts.some((p) => Math.hypot(p.x, p.z) < radius + 80)) return;
    let distAcc = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      roadVerts.push(a.x, a.y, a.z, b.x, b.y, b.z);
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const len = Math.hypot(dx, dz);
      if (len < 0.01) continue;
      const nx = (-dz / len) * halfW;
      const nz = (dx / len) * halfW;
      const d0 = distAcc;
      const d1 = distAcc + len;
      distAcc = d1;
      const y = 1.7;
      // 2 triangles forming quad strip along segment
      ribPos.push(
        a.x - nx, y, a.z - nz,
        a.x + nx, y, a.z + nz,
        b.x + nx, y, b.z + nz,
        a.x - nx, y, a.z - nz,
        b.x + nx, y, b.z + nz,
        b.x - nx, y, b.z - nz,
      );
      ribDist.push(d0, d0, d1, d0, d1, d1);
      ribAcross.push(0, 1, 1, 0, 1, 0);
    }
  });
  const roadGeom = new T.BufferGeometry();
  roadGeom.setAttribute('position', new T.Float32BufferAttribute(roadVerts, 3));
  scene.add(new T.LineSegments(roadGeom, roadMat));

  const flowMat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uTint: { value: new T.Color(0x77f1cb) },
      uIntensity: { value: 0.9 },
    },
    vertexShader: `
      attribute float aDist;
      attribute float aAcross;
      varying float vDist;
      varying float vAcross;
      void main() {
        vDist = aDist;
        vAcross = aAcross;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uTint;
      uniform float uIntensity;
      varying float vDist;
      varying float vAcross;
      void main() {
        float along = fract((vDist - uTime * 23.0) / 51.0);
        float edge = 1.0 - smoothstep(0.15, 0.5, abs(vAcross - 0.5));
        float streak = smoothstep(0.45, 0.95, along) * (1.0 - smoothstep(0.95, 1.0, along));
        float alpha = clamp(edge * (0.22 + 0.78 * streak) * uIntensity, 0.0, 1.0);
        vec3 col = uTint * (0.45 + 1.8 * streak);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  const flowGeom = new T.BufferGeometry();
  flowGeom.setAttribute('position', new T.Float32BufferAttribute(ribPos, 3));
  flowGeom.setAttribute('aDist', new T.Float32BufferAttribute(ribDist, 1));
  flowGeom.setAttribute('aAcross', new T.Float32BufferAttribute(ribAcross, 1));
  const flowMesh = new T.Mesh(flowGeom, flowMat);
  scene.add(flowMesh);

  // Pin stem + Shader 3: StudyRadius.hlsl GLSL port radar disc
  const pinStem = new T.LineSegments(
    new T.BufferGeometry().setFromPoints([new T.Vector3(0, 1.5, 0), new T.Vector3(0, 74, 0)]),
    hiEdgeMat,
  );
  const studyMat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uTint: { value: new T.Color(0x77f1cb) },
    },
    vertexShader: `
      varying vec2 vOffset;
      void main() {
        vOffset = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uTint;
      varying vec2 vOffset;
      void main() {
        float r = length(vOffset);
        float d = r / 150.0;
        if (d > 1.03) discard;
        float rim = 1.0 - smoothstep(0.45, 2.2, abs(r - 150.0));
        float scan = fract(d * 3.0 - uTime * 0.97);
        float ping = (1.0 - smoothstep(0.0, 0.048, abs(scan - 0.5))) * clamp(1.0 - d, 0.0, 1.0);
        float core = (1.0 - smoothstep(0.0, 12.0, r)) * 0.55;
        float alpha = clamp(rim * 0.9 + ping * 0.72 + core, 0.0, 1.0);
        gl_FragColor = vec4(uTint, alpha);
      }
    `,
  });
  const studyDisc = new T.Mesh(new T.PlaneGeometry(320, 320), studyMat);
  studyDisc.rotation.x = -Math.PI / 2;
  studyDisc.position.y = 1.85;
  scene.add(pinStem, studyDisc);

  function reset() {
    cam.position.set(270, 290, 390);
    controls.target.set(-20, 12, 10);
    controls.update();
  }
  reset();

  function retheme() {
    const c = palette();
    const transparent = isAlpha();
    fillMat.color.setHex(c.bldgFill);
    edgeMat.color.setHex(c.bldgEdge);
    hiFillMat.color.setHex(c.bldgHi);
    hiEdgeMat.color.setHex(c.bldgHi);
    groundMat.color.setHex(c.ground);
    ground.visible = !transparent;
    scene.remove(grid);
    grid = new T.GridHelper(1200, 24, state.theme === 'light' ? 0xb5afa3 : 0x3a3d40, state.theme === 'light' ? 0xd2ccc1 : 0x222426);
    grid.position.y = 0.2;
    grid.material.transparent = true;
    grid.material.opacity = state.theme === 'light' ? 0.36 : 0.28;
    grid.visible = !transparent;
    scene.add(grid);
    roadMat.color.setHex(c.road3d);
    lakeMat.uniforms.uDeepColor.value.setHex(c.waterDeep);
    lakeMat.uniforms.uSpecColor.value.setHex(c.waterSpec);
    lakeMat.uniforms.uOpacity.value = transparent ? 0.35 : (state.theme === 'light' ? 0.72 : 0.88);
    flowMat.uniforms.uTint.value.setHex(c.flowTint);
    flowMat.blending = state.theme === 'light' ? T.NormalBlending : T.AdditiveBlending;
    flowMat.needsUpdate = true;
    studyMat.uniforms.uTint.value.setHex(state.outage ? c.studyOutage : c.studyTint);
  }
  retheme();

  function resize() {
    const w = corridorHost.clientWidth;
    const h = corridorHost.clientHeight;
    if (w === 0 || h === 0) return;
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  function render(t) {
    if (corridorHost.clientWidth === 0 || corridorHost.clientHeight === 0) return;
    const c = palette();
    lakeMat.uniforms.uTime.value = t;
    flowMat.uniforms.uTime.value = t;
    flowMesh.visible = !state.outage;
    studyMat.uniforms.uTime.value = t;
    studyMat.uniforms.uTint.value.setHex(state.outage ? c.studyOutage : c.studyTint);
    controls.update();
    renderer.render(scene, cam);
  }

  new ResizeObserver(resize).observe(corridorHost);
  resize();
  return { resize, retheme, render, reset };
}

function ensureCorridor() {
  if (corridorAPI || state.view === 'cv') return corridorAPI;
  if (corridorHost.clientWidth === 0 || corridorHost.clientHeight === 0) return null;
  try {
    corridorAPI = bootCorridor();
    $('corridorFallback').hidden = true;
  } catch (err) {
    console.warn('3D corridor unavailable:', err);
    $('corridorFallback').hidden = false;
    return null;
  }
  return corridorAPI;
}

// ---------- State Applicators ----------
function drawPlayIcon() {
  $('playBtn').innerHTML = state.playing
    ? '<svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><rect x="2" y="1.5" width="3" height="9" rx="1"/><rect x="7" y="1.5" width="3" height="9" rx="1"/></svg>'
    : '<svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M2.5 1.5 10.5 6l-8 4.5Z"/></svg>';
  $('playBtn').setAttribute('aria-pressed', String(state.playing));
  $('playBtn').setAttribute('aria-label', state.playing ? 'Pause replay' : 'Play replay');
}

function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  $('themeToggle').setAttribute('aria-pressed', String(theme === 'light'));
  corridorAPI?.retheme();
  renderTelemetryDials();
  renderHelmetFunnel();
  drawCvStage(state.t);
  drawMinimap(state.t);
  corridorAPI?.render(state.t);
}

function applyView(view) {
  state.view = view;
  app.dataset.view = view;
  document.querySelectorAll('[data-view-btn]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.viewBtn === view));
  });
  $('corridorReset').hidden = view === 'cv';
  $('minimapExpandBtn').setAttribute('aria-label', view === '3d' ? 'Return to Camera + CV view' : 'Open 3D corridor view');
  if (view === '3d') $('actorPopover').hidden = true;
  const sync = () => {
    const api = ensureCorridor();
    api?.resize();
    api?.render(state.t);
    drawCvStage(state.t);
    drawMinimap(state.t);
  };
  sync();
  requestAnimationFrame(sync);
}

function applyOutage(outage) {
  state.outage = outage;
  app.dataset.outage = outage ? '1' : '0';
  $('outageToggle').setAttribute('aria-pressed', String(outage));
  renderCards();
  renderWave(state.t);
  drawCvStage(state.t);
  drawMinimap(state.t);
  corridorAPI?.render(state.t);
}

function toggleAlpha() {
  state.alpha = !isAlpha();
  document.documentElement.classList.toggle('alpha', state.alpha);
  $('alphaToggle').setAttribute('aria-pressed', String(state.alpha));
  corridorAPI?.retheme();
  drawCvStage(state.t);
  corridorAPI?.render(state.t);
}

function toggleMiniZoom() {
  state.miniZoom = state.miniZoom === 1 ? 2 : 1;
  const btn = $('minimapZoomBtn');
  btn.textContent = `${state.miniZoom}×`;
  btn.setAttribute('aria-pressed', String(state.miniZoom === 2));
  drawMinimap(state.t);
}

function renderAt(t) {
  state.t = ((t % DURATION) + DURATION) % DURATION;
  const slider = $('timeSlider');
  slider.value = String(state.t);
  slider.style.setProperty('--pct', `${(state.t / DURATION) * 100}%`);
  $('timeReadout').textContent = `00:${String(state.t.toFixed(1)).padStart(4, '0')}`;
  renderWave(state.t);
  renderEventTicker(state.t);
  drawWireframeBays(state.t);
  drawCvStage(state.t);
  drawMinimap(state.t);
  corridorAPI?.render(state.t);
}

window.frame = (t) => {
  state.playing = false;
  drawPlayIcon();
  renderAt(Number(t) || 0);
};
window.__OBOS_MOBILITY__ = { replay, cpuBaseline: CPU_BASELINE };

// Wire interactions
$('occExpandBtn').onclick = () => {
  setOccOpen(!state.occOpen);
  renderTicks();
  springTap($('occExpandBtn'));
};
$('parityExpandBtn').onclick = () => {
  setParityOpen(!state.parityOpen);
  springTap($('parityExpandBtn'));
};
$('minimapExpandBtn').onclick = () => applyView(state.view === '3d' ? 'cv' : '3d');
$('minimapZoomBtn').onclick = toggleMiniZoom;
miniCanvas.onclick = toggleMiniZoom;
$('themeToggle').onclick = () => applyTheme(state.theme === 'dark' ? 'light' : 'dark');
$('outageToggle').onclick = () => applyOutage(!state.outage);
$('alphaToggle').onclick = toggleAlpha;
$('alphaToggle').setAttribute('aria-pressed', String(initialAlpha));
$('corridorReset').onclick = () => corridorAPI?.reset();
$('apClose').onclick = () => { $('actorPopover').hidden = true; };

cvCanvas.addEventListener('click', (e) => {
  if (state.outage || state.view !== 'cv') return;
  const rect = cvCanvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;
  const hit = lastActors.find((a) => mx >= a.x - 6 && mx <= a.x + a.bw + 6 && my >= a.y - 16 && my <= a.y + a.bh + 6);
  if (hit) showActorPopover(hit);
  else $('actorPopover').hidden = true;
});

$('playBtn').onclick = () => {
  state.playing = !state.playing;
  state.lastNow = performance.now();
  drawPlayIcon();
};
$('timeSlider').oninput = (e) => {
  state.playing = false;
  drawPlayIcon();
  renderAt(Number(e.target.value));
};
document.querySelectorAll('[data-view-btn]').forEach((b) => {
  b.onclick = () => applyView(b.dataset.viewBtn);
});
document.querySelectorAll('[data-dir]').forEach((b) => {
  b.onclick = () => {
    state.dir = b.dataset.dir;
    document.querySelectorAll('[data-dir]').forEach((x) => {
      x.setAttribute('aria-pressed', String(x.dataset.dir === state.dir));
    });
    renderCards();
    drawCvStage(state.t);
  };
});
document.querySelectorAll('[data-cat-btn]').forEach((b) => {
  b.onclick = () => applyCategory(b.dataset.catBtn);
});

document.addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
  if (e.key === '1') applyView('cv');
  else if (e.key === '2') applyView('3d');
  else if (e.key.toLowerCase() === 't') applyTheme(state.theme === 'dark' ? 'light' : 'dark');
  else if (e.key.toLowerCase() === 'o') applyOutage(!state.outage);
  else if (e.key === 'Escape') {
    setOccOpen(false);
    setParityOpen(false);
    $('actorPopover').hidden = true;
    renderTicks();
  } else if (e.key === ' ') {
    e.preventDefault();
    state.playing = !state.playing;
    state.lastNow = performance.now();
    drawPlayIcon();
  }
});

window.addEventListener('resize', () => {
  drawCvStage(state.t);
  drawMinimap(state.t);
});

// Boot
initFlows();
applyTheme(state.theme);
applyView(state.view);
applyOutage(state.outage);
drawPlayIcon();
renderAt(state.t);
animateDeckEntrance();

function tick(now) {
  if (state.playing && !document.hidden) {
    const dt = state.lastNow ? Math.min(0.1, (now - state.lastNow) / 1000) : 0;
    state.lastNow = now;
    renderAt(state.t + dt);
  } else {
    state.lastNow = now;
  }
  requestAnimationFrame(tick);
}
if (!film) requestAnimationFrame(tick);
