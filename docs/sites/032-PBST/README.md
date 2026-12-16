# Pitbull Stadium · 032 PBST

The bowl follows the east–west football markings. The [2026 turf installation photos](https://www.landtekgroup.com/2026/07/01/landtek-delivers-rapid-turf-upgrade-at-fius-pitbull-stadium-showcasing-durability-performance-and-design-flexibility/) show the SW and NE tunnels, exposed corner ramps, the west clock opposite the high east video display, and a lower white wing on the west. The [FIU Navigate photo](https://assets.concept3d.com/assets/2317/Pitbull_Stadium_Sign_1_69deb0e630d82.png) supplies the east-facing sign through the existing campus photo loader. The bowl, graphics, benches and railings are game geometry and canvas artwork.

The [Athletics map](https://s3.us-east-2.amazonaws.com/sidearm.nextgen.sites/fiu.sidearmsports.com/documents/2025/9/4/Pitbull_Stadium_Map__1___1_.pdf) identifies Landon and the public gates. [FIU's September 2026 guide](https://fiusports.com/news/2026/9/8/fiu-athletics-announces-whatss-new-gameday-information-for-2026-football-season.aspx) and [student instructions](https://fiusports.com/sports/2026/9/24/student-tickets-and-game-day.aspx) locate the box office, gates 6 and 6A, Calle Ocho Corner, the Everglades area and anniversary displays. The football paint interprets the [2026 event graphic](https://fiusports.com/images/2026/9/8/image__18_.png) and [fall photography](https://news.fiu.edu/2026/double-win-pig-roast-and-fiu-football). Paint and sponsor displays vary by event. The [older NE approach](https://www.stadiumjourney.com/stadiums/fiu-stadium-florida-international-golden-panthers) helps locate bracing, railings, screens and flags.

[Miami-Dade record 48765](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0) is from 2015. Its sparse height samples predate the current signage. The light arrays, gate trim, graphics, rail pitch and roof equipment are approximate. Upper seating and ramp flights are scenic. The playable route stays at grade.

## Field graphics

The 50-yard line bisects the supplied [Panther head](../../../public/sites/032-PBST/panther.png), facing the south stands. The turf canvas preserves the artwork's proportions in field metres. Both navy end zones use the shared white and gold FIU mark in “¡DALE FIU!”.

## Integration

The gate table in [plan.js](../../../src/sites/032-PBST/plan.js) gives the local center and outward angle of each opening. Convert each center with `stadiumPoint(x, z)`. Leave the central five metres clear. The stadium provides interior paving and threshold pads. Shared assembly owns all outer walks, lot paint, traffic, crossings, planting, water and the scenic stop. Keep the eastbound named release near (770, 912) and the walk to gate 8 clear.

| Public approach | Join in game metres |
| --- | --- |
| North crossing to gates 9 and 8 | (759, 918) to (754, 923) or (786, 922.5) |
| Promenade to gates 6A and 6 | (863, 946) to (847.5, 948.5) or (854.6, 955.4) |
| NW ticket walk and Landon | (665, 964.5), (674.7, 964.8) and west lobby at (663, 979) |
| East walk | (867, 995) and (868, 1040) |
| South lot to club | (770, 1105) via (787, 1104) to (789, 1093.4) or west to (756, 1094) |
| SW and SE | Continue outside ramp screens to (725, 1090.5) and (821, 1089) |

Remove the legacy water strip beneath the west stands and avoid planting in front of the lettering, along the angled gate connections or on the field. Repeat the south parking walk and gate sweeps on the combined campus. The 2026 season notice describes a temporary closure east of the stadium.
