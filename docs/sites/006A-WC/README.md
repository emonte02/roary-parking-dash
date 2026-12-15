# 006A · Wertheim Conservatory

The WC stop faces southeast across the palm court. The glasshouse is east of CASE, across the service lane from AHC4 and north of OE. CP is farther southeast. Walk under the dark porch between the glasshouse and auditorium to reach the east sidewalk. The doors are closed exterior thresholds.

## Public references

- [FIU Biology](https://case.fiu.edu/biology/research/wertheim-conservatory/) describes the rebuilding, dedication and tour closure. [FIU's 2001 photo record](https://www.flickr.com/photos/fiu/2491762789) identifies the Herbert and Nicole Wertheim Conservatory Complex next to the former Engineering and Computer Sciences building.
- [FIU Navigate](https://navigate.fiu.edu/?id=2317#!m/1185483) and its [plaza photograph](https://assets.concept3d.com/assets/2317/WC_69de64a948fd1.jpg) show the two banks of projecting vents, pale framing, stepped gable, teal ribbon, lettering, square palm beds and light pavement. [FIU's architectural inventory, photograph 15.21](https://facilities.fiu.edu/documents/planning/master-plans/masterplans2015-2035/Element_15.pdf#page=21) shows a greener, earlier approach and a turquoise canopy. The paved court and darker fascia follow Navigate.
- [Miami-Dade aerial imagery](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) supports three widening northern roof sections, a pale folded auditorium roof, flat link, smaller south range, planted enclosure and bent eastern walk. The service lists both 2024 and 2025. [FIU's 2019 repair notice](https://facilities.fiu.edu/Documents/20191129%20PA%204337-06226%20PN%2041060%20PN.pdf) identifies the south greenhouse separately.

The roof heights, vent angles, service elevations, south end equipment and individual plantings are approximations. No dated street panorama was verified. Opaque reflective panes approximate the glazing at phone resolution.

## Assembly

Keep one WC call for both campus footprints. Remove the former conservatory in `src/skyline.js` and reserve `[1220, 225, 62, 85]` in the shared verge and grounds masks. Otherwise the south roof is duplicated and trees cover entrances. The site uses the existing road, crossing and stall data.

The west paving meets the existing CASE walk at x 1220 across z 249.95–259.5. The PG4 approach meets the east sidewalk near (1273, 226.7). The 1.6 m sidewalk ends facing south at (1243.2, 310), with the trees set back for the OE approach. The onward link to existing shared paving near (1243, 319) needs integration outside the WC boundary. The new local paving also needs to be reflected in the shared path map. There is no direct WC–CP joint across the roadway.

Run `node --test test/site-006A-WC.test.js` for the ridges, openings, planting clearance, named arrival, parking exit, shared sprint and vehicle sweep.
