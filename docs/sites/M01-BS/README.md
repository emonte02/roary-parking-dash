# M01 · Bike Shop

[FIU’s building inventory](https://facilities.fiu.edu/Planning/Documents/FIU_Buildings_GSF_and_Year_Occupied_Revised_1-8-2026.pdf#page=2) identifies BS as M01, occupied in 2010. The December 1, 2026 inventory still lists 1,320 square feet. [FIU’s 2012 update](https://trustees.fiu.edu/_assets/docs/2003-2013/2012/september-5-2012/agenda.academic.policy.student.affairs.committee.meeting.9.5.12.pdf#page=88) and [landscape inventory](https://facilities.fiu.edu/Planning/Documents/MasterPlans/MasterPlans2015-2035/InventoryAnalysis/Element_16.pdf#page=53) place the shop in the Recreation Trailer west of Panther Garage.

The [2015 Miami-Dade model](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0/90831) gives one 4 m surface. The [June 2018](https://noaa-nos-coastal-lidar-pds.s3.amazonaws.com/laz/geoid18/9271/index.html) and [April 2021](https://noaa-nos-coastal-lidar-pds.s3.amazonaws.com/laz/geoid18/10338/index.html) surveys span tiles 319038H and 319039E. They distinguish two shallow roof slopes, the raised east approach and the shorter rear stair. The 2018 returns are more complete across the ridge.

[Florida’s 2016](https://ca.dep.state.fl.us/image/rest/services/FDOT_Yearly_Aerials/Aerial_Imagery_2016/ImageServer) and [2021 aerials](https://ca.dep.state.fl.us/image/rest/services/FDOT_Yearly_Aerials/Aerial_Imagery_2021/ImageServer) show the west stair before the hedge obscures it in [county imagery](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) and [Esri imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer). The roof color follows the county image. A current close-up would help verify the siding, glazing, rail details and door finish. The small bicycle plate is original game lettering.

## Integration

- Use the single `BS` solid for collisions and map alignment. The old outline sits roughly 1.8 m west. Keep both doors closed and both landings outside the solid. No named stop or adjoining building edge.
- The shared exterior floors use `bikeShopFloor` from `plan.js`. The north end of the ramp meets grade at (499.05, 344.90). The short east steps meet grade at (500.96, 357.30). Both are 1.5 m wide. The west steps end on grass.
- Shared grounds own the walk around the two shelters, paving across the garage lane and any tree exclusions. The [shared checks](../../campus-edges.md) cover the walk near x 502.6 and the two crossings. The planting reserve clears the garage sightline near (510.86, 359.4). Walking on grass can conceal missing pavement in a route test.

Run `node --test test/site-M01-BS.test.js` to check the exterior, level changes, camera, PG3 access, lane clearance and distance detail.
