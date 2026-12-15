"""Approaches to Innovation 1, Campus Support and the Duplicating Center."""

import math

import shapely as sh
from shapely.geometry import Polygon, box

import csc
from south import drive, rounded


def innovation(roads):
    # The loading lane comes from SW 8th Street's parallel service drive.
    # Close the gap between the two surveyed segments. Leave the final
    # bumper clearance and the concrete landings to the apron at the dock.
    lane = drive(6.1, [(1472, 83.5), (1478.4, 79.1), (1494.1, 75.5),
                       (1513.7, 75.2), (1564.6, 73.7)])
    apron = Polygon([(1553, 70.7), (1560.7, 69.4), (1561.2, 62.2),
                     (1582.23, 62.2), (1565.16, 84.3), (1562, 84.3),
                     (1559.8, 77.3), (1553, 76.9)])
    roads = roads.difference(box(1556, 60.8, 1585, 89.2))
    roads = roads.union(lane).union(rounded(apron, 0.94))

    # The gravel extension lies west of the promenade. It opens onto
    # Lot 1 through the north gap. Preserve the existing striped bays.
    throat = drive(8.6, [(1472.3, 114.7), (1493.4, 114.7),
                         (1501.2, 115.1), (1510.7, 117.2), (1521.6, 117.2)])
    roads = roads.union(throat)
    # The southern construction pad has no public car entry.
    closed = Polygon([(1580.1, 192.6), (1622, 145), (1687, 144),
                      (1687, 201.9), (1655, 200.9), (1622, 197.4),
                      (1582.8, 202.9)])
    return roads.difference(closed)


def gravel(roads):
    # Follow the parking boundary around the planted median without
    # tinting the asphalt drive into the loading area on the north.
    lot = Polygon([(1482.9, 119), (1503.3, 119), (1511.3, 113.8),
                   (1512.1, 89.7), (1502.2, 89.5), (1502.2, 83),
                   (1562, 83), (1604.7, 126.5), (1604.7, 183.4),
                   (1562.85, 185.4), (1538.12, 194.18), (1516.8, 210),
                   (1482.9, 210)])
    return roads.intersection(lot).simplify(0.12)


def duplicating(roads, stalls):
    # Smooth the turn from the tower to the north service lane.
    service = drive(6.75, [(921, 620.41), (934.51, 620.26),
                            (939.17, 618.4), (941.55, 614.1),
                            (942.8, 609.74), (946.2, 607.59), (979.8, 607.33)])
    dock = rounded(box(936.53, 618.32, 946.69, 631.83), 0.95)
    roads = roads.union(service).union(dock)
    # Four accessible spaces face the existing east row across Lot 15.
    # Two striped aisles line up with the pedestrian path along the palms.
    a = math.pi / 2 + 0.282
    s, c = math.sin(a), math.cos(a)
    def row(d, across=0):
        return (973.56 - d * c + across * s, 614.46 + d * s + across * c)
    for d in [0, 4.98, 8.51, 13.49]:
        x, z = row(d)
        stalls.append([round(x, 2), round(z, 2), round(a, 6), 0, 3.29, "accessible"])
    strip = Polygon([row(-1.86, -3.1), row(-1.86, 5.1),
                     row(15.42, 5.1), row(15.42, -3.1)])
    return roads.union(rounded(strip, 0.39))


# Tint both roofs on the minimap. At grade the actual posts, not the
# eaves, are the limits for pedestrians.
canopy = csc.world(sh.union_all([box(22.45, -116, 28.35, -61.5),
                                 box(18.75, -103.8, 22.45, -97.3)]))


def approaches(roads, stalls):
    clearance = canopy.buffer(2.29, quad_segs=3)
    # The three perpendicular stalls end before the first west post.
    # Keep their entire bay paved, including the corners at the return.
    bays = box(316.42, 678.26, 321.97, 686.08)
    roads = roads.difference(clearance.difference(bays))
    return duplicating(innovation(roads), stalls)


def walk_cuts():
    return sh.union_all([box(1561.6, 92, 1675.4, 191.7),
                         box(955, 633.2, 979.7, 659),
                         box(970.3, 610.9, 980.5, 642)])
