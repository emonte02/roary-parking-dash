# GH1 · Greek Housing 1

The [December 2026 FIU map](https://facilities.fiu.edu/documents/planning/campus-maps/MMC_12-08-26.pdf)
places GH1 on the north side of the pair, facing SW 16th Street. The
[SigEp alumni photos](https://fiusigepalumni.com/facility/) identify the diagonal
house to the south as Jelke. The walks and entry axis follow ground features in
[Miami-Dade imagery](https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer)
and [Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer).
Object 308062 in the [2015 county survey](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0)
supports the 11.64 m peak, 10.36 m upper roof, 8.23 m lower well and 4.57 m bow.

[FIU’s 2006 photograph of the Phi Gamma Delta house](https://www.flickr.com/photos/fiu/2183170406/)
shows the open three-arch porch, raised entrance, steps, ramp, tile, lanterns and palms.
The [FIU Greek Life archive](https://storymaps.arcgis.com/stories/bbccc1692bb04b4abdeaf53be54559f4)
provides a second view of the bowed glazing. Current lettering, paint, rail profiles,
some side openings and individual plant positions remain uncertain. The game omits
the historical chapter letters. All doors are closed exterior thresholds.

## Game connections

- The north spur meets the 2 m crossing approach at `[1590.43, 834.16]`. The east
  return widens to 3.4 m at `[1613.38, 861.01]` beside the drop-off. The shared
  assembly owns the crossing, roadway, parking, car release and planting beyond.
- Use `GH1` for the ground footprint and `view` for the named walking arrival.
  The normal box index handles piers, treads, curb and arch headers. Connect
  `greekHouseFloor` for the continuous ramp slope and `greekHouseEye` for the
  close camera under the arcade.
- Repeat the parking release, crossing, west lot walk, both side returns and ramp
  tests after assembly. Keep the shared wall occluder inside the enclosed body so
  it leaves the porch, gables and ramp visible.
