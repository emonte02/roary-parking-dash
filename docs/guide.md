# Roary’s Parking Dash guide

A mobile-first Three.js arcade game set across FIU's Modesto A. Maidique Campus. The game runs in a browser with WebGL 2. No account, location permission or external game service is needed.

## Run locally

With Node 22.12+ or 24, run `npm ci` and `npm run dev -- --host 0.0.0.0`. Open the Network URL printed by Vite on a phone on the same trusted network. The default development port is 5197. Run `npm run build` to create a static deployment in `dist/` for a web root or subdirectory.

## Publish to GitHub Pages

Every push to `main` automatically runs the tests and builds the game. If both steps pass, GitHub Pages publishes only `dist/`. Keep **GitHub Actions** selected as the source in [Settings → Pages](https://github.com/emonte02/roary-parking-dash/settings/pages).

To check a deployment or republish without a new commit, open [Publish game to GitHub Pages](https://github.com/emonte02/roary-parking-dash/actions/workflows/pages.yml). For a manual run, select **Run workflow** on `main`.

## Pick a mode

* **Find Kat’s Car** gives you 5 minutes to find a white Rivian R1S with reindeer antlers. The car parks in a different surface space each round. Tap **Fob** or press **F** to make the car honk and flash. A light, a map marker and three arrows then show its direction for 3 seconds. The key fob recharges for 10 seconds. The meter and the bells show how near you are. Drive within 8.5 m of the car to win.
* **Late to Class** heads for Level 2 at PG5. You can take a spot at PG4 and run farther to AHC4.
* **Free Drive** starts at the FIU arches on SW 112th Avenue. Tap the minimap, then tap anywhere to teleport to nearby clear pavement. Tap a garage to start in its parking aisle on Level 1 at PG1–PG4 or Level 2 at PG5 and PG6. Look for an open space in a surface lot or a green bay inside any garage. Parking earns 200 points, then returns you to the aisle to continue exploring.
* **Free Flight** starts in the air facing Green Library. Explore the campus with Roary in his blue FIU cape, with no timer or score.

## Flying

* Drag up or down on the campus to fly forward or backward and sideways to turn. Hold **Up** or **Down** to change altitude. Release the controls to hover. On a keyboard, use **W/S** to fly and **A/D** to turn, or use the arrow keys. **Space** or **E** climbs and **Shift** or **Q** descends.
* Hold **Down** or **Shift** until the display reads **0 m**. Roary can glide at 18 m/s through alleys, open doorways, covered walks and ramps. Use a shorter drag for precise turns in tight spaces. Solid walls still block him. Move into the open to climb again. You can fly up to 6,000 m. Rooftop clearance uses an approximate one-metre grid sampled from the game scene.
* Tap the camera or press **C** to switch between following Roary and looking straight down. **Full campus** or **H** frames the whole campus north-up. Tap **Return** or press **H** again to go back, or start flying from the overview.
* Tap the minimap to jump to a spot or choose a landmark and tap **Fly here**. In the air, Roary keeps his altitude unless the roof requires a higher arrival. At ground level, he arrives on a pedestrian approach. Try **Green Library** and fly straight through the breezeway.

## Driving

* Slide a thumb horizontally anywhere on the road to change lanes. Lift and drag again to adjust. Hold **Gas** to accelerate while steering with your other thumb. The button shows your speed in mph. Release it to cruise or hold Brake to slow down. Guided routes handle turns and slow down near the garage.
* Collect gold tokens and avoid cones and cars. Collisions cost time. Tap the camera to toggle between elevated and chase views. The roof cuts away as you drive through a marked doorway. Follow the gold **Parking L2** signs at Market Station and Tech Station. The ground-floor through lanes stay on Level 1.
* Tap Park when the green space is in reach. For class runs, tap Sprint repeatedly on the way to the building. A nearby garage can be quicker to reach but adds distance on foot.
* In Free Drive, drag to turn. Release on a street for light steering assistance through gentle curves. Steer manually at turns and in parking lots. Holding Brake takes you into reverse.
* On a keyboard use A/D or left/right to steer, W or up to accelerate, S or down to brake, Space for the current action, C to switch views and Escape to pause. Personal records and preferences stay in local browser storage.

## Exploring the campus

**Free Drive Easter egg** — Tap the paw beside **∞** in the upper left or press **E** to stop and step out. Roary can cross the grass, follow the sidewalks, walk through covered plazas and take the garage ramps. Try choosing Green Library on the map and walking straight through the pedestrian mall.

* Hold **Walk** or **Run** and drag left or right to turn. With one finger, drag up or down on the world to walk forward or backward and steer sideways as you go. Release to stop.
* On a keyboard, use W/S to walk forward or backward, A/D to turn and Shift to run. The arrow keys work too.
* The blue **P** marks your car. The minimap points toward it when it’s out of range. Teleporting on foot moves only Roary. Tap **Drive** or press **E** again from anywhere to return to the same car and score. Hold Gas to pull away.

### Campus map

The minimap shows the current street or garage level. White openings lead to ground-floor aisles, gold lines mark ramps, and coral marks exits. Tap it in any mode to pause and open a north-up map. Choose **Aerial** to see the Miami-Dade County photograph under the same pins and **Street** to see the parking stripes again. The aerial image loads on demand. Pick a building or lot from the list to zoom to its location and see a photo with a source link where available. Pinch or use + and − to zoom, drag the map to pan and tap Full Map to reset. In Free Drive, choose **Teleport here** under the selected name or tap the map directly. The 13 numbered pins take you to scenic viewpoints, including Pitbull Stadium at pin 2 and the main entrance at pin 13. Hold Gas or steer to skip the fly-in. Teleporting keeps your score.

## Map data and accuracy

The playable map covers the Modesto A. Maidique Campus (MMC) in Miami. Its 1,928 × 1,428 metre frame includes the southern Red Lot area. One world unit equals one horizontal metre. Vehicle motion, time limits, walking speeds and the handling of turns are tuned for arcade play.

* [FIU Navigate](https://navigate.fiu.edu/?id=2317) supplied the public map, 109 location labels, 162 parking and loading records including 150 polygon overlays, and the plan used to trace the surfaces. The snapshot includes 29 distinct numbered lot labels, three pins for Lot 14, and the Red Lot. Some zones subdivide lots. Multiple polygons can describe one lot.
* The lot and driveway outlines, paths and lakes came from Navigate. The game reconstructs streets from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) and hand-traced access roads. The reconstruction joins the 214 centerline sections in `data/lanes.json` into 71 paths for lane paint in `data/corridors.json`. Widths change gradually around lane merges. Lane paint, steering assistance and Free Drive arrivals use the same width profiles. The same pavement drives the minimap, collision mask and vegetation clearance. The separate `data/ways.json` extract is available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Of 506 ways, 242 include a lane count and 56 include turn-lane tags. Paint uses a typical 3.18 m spacing where applicable. Crossings are selected manually. Obscured edges, widths, elevations and turn permissions are approximate.
* The reconstruction includes 4,631 surface spaces and 1,526 roof spaces. Most were detected from visible stripe pairs and row direction. A second pass removes candidates that overlap travel lanes or lack enough underlying pavement. This conservative filter can remove legitimate spaces wherever the sources disagree. Detection can miss occluded paint or misidentify similar markings. These are estimates. Unstriped areas including the Red Lot have no verified stall layout. The six roofs show mapped markings. Parking availability and traffic are simulated. Use FIU's services for real-world parking and navigation.
* The game covers 141 exterior sites across 25 rounds, including buildings, garages, covered walks, yards and shelters. Try the [campus edge walks](campus-edges.md) for the last eight sites and their combined checks.
* The [MMC exterior survey](mmc.md) uses 104 exterior sections from the supplied December 2026 campus plan. These represent 88 plan identifiers, including multiple wings of some buildings. Seven covered walks and five elevated links are modeled separately to leave the ground open.
* The [pedestrian mall](mmc.md#the-four-buildings-around-the-pedestrian-mall) connects the library to [Primera Casa](sites/001-PC/README.md), [Deuxième Maison](sites/002-DM/README.md) and [Graham Center](sites/003-GC/README.md). In Free Drive, get out of the car and select **Founders Court · The Fountain** on the map. Walk around the basin, climb PC’s two flights to the upper gallery or head west to DM’s outdoor seating. The [court notes](sites/founders-court.md) describe the sources and shared route checks.
* The [science and health buildings](mmc.md#science-and-health-buildings) use the ground-floor plans for CASE, AHC1–5 and the Stocker Astroscience Center. Choose one by name in Free Drive for a street-level view, or explore on foot to walk through the courts and under the galleries.
* The [Campus Support Complex pilot](csc.md) replaces the automatic outlines and parking rows around CSC and CSCS with a layout aligned to the supplied floor plans, campus CAD map and aerial. In Free Drive, open the map and tap **8 · CSC · Lot 26** or find **CSCS** in the place list for the shops.
* The supplied MMC campus plan and garage floor plans were used to align 21 vehicle openings and their driveways to the existing map. PG1 and PG2 have two each, PG3 has three, PG4 has four, and PG5 and PG6 have five each. The latter two have separate ground-floor circulation and two driveable ramps each to Level 2. These are game approximations. The layouts simplify interior aisles, stalls and turning geometry, with a 4.2 m assumed rise and smooth ramp grades. Signs and arrows indicate travel direction. Free Drive permits reversing through an opening. Other levels and interior rooms are outside the playable area. The drawings are not distributed with the game.
* The 72 entries in `data/photos.json` cover the 70 buildings and venues named in this MMC survey, Lot 9 and the Nature Preserve. FIU Navigate supplied most of the images. The [FIU Facilities architectural inventory](https://facilities.fiu.edu/documents/planning/master-plans/masterplans2015-2035/Element_15.pdf) supplied PG1–PG4 and [FIU Athletics](https://fiusports.com/sports/2017/3/29/fiu-softball-stadium-prohibited-items.aspx) supplied Felsberg Field. [Miami-Dade County GIS](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) supplied the campus aerial and overhead close-ups of Field Support (FSB), Surplus (W7) and the Painting Studio (W9). Their exterior walls are estimates.
* The [street-level review](street-view.md) covers the 70 named MMC buildings and venues, with Google Maps camera links, the features compared and known gaps. The game uses geometry, procedural material details and local reference assets. It contains no Google panorama textures.
* The 3D buildings combine modeled entrances, glazing, rooflines, arches and towers with perspective-corrected photography on selected walls. [FIU’s Campus Photos album](https://www.flickr.com/photos/fiu/albums/72157603681256366/), [PGAL](https://www.pgal.com/portfolio/florida-international-university-parking-garage-6-tech-station/) and [NV2A](https://nv2agroup.com/projects/fiu-parking-garage-no-6-tech-station/) provided additional visual references. Some photos appear only in the guide. Building heights, hidden walls and unnamed annexes are approximations. Historical photos and aerial imagery can differ from the current campus.
* The Roary model and title illustrations use the supplied references. Sky and foliage use generated artwork. Third-party photography, map content and university marks retain their respective rights. Check redistribution permissions before public release.

## Improving buildings in parallel

Follow the [building reconstruction and integration procedure](reconstruction.md) for evidence, floor alignment, fixed-camera comparisons, route checks and shared boundaries. Run `npm run site -- list` to see available sites and `npm run site -- start 1` for Primera Casa. The workspaces and source plans stay local under the ignored `plans/` folder. The game and its tests run without the private archive.

## Rebuilding the offline data

The checked-in data and WebP assets are sufficient to build and play. To regenerate the geometry from the same snapshots, use Python 3.12 with `scripts/requirements.txt` installed in a virtual environment. Run the following commands from the repository root. The photo import also needs Poppler's pdfimages and pdftoppm, plus cwebp.

```sh
python scripts/mosaic.py
python scripts/survey.py
python scripts/stalls.py
python scripts/roads.py
python scripts/aerial.py
python scripts/photos.py
```

The scripts cache source material under `artifacts/survey` or the directory specified in `FIU_SOURCE`. The first step fetches the zoom-18 Navigate tile revision and the OSM extract. The survey and stall passes write intermediate outlines and stripe detections to the cache. Run the roads pass after both to publish the corrected geometry into `data/`. The aerial pass writes the full campus WebP and the three overhead references in the photo manifest. The fixed label and zone inputs are `data/navigate.json` and `data/parking.ndjson`. The roads pass also reads `scripts/mmc-exteriors.json`, `data/csc.json` and `data/garage-access.json`. Each garage has west, north, east and south bounds in game metres. Its vehicle openings record the wall face, position along the wall in absolute map coordinates, width, signed direction or ramp type, and the driveway points outward to the street. The same file defines the 3D wall openings and driving thresholds. The playable aisles and landings live in `src/garages.js`. A new tile revision may require recalibrating the palette and control points. An uncached OSM request may contain more recent edits.

Coordinates in the geometry files are east and south in metres from the northwest corner. Labels and hand-placed anchors use the 1,620-unit reference grid and are multiplied by the scale in `src/streets.js` at runtime. Each corridor record stores the street name, one-way flag and a list of points with east, south, half the striped width and half the median width in metres. A stall record stores east, south, angle in radians from the positive south axis toward east, and deck number (zero for surface). A fifth value gives the stripe spacing in metres for manually placed CSC spaces. A sixth marks accessible and fleet spaces where applicable. The photo manifest stores source ID, asset path or URL, and the reference dimensions used for facade control points.

## Checks

Run `npm test` for lane continuity, crosswalk and structure clearance, street names, parking clearance, traffic paths, Free Drive starts, flight controls and camera framing, route checks, surface vacancy reachability, exterior driveway connectivity, wall and door clearance, ramp travel in both directions, parking levels, coordinate conversion and texture validation. The distance test verifies the map projection. Source artwork can contain positional errors.

With Google Chrome installed, run `npm run test:mobile` for the production build and Playwright touch tests. These exercise a 390 × 844 phone viewport, both driving cameras, parking, sprinting, saved scores, two-thumb acceleration and steering, map panning and pinch zoom, switching aerial imagery on and off, teleporting by map tap and place name, Level 2 parking at PG5 and PG6, arrivals at the four mall buildings, Paul Cejas, the College of Business, SIPA II, CSC and CSCS, Lot 26 parking, scenic stops and landscape rotation. Free Flight checks cover climbing while turning, returning from the campus overview after rotation, map travel, pausing, restarting, descending over Green Library, gliding under the library and climbing after leaving cover. These tests do not measure frame rate or battery use on a physical phone.
