# Field Support Building · 034 FSB

The road is east of the building. From the track, follow the taller blue canopy to the north gate. The lower canopy covers the walk between the counter and the three doors. The third gate is a short connector on the field side. The southern apron serves the equipment door and the long covered area beside the turf. Door leaves are closed. The walks under all three roofs stay at grade.

## Public references

- The [FIU building inventory](https://facilities.fiu.edu/Planning/Documents/FIU_Buildings_GSF_and_Year_Occupied_Revised_1-8-2026.pdf) and [campus map](https://facilities.fiu.edu/Planning/Documents/CampusMaps/MMC.pdf) identify 34. [FIU’s 2018 construction update](https://trustees.fiu.edu/_assets/docs/2014-2024/2018/agendas/20180905-finance-and-facilities-committee-agenda.pdf#page=170) connects the building to the [BT-916 practice fields](https://facilities.fiu.edu/projects/bt-916). The 2015 county survey predates occupancy. The north support facility is a separate building.
- [Miami-Dade imagery](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) and [Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) show the dark roof returns, white caps, planting strips, palm and concrete fans. The two services displace elevated edges relative to nearby pavement. Ground contacts take priority.
- FIU Campus Recreation’s 2024 views [across the turf](https://www.flickr.com/photos/161004494@N06/53736556222/) and [along the windscreen](https://www.flickr.com/photos/161004494@N06/53706466374/) show the lower blue fascia, pale exposed steel, white parapet and relative fence height. Absolute heights, the hidden street and service finishes, plaque, fixtures and furniture positions are estimates. The seating leaves a continuous path between the field and sidewalk.

## Integration

The shared layer provides the turf, three fence openings, running path, sidewalk, crossings, parking and generic planting exclusions. Leave the field-side bench at the turf. Suppress the procedural seat at (672.53, 676.87), which spans the short gate connection on the original base.

| Contact                | Game metres                                       |
| ---------------------- | ------------------------------------------------- |
| West gates at x 669    | z 666.2–670.6, 676–677.7 and 680.6–685.3          |
| Track at z 660         | x 684.6–688.4                                     |
| Sidewalk at x 691      | z 666.2–685.3 with a southeast return to z 689.7  |
| Service apron at z 705 | x 669–684.5                                       |
| Named walk             | (695.55, 669.1) toward the northern passage       |
| Drive                  | (703.73, 674.9) on the bend, heading 0.56 radians |

Run `node --test test/site-034-FSB.test.js` for the local geometry, three gate walks, covered clearances, cameras, street release and parking turn. Recheck the route from the WRC parking row and both sides of the field fence in the assembled campus.
