# PG6 Tech Station

The south arcade faces CASE. The north elevation faces SW 8th Street. Broad glazed stair towers flank the shops, while the narrower pair at the north corners frame the garage. The two arches follow the west ramp and the combined east ramp and outlet.

## Public references and limits

- [FIU Facilities, BT-868](https://facilities.fiu.edu/projects/bt868) identifies the project and shows the 2015 construction sequence. The February 24 aerial gives an oblique view of the roof, cores and color breaks. [Miller Legg](https://www.millerlegg.com/pf/fiu-parking-garage-6/) and [PGAL](https://www.pgal.com/portfolio/florida-international-university-parking-garage-6-tech-station/) show the street elevations and lower floors.
- [Miami-Dade imagery](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer) and Esri World Imagery establish orientation and approaches. [NOAA's April 9, 2021 lidar tile](https://noaa-nos-coastal-lidar-pds.s3.amazonaws.com/laz/geoid18/10338/20210409_319039B.copc.laz) supports the relative deck, ramp, canopy and stair roof heights. The 2015 county survey lacks usable PG6 roof returns.
- [FIU's 2026 driving directions](https://academy.cis.fiu.edu/wp-content/uploads/sites/17/2026/08/FIU_PG6_Driving_and_Parking_Directions.pdf-1.pdf) provide a later access check. Current tenant divisions, lettering and planting could not be confirmed along the full arcade. The game uses simple glazed bays and a station sign.

## Shared assembly

The existing access bounds and parking rows fix the game frame. Fitting the public survey to that frame shifts it roughly 2.4 m west and 8.2 m north. Preserve the five portals, the playable 4.2 m deck, the through lane at z 108 and the exit at z 147.5. The upper deck and its opposed inclines are scenic. Pass the model's `roofProfile` to `roofStripes` to keep paint on those inclines. Keep the old generic PG6 facade out of this assembly.

Use `walkCamera(x, z)` from the site plan alongside the other covered walking areas. The apron ends at z 196 with a continuous walk at z 194.85 between x 1048 and 1161. The shared paths meet the southwest corner, the lobby at x 1102 and the bridge approach at x 1157. Shared code owns the bridge, paths beyond the paving, planting and cutaway. Retest the connections and PG4 approach with the neighboring changes in place.
