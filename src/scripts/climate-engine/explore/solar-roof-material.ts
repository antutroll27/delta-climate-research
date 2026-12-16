/**
 * Detail sampled only inside the selected roof geometry. Layout and tilt are
 * illustrative. Derivative fading keeps the module grid stable at city scale.
 */
export const SOLAR_ROOF_GLSL = /* glsl */ `
uniform vec2 uRoofAxis;
uniform vec2 uRoofSweep;
uniform float uRoofReveal;
uniform vec2 uSelCtr;

vec3 solarRoofDetail(vec3 roofColor, vec3 localPosition, vec3 roofNormal) {
  vec2 relative = localPosition.xz - uSelCtr;
  vec2 across = vec2(-uRoofAxis.y, uRoofAxis.x);
  vec2 roof = vec2(dot(relative, across), dot(relative, uRoofAxis));
  // Roof bevels form a continuous outline without changing the cap's map color.
  if (roofNormal.y < .96) return mix(roofColor, vec3(.03, .76, .98), .82);

  vec2 moduleUV = roof / vec2(3.2, 4.8);
  vec2 footprint = max(fwidth(moduleUV), vec2(.001));
  float detail = 1. - smoothstep(.18, .62, max(footprint.x, footprint.y));
  // Service aisles separate groups of modules and keep the map color legible.
  vec2 bankEdge = abs(fract((moduleUV + .5) / vec2(6., 4.)) - .5);
  vec2 bankWidth = max(fwidth(bankEdge), vec2(.001));
  vec2 bank = 1. - smoothstep(vec2(.425, .39) - bankWidth, vec2(.425, .39) + bankWidth, bankEdge);
  vec2 relativeToCenter = abs(fract(moduleUV) - .5);
  vec2 aa = .5 * footprint;
  vec2 gap = 1. - smoothstep(vec2(.465) - aa, vec2(.465) + aa, relativeToCenter);
  vec2 glass = 1. - smoothstep(vec2(.425) - aa, vec2(.425) + aa, relativeToCenter);
  float coverage = gap.x * gap.y * bank.x * bank.y;
  float glassCoverage = glass.x * glass.y;

  vec2 cellUV = moduleUV * vec2(4., 6.);
  vec2 cellWidth = max(fwidth(cellUV), vec2(.001));
  vec2 cells = smoothstep(vec2(.035), vec2(.035) + cellWidth, .5 - abs(fract(cellUV) - .5));
  float cellDetail = 1. - smoothstep(.12, .45, max(cellWidth.x, cellWidth.y));
  float busbars = (1. - cells.x * cells.y) * cellDetail;
  // The row gradient suggests tilted glass while the footprint clips every module.
  float rowReflection = smoothstep(.1, .85, fract(moduleUV.y));
  vec3 glassColor = mix(vec3(.007, .025, .080), vec3(.025, .105, .25), rowReflection);
  glassColor += vec3(.18, .24, .32) * busbars;
  vec3 panel = mix(vec3(.37, .51, .66), glassColor, glassCoverage);
  // At phone scale a single cell can be smaller than a pixel. Keep the
  // wider rows visible until even their service aisles become subpixel.
  float banks = bank.x * bank.y;
  float bankDetail = 1. - smoothstep(.24, .65, max(bankWidth.x, bankWidth.y));
  vec3 distant = mix(roofColor, vec3(.035, .11, .22), banks * bankDetail * .94);
  vec3 result = mix(distant, mix(roofColor, panel, coverage * .98), detail);

  float distanceAlong = clamp((roof.y - uRoofSweep.x + .24 * roof.x) * uRoofSweep.y, 0., 1.);
  float front = mix(-.18, 1.18, uRoofReveal);
  float distanceToFront = abs(distanceAlong - front);
  float shimmer = .3 * (1. - smoothstep(.02, .13, distanceToFront))
    + .7 * (1. - smoothstep(.008, .045, distanceToFront));
  return result + vec3(.45, .72, 1.) * shimmer * mix(banks * bankDetail, coverage, detail);
}
`;
