"""University Apartments drive courts and Lot 14, in campus metres."""

import math

import shapely as sh
from shapely.geometry import Polygon, box
from south import drive, replace_row, reserved, rounded


def row(bays, n, x, z, angle, *, reverse=False):
    # Order bays along the curb. Point each one out toward the travel lane.
    heading = angle + math.pi if reverse else angle
    for i in range(n):
        d = i * 2.67
        bays.append([x + math.cos(angle) * d, z - math.sin(angle) * d, heading, 0])


def commons(roads, bays):
    # The parking aisle below the Loop bends southwest at Building A.
    # A planted wedge separates it from the roadway near the bike path.
    angle = 0.492
    c, s = math.cos(angle), math.sin(angle)

    def at(u, v):
        return 1559 + u * c + v * s, 376.8 - u * s + v * c

    lane = Polygon([at(-30, -3.48), at(5.35, -3.48), at(2.78, 8.92), at(-30, 8.92)])
    inlet = Polygon([at(-20, -8.94), at(-3, -8.94), at(-3, -2), at(-20, -2)])
    link = drive(6.9, [(1558.4, 358.2), (1562.95, 371.6), (1561.4, 375.4)])
    row(bays, 6, *at(-18.4, -6.06), angle)
    row(bays, 8, *at(-23.31, 6.05), angle, reverse=True)
    bays.append(reserved(*at(0.31, 6.05), math.pi + angle))
    # Preserve the existing Loop centerline through both mouths.
    return roads.union(sh.union_all([lane, inlet, link]))


def west(roads, bays):
    # Two lanes around the planted spine. Leave the hatching at K,
    # the opening to L and the drive past the short end islands clear.
    footprint = Polygon([
        (1496.54, 404.42), (1518, 397), (1525.7, 397.7),
        (1533.76, 406.1), (1534.52, 438.07), (1530.4, 438.3),
        (1530.65, 445.48), (1504.5, 446.14), (1504.42, 439.52),
        (1497.69, 439.72),
    ])
    spine = Polygon([
        (1509.2, 410.6), (1520.96, 406.9), (1521.15, 409.9),
        (1516.06, 411.16), (1516.57, 429.98), (1521.6, 429.91),
        (1521.6, 432.07), (1510.88, 432.38), (1510.86, 430.2),
        (1515.16, 430.02), (1514.76, 412.6), (1509.2, 413.57),
    ])
    # Remove legacy islands, including the fragments in the K hatch.
    join = drive(7.14, [(1515.72, 382.6), (1522.55, 397.76), (1526.8, 395), (1535.5, 389.5)])
    roads = roads.difference(box(1496, 405, 1536, 447))
    roads = roads.union(rounded(footprint, 1.1)).union(join).difference(rounded(spine, 0.48))
    a = -math.pi / 2 + 0.023
    bays.append([1499.75, 407.23, 1.59, 0])
    row(bays, 11, 1499.84, 409.91, a, reverse=True)
    row(bays, 6, 1511.98, 415.10, a)
    row(bays, 7, 1519.01, 412.31, a, reverse=True)
    row(bays, 6, 1530.9, 407.83, a)
    bays.append(reserved(1531.38, 428.29, -1.595))
    row(bays, 2, 1531.46, 431.75, a)
    row(bays, 4, 1506.65, 443.17, 0.027, reverse=True)
    row(bays, 4, 1519.18, 442.84, 0.027, reverse=True)
    row(bays, 4, 1507.78, 403.04, 0.382)
    return roads


def east(roads, bays):
    # Between B, C, D and E the southern island is one continuous swale.
    # The northern drive turns north to the Loop and east to East 1.
    outer = Polygon([
        (1630.39, 414.3), (1636.2, 414.2), (1636.2, 409.62),
        (1676.03, 408.18), (1682.8, 417), (1686.5, 420.91),
        (1707.43, 420.39), (1707.56, 431.6), (1695, 432.08),
        (1689.19, 430.35), (1689.46, 445.36), (1638.21, 447.69),
        (1638.21, 442.16), (1630.58, 442.34),
    ])
    # Central strip of nose-to-nose spaces. The double row ends short
    # of the large trees at the elbow. No car row inside those crowns.
    island = Polygon([
        (1643.12, 424.36), (1647.1, 424.24), (1647.18, 428.06),
        (1659.71, 427.58), (1659.53, 423.09), (1678.38, 422.19),
        (1681.47, 424.81), (1680.05, 431.23), (1675.74, 432.94),
        (1659.87, 433.81), (1659.69, 428.74), (1647.59, 429.2),
        (1647.64, 434.46), (1643.53, 434.65),
    ])
    roads = roads.difference(box(1628, 406, 1693.5, 449))
    throat = drive(6.46, [(1677.95, 401.67), (1678.36, 413.75), (1680.29, 418.49)])
    roads = roads.union(rounded(outer, 1.15)).union(throat).difference(rounded(island, 0.54))
    # Stop the drivable apron a half car short of East 1. The service
    # threshold extends the concrete to the doors without another bay.
    roads = roads.difference(box(1681.6, 391, 1693.5, 413))
    roads = roads.union(box(1678.18, 399.22, 1688.04, 404.62))
    # Accessible markings with an open striped strip at all four walks.
    bays.append(reserved(1641.35, 412.43))
    row(bays, 10, 1644.84, 412.30, 0.035)
    row(bays, 2, 1633.33, 416.38, -1.55, reverse=True)
    bays.append(reserved(1633.45, 423.04, math.pi/2))
    row(bays, 5, 1633.55, 429.12, -1.55, reverse=True)
    row(bays, 4, 1649.51, 425.13, 0.038, reverse=True)
    row(bays, 4, 1649.94, 431.87, 0.038)
    bays.append(reserved(1641.87, 444.67, math.pi))
    row(bays, 9, 1645.32, 444.55, 0.044, reverse=True)
    bays.append(reserved(1672.72, 443.22, math.pi))
    row(bays, 4, 1678.84, 443.04, 0.044, reverse=True)
    return roads


def south(roads, bays):
    # Continue the return lane behind E to the basketball court.
    end = Polygon([
        (1694.17, 431.56), (1712.53, 430.65), (1715.21, 500.74),
        (1655.04, 503.96), (1654.32, 484.27), (1694.39, 482.9),
    ])
    roads = roads.difference(box(1692, 431.74, 1715.2, 504))
    roads = roads.difference(box(1650, 481.5, 1695, 506))
    roads = roads.union(rounded(end, 1.2))
    row(bays, 17, 1697.27, 434.41, -1.532, reverse=True)
    row(bays, 19, 1709.61, 434.14, -1.532)
    row(bays, 14, 1656.47, 487.33, 0.038)
    row(bays, 18, 1656.91, 500.62, 0.052, reverse=True)
    return roads


def approaches(roads, stalls):
    bays = []
    for lot in (commons, west, east, south):
        roads = lot(roads, bays)
    for i, (x, z, angle, _, *rest) in enumerate(bays):
        bays[i] = [round(x, 2), round(z, 2), round(angle, 5), 0, *rest]
    replace_row(stalls, box(1490, 364, 1714, 510), bays)
    return roads


def walk_cuts():
    return sh.union_all([
        box(1494, 407.1, 1706, 486),
        box(1533.55, 393.95, 1691, 408.61),
        box(1564.7, 374.1, 1665.41, 394.7),
        box(1500, 484, 1690, 508),
    ])
