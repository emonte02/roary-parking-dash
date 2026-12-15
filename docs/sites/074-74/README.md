# 74 · SW 8th Street pedestrian bridge

The December 2026 scene shows the FIU–Sweetwater replacement under construction. The span crosses SW 8th Street and the canal west of SW 109th Avenue. From campus, the stairs curve out to the southeast and the lift stands to the west. Across the canal the stairs return west and the lift stands east. The north end supplies context beyond the play boundary.

[FDOT project 447046-1](https://www.fdotmiamidade.com/project/201/447046-1-52-01) and the [December 2 local report](https://www.miamitodaynews.com/2026/12/02/awaited-fiu-pedestrian-bridge-due-for-april-use/) put completion in spring 2027. Both stairs remain fenced. There is no public route across the deck or map destination.

## Exterior evidence

- The [county imagery service](https://imageserverintra.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery/MapServer) returned different construction stages. Footings, road edges and nearby garage entrances anchor the site. The installed span confirms the crossing direction. The 2015 building survey predates this work.
- [FIU’s November 2025 update](https://trustees.fiu.edu/_assets/docs/2025/november-20-2025/eegenda_ff_11.20.25_webversion.pdf#page=509) records the October girder placement. [Capitol Steel’s construction photographs](https://www.capitolsteelstructures.com/building-through-the-night-progress-at-fiu-pedestrian-bridge/) and [March 2026 street photographs](https://www.wlrn.org/south-florida/2026-03-26/fiu-pedestrian-bridge-collapse-8-year-anniversary) show the exposed framing, paired inclined cores, tower concrete and deck edges.
- [FIU’s September 2026 update](https://trustees.fiu.edu/_assets/docs/2026/september-17-2026/eagenda_finance-and-facilities_9.17.26-compressed.pdf#page=485) describes continuing work on the stairs, towers, pylon and canopy. Final canopy covering, stays and lift finishes could not be verified. Exposed heights, tread spacing and temporary screening are estimates. The [FDOT presentation](https://www.fdotmiamidade.com/system/pdfgallery/447046-1_SW_8_Street_at_109_Avenue_Pedestrian_Bridge_Presentation.pdf) establishes design intent only.

## Game integration

Call `streetBridge(root, plant, exteriorFaces, exterior)` before campus batching. The model owns the supports, stairs, lift shafts, attached aprons and screens. Shared terrain supplies the canal, banks, street, sidewalks, crossings and planting. Keep both sidewalks clear outside the screens. The campus stair meets grade near `[1298.4, 88.4]` inside the fence.

The game deck sits at 8 m with 5.65 m to the lowest girder over traffic. Pass the normal driving eye height through `bridgeDriveHeight(x, z, yaw, distance, height)` after zoom and camera blending. It limits the elevated eye to 4.5 m while the car or camera passes under the span. The street stays at grade. Only the supports, shaft and low stair occupy campus ground rings. The walking index reads the actual screen boxes even when the renderer switches to the distant silhouette.
