# Walks at the edges of campus

These eight sites complete the 25th round of the MMC exterior project. In Free Drive, tap the paw or press E to leave the car. The sites share existing map destinations and paths.

* **Panther Garage** — Follow the west sidewalk to either crossing. The north crossing leads to the [Bike Shop](sites/M01-BS/README.md) ramp. The steps descend from the same deck to the path between the [north](sites/GZ10-GZ10/README.md) and [south](sites/GZ11-GZ11/README.md) picnic shelters. Both shelters have side aisles around the tables.
* **University Drive** — Walk west from the crossing by ZEB to the [Solar House](sites/SH-SH/README.md). Climb one ramp, follow the deck around the closed house and descend the other ramp.
* **East of PG5** — The [Empowerment Center](sites/M06-SANE/README.md) has a switchback ramp and two flights of steps. The parking aisle stays open to the south. The south walk continues toward AHC5. Eight obsolete spaces conflicted with the building and its approaches and have been removed.
* **Viertes Haus** — From the parking aisle, walk south along the pond to the [timber gazebo](sites/GZ3-GZ3/README.md). Follow the path around to the low bridge. The railings and posts are solid.
* **Nature Preserve** — Follow the running trail south from the stadium to the [square shelter](sites/GZ9-GZ9/README.md). The concrete apron meets the northeast side. The camera moves under the eaves on entry.
* **West 7** — Drive through the west entrance and turn north toward parking. On foot, follow the open strip south of the first row of [boats](sites/BY1-MMCBY/README.md) to West 7D. The yard surface continues under the stands, with driving restricted to the open areas.

## Combined checks

Run `npm run test:edges` for the 62 route directions and 34 pavement connections in this group. The previous build blocked nine directions and missed twelve connections. The assembled game cleared all of them. The [regression tests](../test/campus-edges.test.js) check the parking grid and both picnic roofs, including their independent collision shapes when drawn together.

The final comparison used the same 2,004 views at 141 sites before and after this round. All 1,921 geometry measurements met their tolerances and all 3,128 route directions cleared, resolving 77 misses and seven blocked directions. Four route sets changed on both builds. The AHC5 approach starts from a surviving parking space, the Bike Shop and Empowerment Center returns start at deck height, and the West 7D walk passes around the boats. The tests check both shoulders of that walk.

Across those views the largest draw call increase was one call on a base of ten. The largest triangle increase was 9.62%. In 34 additional game views with shadows, the largest increases were 6.8% in draw calls and 4.8% in triangles. A separate texture sample peaked at 75 loaded textures on both builds. Across nine portrait views, both builds had a worst median frame interval of 16.7 ms and a worst 95th percentile of 16.8 ms in desktop browser emulation. No physical phone was measured.

## Evidence limits

The site notes link the public evidence. The two picnic roofs appear in aerials before the listed occupancy date. Their numbering follows a north–south convention. West 7 is the strongest match for BY1, though the public map does not label it independently. Some trailers moved up to 9.6 m in the game to preserve turning room. The road edge at the Solar House remains about 2.1 m south of the aerial estimate to preserve the existing driving lanes. Some finishes, furniture, planting and hidden elevations remain estimates.
