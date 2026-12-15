# MMC building exteriors

The supplied MMC_12-08-26 campus drawing anchors building locations, orientation and horizontal dimensions. The north-up game map uses metres east and south from the northwest corner. The long wall at CSC measures about 61 m on both the campus drawing and the separate first-floor plan. That check establishes a useful scale for exterior modeling. It does not establish the ground-floor wall position under every roof.

## Tracing the plan

* Use the building and subleased outlines, then check the inked perimeter against the fill and aerial. Building numbers leave gaps in the fill. At the College of Business the label for building 30 cuts through one of the two L-shaped wings.
* Keep courtyards open. Split the Labor Center, SIPA and SIPA II, and keep the studio wings and two smaller volumes separate at Paul Cejas. The palm court and the red and yellow buildings use references from [Bernard Tschumi Architects](https://www.tschumi.com/projects/12/) and the [Society of Architectural Historians](https://sah-archipedia.org/buildings/FL-01-086-0042).
* Record the exterior sections in [mmc-exteriors.json](../scripts/mmc-exteriors.json). Each record holds the plan identifier, game code and polygon rings in metres. The first ring is the perimeter. Later rings describe open courts. Repeated identifiers represent separate sections. The 104 sections cover 88 plan identifiers.
* [roads.py](../scripts/roads.py) combines the trace with [CSC and CSCS](csc.md) and remaining context from Navigate. The result in [buildings.json](../data/buildings.json) supplies the roof outlines and the default 3D walls. The game trims roof edges that conflict with existing pavement, lanes or garages. The Ambulatory Care Center edge beside PG5 and the W07A annex need particular review. PG5 keeps its previously aligned garage boundary.
* [passages.js](../src/passages.js) stores the seven open walks and five raised links independently of the walls. The elevated camera hides a bridge when it obstructs the car. Roof and bridge heights are estimates.

## The four buildings around the pedestrian mall

The supplied first-floor plans refine the exterior walls at ground level. [core-plans.js](../src/core-plans.js) stores the simplified outlines used by the 3D models and the street map. Lighter green under the roofs shows covered space, including arcades. Columns, steps and landscaping are separate 3D details. The game keeps cars on the existing driving surface.

* **Green Library** has an east–west passage between the main building and the auditorium. The traced walls are about 18.5 m apart. Two rows of columns flank the narrower path. The lake entrance has three high window bays. [FIU’s landscape inventory](https://facilities.fiu.edu/Planning/Documents/MasterPlans/MasterPlans2015-2035/InventoryAnalysis/Element_16.pdf#page=26) shows the palm-lined east approach.
* **Graham Center** has a circular glazed end on the northwest side by the library mall and a separate bookstore corner on the southeast. [FIU’s visitor directions](https://miamieuc.fiu.edu/events/general/2024/mfjmce-conference-decentering-and-reimagining-european-foreign-policies/fiu-directions-map-and-parking-to-gc-243.pdf#page=3) show the lettering and clock above the south entrance. The game preserves the service drive between the wings.
* **Primera Casa** has north on the left of its sheet. Rotating the drawing clockwise aligns the north stair towers, inset entrance and southern service court. The bronze panels are a stylized interpretation of [the north entrance relief documented by FIU](https://news.fiu.edu/2020/fius-first-public-sculpture-gets-makeover).
* **Deuxième Maison** has two classroom wings, chamfered side walls, projecting slabs and lower lecture halls. The central court sits beneath a glazed span. The plan fixes the column grid. The vertical profile uses the [FIU architectural inventory](https://facilities.fiu.edu/documents/planning/master-plans/masterplans2015-2035/Element_15.pdf) and Navigate photos.

## Science and health buildings

The [ground outlines](../src/science-plans.js) come from the seven additional first-floor plans. Each sheet is registered to the campus drawing using the long walls, stair projections and court edges. The map and pedestrian collision use the same ground outlines. The 3D exterior adds the upper levels, stairs, window bays and columns. Except at CASE, the shapes above the first floor are inferred from the master plan, [FIU Navigate](https://navigate.fiu.edu/), the county aerial and the [FIU architectural inventory](https://facilities.fiu.edu/documents/planning/master-plans/masterplans2015-2035/Element_15.pdf).

* **[CASE](case.md)** uses all four floor plans. A narrow upper block spans the court between the low laboratory wings. Walk under the painted bridge or climb the lake stair for a view from the second floor.
* **Stocker Astroscience Center** also has north to the left. Its round south lobby is approximately 7.1 m across. A slotted dome sits above the lobby, with sun shades on the main east and west walls.
* **AHC1** has a recessed walk on the north, paired openings on the south and an angled eastern wing. An enclosed bridge joins it to AHC2.
* **AHC2** is labeled Academic Health Center 2 on the sheet named ACH2. It shares AHC3’s southeast orientation. The first-floor extension on its northeast side conflicts with the end of the driveway shown in the older surface data. [The road generator](../scripts/roads.py) follows the wall and allows one metre for a sidewalk. No marked bays or traffic lanes were removed.
* **AHC3** has a curved auditorium wall and two distinct ground-floor wings. People can pass between them under the upper floors.
* **AHC4** has a square shade screen at the west end, glazed labs at the east and a covered north–south walk between them. The sprint from Market Station ends at the plaza. Taking an early space in Red Garage leads past the CASE approach to the same destination.
* **AHC5** has a colonnade and vertical fins toward the road. The curved southern wing, projecting glazed room and raised east bar enclose a garden open at ground level.

In Free Drive, selecting one of these eleven buildings by name shows a short view of the plaza. Steering or using a pedal skips it. Tapping pavement directly still takes you straight to the vehicle. [Geometry tests](../test/core.test.js) check the openings and camera clearances against the meshes.

The first-floor drawings do not establish heights, facade finishes, exact window patterns or planting. The [street-level survey](street-view.md) records reference coverage and gaps. Some trees, furniture, stairs, screens and art are visual estimates. No interior layouts or source PDFs are distributed.

The campus trace changes building geometry. Lot 26 retains its dedicated parking and landscape work. The other lots still use the campus parking survey. The full source PDFs are unnecessary for running the game or rebuilding the published geometry.
