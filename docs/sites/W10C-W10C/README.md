# W10C · Administrative Systems II

[FIU Facilities, January 2026](https://facilities.fiu.edu/Planning/Documents/FIU_Buildings_GSF_and_Year_Occupied_Revised_1-8-2026.pdf#page=3)
identifies this as W10C. [FIU Navigate](https://navigate.fiu.edu/?id=2317#!m/1187316)
calls it Training Center. The [south view](https://assets.concept3d.com/assets/2317/W10C_69e28c454283f.png)
shows three dark sashes on either side of paired pale doors, a blue hood, white lattice and a timber landing.
The stairs lead west. The ramp runs east along the wall and turns south to Lot 30.

[Miami-Dade aerials](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer)
and [Esri imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer)
show the separate east approach beside W9, the tennis courts north of W10C and five projections on its rear wall.
[County feature 41032](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0/41032)
gives one height of 4.44 m in 2015. [April 2021 lidar](https://noaa-nos-coastal-lidar-pds.s3.amazonaws.com/laz/geoid18/10338/20210409_319038H.copc.laz)
resolves a broad shallow crown, lower eaves, two short hoods and both raised landings.
Side and rear finishes, rail spacing and local planting are approximations. The game ramps meet the flat campus grade.

## Integration

- Register `systemsFloor` in the exterior floor list. It returns a deck height, `null` at a barrier or an impossible step, and `undefined` elsewhere. Leave both doors closed.
- The short south aprons meet the shared sidewalk near (262.8, 539.5) and (273.2, 539.4). The east aprons meet the walk near (280, 502) and (280, 515). Join the shared walk across the break near z = 531.5. W9 is detached.
- Remove generic frontage planting and sign geometry, including the palm crossing the stair spur near (262.8, 536.5) and the crown over the ramp. Preserve clear sightlines from the named view. Shared work owns the sidewalk, parking stripes, planting and any changes to parking or map arrival.
- Set the shared named car arrival to `[271, 548.5, -Math.PI / 2]`. The default diagonal coast reaches parked cars after about 17 m. The proposed westbound start clears 30 m with room to get out.
- Recheck the Lot 30 aisle at z = 548.5, its northeast parking turn and both directions along the east walk after assembly. The test fixture includes the floor sampler for isolated testing.
