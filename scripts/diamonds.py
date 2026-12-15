"""Exterior approach corrections for the FIU baseball and softball grounds."""

import shapely as sh
from shapely.geometry import box


def approaches(roads, stalls):
    # The service lane turns off SW 17th and ends at the south gate.
    # The extra seventeen metres formerly led the car into the bullpen.
    # Keep a paved threshold under the gate, with vehicle centres set
    # back from the inner fence and a walk across the remaining apron.
    roads = roads.difference(box(485, 820, 505, 848.8))
    # North of the baseball cage the gravel ends at the soccer walk.
    # Keep the whole return open, without a dead end in the palm grove.
    roads = roads.difference(box(398.4, 705.8, 411.3, 718))
    # The first stall just inside the Lot 10 bend shares the straight
    # bank with the rest of this row. Append to preserve occupancy.
    if not any(431.2 < x < 433.9 and 455.4 < z < 460.9 for x, z, *_ in stalls):
        stalls.append([432.62, 458.24, 0, 0])
    return roads.union(box(431.22, 455.57, 435.43, 461.66))


def walk_cuts():
    return sh.union_all([
        # The west curb, two crossings and stadium wings. The north
        # touchline path between the stadium and soccer stays intact.
        box(393.7, 710.4, 547, 741),
        box(394.4, 741, 547, 780),
        box(395, 780, 547, 818),
        box(395.7, 818, 547, 857.5),
        # Clear the outdated grandstand and midfield path under the
        # softball complex. Keep the wide path to the tennis entrance.
        box(252, 351, 374.6, 435.25),
        box(230, 411, 273, 435.25),
        box(275, 334, 352, 351),
        box(439, 342, 482, 409),
    ])
