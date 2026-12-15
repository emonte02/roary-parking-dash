# W09 · Painting Studio

The game uses **W9** for [FIU's Visual Arts Painting Studio](https://calendar.fiu.edu/w09). The [January 2026 building inventory](https://facilities.fiu.edu/Planning/Documents/FIU_Buildings_GSF_and_Year_Occupied_Revised_1-8-2026.pdf#page=3) lists West 09 – Painting at 5,311 gross square feet. The [MMC map](https://facilities.fiu.edu/Planning/Documents/CampusMaps/MMC.pdf) places it east of W10C, west of the children's center and south of the courts. The ridge runs almost north–south.

[Miami-Dade's 2015 survey](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0) feature 47764 gives the crest, pitch break and eave at approximately 6.40, 5.79 and 3.96 m above grade. The east shed drops from 3.51 to 2.44 m. The [2024 county aerial](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) and [Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) show the pale central roof, darker outer sheets, two short approaches and the square equipment bank by the stalls. Roof offsets vary between images. The separate east volume stays low and closes at grade.

## Connections

- The named arrival looks toward the west double doors. Connect Lot 10 and the W10C walk at **[282.5, 534]** on the west landing. The two single doors share this slab.
- The eastern spur meets the double doors at **[302.4, 515.4]**. Leave the through walk beside the shed open in both directions. Both slabs are about 5 cm above grade.
- The north service door has a small isolated landing. Leave the grass between it and the courts open. The equipment on the south side ends before the parking row.
- Shared grounds own the through walks, spurs, curb, stalls, hedge, fence, trees and sign exclusions. In the base scene the palm at **[282.79, 536.41]** crosses the west cover. Clear it and the generic shrubs at the landing, then recheck both paths on the combined campus. There is no direct connection to another building.

No current ground-level photo or dedicated roof drawing established the cladding, door finishes, hood details or equipment types. These are interpretations. The small W9 sign is game wayfinding. The doors are closed thresholds. Run `node --test test/site-W09-W09.test.js` to check the profile, collision, walk, parking turn and cameras.
