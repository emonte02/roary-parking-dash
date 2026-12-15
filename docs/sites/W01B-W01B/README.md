# W01B · West 1B Canopy

The [December 2026 FIU inventory](https://facilities.fiu.edu/documents/planning/FIU_Buildings_GSF_and_Year_Occupied_Revised_12-1-2026.pdf#page=2) lists a 649 ft² canopy dating to 1985. The [MMC map](https://facilities.fiu.edu/documents/planning/campus-maps/MMC_12-08-26.pdf) places it southeast of the sculpture hall and west of Ceramics. Use W01 for arrival. The shade stands apart from the hall and has no shared structural edge.

[Miami-Dade's 2015 survey](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0) has a single roof at this location, object 90887, about 62 m² and 4.35 m above grade. [County photography](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) and [Esri imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) support the pale, narrow north–south roof. The beam profiles, underside colors and pad finish are estimates. No verified close street angle was available.

## Combined scene checks

The pad overlaps the yard walk on the west and north. Its top is at 0.06 m. Keep the walk at grade. The batched posts provide collision and camera clearance without a floor hook.

- Keep generated trees out of x 364.8–372, z 979–990.6. The base scene places a trunk at (371.34, 988.29) through the southeast edge. Walk all four bays both ways, especially from x 361.5 to 374.2 at z 988.52.
- Approach from the north parking aisle via the west yard at x 363, then enter at z 981.2. From the south use the paved return at x 364.1. Recheck the south edge of the service strip at x 368.4. The light paving appears to extend about 0.9 m beyond the driving mask. Its usable shoulder width is uncertain.

Run `node --test test/site-W01B-W01B.test.js` for the canopy, yard crossings, parking turn and phone framing. Check the generated trees again with the full campus loaded.
