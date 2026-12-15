# West studios and the growing plots

The [FIU campus map](https://facilities.fiu.edu/documents/planning/campus-maps/MMC_12-08-26.pdf) and [buildings inventory](https://facilities.fiu.edu/Planning/Documents/FIU_Buildings_GSF_and_Year_Occupied_Revised_1-8-2026.pdf#page=2) distinguish five West 1 sites, the painting studio and the 15C shade house. The [sculpture hall](sites/W01-W01/README.md), [low workshop](sites/W01A-W01A/README.md), [open canopy](sites/W01B-W01B/README.md), [ceramics studio](sites/W01C-W01C/README.md), [glasshouse](sites/W01D-W01D/README.md) and [painting studio](sites/W09-W09/README.md) have separate reconstructions.

## Visiting on foot and by car

* Enter the sculpture loop along the north side. The narrow return bends around the glasshouse, clear of all six door hoods. Approaching on foot from parking to the south, follow the verge east to the end of the fence and return along the service walk. A direct shortcut would cross the fence.
* From Lot 7 use the diagonal to the ceramics entrance or the long north sidewalk toward the workshops. The open canopy has four unobstructed crossings. The gates behind ceramics and the yard fence stop walkers.
* From the row south of the painting studio, take either west landing or the walk along the east fence. The small north pad stands alone.
* From the stadium, follow the dark trail to the opening between the shade house and the growing beds. The gate leads to closed screen doors. The nursery, 24 raised beds and spiral have their own contacts. The smaller pale greenhouse farther north is a separate structure. At distance the garden retains the roof, screens, plots and pot rows in one draw.

## Evidence limits

Public overhead views and elevation samples constrain roof positions and slopes better than finishes. The low workshop door side and screen, paint, fittings, planting species and the gate arrangement remain approximate. The game uses a level campus grade. The studio loop and planting are fitted to the playable entrances. Tests use emulated touch screens and local browser timing. They do not establish frame times on a phone.

## Combined checks

Run `npm run test:crafts` for the 80 directions and 39 surface checks. The original campus blocked 28 of these directions and missed four surface connections. The assembled game clears them all. The comparison uses the same approach around the new south fence in both versions. The earlier straight walk was separately checked and is blocked in both directions by the fence.

Across 115 sites the matched run covered 1,712 views, 1,561 ray measurements and 2,694 route directions. It cleared 75 previous measurement misses and 18 blocked directions. Peak increases were 6.90% in draw calls and 5.15% in triangles. Across 41 extra views with game shadows, increases peaked at 5.3% and 8.7%. The browser timing sample had a 16.7 ms median frame interval and 16.8 ms 95th percentile.
