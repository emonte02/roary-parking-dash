# North Field Support Building · 34A

[FIU's January 2026 inventory](https://facilities.fiu.edu/Planning/Documents/FIU_Buildings_GSF_and_Year_Occupied_Revised_1-8-2026.pdf#page=1) identifies NFSB as 34A, occupied in 2025. The earlier [campus master plan](https://facilities.fiu.edu/Planning/Documents/MasterPlans/MasterPlans2015-2035/GoalsAndObjectives/Section_10.pdf#page=16) calls it North Field Rec Support Building. The 2018 FSB has its own model under 034.

The [July 2025 CAMCON completion film](https://www.linkedin.com/posts/camcon-group_fiu-constructionupdate-recreationbuilding-activity-7346593540740702209-JObb) shows Panther Garage south of the site, the natural pitch to the north and the turf field to the east. The overhead at 9 seconds resolves the staggered roofs. The east stair, ramp, service windows and folded metal shades are visible at 11–20 and 31–43 seconds. The [August photo set](https://www.linkedin.com/posts/camcon-group_fiu-constructionupdate-recreationbuilding-activity-7363005707027156992-ghAy) confirms the south approach. The older county image shows lawn. The 2015 height survey predates construction. Roof heights, planting, grades and small fittings are estimates.

## Assembly

Keep the three ground solids separate. The roof bridges the north–south passage and the east exit. An open lane beside the turnstile and a gap at each pitch fence provide continuous play. Actual access hours and gate positions are uncertain.

| Shared walk   | Center in metres (east, south) | Width |
| ------------- | ------------------------------ | ----- |
| Trail to PG3  | 558.7, 269                     | 3.6 m |
| Natural pitch | 558.4, 238.5                   | 3.6 m |
| Turf gate     | 570, 250.5                     | 3 m   |

The site draws the apron and supplies `northPaths` for the shared pavement and map. The field assembly owns the connectors, fences, lights, planting exclusions and removal of the old diagonal path. Keep the west pitch light clear of the turf gate. The short west loading pad ends in lawn.

Use `northFieldEye(x, z)` for the walking camera's eye-level fallback under cover. For a map tap there, start the floor query at half of `stair.rise * stair.count` so both the upper landing and the field pad are reachable within one step. The ordinary walking index handles all treads and the ramp. The nearest named parking arrival is PG3.
