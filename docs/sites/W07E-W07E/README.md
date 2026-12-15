# W07E · West 7E Canopy

[FIU’s December 8, 2026 MMC map](https://facilities.fiu.edu/documents/planning/campus-maps/MMC_12-08-26.pdf)
places W07E west of W07A, south of the small detached shed and across the yard
from [West 7](https://calendar.fiu.edu/w07). The blue canopy is a separate open
structure. It has no destination pin or shared wall.

[April 2021 Miami-Dade lidar](https://catalog.data.gov/dataset/2021-miami-dade-itd-lidar-miami-dade-county-fl)
in tiles 319038H and 319038L resolves a shallow north–south gable, roughly
14 × 18.7 m, with its ridge about 5.2 m above the apron. The
[January 2025 orthophoto](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/8/query?objectIds=1493544&outFields=SRC_DATE%2CSRC_DESC%2CSRC_RES&returnGeometry=false&f=pjson)
shows the two blue slopes. The [county mosaic](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer)
does not show this roof. The game uses the lidar position instead of the offset
map symbol. Frame spacing, connections, underside finish and slab joints are
estimates. No dated street view was confirmed for the reverse side.

## Integration

The slab is 13.98 × 18.52 m at y = 0.065 m. Its center is (256.06, 628.40)
and its Three.js Y rotation is +0.026 radians. Keep the shared paving flush
around it, exclude generic planting under the roof and keep the driving mask
outside the slab. Align the roof proxy to the same center with an overall
14.10 × 18.74 m envelope. The modeled feet provide the walking collision.
Keep the north gap to W07C and the east gap to W07A open.

The wave base puts a generic tree at (258.06, 628.48) and allows vehicles
over the two southeast footings. A trial verge exclusion at (247.8, 617.7)
covering 16 × 21.1 m cleared both walks through the tree. Recheck the
center crossing at z = 628.4 and the lengthwise walk at x = 258.06 after
the shared masks change.

Run `node --test test/site-W07E-W07E.test.js` to check the roof, post clearances,
both walking cameras and the walks from the north and south parking rows.
