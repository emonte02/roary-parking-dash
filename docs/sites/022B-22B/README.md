# 022B · Campus Support Storage

[FIU’s December 2026 inventory](https://facilities.fiu.edu/documents/planning/FIU_Buildings_GSF_and_Year_Occupied_Revised_12-1-2026.pdf#page=1) lists 22B at 642 square feet and gives 1999 as the occupancy year. The [December campus map](https://facilities.fiu.edu/documents/planning/campus-maps/MMC_12-08-26.pdf) places it north of the shops’ east end, between the fleet aisle and SW 115th Avenue. Building 22A is the much longer canopy farther west.

The game uses a 6.40 × 9.32 m envelope. [Miami-Dade’s 2015 building survey](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0) gives object 46911 a single broad surface 5.62 m above grade. Use the parking stripes to locate the walls. The roof shifts with the camera angle in different aerials.

[Esri’s 2017 imagery](https://www.arcgis.com/home/item.html?id=65380822d9024a578d57f49c804d8e82) shows the wide south closure. [The 2019 image](https://www.arcgis.com/home/item.html?id=d2ef91bb520848cb8cf1f86dfb0eda39) shows paired east bays. The older dark roof has turned pale in the [2025 image](https://www.arcgis.com/home/item.html?id=83b1b21c156f4c62a6dc0d90b088879c) and [county aerial](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer). The shutter height, seams, trim, small ochre marks interpreted as west guards, and exact slab edge are estimates. No verified eye-level photo resolves them.

## Approach and integration

- Walk out of Lot 26’s east court via its driveway, around the end of the shops hedge and north to the service apron. All six recessed bays are closed. There is no separate arrival pin.
- The attached concrete base meets the existing yard cut. At the west pair, that join is near (368.51, 726.46) and (368.59, 729.98) in game metres. Keep the loading aisle through (366.20, 728.27) clear. Shared paving, planting, parked vans and stripes belong to the complex.
- The map draws the walking outline over the older 6.90 × 9.60 m roof rectangle. On the next generator run the integrator can align that backing rectangle to CSC local bounds 67.78 to 74.18 east and −66.82 to −57.50 south, retaining the larger paved cut.
- Check the shared avenue curb allowance. The drive mask spans about 8.5 m here. Roughly 7.4 to 7.8 m of light paving is visible between verges in the unobstructed aerial sections to the north.
- Rerun [the site tests](../../../test/site-022B-22B.test.js) after parking or road changes. They cover both turning paths, vehicle width, the parking exit, the closed thresholds and camera clearance.
