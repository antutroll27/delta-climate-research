/**
 * Procedural wall materials in linear colour. The grid is expressed in metres
 * and fades by projected cell size. All surfaces use the existing building mesh.
 */
export const ARCHITECTURAL_FACADE_GLSL = /* glsl */ `
float twinLines(float grid, float halfWidth, float pixelWidth) {
  float distanceToLine = abs(fract(grid + .5) - .5);
  return (1. - smoothstep(halfWidth - pixelWidth, halfWidth + pixelWidth, distanceToLine))
    * (1. - smoothstep(.17, .48, pixelWidth));
}

vec3 twinFacade(vec3 p, vec3 n, float heightAboveBase, float buildingHeight,
  float seed, bool studio, float occlusion, vec3 eye, out float windowGlow) {
  float height = max(heightAboveBase, 0.);
  float highRise = smoothstep(21., 33., buildingHeight);
  float lowRise = 1. - smoothstep(8., 17., buildingHeight);
  float variation = fract(seed * 7.43 + .27);
  float curtainWall = highRise * smoothstep(.14, .65, variation);
  float stone = (1. - curtainWall) * mix(.76, .45, lowRise);

  // Project along the wall and anchor storeys to the building's actual base.
  vec2 tangent = normalize(vec2(-n.z, n.x));
  float frontage = dot(p.xz, tangent) + seed * 8.;
  float bayWidth = mix(mix(2.65, 3.55, variation), 2.05, curtainWall);
  float storeyHeight = mix(2.95, 3.65, highRise);
  // Fit complete bays below the roof lip when the mesh has a known height.
  if (buildingHeight > 0.) {
    storeyHeight = buildingHeight / max(1., floor(buildingHeight / storeyHeight + .5));
  }
  vec2 grid = vec2(frontage / bayWidth, height / storeyHeight);
  vec2 footprint = max(fwidth(grid), vec2(.001));
  vec2 tile = fract(grid);

  // Slabs divide the floors. Frames sit between the deep reveals and the glass.
  float slab = twinLines(grid.y, mix(.045, .025, curtainWall), footprint.y);
  float jamb = mix(.17, .045, curtainWall);
  float sill = mix(.29, .13, curtainWall);
  float head = mix(.86, .94, curtainWall);
  vec2 edge = vec2(min(tile.x - jamb, 1. - jamb - tile.x), min(tile.y - sill, head - tile.y));
  float resolveWindows = 1. - smoothstep(.17, .5, max(footprint.x, footprint.y));
  vec2 openingEdge = smoothstep(-footprint, footprint, edge);
  vec2 glassEdge = smoothstep(-footprint, footprint, edge - vec2(.036, .022));
  float opening = openingEdge.x * openingEdge.y * resolveWindows;
  float pane = glassEdge.x * glassEdge.y * resolveWindows;
  // Illustrative lighting only. Fade with glazing to prevent aliasing.
  float room = fract(dot(floor(grid), vec2(.7548777, .5698403)) + seed * 49.);
  windowGlow = pane * smoothstep(.68, .85, room) * (.45 + .55 * variation);
  float windowShare = (1. - 2. * jamb) * (head - sill);
  float frame = max(0., opening - pane);
  float fin = twinLines(grid.x, mix(.035, .062, curtainWall), footprint.x);
  float transom = twinLines(grid.y - .72, .018, footprint.y) * pane;

  vec3 slate = studio ? vec3(.37, .425, .45) : vec3(.14, .235, .27);
  vec3 mineral = studio ? vec3(.58, .515, .424) : vec3(.24, .211, .17);
  vec3 plaster = studio ? vec3(.61, .595, .55) : vec3(.19, .182, .153);
  vec3 cladding = mix(slate, mix(mineral, plaster, lowRise), stone);
  cladding *= mix(.89, 1.1, seed);
  vec3 frameMetal = mix(cladding * .48, cladding * .73, curtainWall);
  vec3 sillStone = mix(cladding * 1.16, cladding * .76, curtainWall);
  vec3 reveal = cladding * .43;

  // Silvery horizon and muted sky reflection, strongest at grazing angles.
  float facing = clamp(abs(dot(n, eye)), 0., 1.);
  float fresnel = pow(1. - facing, 3.);
  vec3 reflected = reflect(-eye, n);
  float sky = smoothstep(-.28, .36, reflected.y);
  vec3 glassLow = studio ? vec3(.15, .205, .23) : vec3(.022, .068, .083);
  vec3 glassHigh = studio ? vec3(.405, .52, .56) : vec3(.155, .37, .46);
  vec3 glass = mix(glassLow, glassHigh, clamp(sky * .46 + fresnel * .42, 0., 1.));
  glass *= mix(vec3(.82, .94, .99), vec3(.92, 1.05, .99), variation);
  // Soft, interrupted skyline reflection. Keep its silhouette fixed in world
  // space and filter it out as the building recedes to a few pixels.
  float rise = clamp(height / (buildingHeight > 0. ? buildingHeight : 24.), 0., 1.);
  float strip = frontage / 13.;
  float horizon = .24 + .24 * fract(sin(floor(strip) * 17.13 + seed) * 731.5);
  float skyline = smoothstep(horizon - .06, horizon + .09, rise + reflected.y * .27);
  float reflection = mix(rise, skyline, .46 * (1. - smoothstep(.07,.45,fwidth(strip))));
  glass = mix(glass * .73, glassHigh, reflection * (.58 + .23 * fresnel));
  // A brighter upper pane and darker lower spandrel give the glazing depth.
  float verticalShade = mix(.78, 1.1, smoothstep(sill, head, tile.y));
  glass *= mix(1., verticalShade, resolveWindows);
  vec3 distant = mix(cladding, glass, windowShare * mix(.35, .65, curtainWall));
  vec3 body = mix(cladding, distant, 1. - resolveWindows);
  body = mix(body, reveal, opening);
  body = mix(body, frameMetal, frame * .78);
  body = mix(body, glass, pane);
  body = mix(body, frameMetal, transom * .72);
  body = mix(body, sillStone, slab * mix(.75, .46, curtainWall));
  body = mix(body, frameMetal, fin * mix(.18, .72, curtainWall));

  // Express structural bays and the cap at a coarser scale than the windows.
  float major = grid.x / mix(4., 6., step(.5, seed));
  float pier = twinLines(major, .036, fwidth(major) + .001);
  vec3 trim = studio ? vec3(.81,.81,.77) : vec3(.32,.40,.41);
  body = mix(body, trim, pier * highRise * mix(.24,.69,variation));
  body *= mix(.58, 1.12, smoothstep(0., .96, rise));
  float belowRoof = buildingHeight > 0. ? buildingHeight - height : 1000.;
  float aa = max(.02, fwidth(height));
  float band = 1. - smoothstep(.45-aa,.45+aa,abs(belowRoof-1.25));
  float coping = 1. - smoothstep(.74-aa,.74+aa,belowRoof);
  float detail = 1. - smoothstep(1., 4., aa);
  body *= 1. - .45 * band * detail;
  body = mix(body, trim, .84 * coping * detail);

  float foundation = 1. - smoothstep(.1, mix(1.3, 4.1, highRise), height);
  float neighbors = clamp(occlusion, 0., 1.);
  body *= (1. - foundation * mix(.27, .41, neighbors))
    * (1. - neighbors * .15 * (1. - smoothstep(3., 24., height)));
  return body;
}
`;
