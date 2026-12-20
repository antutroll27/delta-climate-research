import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createRiverScene, type RiverScene } from '../river-scene';
import { createFrameGate } from '../../utils/frame-gate';
import {
  beginRenderQualityMonitoring,
  getRenderQuality,
  subscribeRenderQuality,
} from '../../utils/render-quality';

gsap.registerPlugin(ScrollTrigger);

// Hero river lifecycle. Owns the IntersectionObserver gate, visibility pause,
// contextlost and full dispose, but renders the three.js scene off the SINGLE
// shared gsap.ticker (the same one driving Lenis in smooth-scroll.ts) — no
// second RAF, no second Lenis. The heavy scene lives in ./river-scene.ts; this
// is the thin shell HeroRiver.astro loads once the canvas nears the viewport.
// Returns the teardown (the old React effect's cleanup).
export function mountHeroRiver(canvas: HTMLCanvasElement): () => void {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let scene: RiverScene;
  try { scene = createRiverScene(canvas, { reduce }); }
  catch (e) { console.error('[HeroRiver] init failed', e); return () => {}; } // CSS base shows through

  let disposed = false;
  scene.onReady(() => { if (!disposed) canvas.style.opacity = '1'; });

  // ── scroll choreography: ONE ScrollTrigger scrubs the #hero-track and drives
  //    scene.setScrollProgress (dolly-dive → splash). It rides the EXISTING global
  //    Lenis (smooth-scroll.ts already wires lenis.on('scroll', ScrollTrigger.update))
  //    — no 2nd Lenis, no 2nd RAF. Built only on desktop + motion via matchMedia. ──
  const mm = gsap.matchMedia();
  let activeST: ScrollTrigger | undefined;
  let fadeEls: NodeListOf<HTMLElement> | null = null;
  const setProgress = (p: number) => {
    scene.setScrollProgress(p);
    const o = String(1 - gsap.utils.clamp(0, 1, (p - 0.25) / 0.4)); // overlays fade as the dive commits
    fadeEls?.forEach((el) => { el.style.opacity = o; });
  };
  scene.onReady(() => {
    if (disposed) return;
    const track = document.getElementById('hero-track');
    fadeEls = document.querySelectorAll<HTMLElement>('[data-hero-content]');
    if (!track) return;
    mm.add('(prefers-reduced-motion: no-preference) and (min-width: 768px)', () => {
      activeST = ScrollTrigger.create({
        trigger: track, start: 'top top', end: 'bottom bottom', scrub: 0.6,
        onUpdate: (self) => setProgress(self.progress),
      });
      ScrollTrigger.refresh();
      return () => { activeST?.kill(); activeST = undefined; setProgress(0); fadeEls?.forEach((el) => { el.style.opacity = ''; }); };
    });
  });

  let visible = false;
  let stopQualityMonitoring: (() => void) | undefined;
  const frameGate = createFrameGate(getRenderQuality().targetFps);
  const unsubscribeRenderQuality = subscribeRenderQuality((profile) => {
    frameGate.setTargetFps(profile.targetFps);
  });
  // render-gate: only render while on-screen and the tab is visible.
  const onTick = (time: number) => {
    if (visible && document.visibilityState !== 'hidden' && frameGate.shouldRender(time * 1000)) scene.tick();
  };

  if (reduce) {
    scene.onReady(() => scene.tick()); // one static frame, no ticker
  } else {
    gsap.ticker.add(onTick);
  }

  const io = new IntersectionObserver(
    (entries) => {
      const nextVisible = entries.some((e) => e.isIntersecting);
      if (nextVisible && !visible) {
        frameGate.reset();
        if (!reduce) stopQualityMonitoring = beginRenderQualityMonitoring();
      } else if (!nextVisible && visible) {
        stopQualityMonitoring?.();
        stopQualityMonitoring = undefined;
      }
      visible = nextVisible;
    },
    { rootMargin: '200px' },
  );
  io.observe(canvas);

  const onResize = () => scene.resize();
  const onLost = (e: Event) => e.preventDefault();
  window.addEventListener('resize', onResize);
  canvas.addEventListener('webglcontextlost', onLost);

  return () => {
    disposed = true;
    gsap.ticker.remove(onTick);
    stopQualityMonitoring?.();
    unsubscribeRenderQuality();
    mm.revert();                          // kills the scroll trigger + restores content opacity
    io.disconnect();
    window.removeEventListener('resize', onResize);
    canvas.removeEventListener('webglcontextlost', onLost);
    scene.dispose();
  };
}
