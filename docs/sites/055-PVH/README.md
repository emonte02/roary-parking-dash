# 055 · Parkview Hall

[FIU Housing](https://housing.fiu.edu/choose-your-room/honors-college-parkview-hall/) identifies Parkview East and West as the two six-story Honors College residence halls. Use [FIU Navigate](https://navigate.fiu.edu/) pin 1185213 for the location south of the recreation center. The later Tamiami Hall project is separate.

## Exterior references

- [HKS](https://www.hksinc.com/what-we-do/projects/florida-international-university-parkview-housing-recreation-center/) describes the third-floor link and the projecting great room. The [Moss project gallery](https://moss.com/projects/fiu-parkview-hall-parking-garage/) shows the [stadium approach](https://moss.com/wp-content/uploads/2023/08/sfl-fin-2012004-05-1920x1280.jpg), [forked supports](https://moss.com/wp-content/uploads/2023/08/sfl-fin-2012004-01-1024x683.jpg) and [garage and court](https://moss.com/wp-content/uploads/2023/08/sfl-fin-2012004-04-1920x1279.jpg). The image paths are dated August 2023. Photography dates are uncertain.
- The [2015 Miami-Dade building survey](https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/MiamiBuildingFeatures/FeatureServer/0) distinguishes the broad roof and raised blocks (49435) from the lower parking structure (49327). County and Esri aerial views help locate the curves, walks and planting. Ground contacts take precedence where tall roofs appear displaced.
- [FIU parking information](https://housing.fiu.edu/resident-resources/amenities/parking-transportation/) locates the garage between Panther and Parkview. Only ground parking is playable. The raised northeast deck, less visible window divisions, signs, plant spacing and exact portal dimensions are approximations. No dated Street View of the reverse approach was available for verification.

## Game connections

All distances are in metres east, up and south. The site builds the wings, projecting room, entry paving, beds, stair enclosures, piers and garage perimeter at grade. The ground map uses enclosed solids. Physical meshes supply the narrow obstacles along the covered routes. The facade atlas is generated locally from original artwork.

- The street entrances face one another at (779.8, 823) and (803.42, 824) in X/Z. Cross the covered west walk at Z 833.1, the east walk at Z 831.5 and the south colonnade at X 821 or 852. The northern passage meets the street near Z 777.
- The shared bridge centers on Z 833.1, with exposed trusses from X 780.2 to 801.9, width 8.4, deck Y 7.7 and roof Y 14.3. Its western bearing extends into the wall to X 778.8.
- The north vehicle portal spans X 840.4–850.2 at Z 738.2. Its soffit is at Y 3.05. The guide posts sit at X 841 and 849.6. Pedestrians enter from the south at X 824.8 or 846.6, from the east at Z 819.3 and from the northwest at Z 743.35.
- Batch `parkviewDeck(root)` separately from `parkviewHall(root, plant)`. Use the same deck visibility group for the cutaway and the covered cars. The roof tops are Y 6.96 and Y 8.45 in the northeast section (X ≥ 836, Z ≤ 758). The shared scene owns the drive, parking mask, vehicles, paint, bridge, outer paths and court.
