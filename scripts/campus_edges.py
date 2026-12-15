"""Open-air yard and the west parking strip by the Empowerment Center."""

import shapely as sh
from shapely.geometry import box


def approaches(roads):
    # The concrete continues under the yard displays. The active aisle
    # enters from the west and turns north between the parked craft.
    yard = [
        box(251.8, 574.5, 264.5, 581),
        box(255.4, 585, 263, 590.5),
        box(252.5, 609, 255.5, 616),
        box(257, 605, 264.5, 614),
    ]
    # Keep the switchback, both stairs and their aprons off the car grid.
    return roads.difference(sh.union_all([*yard, box(1485, 181.05, 1495.12, 204.54)]))


def walk_cuts():
    # Replace the two digitized pads with the measured pair and reconnect
    # the common walk, retaining its original bends north and south.
    return box(496.9, 325.2, 511, 362.85)
