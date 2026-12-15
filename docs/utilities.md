# Utility courts and SW 8th Street

## From the paired plants to the parking row

The service lane east of [Central Utilities Two](sites/031-CU2/README.md) leads to the parking row by Central Utilities One. Approach from the south. The last section of pavement continues on foot to the equipment screen. The driving limit leaves room for the front of the car. From the parking row, walk west across the aisle to either entrance, including the one under the stair landing. The north path connects the two sides of the block.

## From Innovation 1 to the chiller plant

The crossing at the circle connects the Innovation walk to both north landings at the [Satellite Chiller Plant](sites/031A-SCP/README.md). On the east side, a second crossing leads to the walk beside the tanks. The loading apron is reachable by car around the southeast corner.

The [December campus map](https://facilities.fiu.edu/documents/planning/campus-maps/MMC_12-08-26.pdf) and [FIU construction announcement](https://news.fiu.edu/2026/florida-international-university-and-baptist-health-break-ground-on-new-academic-medical-center) inform the work area to the south. The game leaves that surface unstriped. The [county imagery](https://imageserverintra.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery/MapServer) and [Esri aerials](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) cover different dates. The temporary boundaries, exact hedge ends and the final PG7 approach remain uncertain.

## Passing under the bridge

The [December 2026 bridge](sites/074-74/README.md) has fenced landings, consistent with the [FDOT project status](https://www.fdotmiamidade.com/project/201/447046-1-52-01) and [December 2 reporting](https://www.miamitodaynews.com/2026/12/02/awaited-fiu-pedestrian-bridge-due-for-april-use/). Follow the sidewalk east to the marked crossing by SW 109th Avenue. The road crosses the canal separately. The far bank provides scenery beyond the playable map.

The elevated driving camera lowers as its line to the car approaches the steelwork. It stays low until the camera itself has cleared the deck. The chase camera keeps its usual height when it already fits.

## Checks

Run `npm run test:utilities` for 58 directed routes and 20 pavement checks in the assembled scene. The unit tests include the CU1 parking row, the compound gate, the vehicle corners and mirrors, and the bridge views through both camera modes. The bridge tests also check that pedestrians cannot walk through the construction fence. Exterior colors, individual plants, exact temporary barriers and distant equipment remain estimates.

The north end of the shared lane now stops at a closed compound. Older driving traces at CU1 and Building Ten started inside it. The connected checks start just south of the screen, stop with 0.66 m between the bumper and the gate and cover the same run back to the street. From the southern bay, pass the end of the hedge before turning toward Ryder. The old straight shortcut intersects the new enclosure.

The combined site review covers 1,488 fixed cameras, 1,313 ray checks and 2,316 route directions. Every matched site camera stayed within the 10% draw and triangle limits. Two extra shadow checks exceeded the triangle limit. One camera inside PG4 faces a wall (+13.7%) and one sits within the fenced north pier works (+12.1%). Keep both as diagnostics. The corresponding public approaches and moving cameras passed. Phone results are from Chrome emulation.
