# From the libraries to Gold and Blue

## Walk the route

From Deuxième Maison, take the [low covered walk](sites/CW2-CW2/README.md) or the exposed diagonal beside it to the west gallery of Green Library. South of the library, the [Graham Center canopy](sites/CW4-CW4/README.md) follows the diagonal between the planted beds. Both the old open approach and the covered turn lead to the doors.

On the south side of Deuxième Maison, [CW1](sites/CW1-CW1/README.md) splits into two canopies by Primera Casa. From the southeast door follow the [court and covered walk](sites/CW7-CW7/README.md) over the Avenue of the Arts crossing to the northwest corner of [Gold](sites/PG1-PG1/README.md). This entry admits pedestrians. Cars still use the south or east gates. The southwest landing stops at the exterior door.

The east sidewalk crosses both garage entrances and the divided road between them. The marked crossing on the west links the two garages across the palm median. On the south side of [Blue](sites/PG2-PG2/README.md) the walk turns toward the performing arts center.

## Registration and play

* Both garages retain the game parking rows, portals and street alignment. Relative to the aerial and laser survey, Gold is roughly 2 m west and 6–7 m north and Blue is about 1.5 m west and 4.2 m north. The roof profiles, stair towers, screens and thresholds use the garage frames. Upper deck paint follows each stall angle, with a 65 cm edge setback on PG1 through PG4. The adjustment leaves the playable stalls untouched.
* CW1 retains the established DM and PC approaches and the 4.12 m crossing. The reconstructed soffit at the crossing is 2.94 m above the common grade. The original model used 4.21 m. The independent DM upward check from eye height now measures 1.24 m, keeping the same 10 cm tolerance. The PC terrain change and small offsets in the surveyed alignment remain approximations.
* In portrait, the game switches to eye level when overhead clearance pulls the walking camera within 2.65 m. Landscape retains the 2.15 m cutoff. The bench, door and both directions of travel remain accessible under the lower canopy.

## Verification

Run `npm run test:arcades` for 72 directions and 40 surface checks. The original scene blocked 24 directions and missed 22 surface checks. The combined scene clears all of them. The unit suite checks the Gold lobby against the vehicle mask, both garage approaches with the car corners and mirrors, stripe endpoints and the clearance of a shoulder tangent to a batched pier.

The campus comparison covered 1,572 fixed cameras, 1,383 ray checks and 2,442 route directions. The updated scene cleared all tests, including 55 ray misses and 18 blocked directions on the starting geometry. The largest increases were 4.35% in draws and 8.02% in triangles. In the separate shadow-enabled game views the largest increases were 3.7% in each. Exact planting, concealed details and some finishes remain estimates. Touch and timing checks use browser emulation.
