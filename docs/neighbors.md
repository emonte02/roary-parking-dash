# Greek housing and the Children’s Creative Learning Center

The [FIU campus map](https://facilities.fiu.edu/documents/planning/campus-maps/MMC_12-08-26.pdf) places Greek Housing 1 north of the diagonal Jelke house. The [Jelke renovation](https://news.fiu.edu/2025/greek-learning-community-opens-on-campus) and [alumni photographs](https://fiusigepalumni.com/facility/) identify the white house with the octagonal cupola. The game now matches the two map stops to their respective buildings. Compare the courtyard, upper landing and side access against the [GH2 exterior notes](sites/GH2-SPE/README.md) and the northern arcade against [GH1](sites/GH1-GH1/README.md).

From Lot 34, cross the divided road at the roundabout and take the palm walk to the northern porch. The GH1 car starts southbound on the short east spur. Jelke has two spaces at the end of Lot 23. Follow the diagonal sidewalk to the side steps, ramp or front court. Both houses have walkable changes of grade and a close camera under the low roofs.

## Learning center

The [learning center](https://dasa.fiu.edu/all-departments/childrens-creative-learning-center/) faces the visitor lane. Its red entrance replaces the former south portal. Approach from the Lot 10 crossing or the southbound pickup loop. Follow the return lane around the divider to park. On the west side, the three covered bays face the yard. The loop reaches the two annex stairs on the north and both sheds on the west. A is north of B. The gap between them stays open.

The [county imagery](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer), [Esri aerials](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) and public county height surveys inform the approaches, roof shapes and planting. Some service elevations, stair details, fence openings, play equipment, trees and finishes are estimated. The routes are for gameplay.

## Checking the combined scene

Run `npm run test:neighbors` for 48 directions and 14 paving contacts. The unit tests sweep the sedan footprint through the turns, verify both map locations and check stair and guard collisions. The isolated learning center checks originally included a straight drive through the new divider and a diagonal crossing the annex rail. The combined tests assert that those shortcuts are blocked and traverse the north turn and the stair between the rails in both directions. The original comparison remains separate.

The tree renderer batches small plants and projected shadows using the same texture atlas. Rotated wall panels that project to a line in a vertical orthographic view can be skipped. Shadow casters remain available. Portrait and landscape tests use desktop Chrome touch emulation. Frame timing and memory on a physical phone remain unverified.
