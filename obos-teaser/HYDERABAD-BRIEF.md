# OBOS · Hyderabad municipal intelligence

Internal context for Gemini, Codex and the development team. Read [START-HERE](START-HERE.md) for worktree locations, engineering constraints and current tasks. This document records the wider ambition. It does not authorise a new deployment, municipal data access or video production.

## What the city should be able to do

Hyderabad is the first pilot. The aim is to help municipal staff recognise a problem, check the evidence, send the right team and see whether the intervention worked. Design the workflow so another city can bring its own boundaries, units, agencies, sensors and operating rules.

Start with a recorded storm at one junction. Let a duty officer compare traffic against a nearby control, see whether the feed is working, check rain and water observations, inspect a dated drain survey and assign a site visit. Replay the event afterward. Measure how long the decision took and which confirmed events were missed. Evaluate water supply separately in a metered zone.

## Where work stands

| Area | Evidence available | Next decision or dependency |
|---|---|---|
| Mobility | Offline B4 replay and aggregate API. Occupancy unknown for 9 of 12 motorcycle crossings on one moving-camera clip. | Validate on independently labelled fixed cameras before selecting a backend. |
| Vision | Interactive synthetic rooftop comparison. Field photos and dated drone or lidar surveys are two proposed inputs. | Obtain aligned surveys, boundaries and permits. Quantify uncertainty and route possible changes to human review. |
| Hydro | Monsoon inventory, historical reports and rooftop rainfall scenarios. | Calibrate runoff and drainage against observed storms. Keep inspection priorities separate from flood predictions. |
| Water supply | Proposed utility workflow. | Obtain zone boundaries, supply schedules, flow, pressure, storage and repair history. Test forecasts against simple baselines. |
| Replay and command centre | Clickable concept views. | Link observations, evidence, decisions and outcomes on a shared timeline. Distinguish stale sensors from zero activity. |
| City model | Existing heat, solar, air, vegetation and building layers have different sources and coverage. | Verify provenance, dates and uncertainty per site. Preserve historical geometry and keep unverified tower corrections out of the baseline. |

The planned event stream and archive below are architecture proposals. Current Mobility uses Go and Python with SQLite or PostgreSQL. The teaser is a separate concept interface. Municipal feeds, calibrated flood forecasts and automated dispatch have not been demonstrated here.

## Portfolio beyond the first pilot

Capital prioritises investments. Research estimates effects and uncertainty. Replay compares outcomes over time. HELIOS brings them together for cool roofs. Hydro, Vision and Replay overlap the operational pilot. Streets and Nature extend planning to shade and habitat connectivity. The historical HELIOS screen found 1,160 large footprints in eight study areas. These are candidates for review, with ownership, roof suitability and intervention costs still to verify.

## Source snapshots

The following two plans are preserved from the local Monsoon worktree. Consult the original files there for later edits. The 90-second treatment is a future creative reference. **Video production remains paused.** Continue interactive UI and 3D exploration only for the creative track.

---

# OBOS Hyderabad municipal pilot

**Decision requested**  Nominate one waterlogging junction, its upstream drain, a nearby control junction and one water distribution zone. Name an operations lead and a data owner for each. Confirm whether the same boundaries serve all three teams.

**First acceptance test**  Replay an unseen storm. Can the duty officer locate the disruption, tell a camera failure from an empty road, check the evidence, assign an inspection and reconstruct what happened afterward? Compare elapsed time and missed events with today's workflow.

## Data handover

| Owner to confirm | Smallest useful delivery | Check before use |
|---|---|---|
| Camera operator and traffic police | Three fixed cameras, map positions, camera orientation, one dry and one wet day with night coverage, manually counted intervals | Read-only access, clocks and time zone, permitted retention, mounting changes, rain glare and occlusion |
| Municipal survey and land records teams | Two dated orthomosaics or one survey plus a trusted baseline, LiDAR LAS/LAZ, checkpoints, drainage easements and signed parcel or right-of-way boundaries | Coordinate reference system, vertical datum, registration error, map revision, permits and pending appeals |
| Drainage team and HYDRAA | Timestamped rain, observed flood extents or depth marks, drain inverts and sections, outfalls, pump logs and incident closure times | Units, sensor gaps, blockages, backwater and outlet conditions |
| Water utility | One metered zone, pipe and valve topology, tank levels, flow and pressure history, supply schedule, complaints and repair log | Meter calibration, intermittent supply, unknown valve states and actual zone isolation |

Use approved secure transfer. Keep credentials, raw camera footage and restricted survey files out of Git. Agree access, hosting, retention and deletion with each owner. Default to aggregate traffic events. Disable face recognition, plate capture and cross-camera identity matching.

## Implementation sequence

1. **Replay before live access.** Use the same event contract for recordings, live feeds and simulations. Make source mode, observation time, age, quality and uncertainty visible. Pause, seek and replay without writing demonstration records to production.
2. **Traffic.** Run vehicle detection and short-lived tracking close to the cameras. Draw lane polygons and crossing lines per view. Count turns, classify motorcycles, autos, cars, buses and trucks, estimate queue length in vehicles. Only show metres or speed after camera calibration. Validate against blind human counts by class, lighting and rain.
3. **Waterlogging.** Combine gauge observations, visible road water and changes in queue length. Let an operator confirm or dismiss each incident. Avoid duplicate dispatches by linking existing agency incident IDs. A camera without a surveyed reference gives extent or presence only. Calibrate drainage scenarios on recorded storms and test on a separate event.
4. **Survey changes.** Align dated surveys to checked control points. Compare surface elevation above terrain and new footprint area. Exclude trees, temporary objects and changes inside the registration uncertainty band. Show before/after, section view, affected area and the referenced boundary. A surveyor and authorised officer review permissions and record a reason before any disposition. Never infer illegality from geometry alone.
5. **Supply.** Start with tank drawdown and expected supply windows. Compare metered zone inflow against authorised demand and storage change. Investigate discrepancies with utility staff. Benchmark forecasts against the same weekday and supply cycle. A residual alone cannot localise a leak.
6. **Shadow operation.** Run alongside current procedures without controlling lights, pumps or valves. Review false alerts per camera-hour, missed confirmed events, alert delay, officer review time, change-detection precision and water forecast error. Agree thresholds with operators before the blind evaluation.

## Shared backend

Camera or sensor gateway → durable event stream → live state store and archival writer → OBOS map and replay API.

Start with Redis Streams and a latest-state cache, backed by PostgreSQL/PostGIS. Give every event an immutable ID, source ID, observed and received times, geometry reference, units, quality flag, model version and mode. Acknowledge archival consumption after an idempotent database commit. Buffer network outages locally. Rebuild the cache after loss. Exercise duplicate delivery, late data, clock drift, stale feeds and role-based access. Keep separately authorised evidence in encrypted object storage with an expiry policy.

## Demonstration treatment · 90 seconds

| Time | Picture | Operator action |
|---|---|---|
| 0–12 s | Hyderabad at dawn. Drop from the city model to one surveyed junction. | Select a dated storm replay. |
| 12–28 s | Match the 3D road to the camera view. Vehicles cross counting lines and a queue grows. | Inspect counts, confidence and feed age. |
| 28–43 s | Rain intensifies. The road surface darkens and the corresponding drain is highlighted. | Confirm visible water against a second observation. |
| 43–58 s | A LiDAR section cuts through the drain. Compare two survey dates. | Flag a possible obstruction for inspection. Do not assert causality. |
| 58–75 s | Two synchronised storm simulations compare current and cleared drainage. | Inspect model assumptions and uncertainty. Use illustrative labels until calibrated. |
| 75–90 s | Return to the working OBOS interface. Show the assigned team, evidence and resolution timeline. | Scrub back to the first observation. |

Use Blender for survey cleanup and hero assets, Unreal Engine for cinematic lighting and camera choreography, and actual OBOS captures for operator actions. Use one georeferenced scene, a shared clock and consistent IDs. Burn in Live, Replay, Simulation or Concept labels. Deliver an offline film and a clickable replay that survives a network outage.

## Public references

- [HYDRAA disaster management and monitored sites](https://hydraa.telangana.gov.in/functions/disaster-management)
- [Hyderabad Traffic Police](https://www.hyderabadpolice.gov.in/traffic_branch.html)
- [EPA SWMM](https://www.epa.gov/water-research/storm-water-management-model-swmm)
- [EPA EPANET](https://www.epa.gov/water-research/epanet)

---

# OBOS — Seven product ideas for municipal climate planning

*R&D planning notes · 18 December 2026*

**Which projects should a city fund, what could they change, and how would the city know they worked?** These seven proposals build on OBOS’s 3D city maps, environmental data, intervention scenarios and field shortlists. Each starts with a decision a municipal team could make.

| Idea | First decision | First deliverable |
| --- | --- | --- |
| 1. Capital | Which roofs deserve a site visit under a fixed budget? | Ranked shortlist and investment brief |
| 2. Replay | Where has development changed the landscape? | Year-by-year map with a comparison slider |
| 3. Research | How well does the evidence apply here? | Intervention evidence cards |
| 4. Hydro | Where should drainage teams investigate first? | Catchment and runoff screening map |
| 5. Vision | Which reported problems need an inspection? | Human-reviewed photo-to-task workflow |
| 6. Streets | Where would shade improve a walking route? | Hourly shade and route comparison |
| 7. Nature | Which sites could reconnect fragmented habitat? | Restoration priority map |

## 1. OBOS Capital — Climate investment planning

**Municipal question.** If Hyderabad allocated ₹10 crore to cool roofs, which buildings should receive funding, why, and how could the corporation verify the results?

Start with a budget slider, a list of eligible buildings and a choice of objectives such as cooling, population coverage or geographic equity. Highlight selected roofs on the 3D map as the allocation changes. Let an engineer exclude a building, explain why and rerun the plan. Export the selected sites, costs, assumptions, uncertainties and inspection requirements.

- **Build first.** Compare a simple area-based allocation with a constrained portfolio. Account for existing solar panels, usable area, maintenance costs, ownership and competing uses. Flag unknowns for inspection.
- **Reuse.** OBOS building footprints, solar exclusions and the [heat intervention model](../../obos-monsoon/docs/heat-map-intervention-model.md). The model’s ₹150/m² coating assumption is a starting point for sensitivity analysis. Obtain current local quotes before budgeting.
- **Tools.** [OR-Tools](https://github.com/google/or-tools) for optimisation, [EnergyPlus](https://github.com/NatLabRockies/EnergyPlus) for building simulations, [pvlib](https://github.com/pvlib/pvlib-python) for solar interactions, [GeoPandas](https://github.com/geopandas/geopandas) and [DuckDB](https://github.com/duckdb/duckdb) for analysis.
- **Next.** Add trees, solar, parks and stormwater retention only when each has suitable local inputs and comparable outcome measures.

## 2. OBOS Replay — Historical city change

**Municipal question.** How did development, vegetation, water and surface heat change in Kokapet over time?

Give the map a timeline and split-screen comparison. Show the observation dates, coverage and confidence for each layer. Let users draw a boundary and export a change summary.

- **Build first.** Compare matched seasons in 2016 and 2023 where coverage permits. Add intermediate years only where the data supports them. Reuse the Sentinel and Landsat acquisition scripts and retain annual observations.
- **Data.** [Google Open Buildings Temporal](https://sites.research.google/gr/open-buildings/temporal) for annual building estimates from 2016–2023, [Landsat](https://www.usgs.gov/landsat-missions) for surface temperature, [Sentinel-1 and Sentinel-2](https://dataspace.copernicus.eu/) for radar and optical imagery, [JRC Global Surface Water](https://global-surface-water.appspot.com/), [GHSL](https://human-settlement.emergency.copernicus.eu/) and [Dynamic World](https://dynamicworld.app/) for cross-checks.
- **Tools.** [stackstac](https://github.com/gjoseph92/stackstac), [Rasterio](https://github.com/rasterio/rasterio), [Xarray](https://github.com/pydata/xarray), [TiTiler](https://github.com/developmentseed/titiler) and [PMTiles](https://github.com/protomaps/PMTiles).
- **Validation.** Mask clouds, check sensor processing changes and show gaps. Label reconstructed geometry explicitly. Annual building estimates cannot establish precise construction dates for individual buildings.

## 3. OBOS Research — Evidence behind interventions

**Municipal question.** How much cooling can we reasonably expect from a reflective roof in this neighbourhood?

Attach an evidence card to each intervention. Show the outcome, comparator, climate, building type, study count, uncertainty, source links and local validation status. Keep published results separate from local model predictions.

**Starting evidence.** A [systematic review of community heat adaptation](https://pmc.ncbi.nlm.nih.gov/articles/PMC12273142/) reported the following pooled reductions. These estimates describe study populations and conditions.

| Intervention and comparator | Outcome | Mean reduction | Studies |
| --- | --- | ---: | ---: |
| Green roof vs bare concrete | Surface temperature | 10.88°C | 17 |
| Green roof vs conventional roof | Indoor temperature | 2.40°C | 15 |
| Reflective paint vs conventional roof | Surface temperature | 4.55°C | 6 |
| Modified pavement vs asphalt | Surface temperature | 5.45°C | 8 |

For reflective paint, the published 95% confidence interval for mean surface cooling was 2.36–6.74°C. A Hyderabad prediction needs its own uncertainty estimate. Start local evidence review with the [school study in Hyderabad and Nagpur](https://www.sciencedirect.com/science/article/pii/S0378778815300724).

**Meta-analysis workflow**

1. Define the research question, inclusion criteria, outcomes and comparators before searching.
2. Find accessible studies with [OpenAlex](https://openalex.org/) and [Semantic Scholar](https://www.semanticscholar.org/product/api). Parse permitted documents with [GROBID](https://github.com/kermitt2/grobid).
3. Extract effect sizes, uncertainty, study design, climate, materials and controls. Have a reviewer check the values and assess bias.
4. Deduplicate overlapping samples and account for dependent observations. Analyse surface, indoor air and outdoor air temperatures separately.
5. Use [metafor](https://github.com/wviechtb/metafor) for random-effects models and sensitivity analysis. Consider [PyMC](https://github.com/pymc-devs/pymc) for regional estimates where the evidence supports them.
6. Validate locally against independent measurements. Version the sources, model, exclusions, uncertainty and review date. [Qdrant](https://github.com/qdrant/qdrant) could support evidence retrieval.

## 4. OBOS Hydro — Urban drainage and runoff

**Municipal question.** Which catchments deserve inspection before the next monsoon, and where could retention help?

Extend Monsoon’s historical reports, mapped drains and roof-capture calculator with catchments, terrain depressions, flow paths and impervious cover. Compare the same storm under different drainage and retention assumptions.

- **Build first.** Overlay screening-level runoff pathways with known waterlogging sites. Export priority locations and missing measurements for field teams.
- **Tools.** [WhiteboxTools](https://github.com/jblindsay/whitebox-tools) and [pysheds](https://github.com/mdbartos/pysheds) for terrain, [EPA SWMM](https://www.epa.gov/water-research/storm-water-management-model-swmm) and [PySWMM](https://github.com/pyswmm/pyswmm) for drainage networks, [ANUGA](https://github.com/anuga-community/anuga_core) for 2D flood modelling.
- **Validation.** Obtain detailed elevation, drain geometry, capacity, rainfall time series and observed flood depths before publishing street-level inundation estimates. Separate historical observations, simulated water and illustrative motion in the interface.

## 5. OBOS Vision — Photo-assisted municipal inspections

**Municipal question.** Which field reports show a possible drainage obstruction that needs attention?

An officer uploads a geotagged photo. OBOS proposes a location, highlights the possible obstruction, retrieves relevant reports and drafts an inspection task. A reviewer confirms or rejects the finding and records the follow-up visit.

- **Build first.** Test one issue type on locally reviewed imagery. Measure false positives and missed obstructions across locations, lighting and weather. Preserve the original evidence and reviewer decision.
- **Tools.** [OpenCV](https://github.com/opencv/opencv), [Grounding DINO](https://github.com/IDEA-Research/GroundingDINO), [SAM 2](https://github.com/facebookresearch/sam2), [TorchGeo](https://github.com/microsoft/torchgeo), [Raster Vision](https://github.com/azavea/raster-vision) and [OpenDroneMap](https://github.com/OpenDroneMap/ODM).
- **Next.** Explore rooftop solar detection, tree survival, construction changes and water-body encroachment screening. Review imagery rights, model licences, privacy, redaction and retention before deployment.

## 6. OBOS Streets — Pedestrian thermal comfort

**Municipal question.** Which walking routes and bus stops would benefit most from additional shade?

Compare the fastest, shadiest and balanced routes at a chosen hour. Let planners add trees or shade structures and review how exposed walking time changes.

- **Build first.** Combine walkable street networks with building shadows and canopy estimates around a school or transit stop. Report shaded distance, exposed minutes and additional travel time.
- **Tools.** [OSMnx](https://github.com/gboeing/osmnx) and [NetworkX](https://github.com/networkx/networkx) for routing, [Ladybug](https://github.com/ladybug-tools/ladybug) and [Honeybee](https://github.com/ladybug-tools/honeybee-core) for environmental modelling, [pythermalcomfort](https://github.com/CenterForTheBuiltEnvironment/pythermalcomfort) for thermal indices.
- **Validation.** Check actual pedestrian access and shade in the field. Add mean radiant temperature and UTCI only with suitable weather and radiation inputs. Surface temperature alone cannot establish pedestrian heat exposure.

## 7. OBOS Nature — Urban biodiversity and restoration

**Municipal question.** Which restoration sites could reconnect isolated lakes, tree corridors and green spaces?

Map habitat fragmentation and compare proposed ecological corridors. Begin with Bengaluru’s lakes or Hyderabad’s western development corridors. Let users inspect the observations and assumptions supporting a priority site.

- **Build first.** Select a habitat type or focal species with a local ecologist. Compare existing connectivity with one restoration proposal and export locations for field surveys.
- **Data and tools.** [GBIF](https://www.gbif.org/), [iNaturalist](https://www.inaturalist.org/), [Global Forest Watch](https://www.globalforestwatch.org/), [InVEST](https://github.com/natcap/invest) and [Circuitscape](https://github.com/Circuitscape/Circuitscape.jl).
- **Validation.** Account for uneven observation effort, protect sensitive species locations and check modelled corridors against field surveys. An absence of records does not establish species absence.

---

## Recommended first pilot — Project HELIOS

Combine **Capital, Research and Replay** for Hyderabad cool roofs. The [Telangana Cool Roof Policy 2023–2028](https://telangana.gov.in/wp-content/uploads/2023/05/Telangana-Cool-Roof-Policy-2023-2028.pdf) sets a statewide target of about 300 km² by 2028, including about 200 km² for the Hyderabad Urban Agglomeration. These are policy targets, not verified installations or committed procurement budgets.

### Initial OBOS screening

The eight mapped Hyderabad areas contain 65,971 building records. After excluding three known non-roof polygons and deduplicating by source ID, 1,160 footprints met an exploratory threshold of 1,000 m². A footprint is a lead for inspection. Usable roof area, ownership, condition, structural suitability and existing equipment still need verification.

| OBOS area | Mapped records | Footprints ≥1,000 m² after exclusions |
| --- | ---: | ---: |
| Ameerpet–Punjagutta | 11,937 | 226 |
| Financial District | 3,832 | 170 |
| Gachibowli IIIT | 3,330 | 111 |
| HITEC City–Madhapur | 8,289 | 316 |
| Hussain Sagar | 3,533 | 47 |
| Jubilee Hills | 8,422 | 84 |
| Kokapet–Neopolis | 5,778 | 104 |
| Moosapet–Erragadda | 20,850 | 102 |
| **Total** | **65,971** | **1,160** |

Local working files — [screening CSV](../../roof-screen/hyderabad-screen.csv) and [reproduction script](../../roof-screen/screen.mjs). These files live outside the Git worktree.

### Suggested build sequence

1. **Data and evidence.** Audit roof geometry, solar conflicts, historical heat observations, local studies and cost assumptions.
2. **Optimisation.** Compare portfolios under the same budget. Explain why each building was included or excluded.
3. **Demonstration.** Animate selected roofs in the existing 3D engine, show historical comparisons and export a municipal brief.
4. **Verification.** Inspect a sample of sites and collect pre- and post-intervention measurements with comparable untreated sites. Track prediction error and update assumptions.

Keep heavy spatial analysis and simulations offline or server-side. Send compact results to the existing MapLibre and Three.js viewer. Before commercial use, check each code, dataset and model-weight licence, document attribution and preserve source provenance.
