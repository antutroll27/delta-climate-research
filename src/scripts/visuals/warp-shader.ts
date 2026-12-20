import {
  ShaderFitOptions,
  ShaderMount,
  WarpPatterns,
  defaultPatternSizing,
  getShaderColorFromString,
  getShaderNoiseTexture,
  warpFragmentShader,
  type PaperShaderElement,
  type ShaderMountUniforms,
} from '@paper-design/shaders';
import { createFrameGate, type FrameGate } from '../../utils/frame-gate';
import {
  beginRenderQualityMonitoring,
  getRenderQuality,
  subscribeRenderQuality,
  type RenderQualityProfile,
} from '../../utils/render-quality';

const WARP_SPEED = 0.6;
const WARP_PIXEL_RATIO_CAP = 1.25;
const WARP_INITIAL_PIXEL_BUDGET = Math.ceil(360 * 340 * WARP_PIXEL_RATIO_CAP ** 2);

// The footer card is deliberately soft and text-covered, so it does not need
// the library's default two-device-pixel minimum. Its pixel budget follows the
// card's CSS area, establishing a real 1.25x ceiling on high-DPI displays.
const WARP_MIN_PIXEL_RATIO = 1;
const WARP_CONTEXT_ATTRIBUTES: WebGLContextAttributes = {
  alpha: true,
  antialias: false,
  powerPreference: 'high-performance',
};

// Palette-tuned to Delta (deep teal → cyan → mid teal → light aqua).
const WARP_COLORS = [
  'hsl(184, 62%, 9%)',
  'hsl(189, 53%, 64%)',
  'hsl(184, 45%, 22%)',
  'hsl(178, 55%, 78%)',
];

// What @paper-design/shaders-react's <Warp> turned its props into: its own
// uniforms, then the sizing uniforms (defaults from defaultPatternSizing, and
// the `scale`/`rotation` this card overrides).
function warpUniforms(noiseTexture: HTMLImageElement): ShaderMountUniforms {
  return {
    u_colors: WARP_COLORS.map(getShaderColorFromString),
    u_colorsCount: WARP_COLORS.length,
    u_proportion: 0.45,
    u_softness: 1,
    u_distortion: 0.22,
    u_swirl: 0.8,
    u_swirlIterations: 10,
    u_shapeScale: 0.08,
    u_shape: WarpPatterns.checks,
    u_noiseTexture: noiseTexture,
    u_scale: 1.1,
    u_rotation: 0,
    u_fit: ShaderFitOptions[defaultPatternSizing.fit],
    u_offsetX: defaultPatternSizing.offsetX,
    u_offsetY: defaultPatternSizing.offsetY,
    u_originX: defaultPatternSizing.originX,
    u_originY: defaultPatternSizing.originY,
    u_worldWidth: defaultPatternSizing.worldWidth,
    u_worldHeight: defaultPatternSizing.worldHeight,
  };
}

// shaders-react's setMinImageSize: a texture image below 1024px on both sides
// is given a 1024px layout size before it is uploaded.
function setMinImageSize(img: HTMLImageElement): void {
  if (img.naturalWidth < 1024 && img.naturalHeight < 1024) {
    if (img.naturalWidth < 1 || img.naturalHeight < 1) return;
    const aspect = img.naturalWidth / img.naturalHeight;
    img.width = Math.round(aspect > 1 ? 1024 * aspect : 1024);
    img.height = Math.round(aspect > 1 ? 1024 : 1024 / aspect);
  }
}

async function loadNoiseTexture(): Promise<HTMLImageElement> {
  const img = getShaderNoiseTexture();
  if (!img) throw new Error('Warp: no noise texture');
  await img.decode();
  setMinImageSize(img);
  return img;
}

/**
 * Animated Warp shader for the footer brand card. `mount` is the outer wrapper
 * from WarpShader.astro; the shader canvas goes inside its `[data-warp-target]`.
 * Under reduced motion nothing is mounted at all — the wrapper is removed and
 * the card's CSS fallback gradient (`.shader` background) shows instead.
 * Returns the teardown.
 */
export function mountWarpShader(mount: HTMLElement): () => void {
  const target = mount.querySelector<HTMLElement>('[data-warp-target]');
  if (!target) return () => {};

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    mount.remove();
    return () => {};
  }

  let disposed = false;
  let quality: RenderQualityProfile = getRenderQuality();
  let pixelBudget = WARP_INITIAL_PIXEL_BUDGET;
  let isVisible = false;
  let shader: ShaderMount | undefined;
  let animationFrame = 0;

  const unsubscribeQuality = subscribeRenderQuality((next) => {
    const budgetChanged = next.maxDevicePixelRatio !== quality.maxDevicePixelRatio;
    const fpsChanged = next.targetFps !== quality.targetFps;
    quality = next;
    if (budgetChanged) syncPixelBudget();
    if (fpsChanged && isVisible) { stopLoop(); startLoop(); }
  });

  // ── pixel budget follows the card's CSS area ──
  const syncPixelBudget = () => {
    const width = mount.clientWidth;
    const height = mount.clientHeight;
    if (width <= 0 || height <= 0) return;
    const pixelRatio = Math.min(WARP_PIXEL_RATIO_CAP, quality.maxDevicePixelRatio);
    pixelBudget = Math.ceil(width * height * pixelRatio ** 2);
    shader?.setMaxPixelCount(pixelBudget);
  };
  const resizeObserver = 'ResizeObserver' in window ? new ResizeObserver(syncPixelBudget) : undefined;
  resizeObserver?.observe(mount);
  syncPixelBudget();

  // ── frames are driven here (speed 0 in the mount), so high-refresh displays
  //    do not render this decorative surface more than 60 times per second ──
  let raf = 0;
  let stopQualityMonitoring: (() => void) | undefined;
  const startLoop = () => {
    if (raf) return;
    const frameGate: FrameGate = createFrameGate(quality.targetFps);
    stopQualityMonitoring = beginRenderQualityMonitoring();
    let lastRenderAt: number | undefined;
    const render = (timestamp: number) => {
      if (frameGate.shouldRender(timestamp)) {
        if (lastRenderAt !== undefined) {
          const elapsed = Math.min(timestamp - lastRenderAt, 50);
          animationFrame += elapsed * WARP_SPEED;
        }
        lastRenderAt = timestamp;
        shader?.setFrame(animationFrame);
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
  };
  const stopLoop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    stopQualityMonitoring?.();
    stopQualityMonitoring = undefined;
  };
  const setVisible = (next: boolean) => {
    if (next === isVisible) return;
    isVisible = next;
    if (isVisible) startLoop(); else stopLoop();
  };

  let visibilityObserver: IntersectionObserver | undefined;
  if ('IntersectionObserver' in window) {
    visibilityObserver = new IntersectionObserver(
      ([entry]) => setVisible(entry?.isIntersecting ?? false),
      { threshold: 0 },
    );
    visibilityObserver.observe(mount);
  } else {
    setVisible(true);
  }

  // ── the shader itself, once its noise texture has decoded ──
  loadNoiseTexture().then((noise) => {
    if (disposed) return;
    shader = new ShaderMount(
      target as PaperShaderElement,
      warpFragmentShader,
      warpUniforms(noise),
      WARP_CONTEXT_ATTRIBUTES,
      0, // speed: frames are driven above
      0, // frame
      WARP_MIN_PIXEL_RATIO,
      pixelBudget,
    );
  }).catch((e) => console.error('[WarpShader] init failed', e)); // the CSS gradient shows through

  return () => {
    disposed = true;
    stopLoop();
    unsubscribeQuality();
    visibilityObserver?.disconnect();
    resizeObserver?.disconnect();
    if (shader) {
      const canvas = shader.canvasElement;
      shader.dispose();
      // Release the context now rather than whenever the detached canvas is collected.
      canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
      shader = undefined;
    }
  };
}
