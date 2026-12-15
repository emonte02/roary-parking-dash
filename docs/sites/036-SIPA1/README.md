# 036 · Green School, SIPA I

The [Navigate pin](https://navigate.fiu.edu/?id=2317#!m/1185520) serves both Green School buildings. SIPA I is east of the shared court, north of the old air traffic control tower. Its low auditorium points east across the lawn. The Labor Center and SIPA II are farther west.

## Public references

* [Suffolk](https://suffolk.com/project/florida-international-university-school-of-international-and-public-affairs/) gives the five-storey tower, two-storey hall, 38 ft height, 90 ft end and approximately 17 ft tip clearance. [FIU](https://ignite.fiu.edu/give-now/giving-opportunities/schools-and-colleges/steven-j-green-school-of-international-and-public-affairs/ruth-shepard-broad-auditorium-campaign/index.html) identifies the Broad Auditorium and the 40 ft cantilever.
* [Miami in Focus](https://www.miamiinfocus.com/projects/fiu-sipa.html) shows the graduated square openings, metal returns, canted east wall, two entrance canopies and island. Use the [current FIU photo](https://assets.concept3d.com/assets/2317/Concept-3D-Photos_SIPA_1920x1080_6a5a88e042eb0.jpg) for the later south lettering. [ArquitectonicaGEO](https://arquitectonicageo.com/project/florida-international-university-school-of-international-public-affairs/) describes the planted roof and rock garden.
* [Miami-Dade's 2015 survey](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0) gives a tower peak of 23.16 m above grade for object 48892. It lacks usable horizontal faces for the lower roof. The model uses a nominal 23.16 m upper plate and estimates the equipment above it.
* [FIU's 2022 construction update](https://news.fiu.edu/2022/sipa-ii-building-slated-for-completion-in-fall-22) and [2024 dedication](https://news.fiu.edu/2024/new-green-school-building-advances-expansive-vision-of-excellence) supersede the early west pond photographs.

## Integration

The west wing owns the 4 m court crossing at x921, z548. Leave the z560 bypass open. The shared north canopy lands above the west glass. The four short bridges meet the west wall at z581.8, 1.85 m wide, with deck heights of 4.57, 8.84, 13.11 and 17.38 m. Recheck the lower opening and upper joins after replacing the old span.

The shared drive supplies the pale apron south of the entry and the tree island. Keep the gaps in the bollards for the parking walk and driver exit. The named camera looks past the oak from the lawn. The road and generic planting masks must exclude the portal, lettering and lawn approach. The existing road spawn near x952.33, z585.46 has a clear exit toward the south entrance walk.

In `followDrive`, use the zoom returned by `sipaDriveZoom(x, z, zoom, v)` to calculate distance, height and aim. The camera stays within 9.35 m horizontally near the bend to clear the south canopy. The limit eases out over 14 m.

The north step height, ramp, glazing recesses, service leaf widths, solar spacing and planting density are estimates. Retain the public thresholds as the limits of play. Check both cameras, the return lane and the west doors again on the assembled campus.
