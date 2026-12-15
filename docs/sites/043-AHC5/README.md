# Academic Health Center 5 · MMC 43

[FIU Facilities](https://facilities.fiu.edu/projects/bt877) identifies AHC5. [Perkins&Will](https://perkinswill.com/project/florida-international-university-stempel-complex/) calls it the Stempel Complex and dates completion to 2014. The east lawn faces the deep vertical shades and the opaque end of the projecting room. The glazed faces of that room look north and south. The shorter north screen hangs in front of a colonnade below the recessed window wall.

[FIU's June 2019 exterior album](https://www.flickr.com/photos/fiu/albums/72157709143291658/) shows the entrance pairs, exterior stairs, planted court, slatted seats and alternating narrow vertical lights on the curved wall. [Navigate](https://navigate.fiu.edu/?id=2317#!m/1185498) and [Walter P Moore](https://www.walterpmoore.com/projects/florida-international-university-academic-health-center-5) locate the glazed stair blade at the southeast corner. The garden side has continuous horizontal ribbons. The [county aerial](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) supplies the surrounding lawn, walks and road context.

## Connections

- The west approach meets the existing sidewalk near (1393, 229). Follow the colonnade or turn south to the sheltered passage at z253.65. The diagonal link west of this site connects AHC4 and AHC3. It has no AHC5 landing.
- Leave the street crossings near x1457.5 and x1481, the AHC3 diagonal sidewalk and all road markings to shared assembly. The east and south plaza edges return to existing paving. The shadowed diagonal lawn is walkable. Continuous paving across it is unverified.
- In the shared walking map, call `ahc5Floor(x, z, previous, radius)` from the site plan alongside the other stairs, before generic obstacle handling. Return any defined value, including `null`. The two flights reach a common landing. The ground walk passes underneath at z253.65. The level path at x1467 remains open even without the stair hook. Upper flights beyond the landing are visual only. Doors are closed exterior thresholds.
- Retest the parked-car exit, both street crossings, the stair in both directions and the east exit after integration. The [site tests](../../../test/site-043-AHC5.test.js) also probe the solid wall returns, the camera under the stairs, and pavement under the approaches.

The west elevation, full bay count around the bend, fin tilt, roof equipment, planting and heights are approximations. The public images do not establish all dimensions. No new dated Street View panorama was available.
