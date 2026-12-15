# GZ10 · North shelter by Panther Garage

The game assigns GZ10 to the northern shelter and GZ11 to the southern one. The numbers are a convention. Neither shelter has a new map pin or sign.

[FIU Facilities](https://facilities.fiu.edu/documents/planning/FIU_Buildings_GSF_and_Year_Occupied_Revised_12-1-2026.pdf) lists two 425 ft² gazebos with 2022 occupancy. [FDOT's 2012 aerial](https://ca.dep.state.fl.us/image/rest/services/FDOT_Yearly_Aerials/Aerial_Imagery_2012/ImageServer/exportImage?bbox=-8947972.161%2C2969135.537%2C-8947861.130%2C2969246.567&bboxSR=3857&imageSR=3857&format=jpg&size=700%2C700&f=image) already shows both roofs west of PG3. [FIU's 2012 report](https://trustees.fiu.edu/_assets/docs/2003-2013/2012/september-5-2012/agenda.academic.policy.student.affairs.committee.meeting.9.5.12.pdf#page=88) places the Bike Shop in the Recreation Trailer there. The date discrepancy remains unresolved.

[June 2018](https://noaa-nos-coastal-lidar-pds.s3.amazonaws.com/laz/geoid18/9271/20180606_319039E.copc.laz) and [April 2021](https://noaa-nos-coastal-lidar-pds.s3.amazonaws.com/laz/geoid18/10338/20210409_319039E.copc.laz) lidar support a short north–south ridge about 3.54 m high. The game centers a 5.18 × 7.62 m hip roof at (507.36, 333.25). [Miami-Dade imagery](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) and [Esri imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) show blue-gray seams, the shaded east edge and concrete approaches. The navy steelwork, underside, slab joints and picnic finishes are estimates.

## Connections

- Approach from the east side of PG3 through the north walk at z 296 and down the west side of the garage at x 522. Return west at the crossing near z 344. The garage has no pedestrian shortcut through its west wall in the game.
- Shared grounds own the crossing, east tree row and walks. Continue the south spur at x 507.3 to z 336.9. Join the west walk at (502.7, 334) to the pad at (504.8, 334). Keep trees clear of the roof, both aisles and the central passage. The [combined checks](../../campus-edges.md) cover the west link and crossing.
- There is no shared building edge. The shelter supplies its pad, furniture, post collisions and overhead camera clearance. No floor, vehicle or camera hook is required.

Run `node --test test/site-GZ10-GZ10.test.js` for both approaches, parking, roof, furniture, collisions and the visible faces in elevated and eye-level views.
