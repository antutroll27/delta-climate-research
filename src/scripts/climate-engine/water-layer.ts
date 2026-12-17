/**
 * water-layer.ts — the ward's water, as animated surfaces in the city scene.
 *
 * RENDER ONLY. This module draws water polygons and, for Bengaluru, open drain and
 * stream centrelines ({ward}-water.json) and touches nothing in the physics. The
 * solver's water terms exist, but `WATER_LAYER_ENABLED` is false: feeding them was
 * measured and made agreement with ECOSTRESS worse (docs/evidence/known-limitations.md
 * §7). An earlier version of this header said that gate was opened; it was closed again.
 *
 * Distance to the bank approximates depth for colour only. The default
 * surface samples one filtered slope tile at several world scales and reflects
 * the sky and sun using the same perspective centre as the building facades.
 * No extra scene capture, simulation step or per-frame texture update.
 *
 * THE ANIMATION RIDES EXISTING REPAINTS. No rAF of its own: the caller advances
 * uTime inside the MapLibre custom-layer render callback, which runs when the
 * map repaints — continuously during the idle orbit and drags, and at the sim
 * bridge's cadence otherwise. Under prefers-reduced-motion the caller never
 * advances uTime: still water, correct depth, no motion.
 *
 * One mesh, one draw call: rings become ShapeGeometries, merged.
 */
import * as THREE from 'three';
import { rippleTexture } from './water-ripples';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { WaterData } from './heat-map-model';
import { buildDepthField, openLines, waterFieldM } from './water-depth';
import { buildRibbonMesh } from './road-ribbon';
import { displayColor, HAZE_GLSL } from './explore/look-shading';
import { CLAY } from './explore/look';

/**
 * The editorial look's holders (explore/look.ts), shared with the relief renderer.
 * Absent — `?look=classic` — the classic shader is used unchanged.
 */
export interface WaterLook {
  eye: { value: THREE.Vector4 };
  studio: { value: number };
  /** Reflection direction in the scene frame (+x east, +y up, +z north). */
  sun: { value: THREE.Vector3 };
  /** Daylight, warm light, dawn weight, and sine of the real solar elevation. */
  lighting?: { value: THREE.Vector4 };
  transmission?: { value: number };
  /** Borrowed footprint proximity texture. The renderer owns its lifetime. */
  banks?: { value: THREE.Texture };
  size?: { value: number };
  /** what a grazing view reflects: the environment's horizon */
  sky: { value: THREE.Color };
  haze: { value: number };
  hazeCol: { value: THREE.Color };
}

export interface WaterLayer {
  readonly mesh: THREE.Mesh;
  /** advance the shimmer; call from the render loop with seconds */
  setTime(seconds: number, windSpeed?: number, windFrom?: number): void;
  /** point the specular streak — bearing and pitch in degrees, from the map */
  setView(bearingDeg: number, pitchDeg: number): void;
  dispose(): void;
}

/** Water sits just above the heat overlay (y=0.6) and below every roof. */
const SURFACE_Y = 0.9;

/**
 * How wide a drawn centreline is. ILLUSTRATIVE, NOT MEASURED: no open source gives
 * Bengaluru drain widths (OSM tags one of 38 MG Road reaches). 3 m is the Blender
 * scenes' STREAM_WIDTH_M, so the web map and the offline renders agree.
 */
export const WATER_LINE_WIDTH_M = 3;

const VERT = /* glsl */ `
  attribute float aFlow;
  varying vec2 vPos;
  varying float vFlow, vLevel;
  void main() {
    vLevel = position.y;
    vPos = vec2(position.x, position.z);
    vFlow = aFlow;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

/** The water shipped until 2026-10-02, kept unchanged for `?look=classic`. Its
    sun is a FIXED north-east direction; the editorial `FRAG` below uses the real one. */
const FRAG_CLASSIC = /* glsl */ `
  precision highp float;
  uniform sampler2D tDepth;
  uniform float uTime;
  uniform float uGrow;
  uniform float uFieldSize;
  uniform vec3  uView;
  varying vec2 vPos;
  varying float vFlow;

  /* Turquoise, shallow to deep. Kept close to the stage's cyan at the shore so
     the water belongs to the map, and running green-blue into the dark so a
     river reads as depth rather than as a hole cut in the ground. */
  const vec3 SHORE = vec3(0.639, 0.898, 0.867);
  const vec3 MID   = vec3(0.165, 0.655, 0.616);
  const vec3 DEEP  = vec3(0.024, 0.267, 0.310);

  /* Depth terraces. Not hard steps: floor() gives a cut-paper edge, which reads
     as a rendering artefact on something that is supposed to be liquid. Instead
     each band is crossed with a smoothstep, so the colour passes through every
     intermediate shade and only LINGERS near the band centres. The result still
     reads as layered depth, with nothing anywhere to catch the eye as a line. */
  const float BANDS = 5.0;

  float waves(vec2 p, float t, out vec2 slope) {
    float a = sin(p.x * 1.7 + p.y * 2.3 + t * 1.05);
    float b = sin(p.x * 2.9 - p.y * 1.3 - t * 0.65 + 1.7);
    slope = vec2(
      1.7 * cos(p.x * 1.7 + p.y * 2.3 + t * 1.05) + 2.9 * cos(p.x * 2.9 - p.y * 1.3 - t * 0.65 + 1.7),
      2.3 * cos(p.x * 1.7 + p.y * 2.3 + t * 1.05) - 1.3 * cos(p.x * 2.9 - p.y * 1.3 - t * 0.65 + 1.7)
    );
    return (a + b) * 0.5;
  }

  void main() {
    /* Depth is sampled in the ward's own metre frame, so it stays put while the
       ripples move over it — the contours are the ground, not the animation. */
    vec2 uv = vPos / uFieldSize + 0.5;
    float depth = texture2D(tDepth, uv).r;

    vec2 p = vPos * 0.085;
    p.y += uTime * 0.32 * vFlow;                 /* rivers carry their pattern */
    vec2 slope;
    float swell = waves(p, uTime, slope);

    /* Deep water is calmer at the surface and the shallows chop — so ripple
       amplitude falls with depth, which also keeps the contour edges legible. */
    float chop = mix(1.0, 0.45, depth);

    /* Terrace, then dissolve the terrace. smoothstep on the fraction is flat at
       both ends of each band, so the shade eases out of one layer and into the
       next with a continuous derivative — no seam exists to be seen, even where
       the ripple pushes the boundary about. */
    float t = depth * BANDS + swell * 0.06 * chop;
    float shade = (floor(t) + smoothstep(0.0, 1.0, fract(t))) / BANDS;

    vec3 col = shade < 0.5
      ? mix(SHORE, MID, shade * 2.0)
      : mix(MID, DEEP, (shade - 0.5) * 2.0);

    /* Where the shade is changing fastest — the middle of a crossing — lift it a
       little. That is the old contour seam, kept as a soft sheen rather than a
       drawn line: it says "a layer passed here" without ever hardening. */
    float crossing = 1.0 - abs(fract(t) * 2.0 - 1.0);
    col += SHORE * 0.05 * crossing * crossing;

    /* Shore lightening — shallow margins catch the light everywhere. */
    col = mix(col, SHORE, 0.30 * (1.0 - smoothstep(0.0, 0.28, depth)));

    /* Analytic normal from the wave slope, then a specular streak from a fixed
       sun toward the map's actual view direction, so the highlight swings as
       the map orbits instead of sitting painted on. */
    vec3 n = normalize(vec3(-slope.x * 0.035 * chop, 1.0, -slope.y * 0.035 * chop));
    vec3 sun = normalize(vec3(0.45, 0.72, -0.35));
    float spec = pow(max(dot(reflect(-sun, n), normalize(uView)), 0.0), 34.0);
    col += vec3(0.85, 0.97, 0.95) * spec * 0.55;

    /* Grazing angles reflect more — the cheap Fresnel that stops flat water
       looking like paint when the camera pitches over. */
    float fres = pow(1.0 - max(dot(n, normalize(uView)), 0.0), 3.0);
    col += SHORE * fres * 0.20;

    float alpha = mix(0.66, 0.90, depth) * min(1.0, uGrow * 1.6);
    gl_FragColor = vec4(col, alpha);
  }`;

/* ── The editorial water (the default). ONE pass, one draw, like the classic
   shader: no reflection target, no refraction copy — the GL context is
   MapLibre's. What changes against classic:
     sun        the real solar direction, the same vector that aims the key light,
                so the glint sits where the compass says the sun is;
     Fresnel    a grazing view now turns toward the SKY's colour (Schlick, F0 .02)
                instead of brightening toward the shore tint;
     absorption colour follows Beer–Lambert on the shore-distance field — exp(−kd)
                — so depth is a continuous deepening, not five terraces;
     shore      the margin fades in over the first metres of the field, so the
                water edge is soft against the ground instead of cut out. */
const FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D tDepth, tRipple;
  uniform vec4 uEye, uLighting;
  uniform sampler2D tBanks;
  uniform float uBankSize, uTransmission;
  uniform vec3 uWind;
  uniform float uTime, uGrow, uFieldSize, uStudio, uHaze, uMaxDistM, uKS;
  uniform vec3 uView, uSun, uSky, uHazeCol;
  uniform vec3 uShallowS, uDeepS;
  varying vec2 vPos;
  varying float vFlow, vLevel;
  ${HAZE_GLSL}
  void main() {
    float dM = texture2D(tDepth, vPos / uFieldSize + 0.5).r * uMaxDistM;
    bool stu = uStudio > 0.5;
    float absorb = 1.0 - exp(-dM / (stu ? uKS : 24.0));
    vec3 bank = stu ? uShallowS : vec3(0.18, 0.46, 0.48);
    vec3 basin = stu ? uDeepS : vec3(0.028, 0.185, 0.235);
    vec3 col = mix(bank, basin, absorb);

    // Broad wind streaks, crossing ripples and fine glints. Different headings
    // and drift speeds hide tiling. Mip filtering suppresses subpixel detail
    // at city scale and when the camera looks along the surface.
    // The second row points upwind. Increasing the sample coordinate
    // therefore carries the visible crests downwind.
    mat2 basis = mat2(uWind.y, uWind.x, -uWind.x, uWind.y);
    vec2 p = basis * vPos + vec2(0.0, uTime * 1.4 * vFlow);
    mat2 wind = mat2(0.96, -0.28, 0.28, 0.96);
    vec2 q = wind * p;
    vec2 swell = texture2D(tRipple, (q + uTime * vec2(0.7, 1.9)) / vec2(830.0, 320.0)).rg - 0.5;
    vec2 wave = texture2D(tRipple, (p + uTime * vec2(-0.5, 0.87)) / vec2(157.0, 63.0)).rg - 0.5;
    vec2 fine = texture2D(tRipple, (q + uTime * vec2(0.19, 0.46)) / vec2(27.0, 12.0)).rg - 0.5;
    vec2 slope = ((swell * 0.19 + fine * 0.31) * wind + wave * 0.26)
               * vec2(0.56, 1.0) * mix(0.55, 1.0, absorb);
    slope = (slope * basis) * uWind.z;
    vec3 n = normalize(vec3(-slope.x, 1.0, -slope.y));
    vec3 v = uEye.w == 0.0 ? uView : normalize(uEye.xyz - vec3(vPos.x, vLevel, vPos.y));
    vec3 reflected = reflect(-v, n);
    float grazing = 1.0 - clamp(dot(n, v), 0.0, 1.0);
    float fres = 0.025 + 0.975 * grazing * grazing * grazing * grazing * grazing;
    float horizon = 1.0 - smoothstep(0.0, 0.95, reflected.y);
    vec3 sky = mix(uSky * vec3(0.47, 0.66, 0.86), uSky, horizon);
    float exposure = smoothstep(0.0, 15.0, dM);
    float daylight = uLighting.x;
    float warmth = uLighting.y;
    float dawn = uLighting.z;
    float night = 1.0 - daylight;
    col *= mix(vec3(0.30, 0.40, 0.56), vec3(1.0), daylight);
    float skyWeight = 0.09 + (0.24 + 0.13 * night) * horizon + 0.56 * fres;
    col = mix(col, sky, clamp(skyWeight, 0.0, 1.0) * mix(0.45, 1.0, exposure));

    vec3 sun = normalize(uSun);
    float sunElevation = uLighting.w > 1.0 ? sun.y : uLighting.w;
    // Undo the legacy elevation floor near sunset. Keep the bearing, and
    // use the actual sine for the reflected ray and its horizon cutoff.
    if (sunElevation > 0.0 && sunElevation < 0.25) {
      sun.xz = normalize(sun.xz) * sqrt(1.0 - sunElevation * sunElevation);
      sun.y = sunElevation;
    }
    float lit = uTransmission * smoothstep(0.0, mix(0.25, 0.055, warmth), sunElevation);
    float alignSun = clamp(dot(reflected, sun), 0.0, 1.0);
    vec3 sunTint = mix(vec3(1.0, 0.96, 0.85),
      mix(vec3(1.0, 0.63, 0.32), vec3(1.0, 0.78, 0.51), dawn), warmth);
    // Wind broadens the reflected solar disc. Retain a tight core in
    // calm water and a softer tail across the unresolved facets at sunset.
    float rough = clamp(uWind.z * 0.5 + 0.35 * warmth, 0.0, 1.0);
    float spread = mix(0.004, 0.035, rough * rough);
    float lobe = spread / (spread + 1.0 - alignSun);
    float glint = 0.10 * pow(alignSun, 18.0) + (0.56 + warmth * 0.42) * lobe * lobe;
    col += sunTint * glint * lit * mix(0.25, 1.0, exposure);

    // Small gaps in the reflected path come from the same filtered slopes
    // that animate the broader surface. Mask off both the bank and open water.
    float shallows = smoothstep(2.0, 7.0, dM) * (1.0 - smoothstep(8.0, 25.0, dM));
    float sparkle = smoothstep(0.025, 0.14, fine.y + 0.55 * wave.x + 0.35 * swell.y);
    col += sunTint * (0.19 * warmth * lit * shallows * sparkle * pow(alignSun, 14.0));

    if (night > 0.0) {
      // The reflected sky breaks into small silver streaks on steeper facets.
      float silver = smoothstep(0.04, 0.24, dot(slope, v.xz));
      col += vec3(0.13, 0.21, 0.30) * silver * night * exposure;
      if (uBankSize > 0.0 && dM < 110.0) {
        // Project across the bank toward the reflected view. The green channel
        // estimates nearby building cover, not measured lights or occupancy.
        vec2 ray = reflected.xz / max(length(reflected.xz), 0.25);
        vec2 bankUV = (vPos + ray * (dM + 36.0 + swell.x * 24.0)) / uBankSize + 0.5;
        vec2 inside = abs(bankUV - 0.5);
        float edgeFade = 1.0 - smoothstep(0.47, 0.5, max(inside.x, inside.y));
        float built = texture2D(tBanks, bankUV).g * edgeFade;
        float trail = built * (1.0 - smoothstep(18.0, 110.0, dM)) * night;
        col += vec3(1.0, 0.57, 0.22) * trail * (0.1 + sparkle * 0.85);
      }
    }
    col = mix(col, uHazeCol, lookHaze() * uHaze);
    /* The margin fades in over its first ~5 m, so the edge is soft, not cut. */
    float shore = smoothstep(0.0, 5.0, dM);
    float alpha = mix(0.74, 0.94, absorb) * mix(0.30, 1.0, shore) * min(1.0, uGrow * 1.6);
    gl_FragColor = vec4(col, alpha);
  }`;

/** Ring → a flat ShapeGeometry in the scene's frame, or null if degenerate. */
function ringGeometry(flat: readonly number[]): THREE.ShapeGeometry | null {
  if (flat.length < 6) return null;
  /* Same frame convention as the building extrusions: file y (north) becomes
     shape -y, and rotateX(-PI/2) lays the sheet flat onto the map. */
  const shape = new THREE.Shape();
  shape.moveTo(flat[0], -flat[1]);
  for (let i = 2; i + 1 < flat.length; i += 2) shape.lineTo(flat[i], -flat[i + 1]);
  try {
    const geometry = new THREE.ShapeGeometry(shape);
    geometry.rotateX(-Math.PI / 2);
    return geometry;
  } catch {
    return null;
  }
}

/** The shore-distance field, as a single-channel texture the shader samples. */
function depthTexture(data: WaterData): THREE.DataTexture & { maxDistM?: number } {
  const field = buildDepthField(data.polys, waterFieldM(data));
  const texture = new THREE.DataTexture(field.data, field.n, field.n, THREE.RedFormat);
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return Object.assign(texture, { maxDistM: field.maxDistM });
}

/**
 * @param groundAt Optional ground height, metres, at a point in the ward frame.
 *   Each water body is seated at the ground beneath ITS OWN centroid — a single
 *   flat sheet would bury half the ponds and float the rest once the ground has
 *   relief. Seated per body rather than per vertex because a pond's surface is
 *   level even when the land around it is not; per-vertex displacement would tilt
 *   water downhill, which is the one thing water visibly never does.
 */
export function createWaterLayer(
  data: WaterData,
  growU: { value: number },
  groundAt: ((x: number, y: number) => number) | null = null,
  look?: WaterLook,
): WaterLayer | null {
  const geometries: THREE.BufferGeometry[] = [];
  for (const poly of data.polys) {
    const geometry = ringGeometry(poly.p);
    if (!geometry) continue;
    /* The shader reads only position and aFlow. Dropping the rest lets rings merge
       with centreline ribbons, which carry nothing else. */
    geometry.deleteAttribute('normal');
    geometry.deleteAttribute('uv');
    const count = geometry.attributes.position.count;
    const flow = new Float32Array(count).fill(poly.k === 'river' ? 1 : 0);
    geometry.setAttribute('aFlow', new THREE.BufferAttribute(flow, 1));
    if (groundAt) {
      let cx = 0, cy = 0;
      for (let i = 0; i < poly.p.length; i += 2) { cx += poly.p[i]; cy += poly.p[i + 1]; }
      const n = poly.p.length / 2;
      geometry.translate(0, groundAt(cx / n, cy / n), 0);
    }
    geometries.push(geometry);
  }
  /* OPEN CENTRELINES, as ribbons that follow the land — a drain runs downhill, unlike
     a pond's level surface — through the same builder roads use. They flow. */
  const ribbons = buildRibbonMesh(openLines(data), () => WATER_LINE_WIDTH_M / 2,
    groundAt ?? (() => 0), 0);
  if (ribbons) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(ribbons.positions, 3));
    g.setIndex(new THREE.BufferAttribute(ribbons.indices, 1));
    g.setAttribute('aFlow', new THREE.BufferAttribute(
      new Float32Array(ribbons.positions.length / 3).fill(1), 1));
    geometries.push(g);
  }
  if (!geometries.length) return null;

  const merged = mergeGeometries(geometries, false);
  geometries.forEach(g => g.dispose());
  if (!merged) return null;

  const tDepth = depthTexture(data);
  const ripples = look ? rippleTexture() : null;
  const timeU = { value: 0 };
  const windU = { value: new THREE.Vector3(0, 1, 1) };
  let lastHeading = 0;
  const viewU = { value: new THREE.Vector3(0, 1, 0) };
  const material = new THREE.ShaderMaterial({
    uniforms: {
      tDepth: { value: tDepth },
      uTime: timeU,
      uGrow: growU,                     /* SHARED with the facade's grow-in */
      uFieldSize: { value: waterFieldM(data) },
      uView: viewU,
      ...(look ? {
        tRipple: { value: ripples }, uEye: look.eye, uWind: windU,
        uMaxDistM: { value: Math.max(1, tDepth.maxDistM ?? 1) },
        uStudio: look.studio, uSun: look.sun, uSky: look.sky, uHaze: look.haze, uHazeCol: look.hazeCol,
        // Elevation outside the sine range selects uSun.y for older callers.
        uTransmission: look.transmission ?? { value: 1 },
        tBanks: look.banks ?? { value: tDepth }, uBankSize: look.size ?? { value: 0 },
        uLighting: look.lighting ?? { value: new THREE.Vector4(1, 0, 0, 2) },
        /* Clay: a soft teal-green shallows into a deep teal (CLAY.water*). */
        uShallowS: { value: displayColor(CLAY.waterShallow) }, uDeepS: { value: displayColor(CLAY.waterDeep) },
        uKS: { value: CLAY.waterK },
      } : {}),
    },
    vertexShader: VERT,
    fragmentShader: look ? FRAG : FRAG_CLASSIC,
    transparent: true,
    depthWrite: false,                  /* buildings occlude; water never does */
    side: THREE.DoubleSide,             /* a ribbon mitre can wind either way */
  });
  const mesh = new THREE.Mesh(merged, material);
  mesh.position.y = SURFACE_Y;
  mesh.renderOrder = 0;                 /* after the heat overlay's -1 */

  return {
    mesh,
    setTime(seconds: number, windSpeed = 3, windHeading = 0) {
      timeU.value = seconds;
      // A missing or non-finite reading is the default, never NaN in the shader.
      const speed = Number.isFinite(windSpeed) ? windSpeed : 3;
      const heading = Number.isFinite(windHeading) ? windHeading : 0;
      if (!ripples) return;
      if (heading !== lastHeading) {
        const radians = heading * Math.PI / 180;
        windU.value.x = Math.sin(radians);
        windU.value.y = Math.cos(radians);
        lastHeading = heading;
      }
      // Keep a faint surface in still air and cap roughness during gusts.
      windU.value.z = 0.55 + 0.15 * Math.min(6, Math.max(0, speed));
    },
    setView(bearingDeg: number, pitchDeg: number) {
      /* The map's camera as a direction in the scene's frame. Pitch 0 looks
         straight down, so the vertical component is cos(pitch). Taken from the
         map rather than the three camera because that camera has a hand-assigned
         projection matrix and no usable world transform. */
      const bearing = (bearingDeg * Math.PI) / 180;
      const pitch = (pitchDeg * Math.PI) / 180;
      viewU.value.set(
        Math.sin(bearing) * Math.sin(pitch),
        Math.cos(pitch),
        -Math.cos(bearing) * Math.sin(pitch),
      ).normalize();
    },
    dispose() { merged.dispose(); material.dispose(); tDepth.dispose(); ripples?.dispose(); },
  };
}
