# 012 · Student Health Center

[FIU’s building inventory](https://facilities.fiu.edu/Planning/Documents/FIU_Buildings_GSF_and_Year_Occupied_Revised_9-10-2024.pdf) lists building 12 as SHC, occupied in 1992. The game uses `SHSC` for [Student Health](https://navigate.fiu.edu/?id=2317#!m/1189239) and `SHC` for the chapel. The two existing wings sit south of SIPA II and west of the tower. [FIU’s October 2026 update](https://news.fiu.edu/2026/fiu-in-the-future-new-buildings-under-construction-to-support-growth-and-innovation) describes a future third wing. It is excluded here.

## Exterior

The named arrival faces the diagonal blue entrance across the drop-off. Follow the apron from the angled bays, or take the path between the two buildings to the tower. The doors are closed thresholds. The east-west crossing runs under the cover at ground level.

- [FIU directions](https://dasa.fiu.edu/student-support/wellness/hours-location/) and [Navigate’s south photo](https://assets.concept3d.com/assets/2317/SHSC_69de7c1e4bd0c.png) establish the WRC approach, tall blue fins, high glazing and canopy.
- [Forbes Architects](https://www.famiami.com/education/fiu-student-health-center) shows the older University Health Services Complex lettering and the updated north entrance. [FIU’s doorway photo](https://dasa.fiu.edu/campus-spaces/student-health-clinics/_assets/shc_mmc2.jpg) shows the glass blocks, paired doors, lights and push post. The former open view across the pond predates SIPA II.
- [Miami-Dade’s 2015 survey](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0) gives 8.51 and 4.35 m for the north roof levels (44604), and 8.50, 7.02 and 4.25 m for the diagonal wing and returns (31035). [County imagery](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) and [Esri imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) support the roof breaks, circle, access aisles and planted edges.
- Rear finishes, screening, porch and connector details, the small roof cap and individual plantings are approximations. Current Street View panoramas were unavailable. Phone checks use emulation.

## Shared approaches

Integration owns the connecting paths, curb markings, parking, circle island, roads and removal of generic props. Keep the whole crossing between the wings free of the old monument and remove the inherited palms on the diagonal sidewalk. Contacts in campus metres are at grade.

| Approach | Contact [X, Z]                   | Shared continuation                           |
| -------- | -------------------------------- | --------------------------------------------- |
| North    | [888.34, 593]                    | 3.72 m apron to SIPA II walk                  |
| West     | [859.55, 602.6] and [859.5, 614] | Porch and gallery to west sidewalk            |
| East     | [906, 601.3] and [906, 614]      | End porch and 2.4 m gallery walk toward tower |
| South    | [880.62, 650.18]                 | Angled access aisle to circle                 |
| East lot | [905.6, 621.6]                   | Striped aisle between wheel stops             |

Run `node --test test/site-012-SHC.test.js` to check roof and doorway rays, the paved approaches, parked-car exit, full vehicle width, named arrival and both camera paths. Recheck the joins and access aisles with the assembled campus.
