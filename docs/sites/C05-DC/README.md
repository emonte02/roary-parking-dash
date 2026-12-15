# C05 · Duplicating Center

[FIU Facilities, December 2026](https://facilities.fiu.edu/documents/planning/FIU_Buildings_GSF_and_Year_Occupied_Revised_12-1-2026.pdf#page=2) identifies DC at 11205 SW 14 Street, occupied in 1981 with 6,972 gross square feet. The [campus map](https://campusmaps.fiu.edu/docs/MMC.pdf) places the long service wing east of the airport tower, south of SIPA and west of Lot 15.

The [FIU Navigate photograph](https://assets.concept3d.com/assets/2317/DC_69dee8ca2e21f.png) looks northwest across the lawn. It shows the ochre entry, radial shade, two groups of three paired windows, raking metal braces, short vents and downpipes. The [county orthophoto](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) and [Esri Wayback](https://livingatlas.arcgis.com/wayback/) releases from May 2018, December 2021 and December 2025 show the oval, the different roof finishes, the south lawn fork and the east door walk. Keep the building on its ground controls when the apparent roof position moves between aerials.

[Miami-Dade feature 53462](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0) reports one broad surface 4.39 m above grade in 2015. The higher entry, fan height, shutter, service finishes, cabinet details and planting are estimates. A recent reverse Street View could not be verified. The door pockets are walkable up to the closed leaves.

## Integration checks

- Join the lawn fork at **(963, 648.5)** and the Lot 15 path at **(977.6, 639.8)**. The west path near x948 serves the staff door, shutter and paired equipment doors. The shared ground owner supplies those paths, curb cuts, crossing stripes, parking, tree exclusions and the named car release. Keep the service drive clear beneath the northern roof edge.
- The south reveal doubles as the walking landing. The named car starts at **(983.1, 619, 0.28)** facing down Lot 15. Preserve the open bay at (989.16, 619.04) and keep all four reserved spaces out of scoring. After Park the car returns to the aisle. Pass behind it toward the north hatch, turn south along the palm row and follow the return to the east door.
- At Lot 15X, turn toward (922.18, 639.08) before tapping Park. The tested pose is **(916, 639.75, 2.15)**. A due-north start at (916, 639) clips the adjacent car during the automatic turn. Follow the southern crossing and fork from this aisle.
- Run `node --test test/site-C05-DC.test.js` after assembly. It checks both parking sweeps, the walking routes with the player car present, landing contacts, door collisions, window relief, roof heights and camera clearance. Retest the shared trees on the tower path and the release from the map with the full campus loaded.
