# PG3 · Panther Parking Garage

FIU lists [Parking Garage III – Panther](https://facilities.fiu.edu/Planning/Documents/EducationalPlantSurvey/EPS.pdf#page=26) at MMC. The [building inventory](https://facilities.fiu.edu/Planning/Documents/FIU_Buildings_GSF_and_Year_Occupied_Revised_1-8-2026.pdf#page=2) gives the address as 1060 SW 113th Avenue and the occupancy year as 2004. The field is north, the arena is south and vehicles approach from the east.

[FIU photograph 15.48](https://facilities.fiu.edu/documents/planning/master-plans/masterplans2015-2035/Element_15.pdf#page=37) shows the street approach, the tall southeast corner and the screened base. [Photograph 16.46](https://facilities.fiu.edu/documents/planning/master-plans/masterplans2015-2035/Element_16.pdf#page=40) resolves the three rows of three openings over the arch, narrow flanking pairs, fins, northeast stair and open deck. The west and rear bay patterns, sign treatments and colors in shade remain approximations. There was no clear current street panorama to confirm them.

[Miami-Dade feature 30968](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0/30968) gives a single 2015 roof height. [April 2021 lidar](https://noaa-nos-coastal-lidar-pds.s3.amazonaws.com/laz/geoid18/10338/20210409_319039E.copc.laz) resolves opposing deck slopes, taller parapets above the three accent panels, three small caps and the wider southeast cap. [County imagery](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) and [Esri imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) show the deck dividers, staggered light rows and approaches. The aerials differ in roof displacement. The game rectangle is roughly 2 m west and 6 m north of the lidar center and deeper north to south. The exterior fits the existing collision walls and road openings.

## Connections

- Keep the three east openings at x 627. At z 307 the 5 m lane points in. At z 329 two lanes share a 10 m opening. At z 370 the 5 m lane points out. Free Drive can reverse. The shell and roof disappear together, leaving the low wall, arrows and playable floor.
- Shared grounds own the east walk at x 629.6, its south turn toward x 626 and z 387, the trail at z 296, west walk at x 522, crossing toward the lawn, field connection, parking aisles and planting. Keep all three aprons open. No adjoining structure shares a wall.
- For the scenic deck, pass `roofProfile` as the optional fourth argument to the shared `roofStripes`. Sample each stripe separately after the perimeter clamp. Three existing pairs span different planes. The isolated base uses flat paint until assembly supplies the hook.
- Recheck the guided route toward the arena past the tree at (609.7, 434.44). The separate walk via x 637 reaches the north arcade. The tree and route lie outside PG3.

Run `node --test test/site-PG3-PG3.test.js` to check the profile, arch relief, jambs, cutaway, turns, parking and walk connections.
