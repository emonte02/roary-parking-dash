# Academic Health Center 4

MMC building 42 is the former Science Classroom Complex, BT-876. SW 10th Street and PG5 are north, Chemistry and Physics is south, and AHC5 is east across the walk. The southeast span goes to AHC3.

## Exterior

* [FIU Facilities](https://facilities.fiu.edu/projects/bt876) identifies the project. The February 2013 construction aerial shows the full rear screen, four-column west return, recessed roof shelf and bridge to Chemistry. The [FIU architectural inventory](https://facilities.fiu.edu/documents/planning/master-plans/masterplans2015-2035/Element_15.pdf#page=47) shows the front in photograph 15.65. The upper ribbon, three glazed floors, stair opening and smaller grid run under one frame.
* [FIU News](https://news.fiu.edu/2014/building-boom-at-fiu) and [Navigate](https://navigate.fiu.edu/?id=2317#!m/1185497) show the blue curtain wall, projecting east landings, metal west end and palms. [PCI](https://www.pci.org/PCI/PCI/Project_Resources/Project_Profile/Project_Profile_Details.aspx?ID=23287) describes the turned and pitched concrete shades. The game groups them by orientation and shares a single mesh for their projecting lips.
* The [Architect gallery](https://www.architectmagazine.com/project-gallery/florida-international-university-science-classroom-complex-academic-health-center-four/) shows banded pavement, white seats and stone beds along the sheltered approach. The [county imagery](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) locates the approach relative to the garages and neighboring bars.

Heights, individual shade rotations, glazing tint, current planting and the precise upper gallery arrangement are estimates. The south screen is modeled as roughly 60 columns of 14 openings. No current street panorama or separate roof sheet was available. The doors are exterior thresholds.

## Integration

Keep the AHC4 view, map destination and class finish. The final PG4 and PG5 sprint lines share a tapered approach. The eastern path runs at x 1387.88 with width 2.9 m and stops short of x 1390. It ties into existing campus paving. No new shared road, verge, ground-level connector or vegetation exclusion is required.

Import `ahc4Floor` from `src/sites/042-AHC4/plan.js` in the shared walking map. Before the ordinary obstacle loop, return `ahc4Floor(x, z, previous, radius)` when the result is defined, including null. The site test exercises the hook in that order. It keeps grade and the return galleries separate. The first flight climbs north from (1313.4, 251.45). The unobstructed through walk is east of the stair at x 1318.9. Until this hook is connected the ordinary index blocks the risers.

The integrator owns both existing spans. Keep the Chemistry landing near (1315, 264) above the service edge. Leave the 4.8 m path around x 1318.7 clear. On the southeast the model accepts the existing endpoint and the county alignment starting near (1366, 263). The latter needs a raised transition at the AHC3 end near (1389, 286). Keep the separate ground path and its cut near (1372.3, 266). Recheck deck contacts, shared vegetation and all walks after assembly.
