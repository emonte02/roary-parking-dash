# 047 AS · Digital Art Studios

[FIU’s January 2026 inventory](https://facilities.fiu.edu/Planning/Documents/FIU_Buildings_GSF_and_Year_Occupied_Revised_1-8-2026.pdf#page=1) lists building 47 at 11481 SW 18 Street, occupied in 2007. The [earlier directory](https://facilities.fiu.edu/Documents/Planning/FIU_BuildingAddresses.pdf#page=1) calls it Art Studio. [Navigate 1185521](https://navigate.fiu.edu/?id=2317#!m/1185521) is the AS stop south of the parking aisle. W10 is a separate building.

The [FIU exterior photograph](https://assets.concept3d.com/assets/2317/Concept-3D-Photos_ArtistStudio_1920x1080_6a5a839106a3d.jpg) looks southwest. It shows the glazed northeast corner, tapering yellow panel, raked red frame, picnic tables, loading shutter and four yellow posts. The model keeps both public thresholds shallow and closed at the glass. Their depth and the single eastern opening allow room for the player.

[Miami-Dade object 90878](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0/90878) gives an 8.42 m roof datum in 2015. [County imagery](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) and [Esri World Imagery](https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) distinguish the metal porch roof from the taller block. The inclined canopy supports have separate foot collisions. The rear finishes, stair rise, small roof fittings and planting heights are estimates.

## Shared approaches

- The 4 m concrete spur meets the north sidewalk at (423, 933.3). The gravel and covered apron meet the east return at x 446.3 between z 934.6 and 950.2. The walking stop faces the doors from (447.1, 932.1).
- The campus owns the sidewalk returns, lot, crossing near (435, 965), south drive and westbound car release at (436, 920). Exclude generic planting through the studio and the west hedge. Omit the legacy south projection and its panels.
- Register `studioFloor` in the shared walking floor list for access up the west stair and below its high end. The upper landing stops outside a closed door.
- Run `node --test test/site-047-AS.test.js` after assembly. Recheck the two parking approaches and both camera flights when the shared surfaces change.
