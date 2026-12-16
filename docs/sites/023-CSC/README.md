# 023 · Campus Support Complex administration

[FIU’s December 2026 inventory](https://facilities.fiu.edu/documents/planning/FIU_Buildings_GSF_and_Year_Occupied_Revised_12-1-2026.pdf) distinguishes administration from the shops, canopy and storage. Select **CSC · Campus Support Complex** in Free Drive. The named view looks from the Lot 26 crossing through the right-hand arch. Guide 8 keeps the existing drive along the south side.

## Exterior checks

- [FIU Navigate](https://navigate.fiu.edu/?id=2317#!m/1185499) and its [south elevation photo](https://assets.concept3d.com/assets/2317/Concept-3D-Photos_CSC_1920x1080_6a5a850bbcb1a.jpg) show inset dark windows, pale sills, square ornaments and the low lettered wing beyond the flowering pier.
- [FIU architectural inventory, photograph 15.33](https://facilities.fiu.edu/documents/planning/master-plans/masterplans2015-2035/Element_15.pdf#page=27) shows the arched head and band above it from the southeast. The palms differ in size between views.
- [Miami-Dade’s 2015 survey](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0), object 40126, includes several structures. The southern broad planes are 17.43 m and 4.50 m above the local datum. The [county aerial](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) also shows the northwest return and the open strip behind the arcade. Use the court circle and crossings to register the ground.
- See the [complex survey](../../csc.md) for the earlier street observations. Current panoramas could not be verified. North and side glazing, door hardware and small rooftop equipment remain approximate.

## Shared approaches

The two covered walks end at closed thresholds on CSC’s north face. The east arch leads to a north turn under the low roof. The shops supply the covered walks. Shared grounds supply the courtyard paving, crossings, parking, lamps and vegetation. Keep the shared named-arrival test for CSC and CSCS when integrating the view. Run `node --test test/site-023-CSC.test.js test/csc.test.js` for the building and Lot 26 checks.

At the west corner, six openings continue the street arcade northwest to the south wall of the [shops](../022-CSCS/README.md). The green awning stays on the parking side of the first pier. Count from the shops and follow the diamond paving through the fourth opening to the fountain. This stretch is open to the sky behind the arches. Inside the court the same curved openings support the gallery roofs. Some pier positions under the palms are approximate.

Run `npm run site -- seams` to check the street pier and both covered walks. Use `npm run test:support` for the accessible aisle, the route through the arches and the return from the pool.

## Courtyard fountain

Walk west from the two covered walks between administration and the shops. [FIU’s landscape inventory, photograph 16.69](https://facilities.fiu.edu/documents/planning/master-plans/masterplans2015-2035/InventoryAnalysis/Element_16.pdf#page=61) shows the pool at the end of the gridded lawn. The [April 2021 public lidar tile](https://noaa-nos-coastal-lidar-pds.s3.amazonaws.com/laz/geoid18/10338/20210409_319038L.copc.laz) places the centre near local (6.8, −10.05), with stone returns around a 1.93 m radius. The game models the outer lip at 2.08 m.

The four open metal figures meet at the wrists. The exact hidden ribs, metal finish, planting intervals and number of jets are estimates. Only the basin blocks walking. The camera also clears the dancers. The spray and surface use the game clock so both freeze on pause. Run `npm run test:support` to check the approach, open lawn and circuit around the rim with campus planting loaded.
