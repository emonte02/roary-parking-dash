# Avenue of the Arts and the east entrance

The [Frost Art Museum collection](https://frost.fiu.edu/collections/public-art/index.html), [FIU sculpture map](https://experience.arcgis.com/experience/d22754b0ce0b489f8a64edad57268a69) and [public point layer with photos](https://services2.arcgis.com/FtJyXM7nBotS8g5t/arcgis/rest/services/Frost_Sculpture_Park_5_19_WFL1/FeatureServer/0) identify the outdoor works. Their centers are registered in the same north-up ground metres as the streets. The game uses simplified original meshes. Scale, fine metalwork, gestures of the four bronzes and the heights of the pedestals are estimates. The museum builder owns the works at its doors.

[Miami-Dade imagery](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer), [Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) and [FIU Navigate](https://navigate.fiu.edu/) locate the walks, driveways, curb cuts, fountain and interruptions in the palm rows. The county image shows construction near the chapel. The [FIU exterior album](https://www.flickr.com/photos/fiu/albums/72177720336719801) is a later reference for its surroundings. The lake banks between visible points, the plume height, planting density and individual tree locations are approximate. No new dated Street View coverage was verified here.

## Walk the route

- Start at the Graham Center bookstore. The two paths to Student Academic Success pass between the bookstore palms. The south path turns just above the bookstore stair rail. Continue along the bronze row, then cross the east loop to Lot 3 or turn north for the chapel.
- From the garage arcade follow the diagonal to the museum entrance circle. Return along the promenade to the research pavilion. The promenade crosses the boundary at ground level, with a clear width of 3.6 m. Keep the lakeside terrace and the bank under the projecting gallery dry.
- At the old control tower, the two tactile cuts reach a low-speed parking aisle. Keep the open bay and the route north to the SIPA walk clear.

Run `npm run test:arts` for both directions on the assembled approaches, including the two garages, drive turns and camera clearance. The regular tests check the paved surfaces, planting, art bases, shoreline and stripes. The road generator clips the obsolete service spur at Student Academic Success and superseded walks beneath the museum and chapel. Keep parking identifiers stable when regenerating.
