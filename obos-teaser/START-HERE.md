# OBOS · Hyderabad pilot and concept preview

## Assignment

Build a municipal climate and urban operations platform with Hyderabad as the first pilot. Give officials evidence they can act on and a credible view of what funding and authorised camera, drone and lidar access could enable. Keep experimental results, scenarios and live observations distinguishable. Future needs include traffic planning, human review of possible land-use changes, flooding and water supply. No live city access is assumed.

## Read the full brief before choosing a sprint

[Hyderabad roadmap and original pilot plans](HYDERABAD-BRIEF.md) covers the operational pilot, seven product ideas and Project HELIOS. Read it for context. The active work remains Mobility validation and interactive previews. The video pause overrides any film directions in the planning documents.

## Open all three local folders in Antigravity

| Folder on this Mac | Branch | Read first |
|---|---|---|
| `/Volumes/VSTSAMPLES/Projects/Angad/output/obos-monsoon` | `feat/obos-monsoon` | docs/hyderabad-municipal-pilot.md and docs/OBOS-Seven-Product-Ideas.md. Preserve local edits. Use as reference. |
| `/Volumes/VSTSAMPLES/Projects/Angad/output/obos-mobility` | `feat/obos-mobility` | mobility/README.md, mobility/HANDOFF.md, mobility/SPRINT-B4.md |
| `/Volumes/VSTSAMPLES/Projects/Angad/output/obos-teaser-vid` | `obos-teaser-vid` | obos-teaser/START-HERE.md and obos-teaser/README.md |

Run `git status -sb` in each folder before editing. At handoff the Mobility source is **untracked** in mobility/. A branch checkout elsewhere will miss it. Preserve it and its ignored .local/ inputs. Avoid clean, reset, switching these worktrees or overwriting prior results. Keep footage, models, private data, environments and credentials out of Git. The older sibling output/obos-teaser is a separate copy. Edit the branch copy above. The owner handles publishing and merging via Claude Code.

## Engineering priority · validate the pilot

- Python for ML, Go for tracking, algorithms, APIs and storage. No FastAPI. Reserve Rust for measured hardware bottlenecks. Keep the existing aggregate SQLite/PostgreSQL API stable. Live ingestion and durable history are a longer-term goal. Avoid retaining faces, plates, video or persistent identities in the API or DB.
- Count directional crossings for cars, buses, trucks, motorcycles, bicycles and people. A bike with two riders is one motorcycle with occupancy two. Keep unknowns explicit. Never add rider estimates to person totals.
- B4 is offline research. On a single moving-camera clip, the Apple path processed 6.01 samples/s. Of 12 motorcycle crossings, one was estimated solo, two double and nine unknown. All five estimated riders had unknown helmet status. Temporal recovery resolved zero additional crossings. Apple counted one more person than the hybrid path. There is no independent crossing reference. These results establish neither accuracy nor live readiness.
- Start by inventorying existing evaluation code and running the documented tests from mobility/. Record environment gaps. Then prioritise an offline fixed-camera evaluation with independent annotations. Check whether suitable authorised footage and labels exist. If missing, build a small annotation template and scorer with synthetic regression fixtures. Keep held-out cameras separate from training. Match events by camera, line, class, direction and time with one-to-one assignment. Report misses, duplicates, precision, recall, directional count errors, occupancy coverage and accuracy on answered events. Stratify by occlusion and head visibility. Investigate the extra person crossing before promoting a backend. Preserve CPU defaults and existing evidence.

## Creative priority · interactive review only

Video production is paused by the owner. The README describes existing assets. Do not render, edit the film, export sequences or start Unreal production until asked. Work on interactive UI, shader and 3D experiments in the companion server. Retain the OBOS petrol palette, legible values, duotone symbols, subtle motion and clear ways to discover more details. Keep the map readable, support reduced motion and test desktop and mobile. Keep experiments isolated from production.

From obos-teaser/ use `python3 -m http.server 4179 --bind 127.0.0.1` if the server is down. Inspect http://127.0.0.1:4179/ and /survey.html. The three main views use Blender stills and interactive overlays. Survey is a separate WebGL prototype. Edit source/survey.js and rebuild the bundle as documented. The replay is from a separate location, the rain ring is a search radius, solar is modelled and the roof change is synthetic. No enforcement or flood-depth conclusions. A useful first preview is an evidence drill-down explaining counted versus unknown motorcycle occupancy.

## Return handoff

At each stopping point record the branch, changed paths, commands, tests and outcomes, references, remaining uncertainties and next decision in the relevant worktree. Separate measured improvements from visual concepts. Give the owner a short summary for Codex review. Do not assume any assistant has access to another assistant's chat history.
