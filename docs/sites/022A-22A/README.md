# 22A · Campus Support Canopy

[FIU’s inventory](https://facilities.fiu.edu/documents/planning/FIU_Buildings_GSF_and_Year_Occupied_Revised_12-1-2026.pdf)
lists the 1999 service canopy separately from the Shops, Administration and 22B storage.
It stands in the yard north of the Shops. There is no separate destination or doorway.

The 2015 county survey splits the long roof between [57337](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0/57337)
and [37440](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0/37440).
[April 2021 lidar](https://noaa-nos-coastal-lidar-pds.s3.amazonaws.com/laz/geoid18/10338/20210409_319038L.copc.laz)
shows a continuous ridge about 3.6 m above the yard. A shorter, steeper roof meets its west
eave at the third bay. The pale roof and offset return are visible in the
[county aerial](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer)
and [Esri imagery history](https://livingatlas.arcgis.com/wayback/).
The post finish, connections and underside details are estimates. No clear ground photo
was found to verify temporary screens or equipment.

The builder receives the campus root and applies the [CSC frame](../../csc.md) once.
The main slab occupies local east 22.45–28.35 and south −116.0 to −61.5 m.
The return extends west to 18.75 between −103.8 and −97.3 m. Both tops are at 0.07 m.
The walking index uses the individual supports. The shared yard owns the asphalt
border, driving mask, map outline, planting and parking. Keep the through aisles
and the west turn clear when updating that mask.

Run `node --test test/site-022A-22A.test.js` for roof, post, approach, camera and vehicle checks.
