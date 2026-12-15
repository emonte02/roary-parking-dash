# Southern approaches at Modesto A. Maidique Campus

Use **Explore** to search for each building. A named stop points down its public drive with space for the car to roll forward. A tap without a place name still selects nearby pavement.

| Place | Arrival and walk | What to check |
| --- | --- | --- |
| [The Wertheim](016-WPAC/README.md) | Enter from SW 17th Street. The two walks between the palms converge at the drop-off crossing. | Try both raised arcades, the diagonal blue row and the south paths. The narrow west service drive ends by the trees. |
| [Reagan House](028-RH/README.md) | Approach between the palm rows, facing the front steps. | The court ends before the steps. The separate west drive stops at the covered passage. |
| [Hurricane Center](041-NOAA/README.md) | Use the visitor aisle at the south entrance. | Walk between the blue spaces to the canopy, or follow the eastern sidewalk to the short return. |
| [Digital Art Studio](047-AS/README.md) | The public arrival is in the north lot. | Follow the sidewalk to the red canopy, climb the northwest stair and drive the curved southern crossing. |

## Public references and uncertainty

The [FIU map](https://facilities.fiu.edu/Planning/Documents/CampusMaps/MMC.pdf) and [Navigate](https://navigate.fiu.edu/) identify the frontages and parking areas. Compare the ground markings in [Miami-Dade imagery](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) and [Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer). Roof displacement varies between the two. The street alignments follow curb returns, crossings and stripe ends wherever visible.

Use the [presidential house photograph](https://president.fiu.edu/_assets/images/banner-presidential-house.jpg) and [garden photograph](https://president.fiu.edu/_assets/images/ronald-reagan-statue-fiu.webp) for the palm avenue and memorial. The exact pedestal location, canopy density, hidden curbs, loading apron edges and some sidewalk widths are estimates. The [Hurricane Center visitor page](https://www.nhc.noaa.gov/aboutvisitor.shtml) provides additional context. The game models exterior approaches only. A drivable surface in the game implies no real-world permission to enter.

## Regression checks

Run `node --test test/south.test.js test/teleport.test.js` for swept car clearance, parking, planting and named stops. Run `npm run test:south` to test both directions on the combined campus with the normal collision index, including the upper stair landing. Run `npm run test:mobile` for the touch workflow. Compare the same street, overhead and portrait views when changing a curb or door. Keep all comparison output local.
