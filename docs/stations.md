# Panther, Red and Tech Station

## Approaches

At [Panther Garage](sites/PG3-PG3/README.md), the north sidewalk connects the practice field walk to the three east entrances. The east path turns toward the existing south walk and crosses the marked drive. The guided route toward the Ocean Bank Convocation Center clears the tree canopy and trunk at the turn.

The entrances on the east side of [Red Garage](sites/PG4-PG4/README.md) have separate arrows for the entrance, two-way portal and exit. A lower crown on the island keeps the north entrance lettering visible. The north wall remains closed. Walk south or west to reach the crossing to [Tech Station](sites/PG6-PG6/README.md).

At Tech Station the shopfront walk meets the southwest circle, central entrance and CASE bridge. The on-foot camera drops under the shop canopy and follows both returns. Cars use the existing garage portals. Direction signs and arrows guide drivers, while Free Drive still allows reverse travel.

## Geometry and checks

Keeping the working gates, ramps and parking controls in place puts the Panther frame roughly 2 m west and 6 m north of the survey. Tech Station is about 2.4 m west and 8.2 m north. The north–south span at Red is 82 m in the game and about 76 m in the survey. The individual site notes document these adjustments and the remaining finish and signage estimates.

The roof paint follows each deck plane independently. Of the 1,604 stripes, 207 at Panther, 158 at Red and 186 at Tech Station follow an incline. The unit tests cast rays against the roof meshes along both edges and the center of every stripe. The exposed deck paint sits 30–34 mm above the concrete.

Run `npm run test:stations` to check 74 directions and 43 paving contacts. The starting scene blocked two directions and missed 34 contacts. The combined scene clears all of them. The wider comparison covered 1,621 camera views, 1,465 ray checks and 2,550 route directions across 108 sites. All 43 starting ray misses cleared. The largest increases were 8.33% in draw calls and 4.78% in triangles. In the separate shadow-enabled approach views the increases peaked at 6.7% and 4.5%.

The closed SW 8th Street bridge also has short-range visibility checks inside its solid supports. All 14 comparison frames matched with those checks on and off. The two earlier over-budget views now fall within 10% of their original triangle counts. Phone checks use browser emulation.
