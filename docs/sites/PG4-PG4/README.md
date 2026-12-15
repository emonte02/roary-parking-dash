# PG4 · Red Garage

[FIU Parking](https://parking.fiu.edu/space-availability/) identifies PG4 as Red Garage. [FIU’s building inventory](https://facilities.fiu.edu/Planning/Documents/FIU_Buildings_GSF_and_Year_Occupied_Revised_9-10-2024.pdf#page=2) lists the 2004 garage on SW 109th Avenue. Tech Station lies west across the drive. Market Station is east of the avenue.

## Exterior evidence

- [FIU photograph 15.49](https://facilities.fiu.edu/documents/planning/master-plans/masterplans2015-2035/Element_15.pdf#page=37) and [the 2014–15 Tech Station progress photos](https://facilities.fiu.edu/projects/bt868) show PG4's stair corners, stepped bands, short red fins, recessed openings and arch toward the west drive. The other photo on the inventory page is labeled Panther Garage.
- [Miami-Dade imagery](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) and [Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) show opposing FIU marks, roof dividers, two rows of lights and the broader southeast core. Flight dates are uncertain. [FIU’s landscape inventory](https://facilities.fiu.edu/Documents/Planning/MasterPlans/MasterPlans15_25/Element_16_DRAFT_Inventory_and_Analysis_Update_%208_13_2021_RWG_reduced.pdf#page=11) describes the palm rows and removal of shade trees to the north.
- [Miami-Dade's 2015 building model](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0) represents object 50511 as one 15.85 m volume. The [April 2021 lidar](https://noaa-nos-coastal-lidar-pds.s3.amazonaws.com/laz/geoid18/10338/index.html) in tiles 319039B and C resolves an open deck near 16.45 m, opposed slopes of about 4.3%, coping near 18.2 m with raised sections near 19 m and western and eastern tower roofs near 20.7 m and 22 m respectively. Heights are relative to nearby ground.

The shared 100 × 82 m game rectangle and lane axes govern the walls. The surveyed envelope is about 101 × 75 m, slightly skewed and farther south. The tower footprints, positions of the roof marks and ramp ends accommodate the playable openings and existing parking rows. Current street-level imagery was unavailable. The north and east panel counts, gate finishes, soffits and signs are estimates. Directional signs are sized for phone play.

## Shared connections

- Use the site's `front` once. It builds the low cutaway wall, apron markings, grilles and signs. Preserve the west two-way gate at (1196, 158) and east entry, two-way gate and exit at x = 1296, z = 116, 138 and 179. All open onto level one. The north wall stays closed toward the bridge.
- Pass the height from `upper` and the exported `roofProfile` to the shared roof stripe builder. It samples each stripe in world metres after clamping the pair inside the parapet. Only the scenic roof slopes. The floor, gameplay cutaway, cars, target and road connections remain shared.
- Recheck the northeast approach with the shared planting. The broad crown near (1305.86, 122.90) briefly covers part of the entrance sign in portrait chase view. The [site tests](../../../test/site-PG4-PG4.test.js) cover the walls, gate clearances and signs, turns, bay, heights and ramp paint support.
