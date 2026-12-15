# East 1 · E01

The [FIU inventory, August 2024](https://facilities.fiu.edu/Planning/Documents/FIU_Buildings_GSF_and_Year_Occupied_Revised_8-21-2024.pdf#page=2)
lists East 1 separately from University Apartments. On the [MMC map](https://facilities.fiu.edu/Planning/Documents/CampusMaps/MMC.pdf#page=1),
the building is east of the apartment drive and west of SW 107th Avenue. Its
loading apron faces west, with a lower bay at the northwest corner.

## Exterior evidence

- [Miami-Dade imagery](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer)
  and [Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer)
  show the roof break, concrete throat, traffic equipment and tree cover.
  The roof shifts relative to the ground between images. The drive and
  apron control the approach. The exposure dates could not be confirmed.
- The [2015 county building model](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0)
  represents this site with one height. The public lidar from
  [2015](https://noaa-nos-coastal-lidar-pds.s3.amazonaws.com/laz/geoid18/5038/index.html),
  [2018](https://noaa-nos-coastal-lidar-pds.s3.amazonaws.com/laz/geoid18/9271/index.html)
  and [2021](https://noaa-nos-coastal-lidar-pds.s3.amazonaws.com/laz/geoid18/10338/index.html)
  supports the 4.2 m main roof and a separate lower roof sloping down to the west.
- [Housing](https://housing.fiu.edu/choose-your-room/university-apartments/)
  and [Navigate](https://navigate.fiu.edu/?id=2317#!m/1185215) show nearby
  housing. No verified street-level E01 photograph was available. Wall finish,
  shutters, vents, hardware, number plate, exact plants and barrier details
  are approximations. The apron uses the game's level road grade.

## Shared ground and cameras

The site supplies concrete up to road 4 at `[1681, 401.92]`, 5.4 m wide,
heading west. Keep vehicle centers at or west of `x = 1688.04`. The side
strips are walkable. The shared grounds own the drive, parking, tree
exclusion and the approach from 107th. Keep the east walk clear at `z = 393`.

Call the function returned by `eastOne` with the camera position and player
each frame. When the roof hides the player it switches to the footprint,
apron and barriers. The walking index retains the solid walls and door
recesses. There is no additional map stop or cross-building link.
