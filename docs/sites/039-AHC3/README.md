# Academic Health Center 3

AHC3 runs northwest to southeast between the AHC5 crescent and the AHC2 lawn. The covered route passes between two ground-level solids. The gallery meets the existing AHC4 span above the separate ground route. Upper-level movement is outside this site's walking model.

## Public references

- [FIU Navigate](https://navigate.fiu.edu/?id=2317#!m/1185496) and the [FIU calendar](https://calendar.fiu.edu/ahc3) identify AHC3. The [college history](https://cnhs.fiu.edu/_assets/docs/resources/dnap/dna-administrative-manual.pdf#page=10) associates the building with the College of Nursing and Health Sciences and its 2009 completion.
- The [FIU Nursing exterior collection](https://www.flickr.com/photos/fiunursingandhealth/tags/fiunursingbuilding/) shows the [lawn arcade](https://www.flickr.com/photos/fiunursingandhealth/6060689815/), [tile slope](https://www.flickr.com/photos/fiunursingandhealth/6060704363/), [lecture frontage](https://www.flickr.com/photos/fiunursingandhealth/6061266620/) and [ribbon windows](https://www.flickr.com/photos/fiunursingandhealth/6060681797/). These early photographs include the former drive.
- [Skanska](https://www.skanska.com/us/en/construction/buildings/higher-education/fiu-college-of-nursing-and-health-sciences) shows the palm approach and corner glazing. [FIU's architectural inventory, figure 15.59](https://facilities.fiu.edu/documents/planning/master-plans/masterplans2015-2035/Element_15.pdf#page=42) provides the reverse check. The [county aerial](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) and [campus map](https://campusmaps.fiu.edu/) take precedence for the present pedestrian court alongside AHC5.

Roof equipment, exact heights, the service elevation, colors in shade and current planting are approximations. The aerial and Navigate image have no confirmed exposure date. Street View did not yield a dated panorama.

## Assembly checks

- Keep the shared bridge seated at the open landing. Check the diagonal from AHC4 beneath it, both AHC5 plaza walks and the southwest diagonal through `[1419.1, 346.5]` toward AHC2. These approaches join existing shared walks.
- Follow the eastern parking walk through the shared crossing at `[1480.55, 324.2]` to the sheltered route. Check pavement on both curbs separately from walking clearance.
- At the south limit the exterior walk spans x = 1461.5–1466.3 at z = 346.5. The shared service apron must connect it to the recessed entrance between `[1457.36, 348.13]` and `[1451.92, 353.57]`. This site supplies the floor inside the recess.

Run `node --test test/site-039-AHC3.test.js` for doorway, canopy, wall, route, parking, turn and camera checks. Repeat the shared checks in the combined scene.
