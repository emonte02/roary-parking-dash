# Athletics and recreation approaches

Run `npm run test:fields` for the assembled exterior. It includes the gate approaches, car routes in both directions, access from parking and headroom checks on the rendered game. The site tests also check car clearances, map taps and both sides of the north field ramp. Run the mobile suite after changing any named arrival.

## What anchors the layout

- [Pitbull Stadium](sites/032-PBST/README.md) has distinct north and south gate groups, a west ticket walk by the fieldhouse and an east route from the parking row. The former water polygon in the west stand conflicted with the concourse. The game models ordinary campus access. FIU announced a [temporary SW 17th Street closure for the 2026 season](https://fiusports.com/news/2026/9/8/fiu-athletics-announces-whatss-new-gameday-information-for-2026-football-season.aspx). The upper stadium ramps are scenery.
- [FIU Soccer Stadium](sites/018-18/README.md) uses the west grandstand and the north and west entrances visible in the [FIU drone view](https://fiusports.com/images/2022/4/19/DRONE_VIEWS_vs_WAKE_FOREST_11212021_0114.jpg) and [match photos](https://fiusports.com/images/2026/10/7/DSC01433.jpg). The little [storage building](sites/018B-18B/README.md) is on the southwest lawn. Its identification after the change in roof position between the 2023 and 2024 aerials is an inference. Both ends have an open grass approach.
- The [2024 PayCargo opening](https://fiusports.com/news/2024/4/23/fiu-athletics-officially-opens-paycargo-tennis-center.aspx) and [contractor overhead](https://www.californiasportssurfaces.com/wp-content/uploads/2024/05/Plexipave-Florida-International-University_Project-Showcase.pdf#page=2) locate the blue competition bank west of the [clubhouse](sites/040-TGC/README.md). The six northern courts have green surrounds. The eastbound drop faces along the parking aisle with an open bay immediately in range.
- [Field Support](sites/034-FSB/README.md) joins the west field through three gaps. FIU Recreation's [sideline](https://www.flickr.com/photos/161004494@N06/53736556222/) and [bench](https://www.flickr.com/photos/161004494@N06/53706466374/) photos inform the windscreen and furniture. Keep the gate and approach clear all the way to the WRC path.
- [North Field Support](sites/034A-34A/README.md) has a covered passage on the trail from PG3. The recreation field light sits south of the east opening. The gate positions, roof heights and planting remain estimates. A map tap inside the covered area tests the actual tread heights from the middle of the rise. The camera switches to eye level inside the shelter.

## Rendering and shared geometry

The painted turf, tennis nets, school court paint and windscreens use locally drawn textures. Repeating slats and roof seams use the same panel batch as the north building's trim. The mixed panels carry their pattern with them during frustum culling. Keep the dimensions of posts and gate openings in agreement with the walking index.

For the opaque architectural box material the color pass submits one face per local axis and turns the face toward the camera in the vertex shader. Shadow passes, contacts and independent ray tests retain the complete box. The renderer restores all visibility and instance data before the next camera or survey. Use `node --test test/render-bounds.test.js` for this contract.
