# University Apartments E · THE / UAE

E is the apartment building east of the basketball court, south of the north parking aisle. The [FIU Housing description](https://housing.fiu.edu/choose-your-room/university-apartments/) identifies this two-storey courtyard complex. The [Housing court photograph](https://housing.fiu.edu/choose-your-room/university-apartments/ua.jpg) shows cream panels, white sliding frames, warm stucco, rain leaders and low equipment. The [Navigate complex pin](https://navigate.fiu.edu/?id=2317#!m/1185215) includes a [view of B](https://assets.concept3d.com/assets/2317/UAB_69dd850759b5b.png) with a high letter and an offset projection. The game uses the current Housing colors.

[Miami-Dade imagery](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) and [Esri imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) show the stepped roof, court trees and parking approaches. The main roof field uses 5.85 m from [county feature 290041](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0) in the 2015 survey. The lower northeast return, parapets, individual stair rises and trim heights are estimates. No current Street View elevation of E was verified. The letter positions, utility details, door colors, paving and planting under foliage are interpretations.

## Integration

- Register `apartmentEFloor` from `plan.js` in the shared walking map's `exteriorFloors`. It handles all three stairs and keeps the covered ground approaches accessible. Apartment doors are closed thresholds.
- The named walking view starts at (1675.6, 447.1). The shared car release is westbound near (1669, 436.75). The campus layer owns the parking, hatch, west walk past D and the court, perimeter walks and procedural vegetation reserve.
- Connect the paths below to shared ground. No bridge or connection to a neighboring building is required.

| Contact | East (m) | South (m) | Width (m) |
| --- | ---: | ---: | ---: |
| North hatch | 1675.6 | 444 | 1.8 |
| East walk | 1693 | 449 | 1.5 |
| West walk | 1651.3 | 449.55 | 1.5 |
