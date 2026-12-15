# East walk and AHC1–AHC2 bridge

[FIU Medicine’s east view](https://www.flickr.com/photos/fiumedicine/54774889620) shows the window row above two open stories. The [overhead view](https://www.flickr.com/photos/fiumedicine/54774549251) resolves the open top deck and rails, the turn at the stair tower and the supports facing the road. The [Navigate photograph](https://assets.concept3d.com/assets/2317/ACH2_69ebc064015b8.png) shows the ground passage and adjacent palms. The [Miami-Dade aerial](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) locates the path along the inside bend of the loop road. Nearby roof returns help account for the apparent displacement of raised features in that image.

The third-floor span joins the angled wing of AHC1 and the southeast chamfer of AHC2. Only the walk below it is playable. The upper walkway is exterior scenery. The four slender piers stay in the ground collision index when the camera hides the upper link. The precise floor heights, column spacing, west side fenestration and path curvature are estimates.

Run `node --test test/medical.test.js` to probe the undersurface, top deck, piers, walk beside the buildings and the crossing through the middle bay. Also test both shoulders against both building models when integrating changes to the facades.

## South service drive

The [Miami-Dade aerial](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) and [Esri image](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) show the continuous access drive, single accessible space on the north apron, paired spaces opposite, striped aisles and the hedge behind the separate student lot. The east sidewalk crosses the dark end of the drive on a diagonal. The landing in front of the glass stair has two ramps without zebra stripes. The blue spaces and the service space are reserved in play. The service designation of the westernmost bay, hedge break and short path to the southwest arcade under the large shade tree are inferred. The two imagery sources obscure the ground there.

Regenerate the road, footpath and bay data together with the campus road generator. The access walk along the south row, flared curb cuts and loop return are in the shared pavement layer. Use the medical, markings and survey tests to verify the drive mask at each mouth, parked-car clearance, hedge opening, painted bars and continuous paved landings.

## Shared lawn and threshold

The [FIU lawn view](https://www.flickr.com/photos/fiu/29100926542/) shows two rows of palm circles, a low lattice sphere and a curved end to the lawn at the link. The [overhead photograph](https://www.flickr.com/photos/fiumedicine/54774549251) confirms the arc. Its edge rail and the sculpture have physical bases. The metalwork, planting heights and concrete treatments are approximate. The playable landing stays level for the through route.

Run `npm run test:medical` to repeat the joint parking, loop, entry, court and bridge approaches. The former isolated AHC2 shoulder sightline now strikes the bridge before the wall. The medical test probes the independent meshes at three heights across the full span, then checks the continuous ceiling in the assembled scene. The nursing gallery connects separately to AHC4. Repeat `npm run test:science` and the tests for building 39 when changing that end.

## Market Station and the clinic

Walk at grade along the shops and underneath the clinic bridge. Enter at the north side of the parking deck to walk the same alignment upstairs. The west ramp moved from the former game turn near z140 to the actual three-lane opening near z151.5. The earlier AHC4 driving trace now meets the verge. The medical route test follows the current turn in both directions. The AHC4 test follows the continuous class route onto the parking level.

Exterior surveys start with the elevated parking deck hidden, matching the live game outside PG5 and PG6. A view from above still shows the complete rooftop stripe layout. The roof paint uses a single upward-facing instance per stripe and disappears below deck height. The bay centers, orientation and clearances stay unchanged.
