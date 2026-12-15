# Primera Casa · 001-PC

The Charles E. Perry Building faces the pedestrian mall to the north and a small service loop to the south. The grade entrance is behind the north columns. The west steps lead to the second-floor gallery, with another approach from the side of the lower landing. Both east–west passages stay open below the upper floors.

## Public references

* [FIU Facilities, FM-180351 (2021)](https://facilities.fiu.edu/Planning/Documents/FM180351HMGPPCWindRetrofit/FM_180351_PC_Wind_Retrofit_AE_Legal_Ad_4_12_2021_WVM_SMG_AP_RWG_4_12_2021.pdf) identifies five occupied levels, four stairs and the southeast elevator addition. The game uses the stated 17 ft first interval, 14 ft subsequent intervals and 83 ft main parapet. The reported elevation of the highest occupied floor appears to use a different datum. Roof equipment and stair caps are approximate.
* [FIU architectural inventory, photographs 15.2 and 15.9](https://facilities.fiu.edu/documents/planning/master-plans/masterplans2015-2035/Element_15.pdf) shows the deep coffered entrance and the five south screen bays. The early south photograph predates the elevator addition.
* [FIU Navigate](https://navigate.fiu.edu/?id=2317#!m/1185484) uses [FIU’s 2013 view](https://www.flickr.com/photos/fiu/10948591014/). Compare [the 2008 dusk view](https://www.flickr.com/photos/fiu/3048174901/) for the glass corner and the neighboring narrow vertical opening. The game uses folded panels and dark reveals to suggest the cast surface.
* [FIU’s restoration story (2020)](https://news.fiu.edu/2020/fius-first-public-sculpture-gets-makeover) gives the width of Albert Vrana’s Las Cuatro Razas. [WLRN’s 2022 dedication coverage](https://www.wlrn.org/education/2022-09-20/fiu-celebrates-50-years-of-classes) and [FIU’s 2023 reverse view](https://www.flickr.com/photos/fiu/52665163831/) show the stair return, rails, pair of lights, plaque and shaded edge. Both sculptures are original game interpretations.
* [Miami-Dade imagery](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) informs the paved plaza, sculpture location, planting pockets and posts across the service apron. Exact plant species, concealed door details and changes since the photographs remain uncertain. Neither Street View request yielded a usable new panorama.

## Shared approaches

* The north garden meets the forecourt at z = 614. Keep x = 1186 clear to the mall. The site supplies the planters.
* CW1 belongs to DM. The 4.12 m pavement has 2.79 m between opposing pier bases and 1.99 m for the center of a player with 0.4 m shoulder clearance. Check the elbows after shared pier changes. Check the arcade from Gold at the recessed elevator corner too.
* The 9.48 m GC join uses the campus sidewalk with the crossing in `court-site.js`. The PC model adds no connector strip or driving surface.
* In the shared walking map, use `pcFloor(x, z, previous, radius)` from the site plan before indexing ordinary ground. A number selects the floor, null blocks travel and undefined continues the standard checks. Use `walkView` for the named pedestrian landing. The default `view` looks from the service loop so the drive reveal clears the rear wall.
* Exercise both flights at x = 1173, the side turn at z = 632, and the grade passage at z = 646 beneath the gallery. The covered south crossing follows z = 681. Check the swept service turn and both driveway cameras on the combined scene.
