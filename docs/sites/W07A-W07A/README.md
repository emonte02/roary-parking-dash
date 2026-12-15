# W07A · West 7A Canopy

[FIU’s December 2026 inventory](https://facilities.fiu.edu/documents/planning/FIU_Buildings_GSF_and_Year_Occupied_Revised_12-1-2026.pdf)
lists this 1999 canopy separately from West 7 and the small sheds. The
[December 8 campus map](https://facilities.fiu.edu/documents/planning/campus-maps/MMC_12-08-26.pdf)
identifies the cluster.
The pale roof is east of the blue canopy in
[Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer).
[County imagery](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer)
also shows the light roof and the south apron. The adjacent structures differ between images.

[County feature 35521](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0/35521)
gives a 3.69 m peak in 2015 but cuts the roof short to the south.
The [April 2021 lidar](https://noaa-nos-coastal-lidar-pds.s3.amazonaws.com/laz/geoid18/10338/20210409_319038L.copc.laz)
resolves a shallow north–south gable about 13.9 by 13.7 m. Its ridge shifts
east by about 0.44 m from north to south. The game uses the low eaves, a
recessed frame and two open bays facing the apron. The finish, mesh, joints,
bracing and open state of the bays are interpretations. No dated ground
photograph was verified.

## Shared yard

- Center the roof proxy at (271.08, 624.02) with a Three.js Y rotation of
  0.032 radians. At x = 267.7 the north drip edge is near z = 617.3.
  Check W07B independently. The gap between those roofs is too narrow for a route.
- The slab and supports end near z = 630.5. Keep the approach from the east aisle
  around to both south openings clear. The west walk passes near x = 263.2.
  The two canopies are detached and have no common section.
- The shared ground generator owns the driving mask, curb, parking, planting
  and roof outline. Exclude generic trees across the slab and west walk.
  Recheck the turn around (285.5, 628) and the north parking row after assembly.

Run `node --test test/site-W07A-W07A.test.js` for roof, walk, camera and car clearance checks.
