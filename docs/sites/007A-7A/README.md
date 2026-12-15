# 007A · OBCC Storage

[FIU’s August 2024 inventory](https://facilities.fiu.edu/Planning/Documents/FIU_Buildings_GSF_and_Year_Occupied_Revised_8-21-2024.pdf#page=2) and [January 2026 inventory](https://facilities.fiu.edu/Planning/Documents/FIU_Buildings_GSF_and_Year_Occupied_Revised_1-8-2026.pdf#page=1) list 7A as a separate 734-square-foot building first occupied in 2024.

The small square north of the arena fits that area. The [county imagery](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) shows a dark, apparently open center on its local 2024 tile. [Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) shows the finished roof on January 8, 2025, beside the curved walk and diagonal crossing. The larger west extension was already part of [Miami-Dade’s 2015 survey](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0) of the arena, object 51695.

The game keeps the gap to the arena open. Walk from Lot 11 around the bend, across the drive and onto the short east apron. The narrower concrete return leads to the south door. Both closures are solid. The roof height, finishes, shutter treatment and small planting group are estimates. [FIU’s arena photos](https://www.flickr.com/photos/fiu/albums/72157684755716126/) show the main building and predate 7A.

## Integration

- The apron meets the shared drive at X 592.1, between Z 463.55 and 466.25. Keep the corner clear for the south return. The shared site owns the asphalt, crossing, walk and planting exclusions.
- Apply `storageDriveZoom(x, z, zoom, v, angle)` in `followDrive` using the current camera yaw after the SIPA adjustment. This keeps the chase camera clear on the tight eastbound turn.
- Recheck the drive and parking exit with the combined road and stall data using [the site tests](../../../test/site-007A-7A.test.js). There is no separate Navigate arrival for 7A.
