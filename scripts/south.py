"""Drop-offs and curb returns at the south end of MMC, in ground metres."""

import math
import shapely as sh
from shapely.geometry import LineString, Point, Polygon, box


def drive(width, points):
    return LineString(points).buffer(width / 2, quad_segs=6, cap_style="flat")


def rounded(shape, radius):
    return shape.buffer(-radius, quad_segs=5).buffer(radius, quad_segs=5)


def replace_row(stalls, limits, row):
    # Preserve the occupancy sequence in every other lot, including Lot 9.
    old = [
        i for i, (x, z, _, floor, *_) in enumerate(stalls)
        if not floor and sh.contains_xy(limits, x, z)
    ]
    if len(old) > len(row):
        raise ValueError(f"Recheck parking at {limits.bounds}: {len(old)} existing bays")
    remaining = row.copy()
    for i in old:
        x, z = stalls[i][:2]
        bay = min(remaining, key=lambda b: math.hypot(b[0] - x, b[1] - z))
        stalls[i] = bay
        remaining.remove(bay)
    stalls.extend(remaining)


def reserved(x, z, angle=0):
    return [x, z, angle, 0, 3.58, "accessible"]


def studio(stalls):
    # The north row has two wider blue bays sharing one access aisle.
    # Its stripe runs directly into the crosswalk to the studio.
    row = [reserved(431.08, 926.9), reserved(436.32, 926.9)]
    row.extend([x, 926.9, 0, 0] for x in [439.48, 442.22, 444.96, 447.7, 450.44, 453.18])
    # One additional blue bay fronts the diagonal path from the south.
    row += [reserved(441.12, 969.04, math.pi), [446, 969.04, 0, 0]]
    row.extend([x, 969.04, 0, 0] for x in [448.7, 451.4, 454.1])
    replace_row(stalls, sh.union_all([box(426, 924, 454, 930), box(438, 966, 455, 972)]), row)

    north = rounded(Polygon([
        (418, 917.3), (425, 916), (454.7, 915), (458.1, 918.24),
        (458.1, 922.4), (455, 924.6), (455, 929.75), (426, 929.75),
        (426, 925), (420, 925),
    ]), 1.1)
    # This is a pedestrian apron, not an aisle under the porch. Keep
    # the service bend by the neighboring studio and the row to its south.
    curb = drive(4.91, [(412, 959.41), (425.6, 959.41), (429, 959.98),
                        (431.76, 961.35), (434.12, 963.8), (435.56, 966.7),
                        (435.95, 970.3), (435.95, 977)])
    lot = rounded(box(437.64, 966.15, 456.45, 975), 0.75)
    cut = sh.union_all([box(413, 918, 456.16, 957.4), box(413, 957.4, 455, 972.7)])
    return cut, sh.union_all([north, curb, lot])


def presidential_house():
    # The narrow west drive and the palm avenue are independent. The
    # front terrace reaches the approach at the north edge of the court.
    west = Polygon([
        (1571, 662.5), (1578.1, 664.05), (1587, 664.8), (1590, 663.65),
        (1607.9, 663.65), (1607.9, 675.8), (1589.85, 675.8),
        (1589.85, 668.65), (1582.6, 668.7), (1571, 676.1),
    ])
    court = Polygon([
        (1594.4, 692.65), (1634.63, 692.65), (1634.63, 756.15),
        (1626.5, 756.15), (1625.46, 757.66), (1625.46, 765),
        (1618.92, 765), (1618.92, 757.66), (1617.5, 756.15),
        (1611.6, 756.15), (1611.6, 719.74), (1594.4, 719.74),
    ])
    island = rounded(box(1617.7, 707.6, 1628.56, 749.56), 5.32)
    cut = sh.union_all([box(1577.4, 658.1, 1611, 677), box(1590, 677, 1638, 758)])
    return cut, sh.union_all([west, rounded(court, 1.12).difference(island)])


def hurricane_center(stalls):
    # The round south end and its landscaped island are separate from
    # the east staff lot. The hatch between the blue bays is not a stall.
    row = [[x, 831.47, 0, 0] for x in (190.43, 193.1, 195.77)]
    row += [reserved(198.98, 831.47), reserved(204.22, 831.47)]
    row += [[round(213.66 + 2.74*i, 2), 831.3, 0, 0] for i in range(6)]
    row += [[round(191.47 + 2.74*i, 2), 843.19, 0, 0] for i in range(15)]
    replace_row(stalls, box(186, 828, 232, 848), row)
    circle = Point(176.54, 837.7)
    aisle = sh.union_all([
        circle.buffer(12.98, quad_segs=14),
        box(184, 833.33, 242, 840.94),
        box(189.01, 828.48, 206.04, 845.99),
        box(212.04, 828.36, 230.31, 845.99),
        box(190.01, 840, 231.3, 846.06),
    ]).difference(circle.buffer(2.86, quad_segs=9))
    return box(160, 822, 236, 854), aisle


def wertheim(stalls):
    # The drop-off follows the inside of the bend in SW 17th Street.
    # A single narrow branch serves the west wing and ends at the trees.
    loop = drive(8.08, [
        (1254, 916.8), (1258.3, 930), (1260, 935.2), (1262.3, 938.85),
        (1265.4, 940.18), (1269.5, 940), (1280.3, 937.65), (1293.94, 936.74),
        (1305, 936.8), (1315, 937.55), (1319.4, 937), (1322.95, 934.64),
        (1325.4, 930.1), (1330.5, 914.8),
    ])
    service = drive(4.12, [
        (1265.5, 940), (1252, 946.3), (1243.2, 953.5), (1239.8, 957.95),
        (1238.45, 962.5), (1238.8, 973), (1239.8, 990.36),
        (1241.1, 1022), (1242.23, 1045.4), (1243.7, 1049.2),
    ])
    loading = drive(4.05, [(1239.64, 990.3), (1246.6, 990.18), (1254.12, 989.89)])
    # East access reaches the theatre service door and runs into the
    # existing north-south aisle, leaving the treed strip intact.
    east = drive(7.9, [
        (1320, 935.7), (1329, 940.86), (1339.4, 948.6),
        (1345.43, 953.79), (1350.5, 954.54), (1368, 954.17),
    ])
    dock = drive(5.76, [(1349.5, 954.5), (1349.9, 964.9), (1349.9, 973.5)])
    # The two stalls facing the path are separate from the long row.
    # A pair of diagonal bays lies at the verge, below the crossing.
    replace_row(stalls, box(1358, 942, 1366, 955), [
        [1362.11, 947.55, 1.57, 0], [1362.11, 950.29, 1.57, 0],
        reserved(1328.92, 948.67, 2.502), reserved(1333.13, 951.8, 2.502),
    ])
    east_pad = Polygon([(1325.56, 949.99), (1331.21, 942.26), (1338.78, 947.93), (1333.32, 955.76)])
    curb = Polygon([
        (1249, 920.78), (1264, 915), (1282, 912), (1304, 912), (1327, 915.7),
        (1334, 918.25), (1334, 932), (1358.9, 945), (1359, 984),
        (1333, 984), (1333, 960), (1287, 959), (1242, 971), (1233, 965),
        (1233, 949), (1254, 939),
    ])
    return sh.union_all([curb, box(1232.8, 964, 1269, 1060.7)]), sh.union_all([
        loop, service, loading, east, dock, east_pad, box(1359, 945.96, 1368, 952.46),
        drive(8.2, [(1368.8, 932), (1368.8, 956.4)]),
    ])


def approaches(roads, stalls, network):
    for cut, surface in [studio(stalls), presidential_house(), hurricane_center(stalls), wertheim(stalls)]:
        # Preserve the whole signed road through every curb cut.
        roads = roads.difference(cut.difference(network)).union(surface)
    return roads
