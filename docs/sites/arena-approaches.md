# Panther Plaza, the athletics lots and Finlay School

In Explore, choose a place by name for an arrival view. A plain map tap still goes straight to a nearby drivable surface.

| Stop | Arrival | Try on foot |
| --- | --- | --- |
| Ocean Bank Convocation Center | Lot 11, facing up the diagonal aisle | Take the north walk and turn south at the palms. Both sides of the panther sculpture lead to the glazed east lobby. |
| [Arena storage](007A-7A/README.md) | Use the same lot and turn toward the loading apron | Follow the inside bend to the two closed doors. The low camera pulls in on the tight turn away from the building. |
| [Student Athletic Academic Center](020-SAAC/README.md) | Enter Lot 31 from the south | Park by the break in the west row. Follow the short paved connection to the hedge walk and north entrance. |
| [Wellness and Recreation Center](033-WRC/README.md) | Westbound next to the three east bays | Park immediately, cross the drive and walk under the south canopy or along the courts. The northern path leads to Law and the Labor Center. |
| [Finlay School](026-CFES/README.md) | Follow the loop north, then turn left | The outer sidewalk curves past the red arch and leads to the stepped parking rows. |

## Exterior references

[FIU Athletics](https://fiusports.com/sports/2014/6/19/GEN_0619142140.aspx), the [arena aerial](https://fiusports.com/images/2026/8/20/Drone_Exteriors-0976.jpg) and [FIU's album](https://www.flickr.com/photos/fiu/albums/72157684755716126/) informed the arena approach. The tall hall has a ribbed dark enclosure above lower light wings, a recessed loading face and separate lobby and ticket volumes. The [county building survey](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0) provides roof levels. The [campus map](https://navigate.fiu.edu/), [county imagery](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) and [Esri imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) guide the shared drives. Check the [recreation center expansion](https://news.fiu.edu/2015/recreation-center-to-more-than-double-in-size-with-25-million-expansion) and [court listing](https://dasa.fiu.edu/all-departments/wellness-recreation-centers/programs/reservations/courts-fields/) alongside the recent aerials.

The arena's west and rear finishes, service doors, planting under tree cover and parts of the school canopy remain estimates. Parking occupancy, lot sign locations and named starting points are gameplay choices. There is no claim of current parking availability or real-world access.

## Regression checks

Run `node --test test/arena.test.js` for the four arrivals, crossing paint, parking eligibility, full car sweeps and all 156 stall connections. Run `npm run test:arena` for the assembled paths in both directions, shoulder clearance and overhead checks. Recheck the shared north and west walks if the field edges change. Use `npm run test:mobile` for the touch controls, arrivals and both screen orientations. Keep comparisons local.
