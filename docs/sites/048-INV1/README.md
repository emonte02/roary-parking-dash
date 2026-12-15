# 048 · Innovation 1

The model covers the completed first phase at SW 8th Street and SW 107th Avenue. FIU's [Engineering Building Phase 1 project](https://facilities.fiu.edu/projects/bt919) identifies BT-919. The college [announced Innovation 1 in 2025](https://cec.fiu.edu/news-events/news/2025/from-the-deans-desk-bringing-our-vision-to-life.html). [FIU News, October 2026](https://news.fiu.edu/2026/fiu-in-the-future-new-buildings-under-construction-to-support-growth-and-innovation) distinguishes this six-story building from later expansion.

The [glazing contractor's court view](https://www.physec.com/wp-content/uploads/2026/04/1-1-1200x803.jpg.webp) shows the angled doors and projecting low wing. The [approach photograph](https://www.physec.com/wp-content/uploads/2026/04/1-4-1200x803.jpg.webp) shows a level path between rows of staked trees. [FIU's campus photograph](https://assets.concept3d.com/assets/2317/INV_3_69f26a59bd63c.png) shows the opposite face, berm and staggered supports. The glass uses seven original stripe patterns based on the [March 2026 description of the frit](https://www.archpaper.com/2026/03/perkinswill-frit-fiu-innovation-building/). The exact panel sequence, heights, equipment housings and loading hardware are estimates.

## Assembly

- Bring the 5 m promenade from the circle to `[1631.9, 133.9]` with 0.8 m overlap under the attached apron. The walk continues through the open court to grass. The double doors face into that passage.
- Meet the northwest apron at `[1589.8, 63.5]`. Register `innovationFloor` in the shared exterior floor list for the short service stair. The campus collision index picks up the five supporting walls, dock and railings as box instances.
- Use the shared Lot 1 arrival at `[1534.8, 179, Math.PI]` and keep the vehicle lane clear of the projecting service landings. The building owns the apron, overhead slabs, grade-level walls and glass. The integration layer owns the access lane, lot, paths, berm and planting. Check both ends after any road or planting update.
