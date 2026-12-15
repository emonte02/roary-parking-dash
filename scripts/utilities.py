"""Service courts off SW 112th and SW 10th Terrace."""

import shapely as sh
from shapely.geometry import box

from south import drive


def approaches(roads):
    # Keep a body length between the bumper stops and the screen at
    # the head of the lane. The concrete outside this cut is walkable.
    roads = roads.difference(sh.union_all([
        box(1002, 366, 1023.2, 376.48),
        box(1002, 374, 1006.98, 399.08),
        box(1003, 398.25, 1009.37, 410.18),
    ]))
    # Enter from the east throat, under the pedestrian crossing.
    # The former striped row south of 31A is in the PG7 work area.
    court = drive(6.5, [(1669.66, 219.5), (1668.97, 229.04),
                        (1668.72, 250.42), (1667.27, 258.91),
                        (1663.9, 264.16), (1658.23, 266.72),
                        (1637.42, 266.83), (1631.15, 266.08)])
    return roads.union(court).union(box(1626.96, 262.55, 1635, 269.73))


def walk_cuts():
    # The old curved stair symbol south of SW 8th crossed the new
    # construction enclosure. Retain both sidewalks along the road.
    return sh.union_all([
        box(1260, 63.02, 1309.5, 99),
        box(1606, 222.22, 1659.04, 262.99),
        box(1650, 229, 1674, 233),
    ])
