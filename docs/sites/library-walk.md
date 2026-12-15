# Green Library North Wellness Walk

The [FIU landscape inventory](https://facilities.fiu.edu/documents/planning/master-plans/masterplans2015-2035/Element_16.pdf#page=48) shows a tall center jet between two shorter sprays, disk lamps, a paved turn beside Owa Ehan, low concrete walls and a palm line in front of the library. Photos 16.28–29 and 16.35–36 show both approaches to the library arcade. Photos 16.59–61 show the lake from opposite corners. The [quad description on page 58](https://facilities.fiu.edu/documents/planning/master-plans/masterplans2015-2035/Element_16.pdf#page=58) distinguishes open lawns from the denser shade west of the pond.

The [county aerial](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) and [Navigate](https://navigate.fiu.edu/) supplied the north-up context. The game retains the traced shoreline with a short fillet at each bend. The map, render and pedestrian obstacles use that same curve. The northern crosswalk, two winding sidewalks and library paths supplement the older pavement where it stops short. The existing diagonal owns the GL–OE junction. The grove and the southern palm line leave the north entry clear.

The heights of the jets, species and positions of individual plants, benches, path edge profiles and grading are approximations. Water reflection uses the sky. The animation runs on the GPU and all three plumes share one draw. The spray is culled at distance.

## Checking the assembled game

Run `npm run test:north` in the combined checkout. This checks both directions along the lake, through the library, from DM and GC, along the utility courts and at the VH–GL, GL–OE and OE–CP boundaries. Each of those three joins has two additional shoulder tracks. Inspect the cost table and the private captures locally. The ends of the roof over the Chemistry link extend into the walls. The playable route stops on the exterior side of each threshold.

Also run `npm run site -- seams`, `npm run test:mall`, `npm test` and `npm run test:mobile`. The phone test uses touch emulation. A physical device remains necessary to measure sustained frame rate, thermal behavior and memory.
