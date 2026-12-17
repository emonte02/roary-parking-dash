# CASE · Building 08

In Free Drive, choose **CASE** from the map while driving to see the north entrance from the PG6 crossing. Get out and select CASE again to start on the lawn facing the painted bridge. Walk around the curved flower bed and go under the painting. Turn back toward the lake, climb either side flight, then turn around on the rounded landing. The middle flight takes you up to the bridge. Turn left or right at the top and walk through the square concrete arch to the recessed doors of either wing. The doors mark the end of the playable path.

To climb the **north staircase** from the PG6 side, stay on foot and enter the covered passage past the curved blue planter. Go up either short flight beside the tiled wall. When you reach the palms, turn around. The curved steps lead straight up to the second-floor gallery. The [courtyard view](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgICs9OS2Cg&heading=358&pitch=4&fov=62) shows where to make the turn.

## Registering the floors

All four drawings have north at the left edge. Rotate clockwise to put PG6 above the building and the lake below it. The drawings have different scales. Use the outer walls, stair towers and inside corners of the court to align them. The [model](../src/sites/008-CASE/model.js) uses local metres east and south of the [building origin](../src/sites/008-CASE/plan.js) at campus coordinates (1172.65, 280).

| Drawing | Exterior information used |
| --- | --- |
| CASE.pdf | [Ground walls](../src/science-plans.js), unequal north setbacks, service recesses, open walk past the lift and stair |
| 1-8-02.pdf | Second-floor overhangs, 21.5 m wide palm court, north stair and gallery, lake stair, 2.84 m deep pedestrian bridge and narrow projecting ends of the lake wings |
| 1-8-03.pdf | Transverse third floor, recessed ends of the north glass band, projecting center on the courtyard side |
| 1-8-04.pdf | Fourth-floor setbacks around the atrium, south bay, outer returns and paired end towers |

The separate [FIU Facilities renovation study, pages 11–15](https://facilities.fiu.edu/documents/planning/BT931RemodelingRenovationCASE/BT_931_CASE_Bldg_Renov_7_28_2021_1_5_2022_web_version.pdf#page=11) provides two oblique views per side and a roof view. These establish where the low wings stop and the long upper floors begin. The horizontal dimensions are simplified traces. The bridge height of 4.4 m, main roof at about 17 m, tower caps, glazing divisions, planting and mechanical equipment are visual estimates.

## Photographs by viewpoint

Searches included CASE, SCS and ECS. [FIU’s Knight Foundation School](https://www.cis.fiu.edu/students/labs/) identifies Engineering and Computer Science (ECS) as the former name. This is useful for finding older photographs under more than one building name.

| View | What to compare |
| --- | --- |
| [FIU aerial from the north](https://www.flickr.com/photos/fiu/2950213466/) and [Navigate](https://navigate.fiu.edu/?id=2317) | The white sloped sunshade, asymmetric panel over the central glass, eyebrow windows, covered yard and rows of palms. The game uses the navy upper fascia in Navigate and the thin red roof edging in the Facilities survey. |
| [FIU Facilities, east](https://facilities.fiu.edu/documents/planning/BT931RemodelingRenovationCASE/BT_931_CASE_Bldg_Renov_7_28_2021_1_5_2022_web_version.pdf#page=12) and [west](https://facilities.fiu.edu/documents/planning/BT931RemodelingRenovationCASE/BT_931_CASE_Bldg_Renov_7_28_2021_1_5_2022_web_version.pdf#page=14) | Three exposed slab edges between the high cores, grilles, dark vertical reveals, service doors and parapet caps. |
| [FIU lake approach](https://www.flickr.com/photos/fiu/8069365024/), [front elevation](https://www.flickr.com/photos/fiu/15422027555/) and [the Knight School](https://www.cis.fiu.edu/about/contact-information/) | Slit windows, textured concrete, wide openings beneath the wings, square portals at the ends of the bridge and curved planting bed. |
| [FIU stair close-up](https://www.flickr.com/photos/fiu/33461752235/) and [John Flynn’s photographs](https://users.cis.fiu.edu/~flynnj/work/images/buildings/album1.html) | Center return, twin lower flights, rounded landing, thin white rails and supports. |
| [Conservation photographs](https://rlaconservation.com/project/mosaic-mural-conservation-stabilization-and-repair/) | The tiles appear on both sides of the bridge. The [game artwork](../public/case-tiles.svg) is an original interpretation of the color, tile size and flowing lines of the installation. |
| [Across the lake](https://www.flickr.com/photos/fiu/8102803762/) and [along the shoreline](https://www.flickr.com/photos/fiu/26819396710/) | Low silhouette of the laboratory roofs relative to the taller central section. |

The game loads no survey PDFs or reference photographs for this model. [Geometry tests](../test/core.test.js) check the roof heights, covered walks, stair routes, guardrails and both class approaches. They also check for open space between the piers below each wing lintel. [Mobile tests](../test/mobile.mjs) exercise the two CASE arrivals.

## Northwest service yard

The [2026 FIU building inventory](https://facilities.fiu.edu/Planning/Documents/FIU_Buildings_GSF_and_Year_Occupied_Revised_1-8-2026.pdf) lists three 142-square-foot CASE sheds occupied in 2018. The [county aerial](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) shows the long service cover, adjacent trees and the return to the parking aisle. The canopy and tree crowns hide parts of the row.

The three sites share the [yard builder](../src/yard.js). The public ground map has one solid per shed. The gaps, front walk and return behind the sheds use the site spacing. The gables, door details, finish and tags are estimates. Run `node --test test/case-yard.test.js` to check both sides of the row with the canopy supports in place.
