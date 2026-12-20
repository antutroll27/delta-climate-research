// island.ts — the lifecycle the three decorative WebGL surfaces share.
//
// These used to be React islands (`client:visible`). They are plain Astro
// components now, and this is what `client:visible` and React's effect cleanup
// did for them, written once:
//
//   LAZY    A mount function runs only when its element first nears the viewport,
//           so a visitor who never scrolls to the footer never pays for its shader.
//           Component scripts pass `mount` as a dynamic `import()`, which keeps
//           three.js / the shader library out of the page's initial chunk.
//   REPEAT  ClientRouter swaps <body> on every navigation but runs a module
//           script only ONCE. So the scan happens on `astro:page-load` (first
//           load and every soft navigation), and every live instance is torn
//           down on `astro:before-swap`, before its canvas leaves the document.
//           Same pattern as Base.astro and ClimateClock.astro.

export type IslandCleanup = () => void;
export type IslandMount<T extends HTMLElement> = (el: T) => IslandCleanup | void | Promise<IslandCleanup | void>;

interface IslandInstance {
  io: IntersectionObserver;
  /** Set by teardown. A mount still in flight then cleans up as soon as it resolves. */
  cancelled: boolean;
  cleanup?: IslandCleanup;
}

export function registerIsland<T extends HTMLElement>(selector: string, mount: IslandMount<T>): void {
  const instances = new Map<T, IslandInstance>();

  const start = (el: T) => {
    const instance: IslandInstance = {
      cancelled: false,
      io: new IntersectionObserver((entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        instance.io.disconnect(); // one-shot, like client:visible
        Promise.resolve()
          .then(() => mount(el))
          .then((cleanup) => {
            if (!cleanup) return;
            if (instance.cancelled) cleanup();
            else instance.cleanup = cleanup;
          })
          .catch((e) => console.error(`[${selector}] mount failed`, e)); // the CSS base shows through
      }),
    };
    instances.set(el, instance);
    instance.io.observe(el);
  };

  const scan = () => {
    document.querySelectorAll<T>(selector).forEach((el) => { if (!instances.has(el)) start(el); });
  };

  const teardown = () => {
    instances.forEach((instance) => {
      instance.cancelled = true;
      instance.io.disconnect();
      instance.cleanup?.();
    });
    instances.clear();
  };

  document.addEventListener('astro:page-load', scan);
  document.addEventListener('astro:before-swap', teardown);
  // A module that first loads during a soft navigation can evaluate after that
  // navigation's page-load has fired. `scan` skips elements it already holds.
  if (document.readyState !== 'loading') scan();
}
