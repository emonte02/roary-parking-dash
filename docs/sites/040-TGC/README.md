# 040 · Tennis/Golf Complex

FIU lists the [2003 clubhouse as TGC, building 40](https://facilities.fiu.edu/Planning/Documents/FIU_Buildings_GSF_and_Year_Occupied_Revised_9-10-2024.pdf). The game keeps the [WSTC map identifier](https://navigate.fiu.edu/?id=2317#!m/1187308) and the [older Women's Softball/Tennis Center association](https://calendar.fiu.edu/wstc). The long axis runs north–south between the practice courts and the parking drive.

The [April 2024 opening](https://fiusports.com/news/2024/4/23/fiu-athletics-officially-opens-paycargo-tennis-center.aspx) and [surfacing contractor's photographs](https://www.californiasportssurfaces.com/wp-content/uploads/2024/05/Plexipave-Florida-International-University_Project-Showcase.pdf#page=2) place the six blue PayCargo courts beside Felsberg Field, west of this building. The two banks of three north of the through walk retain green surrounds in the available aerials. Both court areas belong to shared grounds.

[Miami-Dade's 2015 building survey](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0) record 39673 separates the 3.82 m main roof surface from the 2.92 and 2.94 m shade roofs. The [Navigate photo from the east](https://assets.concept3d.com/assets/2317/WSTC_69e505610d998.png) shows pale stucco, a clay-colored base, deep blue fascia, dark doors, small high windows and staggered palms. The parapet height, fine trim, screened sides and planting heights are estimates.

## Approach joins

The clubhouse supplies level paving on its side of each join. The shared grounds supply the through walk, court edges, curb, parking and remaining approach from the aisle. Retest the joins in both directions when those changes land.

| Join | Center in game metres (x, z) | Clear width | Continues |
| --- | --- | --- | --- |
| West walk at north junction | 376.7, 437.4 | 1.8 m | North |
| Northeast spur | 394.4, 437.4 | 2 m | North |
| West walk toward parking | 376.7, 470 | 1.8 m | South |

Keep the shared court shelter west of x 375.8 and generic planting clear of x 375.5–402, z 437.4–470. The on-foot view starts on the north sidewalk. The proposed driving release at x 406, z 482.5 faces east along the aisle. Check the nearest available bay again after editing parking rows.

Run `node --test test/site-040-TGC.test.js` for the closed thresholds, canopy clearances, actual paving, walking joins, driving sweep, parking and camera flight.
