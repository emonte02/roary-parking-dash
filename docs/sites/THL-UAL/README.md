# THL · University Apartments L

[FIU Facilities, January 2026](https://facilities.fiu.edu/Planning/Documents/FIU_Buildings_GSF_and_Year_Occupied_Revised_1-8-2026.pdf#page=2) identifies THL as UAL, occupied in 1985. L is southwest of K. The court opens north toward the parking aisle, with the lake to the south. [FIU Housing](https://housing.fiu.edu/choose-your-room/university-apartments/) describes two floors and laundry on the first floor.

The [county aerial](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) shows a long eastern shoulder, a shorter west frontage set back from the lot, a low square projection and branches off the court walk. [Miami-Dade's 2015 survey](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0), record 294600, gives 5.64 m above grade for the main roof. The lower roof, parapet and upper landing heights are estimates.

[Inventory photo 15.15](https://facilities.fiu.edu/documents/planning/master-plans/masterplans2015-2035/Element_15.pdf#page=17) shows the unequal parking elevations of a similar block in an earlier color scheme. The game uses the sandy walls, ivory panels, paired white frames, high lights and exterior utility boxes in the [current Housing photograph](https://housing.fiu.edu/choose-your-room/university-apartments/ua.jpg). The [Navigate photograph](https://assets.concept3d.com/assets/2317/UAA_69dd84f1d540b.png) shows the lettering style on A. None of these photos establishes L's exact door finishes, guard design, letter placement or planting. The stairs are slightly wider in the game for phone steering. All doors are closed thresholds.

## Shared connections

- The 1.45 m walk starts at (1516.65, 447.75) on the shared lot apron. The named walk faces the south stair. Both service doors and four lower landings can be reached at grade. The model supplies the paving inside the court.
- Shared grounds own the parking rows, release, east–west walk and exclusion of random trees and props. Remove the old isolated walk patch within L. There is no connection across the lake edge.
- Include `apartmentLFloor` from `plan.js` in the shared walking map's exterior floor checks. It distinguishes the elevated doors from the sheltered ground path. Keep the ground index active below the landing.
- Retest the westbound release at (1515.65, 435.12), parking near (1512.29, 428.45), the south row at (1514.66, 442.95) and the apron after combining sites.
