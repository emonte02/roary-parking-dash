# Rebuilding MMC one building at a time

The unit of work is **a building and the journey to its doors**. Start at the nearest playable road or parking aisle. Follow each approach through crossings, planting, paths, stairs, shade and portals to the public threshold. Continue through open passages to the next junction. A recognizable skyline and a convincing walk under it both matter.

For each pass, predict a measurable improvement from a named source. Rebuild one cause of error, render from the same cameras, measure again and keep the better version. Reserve a different viewpoint to catch changes that only work in the original view.

## Start a building

Use the Node and Chrome setup in the [game guide](guide.md#run-locally). From this checkout, the first three work units are `001-PC`, `002-DM` and `003-GC`. Substitute the actual number throughout, including its suffix for buildings such as `21A` or `PG5`.

```sh
npm run site -- list
npm run site -- start 1
npm run site -- capture 1 reconnaissance
```

The list combines the local floor index with the campus exterior survey and garages. Columns give ID, available/listed sheets, proposed model code, any need to locate the site, and the catalog name. A row can have no local sheets. A complex may have multiple numbers or parts. Never assume one catalog row equals one scene mesh. For example, reconcile the health center and chapel by building number in the current map. Check the [campus survey](mmc.md), [street views](street-view.md), [CASE](case.md) and [CSC](csc.md) before filling gaps.

`start` creates an editable `brief.json` and `evidence.md` under `plans/reviews/<ID>/`. It preserves previous work. The first capture is for orientation. Automatic views may land inside another building or behind foliage. Inspect them before freezing a baseline. For a site marked `locate`, supply a calibrated center, span and views first.

**Local-only boundary.** The tool reads metadata and checks local file presence. It does not read PDF contents or fetch reference material. Local Git worktrees can read the primary checkout's `plans/MMC` via Git's common directory. A separate local clone can set `FIU_PLAN_ROOT` to that folder on this Mac. Do not sync the archive to a remote worker. Use offline local tools to process the sheets. Keep raw plans, intermediate measurements, private references and comparisons inside `plans/`, outside the game and public assets. Do not send those materials to remote models, image searches, PRs or chat. Search public sources by names and public place IDs. Verify the ignore rule with `git check-ignore -v plans/reviews/001-PC/brief.json` and check that `git ls-files -- plans` is empty.

## Establish what exists

1. **Identity and time.** Match the building number, official name, Navigate pin, former names and wings against neighboring landmarks. Use the latest substantiated built state unless a historical date is requested. Check additions, removals and phased work.
2. **Record sources.** For each claim, log a public URL or private local sheet ID, date or revision, what is visible, direction, uncertainty and contradictions in the local evidence journal. Label it measured, observed or inferred. A repost of the same image is one observation. Record actual access gaps.
3. **Choose evidence per feature.** Use dimensioned, as-built plans for wall offsets and level changes. Use the campus CAD and georeferenced aerial for orientation and site registration. Navigate, the map overlays and county imagery locate roads and paths. Use dated Street View, FIU Flickr, FIU News, architect and contractor photographs for the public elevations, approach, materials and planting. Search image results under old names and follow them to their originals. Check FIU Facilities master plans, renovation studies, permit or construction packages for elevations, sections and landscape schedules. A proposal only describes design intent until completion is verified. Newer, clearly identified photographs can supersede a drawing.
4. **Seek contrary evidence.** Check the reverse view, another year, adjacent buildings and the view under overhangs. Verify north with at least two distinctive neighbors. If sources disagree, resolve the date and perspective before changing dimensions. Put real gaps in `unknowns`. Never fill a gap by treating an estimate from the existing game as a measurement.

The reference links in a brief are starting points. A Street View request may snap to a different position, date or camera. Verify the visible scene. Use panoramas as visual references only. Ship original geometry and artwork or assets cleared for use.

### Check roof heights against county data

With the survey dependencies from `scripts/requirements.txt`, run `python3 scripts/heights.py 1396 146`, replacing the two numbers with the public building location in game metres. The tool uses a fixed public map extent and public record IDs. It searches locally and caches public data under ignored `artifacts/`.

The [Miami-Dade 3D building survey](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0) represents **2015**. Check the building identity, footprint and date against later sources before using a height. Record each object ID and compare the largest horizontal surface, lower canopies and small raised structures separately. The maximum may be a stair enclosure. The service gives horizontal coordinates in Web Mercator and the source elevations in feet. Subtract the local grade before converting to metres. The [county lidar report](https://noaa-nos-coastal-lidar-pds.s3.amazonaws.com/laz/geoid18/5038/supplemental/fl2015_miami_dade_m5038_lidar_report.pdf#page=7) documents the survey context.

Use the areas and centroids to identify candidate roof levels. Confirm them in photos and check the public exterior with independent vertical rays. Complex sloped roofs, partial construction and features with multiple structures need separate evidence. For example, PG5 record 299712 distinguishes a broad deck near 23.77 m and small towers at 28.33 m. The 2015 record at the SASC location predates the completed exterior. Do not assume a low surface there is the current roof.

## Register the sheets and cameras

Game coordinates are metres east and south of the northwest map corner. A ground point is `[x,z]`, a 3D point is `[x,y,z]`, and north is negative Z. Convert the legacy label grid once using `point()` in `src/streets.js`. Leave the metre-based geometry untouched. Keep roof polygons, ground solids, upper slabs and open spaces separate.

For each relevant floor, roof and site sheet, choose at least three widely spaced, non-collinear exterior control points and a fourth independent check. Prefer stable corners, cores, court edges and surveyed curb returns. Verify sheet axes and scale individually. In the review folder create `controls.json` with one entry per sheet. This **synthetic example** uses rows of page U, page V, campus X and campus Z. V increases downward.

```json
{
  "sample": {
    "fit": [[0,0,9,10], [0,2,5,10], [1,1,7,12]],
    "test": [[1,2,5,12]],
    "tolerance": 0.2
  }
}
```

Run `npm run site -- fit 1`. The tool solves a rotation, uniform scale and translation by least squares. Multiply the two rows of `transform` in `registration.json` by `[u,v,1]` to obtain X and Z. Check every residual in metres, especially at withheld points. A reflected, degenerate or out-of-tolerance fit requires checking controls, units, sheet revisions and north. Do not shear a building to fit one photo. If no drawing is usable, record the limitation and use corroborated exterior evidence. The capture checks all supplied controls again.

For each photo match the camera position, eye height, horizon, heading, pitch, field of view and aspect ratio. Match stationary corners at several depths before adjusting the model. Seeded street cameras assume 2.5 m eye height and convert horizontal FOV to vertical for a 16:9 image. Other street-level cameras default to 1.7 m. A camera is `{"from":[x,y,z],"to":[x,y,z],"fov":52}` with vertical FOV in degrees. Set `"portrait":true` for 390 × 844. Add views for every entrance, both ends of an arcade, a distant silhouette, oblique side and rear views, and the route a player sees coming from parking. Reserve at least one independent angle with `"holdout":true`. Keep it out of calibration. If you use it to guide a correction, reserve fresh evidence for the final check.

## Define the tests before editing

Choose independent, measurable anchors. Give every important feature a target. The six categories below are minimum coverage. Include every verified entrance and each materially different façade and approach.

| Category | Compare and test |
| --- | --- |
| form | Per-level outlines, height breaks, overhangs, roof profile, asymmetry, open courts, bridge soffits |
| facade | Bay rhythm and count, glass setbacks, columns, arch spring points, reveals, color and roughness in shade, parapets, trim, lettering and signature art |
| entrances | Center, width, height, depth, steps, accessible approaches, ramps, rails and door grouping. Test each intended opening and solid wall separately. |
| paths | Centerlines and widths to the next junction, changes of pavement, grade, curb cuts, crossings, sheltered walks and physical clearances |
| roads | Road edges, lane transitions, curbs, islands, entrances, drop-offs, driveway alignment, service aprons, parking rows, turning and sight distance |
| landscape | Trunk locations, species groups, scale and silhouette, canopy gaps, shade, beds, lawn and water edges, benches, lights, bollards and signs |

Add entries to `targets` and `routes` in the working brief. The following values illustrate the format only. Replace the sources, coordinates and tolerances with evidence for the assigned building.

```json
{
  "targets": [
    {"id":"west-bays","category":"facade","source":"photo-A","view":"west","unit":"count","target":6,"tolerance":0.1},
    {"id":"roof-distance","category":"form","source":"section-B","view":"site","unit":"m","target":12,"tolerance":0.25,"ray":[[100,30,100],[100,0,100]]}
  ],
  "routes": [
    {"id":"curb-to-portal","mode":"walk","points":[[94,75],[94,84],[99,84]]},
    {"id":"drop-off","mode":"drive","points":[[65,72],[95,72],[110,72]]}
  ],
  "unknowns": ["The rear planting bed is obscured in both dated obliques."]
}
```

* Give each target a source ID from the journal. Set positive tolerances using the real source resolution, registration residual and feature size. A confirmed count is exact with a tolerance below one. For matched photos, use projected endpoints in the same crop, or compare a ratio such as pier width to bay width. A freehand visual estimate cannot support centimetre precision. Record why each tolerance is credible.
* A ray measures **distance from the start to the first triangle hit**, in metres. A descending ray from 30 m to an 18 m roof should hit after 12 m. Check that the intended surface is first. A tree, sign or canopy can intervene. For a physical wall or surface behind billboard leaves or their transparent shadows, set `"ignoreFoliage":true` on that ray and recapture the baseline. This skips the garden sprites for that measurement only. Always check unobstructed sight lines in the original cameras and keep trunk collisions in route tests. A missed ray stays unmeasured. Manually measured targets use the ruler, counts or a documented observation.
* Map walks and drives as polylines. Add an optional initial `y` for elevated starts. Check both directions and each level change. Walking tests include the game's shoulder clearance, cars, props, trunks and steps. Grass is walkable, so also compare the actual paving. Driving tests sample the game's pavement, parked-car and garage checks at most 20 cm apart. Add tests for swept turns, camera clipping, collision with a closed wall, and adjacent lanes where relevant. A clear centerline alone cannot prove full clearance.
* For each shared edge, record one owner, a continuous end section, and an actual test crossing it. Keep pedestrian and driving surfaces, the minimap, teleport landings, steering, parking and foliage exclusions in agreement.

## Run the improvement loop

```sh
npm run site -- capture 1 baseline
npm run site -- review 1 baseline
npm run site -- capture 1 pass01
npm run site -- review 1 pass01 baseline
```

1. **Freeze the brief.** Capture the unmodified scene after calibration. Each pass gets a fresh directory. Open its local `compare.html`. Select a camera, fade the overhead model against the aligned county aerial and click two points for a distance. Perspective views measure pixels. Open the actual public reference separately. Check projections, shadows and visibility on every side. The orthographic view disables fog and uses a fixed north-up frame. The street renders use the game's lighting and campus geometry with fixed procedural noise. They omit live traffic, the player and HUD.
2. **Inspect each pass.** Fill in that pass's `observations.json` before running review. Describe the hypothesis in `change`, write a concrete observation under each view, fill each manual `measured` value, and list unresolved blocking defects in `issues`. The tool records ray hits, route obstructions, camera costs, image hashes, revision and bundle hash in `run.json`. Maintain the private evidence journal. Never overwrite a pass to hide a regression.
3. **Diagnose and correct.** Resolve any blocker first. Then address the largest supported discrepancy. Check registration if several edges drift the same way. Fix massing before trim, openings before surface decoration, curb and path geometry before planting. Predict what will change in at least two views. Adjust one related group at a time. Add a regression test when a defect could recur. CASE's missing wing portals are a good example of why each arch needs a pier, lintel, open-volume and traversal check.
4. **Re-measure against reality.** Compare every candidate with the strongest retained pass, starting with the baseline. Use the same public evidence, lenses and limits. Review regenerates the comparison page with an additional previous-pass overlay. A changed brief, registration or browser environment requires recapturing the reference revision. Measure the candidate independently before looking at the old values. Check the reserved angle and both neighboring approaches.
5. **Keep or revert.** Keep a candidate if it eliminates a blocker or reduces a measured discrepancy beyond observation noise without introducing a worse supported mismatch, movement defect or mobile regression. Otherwise undo just that experiment. Repeat from the retained version. If two consecutive experiments stall, revisit the source, calibration or modeling assumption and try another view. Stop when supported targets and all play checks pass, or a documented evidence or performance limit is reached. Preserve the best version and identify the specific missing evidence. A pass count never establishes accuracy.

The review lists the next problem and ranks misses by absolute error divided by the declared tolerance. A value of 2 means twice the uncertainty allowance. It never averages away failures. `HOLD` covers blocked routes, open defects, a lost or worsening out-of-tolerance measurement, or a view exceeding its comparison draw calls or triangles by more than 10%. Measure frame rate separately. `INCOMPLETE` identifies missing coverage. `ITERATE` has outstanding misses. `BASELINE` needs a comparison. `REVIEW WITH GAPS` retains evidence limitations. Only `READY FOR REVIEW` exits review successfully. It still needs independent visual and play review. The tool cannot authenticate a reference or judge resemblance on its own.

## Parallel building threads

Use one integration thread and one thread per assigned number. Start from the same **committed** foundation on the same Mac. Give each worker a separate local checkout based on that revision. Local plans stay in the original archive. Keep the worktrees until their ignored reviews have been checked and preserved locally. With a shared checkout, restrict workers to disjoint paths, coordinate shared tests with the integrator and use the ownership check on isolated branches only.

### Integration thread before dispatch

1. Run `npm run site -- list`. Assign numbers in order. Identify shared bridges, building groups, circulation and courtyards. Mark the limits on the aerial and give each continuous shared feature one owner. Site review areas may overlap. Edit areas must meet without overlapping.
2. Prepare assembly for the wave once. The first three buildings already have independent `model.js` and `plan.js` modules under `src/sites/`. For later buildings, extract their existing builders and ground data into the same structure, preserving the scene order, map, views and collision behavior. Connect builders once in `src/campus.js`, ground footprints and cameras in `src/core-plans.js`, and any specialized systems in their current assembly points. Preserve holes and all wings. Suppress only the matching generic shell. Do not remove every shared-code or Annex mesh. Compare the unchanged captures before dispatch.
3. Establish shared material and prop conventions, a common reference date, the starting revision, the expected edge IDs and test routes, and a campus-wide performance baseline. Use the game's current unit scale, camera, sun and color handling. Record the source and reason for exceptions. The integrator owns the assembly files, shared art, routing, central data, build settings and generators.

| Initial thread | Editable model and site | First places to inspect |
| --- | --- | --- |
| 1 · Primera Casa | [001-PC](../src/sites/001-PC/) | North relief and stair, side circulation, south service approach, plaza toward the mall |
| 2 · Deuxième Maison | [002-DM](../src/sites/002-DM/) | Lecture wings, covered court, paths to the mall, connections toward PC |
| 3 · Graham Center | [003-GC](../src/sites/003-GC/) | Rotunda, shaded terrace, south clock entrance, bookstore, service lane and approaches toward PC and GL |

### Building thread

Copy the following assignment and substitute the number and base revision.

> Own building NUMBER and its public approaches at MMC. Work from BASE. Read AGENTS.md and docs/reconstruction.md. Run the site start command. Confirm building identity and boundaries, gather and date multiple independent sources, register each level locally, freeze test views and trace entrances and adjacent routes. Iterate from measured discrepancies until the independent checks pass or specific evidence runs out. Include the landscape and mobile views. Keep plans and reviews on this Mac. Restrict edits to your site's files. Supply the best pass, remaining uncertainties, neighboring joins, local test results and a minimal handoff for shared changes.

Each worker owns only the following paths where `<ID>` is the full directory ID.

| Path | Contents |
| --- | --- |
| `src/sites/<ID>/` | Model, exterior solids, site details and local helpers. Use shared materials and instanced primitives. Use the current planter and clearance APIs. |
| `public/sites/<ID>/` | Original or cleared game artwork only. Keep filenames simple. |
| `test/site-<ID>.test.js` | Regression tests for measurable exterior features, ingress, solid walls, views, clearances and crossings |
| `docs/sites/<ID>/` | Short public references, integration notes, game changes and limitations. Exclude private extracts. |

Leave site-specific proposed road or parking corrections as small declarative inputs and tests under the site's folder. Identify the affected source feature and contact points. The integration thread connects the inputs to the shared generator and runs it once in stable building order. Never hand-edit several independently generated copies of `data/roads.json`, `walks.json`, `stalls.json` or `buildings.json`. An unconnected proposal remains pending. Recheck it in the assembled scene.

For each join spanning two sites, put a matching entry in **each** site's `edges.json`. The following is a synthetic format example.

```json
[
  {"id":"mall-walk","kind":"sidewalk","point":[100,0,120],"width":3.6,"heading":90,"owner":"001-PC"}
]
```

Use the actual game cross-section center `[x,y,z]`, clear width in metres and outward heading in degrees clockwise from north. The neighbor faces 270° here and names the same owner. Use real endpoint data from the local model and assert it against these values in your tests. Use separate IDs for split paths. The owner builds the shared connector, crossing, tree island or other continuous feature once. Both sides test it. Include neighbors with no current worker in the integration handoff.

Before returning a branch, check the changes against the assigned base. On the first PC branch the command is `npm run site -- scope 1 BASE` with the actual base commit substituted. This catches changes outside the owned paths including staged and untracked files. Keep unrelated work intact. Report the exact local review location, last retained pass, source dates and coverage, measured improvements, worst remaining error, tests, cost and pending shared changes. Preserve and report uncertainty even for a beautiful result.

An integrator can use `npm run site -- scope NUMBER BASE TIP` to check a worker’s committed handoff while the shared checkout has other edits. This form compares only committed files from the merge base to TIP. Keep using the two-argument form inside the worker checkout so unstaged and untracked files are included.

### Assembly and release

1. Integrate adjacent changes together in building-number order. Remove duplicate generic geometry, trees and paint. Check that route and camera logic consume the same geometry as the visible pavement, walls and openings.
2. Run `npm run site -- seams`. Compare the reported pair count and IDs with the dispatch list. The checker verifies the declared records in the combined checkout. Verify the rendered meshes separately. Zero records prove nothing. Require two distinct participants, one owner, positions and widths within 5 cm and opposing headings within 1°. These are continuity tolerances for the game. Walk and drive through each join in both directions and inspect the roofline, grade, materials and shade at the cut.
3. Recapture the combined scene for every affected site and immediate neighbors against their retained baselines. Keep each site's private review directory together on this Mac. Check shared plazas, long sight lines, teleport and map positions, blocked passages, gaps, duplicate props and lane painting. For the PC, DM and GC group, run `npm run test:mall` to repeat the [shared route and camera checks](sites/founders-court.md). Return a mismatch to the owner with the exact view or failing probe. Re-run the same loop after repair.
4. Run `npm test`, `npm run build`, `npm run test:mobile` and `git diff --check`. Confirm no private material entered Git or the production build. Test portrait and landscape, walking, both driving cameras at speed, parking, touch controls, distance detail and route visibility. Compare cumulative cost against the common starting revision. Track draw calls, triangles and textures, then measure frame times and memory on a representative phone when available. Log any missing physical test. Prefer instancing, shared textures and distance culling that preserve silhouettes and openings.
5. Turn each recurring defect into a small fixture or shared rule. Re-run it against previous sites before the next wave. Track unresolved gaps in the next handoff and reopen only affected passes when better evidence arrives.
