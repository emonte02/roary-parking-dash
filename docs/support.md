# Innovation, Duplicating and Campus Support

## From Lot 1 to Innovation 1

Select **Innovation 1** in Free Drive. The car faces north at the east row of Lot 1. After parking, go around the bottom of the row and take the diagonal walk between the staked trees. The covered passage is open across the building. The short service stair is on the opposite end, beside the lane parallel to SW 8th Street.

The [FIU campus map](https://facilities.fiu.edu/documents/planning/campus-maps/MMC_12-08-26.pdf) identifies the temporary gravel parking. The [built entrance photo](https://www.physec.com/wp-content/uploads/2026/04/1-4-1200x803.jpg.webp) shows the tree supports. The triangular lawn follows the [street elevation in FIU Navigate](https://assets.concept3d.com/assets/2317/INV_3_69f26a59bd63c.png). Its height and slopes are estimated. The walking surface and the mesh use the same triangular faces. The [building notes](sites/048-INV1/README.md) cover the glass, loading dock and roof.

## Duplicating Center

The named drive starts at the east row of Lot 15. The four reserved bays on the other side remain empty and cannot score. Walk across either striped aisle to the east entrance. The south door faces the fork between the tower walk and the campus loop. Take the angled approach to the open stall on the east side of Lot 15X when coming from the tower. A square turn from directly opposite that bay can bring the bumper too close to the next parked car.

The [county imagery](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) and [Esri imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) guide the accessible row, the crossover and the service apron. Exact curb returns and some tree positions under the crowns are estimates. See [Duplicating Center](sites/C05-DC/README.md) for the two parking turns and entrance checks.

## Campus Support

From Lot 26 cross at the zebra, turn toward the right arch and walk up to the administration doors. The shops have their own arrival at the west end. Walk around the parked row or use a marked gap. The garden walk joins the east arch around the end of the short wing. Two covered approaches end at closed doors. The fence by the east loading yard remains closed.

North of the shops, the driving limit leaves space beside the supports of the long canopy and its west return. The darker asphalt shoulder is walkable. Only the rows outside the slab are parking spaces. The store has a separate loading aisle. These details share the [Campus Support coordinate frame](csc.md) with the [administration building](sites/023-CSC/README.md), [shops](sites/022-CSCS/README.md), [open canopy](sites/022A-22A/README.md) and [store](sites/022B-22B/README.md).

## Verification

Run `npm run test:support` to check 84 directions and 15 paving contacts in the assembled scene. The unit tests sweep the car's mirrors and corners, check the scoring exclusions and compare walking heights to the crest and toe of the lawn. The combined review uses the current Lot 15 exit and hatches. The earlier route through the future parking row is retained separately for comparison. Browser touch emulation covers both orientations. Physical phone memory and frame times remain unmeasured.
