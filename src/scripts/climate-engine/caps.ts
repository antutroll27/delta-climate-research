/**
 * Heat-map runtime capability detection + tier -> workload mapping.
 *
 * Sibling of render-quality.ts. That module already classifies the *device* into
 * a RenderTier (0 low · 1 balanced · 2 full) from hardware + GPU hints; this one
 * reuses that verdict and adds only the two probes the heat sim specifically
 * needs — WebGPU compute and WebGL2 float render targets — then maps the tier
 * onto a backend and default map mode. Capability tiers may only change
 * execution and display quality.
 *
 * THE GRID IS NOT A CAPABILITY CONCERN, and this module used to imply it was: it
 * carried a literal-typed `grid: 192` that nothing outside its own self-checks
 * ever read. That is the same "the ward set was a type" shape the per-ward grid
 * work spent five commits removing, and a second authority for a fact that has
 * one. The grid comes from the ward's footprint — ADMITTED_GRIDS in types.ts.
 *
 * Runs on the main thread (needs `document`/`navigator`). The resolved HeatCaps
 * is postMessage'd into the sim worker, which never re-probes.
 */
import type { RenderTier } from '../../utils/render-quality';

/** Which HeatSim implementation the worker should instantiate. */
export type SimBackend =
  | 'gpu' // GPU ping-pong stencil (WebGPU or WebGL2 float RT); full tier only
  | 'wasm' // future sim-wasm.ts behind the same ABI; never auto-selected yet
  | 'ts' // sim-ts.ts CPU solver in the worker; the universal floor
  | 'baked'; // no live sim: cross-fade prebaked scenario frames (runtime demotion)

export type MapMode = 'relief' | 'isotherm';

export interface SimCapabilities {
  /** navigator.gpu.requestAdapter() actually returned an adapter. */
  webgpu: boolean;
  /** WebGL2 + EXT_color_buffer_float — render-to-float for a ping-pong stencil. */
  floatRenderTargets: boolean;
}

export interface HeatCaps {
  tier: RenderTier;
  backend: SimBackend;
  mode: MapMode;
  /** false -> reduced-motion: render ONE static frame, never step the sim. */
  animate: boolean;
  webgpu: boolean;
  floatRenderTargets: boolean;
  /** Diagnostic only; render-quality's in-memory GPU label. Never transmitted. */
  gpuLabel: string;
}

/* EVERY TIER OPENS ON THE 3-D CITY. Tier 0 used to open flat, which meant the
   thing people came to see was hidden from the devices most of them arrive on —
   and the tier is a guess about a GPU label, not a measurement of what the phone
   can do. The runtime already demotes on real evidence: render-quality.ts watches
   frame times and drops the pixel ratio, and caps.ts routes tier 0 to the CPU
   solver regardless of what is drawn. So the cost of being wrong here is a
   softer picture, not a broken one, and the 2-D isotherm stays one tap away. */
const TIER_MODE: Record<RenderTier, MapMode> = { 2: 'relief', 1: 'relief', 0: 'relief' };

/** WebGPU counts as available only if an adapter resolves — the API can exist with none. */
async function probeWebGpu(): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.gpu) return false;
  try {
    return (await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' })) != null;
  } catch {
    return false;
  }
}

/** Render-to-float is what a WebGL2 ping-pong stencil needs; half-float-only igpus fail here. */
function probeFloatRenderTargets(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return false;
    const ok = gl.getExtension('EXT_color_buffer_float') != null;
    (gl.getExtension('WEBGL_lose_context') as { loseContext?: () => void } | null)?.loseContext?.();
    return ok;
  } catch {
    return false;
  }
}

/**
 * Pure tier -> workload decision, split from I/O so it is trivially checkable
 * (see tests/unit/heat-map-compare.test.mjs). GPU compute is gated on tier 2 on purpose: render-quality
 * already demotes software renderers and old igpus to tier 0/1, and on those a
 * shared-memory ping-pong + readback is routinely slower than the CPU loop it
 * would replace. So GPU is an opt-in accelerator for hardware that already earned
 * full fidelity — never the floor.
 */
export function resolveHeatCaps(
  tier: RenderTier,
  animate: boolean,
  caps: SimCapabilities,
  gpuLabel: string,
  /** No GPU at all (SwiftShader, llvmpipe, a VM): the city would be a slideshow, so
      the map opens flat with the city one tap away. Tier 0 on real hardware still
      opens on the city. */
  softwareRenderer = false,
): HeatCaps {
  const backend: SimBackend = !animate
    ? 'ts' // one static frame — no point spinning up a GPU context
    // The shipped GPU solver is WebGL2 ping-pong. WebGPU is useful diagnostic
    // evidence, but cannot select an implementation that does not exist yet.
    : tier === 2 && caps.floatRenderTargets
      ? 'gpu'
      : 'ts'; // universal CPU floor; sim-wasm.ts swaps in here later, same ABI
  return {
    tier,
    backend,
    mode: softwareRenderer ? 'isotherm' : TIER_MODE[tier],
    animate,
    webgpu: caps.webgpu,
    floatRenderTargets: caps.floatRenderTargets,
    gpuLabel,
  };
}

/**
 * Detect once on the main thread; hand the result to the sim worker. The two
 * render-quality helpers are pulled in dynamically so this module has no static
 * runtime deps — that is what lets the unit test import it in isolation under Node.
 */
export async function detectHeatCaps(): Promise<HeatCaps> {
  const [{ getBaseRenderQuality, isSoftwareRenderer }, { motionOK }] = await Promise.all([
    import('../../utils/render-quality'),
    import('../../utils/motion'),
  ]);
  /* THE DEVICE'S TIER, NOT THE PAGE'S FRAME HISTORY. `getRenderQuality()` carries
     whatever the adaptive governor took off on the way here — and until
     2026-09-06 that included the landing page's boot jank, carried through the
     view transition, so OBOS opened flat on machines that had just drawn the
     river at full tilt. Runtime pressure on THIS page is exploreRuntimeBudget's
     job; the boot verdict is the hardware's. */
  const quality = getBaseRenderQuality();
  const animate = typeof window === 'undefined' ? true : motionOK();
  const webgpu = await probeWebGpu();
  const floatRenderTargets = probeFloatRenderTargets();
  return resolveHeatCaps(quality.tier, animate, { webgpu, floatRenderTargets }, quality.gpuLabel, isSoftwareRenderer(quality.gpuLabel));
}
