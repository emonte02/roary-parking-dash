# MARC and the Dotson Pavilion

The [FIU Navigate stop](https://navigate.fiu.edu/?id=2317#!m/1185501) is west of Gold and Blue garages, north of the Frost Art Museum. Use the east forecourt for the pavilion entrance and the recessed north doors from the campus walk.

## Exterior references

- The [FIU Foundation](https://give.fiu.edu/about/contact/) still identifies its address as MARC. The [FIU trustees’ February 2023 materials](https://trustees.fiu.edu/_assets/docs/complete-eagenda_ff_2.23.231.pdf#page=34) describe the ownership change and the Earlene and Albert Dotson Pavilion.
- The [Navigate exterior photo](https://assets.concept3d.com/assets/2317/Concept-3D-Photos_MARC_1920x1080_6a5a88670f9ac.jpg) shows the pale east wall, patterned corner, upper vent row and lettering. [FIU’s southeast](https://www.flickr.com/photos/fiu/3750656874/) and [east](https://www.flickr.com/photos/fiu/3750656854/) photographs from July 2009 show the open base, sloped parapet, glazing and stair before the finish changed.
- [Miami-Dade building survey](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0) object 52653 (2015) separates the link and balcony at 8.98 m, auditorium roof at 10.58 m, office roof at 21.03 m and high flat roof at 25.37 m. The adjoining roof rises to 27.44 m at its east edge.
- [County imagery](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) informs terrace planting and the two radial walk junctions. The west enclosure height, service doors, marker and plant sizes are estimates. Current west and north photographs would improve those details.

## Assembly

- Keep the SW 14th Street spur. Recheck the return flights if its parking or road mask changes.
- Use the exported `walkView` as the named walking override for MARC and `marcFloor(x, z, previous, pad)` for the pavilion stair. It returns `undefined` outside the flight, `null` at a barrier and a height on the steps or landing.
- The apron meets the west edge of the shared walk at x 1270.45. Frost owns the 3.6 m continuation at (1272.25, 809). Check the garage link, the lake margin and removal of procedural vegetation and signage on the combined campus.
- Run `node --test test/site-025-MARC.test.js` with the assembled paths and movement hooks. The site test also checks the unconnected stair function directly.
