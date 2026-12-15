# Founders Court

The shared area runs from the east lecture hall of Deuxième Maison to Graham Center, between Green Library and the north plaza of Primera Casa. The central fountain is searchable in Free Drive under **Founders Court · The Fountain**. Arriving on foot looks southeast from the library path. A driver lands on the nearest suitable road. Tap an unmarked path on foot to approach from another direction.

## What informed the reconstruction

* [FIU Campus Highlights](https://www.fiu.edu/student-life/campus-highlights/index.html) and the [south-facing view toward Primera Casa](https://www.fiu.edu/_assets/images/student-life/fountain.jpg) show a round, double-lipped basin, fountain jets, a coral apron, planted seat walls, low palms, flowering shrubs and taller canopy. The photograph and its web page count as one reference.
* [FIU Facilities landscape inventory, page 58](https://facilities.fiu.edu/Documents/Planning/MasterPlans/MasterPlans15_25/Element_16_DRAFT_Inventory_and_Analysis_Update_%208_13_2021_RWG_reduced.pdf#page=58) describes the library court, the amphitheater and understory. The [court diagram](https://facilities.fiu.edu/Documents/Planning/MasterPlans/MasterPlans10_20/CMP_Meeting_Minutes/SCM2_Slides/FIU_CMP_Session_2_Focus_Group3_PowerPoint_10_3_12.pdf#page=59) provides historical context.
* The [Miami-Dade aerial](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer/export?bbox=-8947261.565%2C2968801.335%2C-8947083.916%2C2968995.638&bboxSR=3857&imageSR=3857&layers=show%3A6&format=jpg&size=1120%2C1225&f=image) places the pool east of the PC entrance axis. It also shows the angled returns of the three terraces, stairs at either end, yellow nosings and the hedge behind them. The library podium and PC towers anchor orientation. The public [FIU map](https://navigate.fiu.edu/) provides the surrounding pedestrian network.

The game approximates the pool edge at a radius of 7.86 m and the inner water at 5.27 m. The exact riser heights, wall sections, tree species, furnishings, paving joints and planting beneath the canopy remain estimates. The fountain surround stays at path grade to preserve the four approaches. The benches are stationary. A level survey and views looking back toward the library and DM would improve those details.

## Regression checks

Run `npm run test:mall` after joining adjacent buildings. The offline check records the assembled game in `plans/reviews/mall-*` and tests each path in both directions, including both stair flights and the turns under the arcades. Check the library comparison, the eye-level arrival, the GC crossing, and the independent reverse views. The camera and route definitions live in [the fixture](../../test/mall.mjs). Check the site results and mobile tests separately.

Keep the site measurements and walking polygons together in [court-site.js](../../src/court-site.js). That file also carries the small paving corrections for the map and the landscape. The arcade width includes the margins outside the posts. Check the turning path as well as the nominal width when changing pier spacing.
