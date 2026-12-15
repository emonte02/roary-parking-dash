# W05 · West 5

[FIU’s December 2026 inventory](https://facilities.fiu.edu/documents/planning/FIU_Buildings_GSF_and_Year_Occupied_Revised_12-1-2026.pdf) lists West 5 at 400 ft², occupied in 1970. The [December 8 MMC map](https://facilities.fiu.edu/documents/planning/campus-maps/MMC_12-08-26.pdf) puts the larger of the two small buildings east of W05A and immediately south of W06. The [older campus pin](https://campusmaps.fiu.edu/js/buildings-mmc.js) falls within W06. West 5 has no game pin.

[Miami-Dade’s 2015 survey](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0) gives feature 90836 an east–west ridge at 3.86 m and eaves at 2.92 m above grade. The game centers the gable at (356.2, 688.92). The collision ring follows the enclosed walls and recessed door. The eaves and landing overhang the ring.

The [county aerial](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) and [Esri imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) show a darker roof than W06, a light patch on the east and vegetation against the south edge. The [FIU thumbnail](https://campusmaps.fiu.edu/img/buildings/w05.jpg) includes a long pale wall that could belong to the neighbor. The exterior colors, heights and treatment of the two smaller bays, doorway finish and precise limits of paving and shade remain estimates.

## Approach and integration

- From the last open west-row space at (369.30, 679.28) in Lot 31, walk southwest across the verge to the short apron ending at x362.16. The door faces east. No continuous paved walk to the lot is evident.
- Keep the W06 return open at z686, the passage west of the building at x350.6 and the route around the south wall at z692.16. The shade tree sits on the narrow strip above the CSC yard. Keep the existing Lot 31 palm and shade tree.
- W05 has no structural join to W05A, 22A or W06. Campus integration owns the shared grounds, parking and driving lanes. Recheck the last open bay, exits, tree positions and south clearance after assembly.

Run `node --test test/site-W05-W05.test.js` to check the shell, landing, walking clearances, swept parking turn, map landing and both camera modes.
