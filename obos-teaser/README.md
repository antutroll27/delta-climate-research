# OBOS · Hyderabad concept film

Open **OBOS-Hyderabad.mp4** for the 18-second timing reference with original stereo score. It uses three Blender stills, animated framing and browser graphics. Open **scene/OBOS-Motion.blend** in Blender 5.3 for the actual moving 3D camera, lighting, water and spatial effects. The two compositions differ slightly. Use scene/check-*.png to judge the 3D framing.

Extract the entire folder before opening **index.html** in Chrome. Try the direction filters, change rainfall, select roofs and scrub the timeline. Follow **3D survey** for the separate WebGL experiment. Orbit, zoom and compare the scans, then flag a change for review. The flag lasts only for this page session. All inputs are local. To serve the folder from a terminal, run `python3 -m http.server 4178 --bind 127.0.0.1` here and visit http://127.0.0.1:4178/.

## Edit plan

| Seconds | Overlay frames | Blender frames | Direction |
|---|---|---|---|
| 0–6 | 0000–0143 | 1–144 | Follow the travelling road lights. Hold long enough to read the unknown occupancy count. |
| 6–12 | 0144–0287 | 145–288 | Cut to MS Maqtha. Keep the 150 m study ring distinct from the lake. |
| 12–18 | 0288–0431 | 289–432 | Let the sun catch the selected roofs. Keep bright reflections away from the figures. |

The survey is a fourth interactive concept outside this cut. For a longer edit, match a solar rooftop to the same geometry as a scan and reveal a hypothetical addition. Keep a visible simulation label.

## Unreal workstation

1. Use a 24 fps sequence with 432 frames, 16:9. Import unreal/HYD_Lakefront.fbx as static meshes preserving relative placement and material slots. Check the 2.8 km study width. Local axes are east, north, up in metres around 17.425 N, 78.4745 E. Convert to centimetres once and apply the same basis conversion to camera, geometry and effects.
2. Import unreal/HYD_Camera.fbx into Sequencer and bind a camera cut. Align the first key to sequence frame 0. Check cuts at 144 and 288. Disable interpolation across cuts and avoid motion blur streaks there. Verify orthographic projection and animate Ortho Width using width_m × 100 from unreal/camera-24fps.json if lost. The file includes Blender world matrices for every frame, with local camera forward along negative Z and up along Y.
3. Rebuild lighting, materials and animated curves in Unreal. Use unreal/anchors.json for paths and sites. The three .hlsl files are editable Custom node bodies with Float3 output and named inputs in their headers. LakeNormal uses local XY in metres and needs a world-space normal material. FlowLight drives emissive strips along splines. StudyRadius drives an additive disc centred on the site. Drive Seconds from sequence time to keep repeat renders in sync. Start with restrained bloom and lock exposure per shot.
4. Render the clean plate first. Composite unreal/hud/0000.png through 0431.png at 24 fps in screen space after grading, preserving alpha. The HUD omits spatial effects and credits. Add the credits below and retain the concept and data disclosures. Sync unreal/OBOS-score.wav at frame 0. Check legibility at laptop size.
5. Blender reimport verified 18 meshes, 135,429 triangles and all 432 camera translations within 0.13 mm. Check rotations, widths, scale and overlay alignment in Unreal before rendering the full sequence. This kit has no compiled Unreal project. Materials and engine import still need workstation testing.

## Evidence and limits

- Mobility uses a Sprint B4 replay of a separate [Hyderabad moving-camera clip](https://commons.wikimedia.org/wiki/File:Traffic_in_Hyderabad.webm). The 12 motorcycle crossings include 3 rider estimates and 9 unknowns. No source footage is bundled. Road lights are illustrative. No live municipal feed or location match is implied.
- Monsoon uses the December 2026 inventory snapshot and 158 mapped footprints around MS Maqtha. Rain on roofs in cubic metres equals 11,366.1 square metres times rainfall in millimetres divided by 1,000. The circle marks the search area. Flood depth, drainage and storage require additional modelling.
- Solar uses OBOS modelled rooftop potential with NASA POWER inputs. The study total is approximately 13.42 MWp and 17.87 GWh/year. Panel placements are illustrative. Validate structure, shading and electrical capacity before planning installations.
- Survey points are generated from the building geometry with a fictional 96 m² addition rising 3.2 m. No drone or lidar survey was conducted. The demo provides no evidence of a violation. Real review requires dated registered surveys, uncertainty estimates, parcel and permit checks and human review.

## Credits and sources

Credit the published work visibly and make the underlying adapted ODbL data available with it. Keep source/data and licence files with the handoff. Check redistribution terms for additional municipal inputs before release.

Map © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) via Overture Maps, buildings release 2026-11-18.0. Heights include Google Open Buildings 2.5D Temporal 2023 and landmark estimates. Map and Google inputs used under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Tree placement and crowns adapted from Meta/WRI canopy height model v2, clipped and sampled at 10 m under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Source imagery © 2016 Vantor. See source/data for input metadata and assets for Three.js and font licences.

## Rebuilding

Work in a copy. Scripts overwrite outputs. Run Blender in background with factory startup and source/city.py to build the base, then load scene/Hussain-Sagar.blend separately for source/motion.py and source/camera.py. Use source/check.py for FBX checks. The browser UI is editable in assets/console.js and assets/console.css. With Node, Three.js and esbuild installed, run `npx esbuild source/survey.js --bundle --minify --outfile=assets/survey.js`. Chrome and Playwright run the capture, test and export scripts from the kit root. source/score.py uses NumPy and SciPy. For a refreshed preview after export, run

```sh
ffmpeg -framerate 24 -i frames/%04d.jpg -i unreal/OBOS-score.wav -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart OBOS-Hyderabad.mp4
```
