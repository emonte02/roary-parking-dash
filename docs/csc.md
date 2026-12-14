# Campus Support Complex pilot

In **Free Drive**, open the minimap and pick **8 · CSC · Lot 26**. The camera looks at the administration entrance before the car starts west along the front drive. Select **CSCS · Campus Support Complex Shops** in the place list and press **Teleport here** for the opposite approach. Switch between **Street** and **Aerial** at the same zoom to compare the parking rows.

## Orientation and parking

Both supplied floor plans have east at the top. A quarter turn clockwise places the long axis of the shops east–west on the north side of the courtyard. The administration building faces south into Lot 26. The arcade curves back at the west end. The entrance is just west of the low wing bearing the campus support lettering.

The exterior outlines and the MMC plan share a [local coordinate frame](../data/csc.json). Local east points about 1.23° north of map east. The courtyard circle, avenue driveways and south walk tie the layout to the [Miami-Dade aerial](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) and [FIU Navigate](https://navigate.fiu.edu/?id=2317#!m/1185499). Only exterior geometry is needed to rebuild the scene. The supplied drawings stay outside the game.

| Area | Modeled car spaces | Details |
| --- | ---: | --- |
| Lot 26 | 184 | North–south rows by SW 116th Avenue, east–west rows across the front, separate east parking court on SW 115th Avenue |
| Lot 27 | 23 | Northwest of the shops, with its own driveway off SW 116th Avenue |
| Service yard | 35 | White service vans behind the loading canopy, with a clear apron and an outbuilding |

Four short golf cart markings are separate from the car count. The typical stripe spacing is 2.74 m. The game excludes signed accessible spaces and fleet bays from the parking challenge. These are modeled counts from plan linework and photo interpretation. They do not establish current capacity or permit rules.

## Photographic checks

The [FIU Navigate exterior photograph](https://assets.concept3d.com/assets/2317/Concept-3D-Photos_CSC_1920x1080_6a5a850bbcb1a.jpg) shows the window rhythm, entrance glazing, decorative squares, letters, palms and flagpoles. The following links request the camera directions used for additional checks. Street View may choose another date or snap to a nearby camera.

| View | Google Street View | Details compared |
| --- | --- | --- |
| South entrance | [Front](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.7540827%2C-80.3822782&heading=0.0&pitch=13&fov=88) (2012), [Tower](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.7541546%2C-80.3823281&heading=18.0&pitch=16&fov=74) and [East wing](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.7541276%2C-80.3820588&heading=330.0&pitch=14&fov=88) (2018) | Recessed doors, three window grids, arched head, sign band and paired windows |
| Curved arcade | [Flagpoles](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.7541366%2C-80.3823979&heading=330.0&pitch=12&fov=88) and [West return](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.7542354%2C-80.3826572&heading=60.0&pitch=12&fov=88) (2018) | Openings and pier spacing along the curve, projecting corner, tiled approach |
| East side | [Side windows](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.7543073%2C-80.3818992&heading=268.0&pitch=8&fov=88), [Low wing](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.7541905%2C-80.3818992&heading=294.0&pitch=15&fov=88), [Passage](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.7543073%2C-80.3818194&heading=300.0&pitch=9&fov=88) and [Court](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.7544420%2C-80.3817795&heading=317.0&pitch=8&fov=84) (2012) | Low wing around the corner, covered walk, crossings and fenced garden |
| Shops | [West wall](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.7546756%2C-80.3831460&heading=93.0&pitch=12&fov=88) (2024), [South face](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.7544061%2C-80.3829265&heading=3.0&pitch=9&fov=88) and [From courtyard approach](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.7543881%2C-80.3825774&heading=310.0&pitch=12&fov=88) (2018) | Horizontal trim, louvers, projecting door hoods and planting |
| North and south parking | [Loading canopy](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.7550619%2C-80.3830662&heading=120.0&pitch=9&fov=88), [Lot 27](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.7550888%2C-80.3829764&heading=10.0&pitch=0&fov=88) and [Lot 26](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.7540468%2C-80.3822583&heading=185.0&pitch=0&fov=88) (2012) | Green ribbed fascia, loading doors, shade islands and aisle spacing |

[Google Images](https://www.google.com/search?udm=2&q=%22campus+support+complex%22+%22FIU%22) and [FIU’s Flickr collection](https://www.flickr.com/photos/fiu/albums/72157603681256366/) were also checked. The Flickr search did not yield a reliably identified additional angle. Google panoramas are reference views only. No panorama imagery ships with the game.

The floor plans set the ground geometry. Upper heights, obscured windows, service doors, courtyard finishes and individual tree locations are estimates. Historical photos show different stages of planting. The trees use camera-facing foliage so their appearance varies by angle.

## Reproducing the checks

The [road generator](../scripts/roads.py) loads [the site geometry](../scripts/csc.py) after the automatic pavement pass. The [3D buildings](../src/csc.js), [landscaping and markings](../src/csc-grounds.js), map, and car spawn points use the same local coordinates. Run `node --test test/csc.test.js` to check registration, all 242 car spaces, aisle clearance and both arrival points. Run `npm run test:mobile` to exercise the named destinations and score a surface park in Lot 26 in mobile Chrome emulation.
