"""Lot 23, Greek housing service access and the CCLC visitor lane."""

import math

import shapely as sh
from shapely.geometry import Polygon, box
from south import drive, replace_row, rounded


def approaches(roads, stalls):
    # Lot 23 faces lengthwise down the narrow drive. Both bays are at its
    # blind end, with the walk to the house and ramp behind the bumpers.
    a = math.radians(38.5)
    c, s = math.cos(a), math.sin(a)

    def local(u, v):
        return 1563.45 + c * u - s * v, 880.25 + s * u + c * v

    def plot(corners):
        return Polygon([local(*p) for p in corners])

    limit = plot([(1, 2), (33, 2), (33, 18.6), (1, 18.6)])
    roads = roads.difference(limit)
    pad = plot([(6.9, 8.69), (11.85, 8.69), (12.1, 6.3),
                (22.85, 6.3), (24.9, 8.5), (46, 8.5),
                (46, 15.63), (6.9, 15.63)])
    rows = []
    for v in [9.99, 12.74]:
        x, z = local(9.78, v)
        rows.append([round(x, 2), round(z, 2), round(math.pi / 2 - a, 5), 0])
    replace_row(stalls, limit, rows)
    roads = roads.union(rounded(pad, 0.5))

    # Pull the old wide turnaround away from the south facade. The real
    # service spur sits between the loading gate and the east lawn.
    roads = roads.difference(Polygon([
        (1588, 859), (1624, 859), (1624, 868), (1615, 874), (1588, 875)
    ]))
    spur = Polygon([
        (1611.05, 860.98), (1619.52, 860.98), (1619.54, 867.63),
        (1617.16, 867.76), (1617.35, 870.34), (1622.46, 874.4),
        (1611.11, 882.65), (1610.54, 873.4), (1610.48, 866.2),
    ])
    roads = roads.union(rounded(spur, 0.95))

    # Preserve the north-south lane by the parking islands. The visitor
    # turnout merges back into this lane before the zebra to the east lot.
    roads = roads.difference(box(368, 502, 380.99, 556))
    turnout = drive(6.66, [(384.77, 499.7), (383.32, 504.48),
                           (377.04, 513.85), (377.31, 542.96),
                           (378.82, 546.84), (384.45, 551.17)])
    spine = drive(6.55, [(386.11, 500.15), (384.1, 514.35),
                         (384.52, 546.75), (384.62, 556.65)])
    return roads.union(turnout).union(spine)


def walk_cuts():
    return sh.union_all([
        Polygon([(1532.8, 867), (1555.8, 844.1), (1563, 826.1),
                 (1620, 826.1), (1620, 868), (1591, 907.55),
                 (1561, 902), (1531, 878)]),
        box(309, 499.5, 380.98, 555.6),
    ])
