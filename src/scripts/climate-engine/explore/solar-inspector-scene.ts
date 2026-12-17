import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

type Point = readonly [number, number];

export interface RoofScene {
  setRaised(raised: boolean): void;
  detail(): void;
  readonly hasPanels: boolean;
  reset(): void;
  destroy(): void;
}

const PANEL_WIDTH = 2.15;
const PANEL_DEPTH = 1.16;
const TILT = Math.PI / 11;
const LIFT = 2;
const HIGH_LEG = .30 + Math.sin(TILT) * PANEL_DEPTH;
const LOW_LEG = .30;

function orientRing(ring: Float32Array): Point[] {
  const points: Point[] = [];
  for (let i = 0; i + 1 < ring.length; i += 2) {
    const p: Point = [ring[i], ring[i + 1]];
    if (!p.every(Number.isFinite)) throw new Error('Invalid roof footprint');
    const prior = points.at(-1);
    if (!prior || prior[0] !== p[0] || prior[1] !== p[1]) points.push(p);
  }
  const first = points[0];
  const last = points.at(-1);
  if (first && last && first[0] === last[0] && first[1] === last[1]) points.pop();
  if (points.length < 3) throw new Error('Missing roof footprint');

  const center: [number, number] = [0, 0];
  let longest = 0;
  let axis: Point = [1, 0];
  for (const [i, p] of points.entries()) {
    center[0] += p[0] / points.length;
    center[1] += p[1] / points.length;
    const next = points[(i + 1) % points.length];
    const dx = next[0] - p[0];
    const dz = next[1] - p[1];
    const length = Math.hypot(dx, dz);
    if (length > longest) {
      longest = length;
      axis = [dx / length, dz / length];
    }
  }
  return points.map(([x, z]) => {
    const a = x - center[0];
    const b = z - center[1];
    return [a * axis[0] + b * axis[1], b * axis[0] - a * axis[1]];
  });
}

function inside(x: number, z: number, ring: Point[]): boolean {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, az] = ring[j], [bx, bz] = ring[i];
    if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) hit = !hit;
  }
  return hit;
}

/** Reject cuts across concave setbacks even if all four panel corners fit. */
function acceptsModule(x: number, z: number, ring: Point[], inset = .22): boolean {
  const a = x - PANEL_WIDTH / 2 - inset;
  const b = x + PANEL_WIDTH / 2 + inset;
  const c = z - PANEL_DEPTH / 2 - inset;
  const d = z + PANEL_DEPTH / 2 + inset;
  if (![inside(a, c, ring), inside(a, d, ring), inside(b, c, ring), inside(b, d, ring)].every(Boolean)) return false;
  return ring.every(([ax, az], i) => {
    const [bx, bz] = ring[(i + 1) % ring.length];
    if (ax > a && ax < b && az > c && az < d) return false;
    if ((ax < a && bx < a) || (ax > b && bx > b) || (az < c && bz < c) || (az > d && bz > d)) return true;
    if (bx !== ax) for (const edge of [a, b]) {
      const t = (edge - ax) / (bx - ax);
      const at = az + t * (bz - az);
      if (t >= 0 && t <= 1 && at >= c && at <= d) return false;
    }
    if (bz !== az) for (const edge of [c, d]) {
      const t = (edge - az) / (bz - az);
      const at = ax + t * (bx - ax);
      if (t >= 0 && t <= 1 && at >= a && at <= b) return false;
    }
    return true;
  });
}

function cellTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#88b0c6';
  ctx.fillRect(0, 0, 512, 256);
  const gradient = ctx.createLinearGradient(0, 256, 512, 0);
  gradient.addColorStop(0, '#0a203b');
  gradient.addColorStop(.56, '#173e69');
  gradient.addColorStop(1, '#367c9d');
  const cols = 12, rows = 6, w = 508 / cols, h = 252 / rows;
  for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
    const x = 2 + col * w, y = 2 + row * h;
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.roundRect(x + 1, y + 1, w - 2, h - 2, 2.5);
    ctx.fill();
    ctx.fillStyle = 'rgba(162,214,232,.34)';
    for (const u of [.29, .71]) ctx.fillRect(x + w * u, y + 3, .7, h - 6);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function instances(parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, positions: Point[],
  y: number, rotation = 0, dx = 0, dz = 0) {
  const mesh = new THREE.InstancedMesh(geometry, material, positions.length);
  const dummy = new THREE.Object3D();
  dummy.rotation.x = rotation;
  for (const [i, [x, z]] of positions.entries()) {
    dummy.position.set(x + dx, y, z + dz);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  parent.add(mesh);
  return mesh;
}

export function mountRoofScene(host: HTMLElement, ring: Float32Array): RoofScene {
  const points = orientRing(ring);
  const bounds = new THREE.Box2().setFromPoints(points.map(([x, z]) => new THREE.Vector2(x, z)));
  const extent = bounds.getSize(new THREE.Vector2());
  const span = Math.max(extent.x, extent.y);
  if (!Number.isFinite(span) || Math.min(extent.x, extent.y) < .05) throw new Error('Unusable roof footprint');
  const center = bounds.getCenter(new THREE.Vector2());

  const shape = new THREE.Shape();
  for (const [i, [x, z]] of points.entries()) {
    if (i === 0) shape.moveTo(x, -z);
    else shape.lineTo(x, -z);
  }
  shape.closePath();
  const roofHeight = THREE.MathUtils.clamp(span * .095, 1.3, 5);
  const scene = new THREE.Scene();
  const model = new THREE.Group();
  model.position.set(-center.x, 0, -center.y);
  scene.add(model);

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const canvas = renderer.domElement;
  canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;cursor:grab';
  canvas.setAttribute('aria-hidden', 'true');
  host.append(canvas);

  const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0x334c56, roughness: .83 });
  const stoneMaterial = new THREE.MeshStandardMaterial({ color: 0x64797d, roughness: .88 });
  const buildGeometry = new THREE.ExtrudeGeometry(shape, { depth: roofHeight, bevelEnabled: false });
  buildGeometry.rotateX(-Math.PI / 2);
  const body = new THREE.Mesh(buildGeometry, [stoneMaterial, bodyMaterial]);
  model.add(body);
  const rimHeight = THREE.MathUtils.clamp(span * .004, .09, .21);
  const rimGeometry = new THREE.ExtrudeGeometry(shape, { depth: rimHeight, bevelEnabled: true, bevelSize: .06, bevelThickness: .035, bevelSegments: 1 });
  rimGeometry.rotateX(-Math.PI / 2);
  const rim = new THREE.Mesh(rimGeometry, stoneMaterial);
  rim.position.y = roofHeight;
  model.add(rim);
  const border = new THREE.BufferGeometry().setFromPoints([...points, points[0]].map(([x,z]) => new THREE.Vector3(x, roofHeight + rimHeight + .041, z)));
  model.add(new THREE.Line(border, new THREE.LineBasicMaterial({ color: 0xa1cfce, transparent: true, opacity: .7 })));

  const positions: Point[] = [];
  // Retain physical panel dimensions on unusually large roofs and thin out
  // the illustrative layout to bound shadow and draw cost.
  const sample = Math.max(1, Math.sqrt(extent.x * extent.y / 18000));
  const pitchX = PANEL_WIDTH + .08;
  const pitchZ = PANEL_DEPTH + .43;
  for (let row = 0, z = bounds.min.y + pitchZ * .5; z < bounds.max.y; row++, z += pitchZ + (row % 4 === 0 ? 1.6 + 4 * pitchZ * (sample - 1) : 0)) {
    for (let col = 0, x = bounds.min.x + pitchX * .5; x < bounds.max.x; col++, x += pitchX + (col % 5 === 0 ? 1.5 + 5 * pitchX * (sample - 1) : 0)) {
      if (acceptsModule(x, z, points)) positions.push([x, z]);
    }
  }
  if (positions.length === 0 && acceptsModule(center.x, center.y, points, .05)) positions.push([center.x, center.y]);

  const deck = roofHeight + rimHeight + .04;
  const racks = new THREE.Group();
  racks.position.y = deck;
  model.add(racks);
  const legsLow = new THREE.Group(), legsHigh = new THREE.Group();
  legsLow.position.y = deck;
  legsHigh.position.y = deck;
  model.add(legsLow, legsHigh);

  if (positions.length) {
    const aluminum = new THREE.MeshStandardMaterial({ color: 0x91adbc, metalness: .42, roughness: .37 });
    const glass = new THREE.MeshStandardMaterial({
      color: 0xffffff, roughness: .28, metalness: .19, map: cellTexture(), side: THREE.FrontSide,
    });
    const middle = (LOW_LEG + HIGH_LEG) / 2;
    instances(racks, new THREE.BoxGeometry(PANEL_WIDTH, .072, PANEL_DEPTH), aluminum, positions, middle, TILT);
    const laminate = new THREE.PlaneGeometry(PANEL_WIDTH - .065, PANEL_DEPTH - .065);
    laminate.rotateX(-Math.PI / 2);
    instances(racks, laminate, glass, positions, middle + .048, TILT);
    const legLow = new THREE.BoxGeometry(.055, LOW_LEG, .055);
    const legHigh = new THREE.BoxGeometry(.055, HIGH_LEG, .055);
    const legZ = Math.cos(TILT) * PANEL_DEPTH * .43;
    // Continuous rails join the supports along each bank.
    for (const side of [-1, 1]) {
      const rail = new THREE.BoxGeometry(PANEL_WIDTH + .08, .085, .08);
      instances(racks, rail, aluminum, positions, middle - .11 - side * legZ * Math.tan(TILT), 0, 0, side * legZ);
    }
    for (const dx of [-PANEL_WIDTH * .36, PANEL_WIDTH * .36]) {
      instances(legsLow, legLow, aluminum, positions, LOW_LEG / 2, 0, dx, legZ);
      instances(legsHigh, legHigh, aluminum, positions, HIGH_LEG / 2, 0, dx, -legZ);
    }
  }

  scene.add(new THREE.HemisphereLight(0xb9dff1, 0x344d5c, 1.9));
  const sun = new THREE.DirectionalLight(0xffedce, 2.8);
  sun.position.set(-span * .65, span * 1.45, span * .75);
  const bounce = new THREE.DirectionalLight(0x75c8ed, 1.3);
  bounce.position.set(span, span * .55, -span);
  scene.add(sun, bounce);

  const camera = new THREE.PerspectiveCamera(31, 1, .05, span * 14 + 50);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.minPolarAngle = .20;
  controls.maxPolarAngle = 1.34;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, flight = 0;
  let elevation = 0;
  let disposed = false;
  function draw() {
    if (!disposed) renderer.render(scene, camera);
  }

  function reset() {
    cancelAnimationFrame(flight);
    controls.target.set(0, roofHeight * .66, 0);
    const fit = Math.max(span, 3) * Math.max(1, 1 / camera.aspect) * 2.12;
    controls.minDistance = Math.max(.6, Math.min(5, span * .19));
    controls.maxDistance = fit * 2;
    camera.position.copy(controls.target).add(new THREE.Vector3(.84, .78, 1).normalize().multiplyScalar(fit));
    controls.update();
    draw();
  }

  let sized = false;
  function resize() {
    const width = host.clientWidth, height = host.clientHeight;
    if (!width || !height) return;
    const ratio = width / height;
    const aspectChanged = Math.abs(camera.aspect - ratio) > .02;
    camera.aspect = ratio;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    if (!sized || aspectChanged) reset();
    else draw();
    sized = true;
  }
  const resizeObserver = new ResizeObserver(resize);
  controls.addEventListener('change', draw);
  controls.addEventListener('start', () => { cancelAnimationFrame(flight); canvas.style.cursor = 'grabbing'; });
  controls.addEventListener('end', () => { canvas.style.cursor = 'grab'; });
  resizeObserver.observe(host);
  resize();

  const setLift = (lift: number) => {
    elevation = lift;
    racks.position.y = deck + lift;
    legsLow.scale.y = (LOW_LEG + lift) / LOW_LEG;
    legsHigh.scale.y = (HIGH_LEG + lift) / HIGH_LEG;
    draw();
  };
  return {
    hasPanels: positions.length > 0,
    detail() {
      if (!positions.length) return;
      cancelAnimationFrame(flight);
      // Aim at a real module even for a courtyard or a deeply concave roof.
      const distance = ([x,z]: Point) => (x-center.x)**2 + (z-center.y)**2;
      const [x,z] = positions.reduce((a,b) => distance(a) < distance(b) ? a : b);
      const target = new THREE.Vector3(x-center.x, deck + 1.35, z-center.y);
      const start = performance.now();
      const origin = controls.target.clone();
      const offset = camera.position.clone().sub(origin);
      const destination = new THREE.Vector3(.55,.62,1).normalize().multiplyScalar(13);
      const tick = (now: number) => {
        const t = motion.matches ? 1 : THREE.MathUtils.smoothstep(now-start,0,800);
        controls.target.lerpVectors(origin, target, t);
        camera.position.lerpVectors(offset,destination,t).add(controls.target);
        controls.update();
        if (t < 1) flight = requestAnimationFrame(tick);
      };
      tick(start);
    },
    setRaised(raised) {
      cancelAnimationFrame(frame);
      const from = elevation;
      const to = raised ? LIFT : 0;
      if (motion.matches || Math.abs(to - from) < .005) { setLift(to); return; }
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / 650);
        setLift(THREE.MathUtils.lerp(from, to, t * t * (3 - 2 * t)));
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    },
    reset,
    destroy() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(frame);
      cancelAnimationFrame(flight);
      resizeObserver.disconnect();
      controls.dispose();
      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      scene.traverse(object => {
        if (!(object instanceof THREE.Mesh || object instanceof THREE.Line)) return;
        geometries.add(object.geometry);
        const list = Array.isArray(object.material) ? object.material : [object.material];
        for (const mat of list) materials.add(mat);
        if (object instanceof THREE.InstancedMesh) object.dispose();
      });
      for (const geometry of geometries) geometry.dispose();
      for (const material of materials) {
        if (material instanceof THREE.MeshStandardMaterial) material.map?.dispose();
        material.dispose();
      }
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
