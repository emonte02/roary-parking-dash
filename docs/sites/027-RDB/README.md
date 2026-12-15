# Rafael Díaz-Balart Hall

[FIU Navigate](https://navigate.fiu.edu/?id=2317#!m/1185503) places the College of Law between the pond and the Avenue of the Professions. The named stop shows the east portico. The car returns to the north service lane and the on-foot arrival faces the three door groups from the avenue.

## Exterior evidence

- [Robert A.M. Stern Architects](https://www.ramsa.com/expertise/project/diaz-balart-hall) dates the building to 2006. Its photographs and [Miami in Focus](https://miamiinfocus.com/projects/fiu-law.html) show the high east portico, setback above the terrace, north canopy and the two projecting window bays.
- The [Navigate exterior](https://assets.concept3d.com/assets/2317/Concept-3D-Photos_CollgeOfLaw_1920x1080_6a5a8a3364d80.jpg) shows four medallions absent from the earlier elevation. The game uses simplified reliefs. [FIU Law’s courtyard photograph](https://law.fiu.edu/_assets/images/fiu-law-campus-facilities5.jpg) shows the basin, bronze-colored uprights and mature palms.
- The [FIU landscape inventory](https://facilities.fiu.edu/Planning/Documents/MasterPlans/MasterPlans2015-2035/InventoryAnalysis/Element_16.pdf#page=60) and [county imagery](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) distinguish the gridded north lawn, contrasting beds in the fountain court and the lakeside palm row.
- [Miami-Dade’s 2015 building survey](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0) puts the low roofs at 10.09–10.10 m, east and north roofs at 14.73–14.80 m and the tower at 24.29 m above grade for object 48893.

## Integration

- Continue the 4.2 m main walk east from (827, 506.4) across the sidewalk. Keep the approach clear to the player landing at (840, 506.4). Connect north at (795.45, 469), west at the pond walk at z 509.5 and south at (795.2, 585).
- Suppress generic verge planting and props in the RDB grounds, including the two courts and beneath the canopy. RDB supplies the pond-side palm row. The shared layer owns the lake, parking and garage connections, outer walks, arcade and avenue palms. Recheck the Labor Center walk at x 828.8, the south exit and both return cameras if shared parking changes.
- The game joins exterior doorways with short public passages at grade. The south door is a stopping point. No separate stair hook is needed. Lake arch curvature, service doors, underside details and individual palm heights are estimates. Current unobstructed west and rear photographs would help verify those features.
- Run `node --test test/site-027-RDB.test.js` after integration. It checks roofs, columns, arcade openings, the walk around the basin, vehicle clearance, parking and camera travel.
