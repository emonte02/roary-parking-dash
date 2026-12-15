# M06 · FIU Empowerment Center

The [MMC map](https://facilities.fiu.edu/Planning/Documents/CampusMaps/MMC.pdf) and [FIU building inventory](https://facilities.fiu.edu/Planning/Documents/FIU_Buildings_GSF_and_Year_Occupied_Revised_1-8-2026.pdf) identify the 583 ft² module occupied in 2023. The older TAM Trailer 6 listing describes a different structure. The game adds one solid exterior east of PG5 with a pale shallow roof, recessed openings, two stair flights and a switchback beside the parking aisle. There is no new destination or connected building.

[Miami-Dade imagery](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer/6) and [Esri imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) agree on the north–south alignment and the south walk. The western roof edge shifts about 0.8 m between images. The position favors the county image and the ground-level ramp edges. [April 2021 lidar](https://noaa-nos-coastal-lidar-pds.s3.amazonaws.com/laz/geoid18/10338/20210409_319039C.copc.laz) and [2021 Florida imagery](https://ca.dep.state.fl.us/image/rest/services/FDOT_Yearly_Aerials/Aerial_Imagery_2021/ImageServer) predate the structure. The roof height and pitch, rail and sash profiles, finish colors below the eaves, tree species and precise trunk positions are estimates.

## Shared assembly

- The shared exterior floors include `empowermentFloor`. It returns a height on the raised approaches, `null` at a blocked step or rail, and `undefined` off the structure. Start return walks from the landings at 0.8 m.
- The [combined layout](../../campus-edges.md) sets back the west edge of the lot to about x = 1495 between z = 181 and 204.5. It removes eight old stalls around x = 1489 between z = 182.5 and 201.7. Preserve the through aisle and the playable south space around (1497.54, 202.9).
- Keep the shared south branch of walk 16 at (1488.95, 204.17). The site supplies its tapered extension and the apron. Retain the west spur past the two shade trees and exclude generic planting across the site. Recheck the curb and parking paint after regeneration.
