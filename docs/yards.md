# West 7 and the studio lots

Use the [December campus map](https://facilities.fiu.edu/documents/planning/campus-maps/MMC_12-08-26.pdf) with the [FIU building list](https://facilities.fiu.edu/documents/planning/FIU_Buildings_GSF_and_Year_Occupied_Revised_12-1-2026.pdf). Local site notes link to the individual measurements.

* The [West 7 hall](sites/W07-W07/README.md) faces the road across a clear forecourt. From the west yard, walk past [D](sites/W07D-W07D/README.md) to the two small closed gables [B](sites/W07B-W07B/README.md) and [C](sites/W07C-W07C/README.md). The [A shelter](sites/W07A-W07A/README.md) and [E canopy](sites/W07E-W07E/README.md) have open bays, solid posts and a narrow passage between them. Cars stay outside the roofs.
* At Lot 29, follow the [drawing studio](sites/W10-W10/README.md) under the long blue canopy. The north walk reaches [West 10A](sites/W10A-W10A/README.md). A short branch leads to the [small shed](sites/W10S-W10S/README.md) and bends around it to the two [trailer](sites/W10R-W10R/README.md) doors.
* At Lot 30, the striped aisle leads to the south porch of [West 10C](sites/W10C-W10C/README.md). Both entrances have working stairs and ramps. The east walk also serves the painting studio.
* Surface parking now finishes most of the turn in the aisle before crossing a stripe. The two lots have three pairs of accessible stalls with shared hatching. Those spaces remain outside scoring. Ten parking sweeps cover both lots and the Duplicating Center, including mirrors and early Park taps. Coverage is limited to these approaches.

## Combined checks

Run `npm run test:yards` for 132 directions and 37 pavement checks. The comparison build blocked 49 directions and missed 11 pavement connections. The new scene clears all of them. The first combined comparison also exposed obsolete routes through a post and a shed. Both builds were measured again with the same endpoints and a short bend through each real gap. The original results remain in the local review.

Across 126 sites, 1,841 matched views, 1,698 rays and 2,852 directions, the assembled game cleared 104 measurement misses and 56 blocked directions. Maximum increases were 9.09% in draw calls and 5.89% in triangles. In 40 additional views with game shadows the peaks were 6.3% and 6.9%.

## Evidence limits

The 2021 lidar and public aerials clarify the roof layout. The West 7D inventory area exceeds the observed footprint. Canopy cover obscures the height and facing of the small shed by West 10A. Individual doors, finish, foliage and rear details are less certain. Phone testing uses browser emulation.

The portrait timing sample peaked at 16.7 ms for the median frame interval and 16.8 ms at the 95th percentile. The peak loaded texture count in the separate appearance sample rose from 52 to 53.
