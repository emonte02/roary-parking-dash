# Wellness and Recreation Center · 033

[FIU Navigate](https://navigate.fiu.edu/?id=2317#!m/1188655) identifies WRC south of Law, west of Student Health and beside the outdoor courts. The game approaches from the bend southwest of the building. The north and south entries have short walkable recesses with closed backs.

## Public evidence

- [FIU's 2008 photograph](https://www.flickr.com/photos/fiu/2243752069) and [Borrelli + Partners](https://assets.ctfassets.net/7obzj0odnsj4/6Q9PBGDpCmgOyhLbug67hl/39e38f92e4dd6a2e6fdb1a265e3569f7/FIU_Rec_Center.pdf) show the elevated west ribbon, five panes at the end, round supports and red sign blade.
- [Miami-Dade's 2015 survey](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0) gives object 52654 roof heights of 9.10 and 10.20 m. The smaller north projection is 6.73 m. The survey predates the expanded footprint visible in [county imagery](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) and [Esri World Imagery](https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer).
- [The 2018 Tilt-Up award](https://tilt-up.org/projects/profile/?id=5722) dates the opening to December 2017. It describes the raised track over the curved gallery and lists a tallest panel of 14.48 m. That dimension constrains the scale of the addition. Its individual roof levels and inclined supports remain estimates.
- [Moss](https://moss.com/projects/fiu-wellness-recreation-center/), [LJB](https://www.ljbinc.com/project/florida-international-university-wellness-recreation-center/) and [FIU Campus Recreation](https://dasa.fiu.edu/all-departments/wellness-recreation-centers/_assets/mmcbuilding.jpg) show the three screened letters, darker setback, glazed lobby, canopy and planted approach. Current north lettering, court window heights, loading doors and exact planting need clearer reverse views.

## Shared connections in game metres

- Meet the north walk at (734, 595), the western curve at (711, 655) and (744, 695), and the plaza at (765, 697). Leave the walking landing near (739.9, 702.2) clear to the screens.
- The courts layer supplies the east and south walks from (827, 675) around to (778, 675), plus the palm rows and court paint. Keep the service walk at x 807.2 open to Law and the east drive.
- The upper link ends at x 786. The inset loading door faces east. Threshold paving meets the service apron at x 786.52 and z 644.68. The shared release is (833, 642) heading west. Keep the middle of the three bays open at (837.12, 636.56).
- Integration removes the obsolete skyline rotunda and generic planting within the grounds. No elevated walking surface is required. Run `node --test test/site-033-WRC.test.js` on the assembled tree to verify both entrances, gallery, camera, release and parking.
