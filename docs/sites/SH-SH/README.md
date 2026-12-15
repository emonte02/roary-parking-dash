# SH · Solar House

FIU’s [architecture program report](https://carta.fiu.edu/architecture/wp-content/uploads/sites/3/2015/12/Architecture-Program-Report.pdf#page=25) identifies the 2011 Solar Decathlon house on the main campus. The [building inventory](https://facilities.fiu.edu/Planning/Documents/FIU_Buildings_GSF_and_Year_Occupied_Revised_1-8-2026.pdf#page=2) lists SH as occupied in 2016. The house stands south of Hennington Island across University Drive from ZEB.

## Public exterior evidence

* The [2015 county survey](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0) places a small rectangular core at record 93024. The [April 2021 Miami-Dade lidar](https://noaa-nos-coastal-lidar-pds.s3.amazonaws.com/laz/geoid18/10338/index.html) supports the raised terrace, different ramp runs, outer frame, pitched south shutters and raised solar array. The old single roof height predates the finished array.
* [Miami-Dade’s 2024 orthophoto](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) and [Esri Wayback](https://livingatlas.arcgis.com/wayback/) releases through November 2026 show open corners, a notch in the array, angled timber edges and two palm groups. Earlier releases show construction and less planting. Release dates may differ from capture dates.
* The [2011 team interview](https://www.architectmagazine.com/technology/solar-decathlon-2011-profile-florida-international-university_o/) and [exhibition photos](https://greenpassivesolar.com/2012/03/poetic-net-zero-hurricane-home/) inform the white frame, reflective glass and aluminum shades. Current pane divisions, pull locations, bed contents and rail finish are estimates. No verified contemporary street panorama was available.

## Play and integration

The house is one closed solid centered at (865.12, 223.52). Both sides of the concrete apron connect to the existing sidewalk near z = 233. Approach the two ramp feet from the north, turn onto the deck at the landings and follow it around to the closed glazing. The short angled array occupies the south margin. There is no paired building edge or separate destination.

The shared exterior floor list includes `solarFloor` from [plan.js](../../../src/sites/SH-SH/plan.js). The model indexes its own shade clearance, lamps, rack and guards. The integrator owns the sidewalk, crossing near x = 904, University Drive, parking, footprint data and generic planting exclusions. Clear generic trees and flowers between x = 829–901 and z = 199–237 so they do not mask the porch or occupy the walk. Keep the nearby road and verify the crossing again after shared edits.

The [site tests](../../../test/site-SH-SH.test.js) exercise both ramp grades with shoulder offsets, deck edges and openings, camera clearance, the parking aisle west of the first open bay, and the two road lanes. The [combined campus checks](../../campus-edges.md) include both approaches. Physical phone timing remains unverified.
