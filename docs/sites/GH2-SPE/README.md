# GH2 · Jelke Learning Community

The [December 2026 MMC map](https://facilities.fiu.edu/documents/planning/campus-maps/MMC_12-08-26.pdf) places SPE southwest of GH1. The [earlier FIU address list](https://facilities.fiu.edu/Planning/Documents/FIU_Building_Name_-_Number_-_ID_-_addresses.pdf) and the number above the entrance agree on 10737 SW 17th Street. The front faces northwest toward the crossing. The lake is to the right when approaching the doors.

[FIU News, December 18, 2025](https://news.fiu.edu/2025/greek-learning-community-opens-on-campus) confirms the renovation. The [Florida Nu exterior photos and drone still](https://fiusigepalumni.com/facility/) show the red doors, white pickets, black lettering, clear court, sloping approach and planting. A low hedge follows the current court edge. Older imagery shows more fencing. The [Miami-Dade 2015 survey](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0) object 300502 gives a 13.56 m cupola, 9.45 m front roof and 5.64 m low ridge. The reverse glazing, exact ramp slope and foliage heights remain estimates. Movable furniture and event decorations are omitted.

## Shared assembly

Use the corrected building IDs from `cc04627`. Register `jelkeFloor` in `exteriorFloors` and `jelkeEye` in the tight-camera check in `walking.js`. Both are exported by the local plan. Respect a blocked step (`null`) and fall through only on `undefined`. Verify the lower route between the flights and the turn across the upper landing from both directions.

| GH2 paving ends at | Game X, Z in metres | Shared continuation |
| --- | --- | --- |
| Court opening, 2.4 m | 1539.92, 861.15 | Front sidewalk to SW 17th St crossing |
| Ramp, 1.6 m | 1546.82, 884.84 | Southwest sidewalk |
| Side step walk, 1.7 m | 1555.34, 891.49 | Southwest sidewalk |

Integration owns the side walk to the service apron near 1560.19, 895.35, the public street, parking and the Lot 23 marker. Check the marker against the ramp sightline and clear legacy court pavement and automatic planting before combined review. The site supplies its own court, hedges and palms. Its two mesh detail levels share a single original SVG atlas.
