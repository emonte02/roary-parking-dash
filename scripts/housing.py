"""Public lane and curb alignments at Lakeview, Parkview and Tamiami."""

import math

import shapely as sh
from shapely.geometry import Point, Polygon, box
from south import drive, reserved, rounded


def lakeview(roads, stalls):
    # North. The aisle tapers out at the east walk. Two wide bays and a
    # common striped aisle face the diagonal curb, opposite the short row.
    court = Polygon(
        [
            (1138.25, 757),
            (1169.4, 758),
            (1167.4, 772),
            (1166.88, 785.85),
            (1157.91, 785.81),
            (1154.64, 782.24),
            (1144.1, 771.55),
        ]
    )
    roads = roads.difference(box(1139, 765.25, 1169.4, 790)).union(rounded(court, 1.4))
    # The concrete nose starts below the eastbound edge line.
    median = drive(1.65, [(1164.6, 765.84), (1169.65, 766.08)])
    roads = roads.difference(median.union(Point(1164.6, 765.84).buffer(0.825)))
    for i in range(5):
        stalls.append([1164.12 - i * 0.107, 773.04 + 2.67 * i, -math.pi / 2 + 0.04, 0])
    for s in (-1, 1):
        stalls.append(
            reserved(1149.21 + 1.882 * s, 772.93 + 1.882 * s, 3 * math.pi / 4)
        )

    # South. A palm island separates the two ends of the one-way return.
    # The four skew spaces face the uphill approach, ahead of the crossing.
    center = Point(1142.86, 849.61)
    west = [
        (1148.63, 874.75),
        (1146.04, 869.13),
        (1141.46, 861.16),
        (1137.54, 855.33),
        (1135.24, 851.87),
        (1134.7, 849.44),
    ]
    east = [
        (1151.4, 848.93),
        (1151.68, 852.9),
        (1153.18, 856.6),
        (1156.95, 863.27),
        (1159.32, 868.63),
        (1159.63, 871.86),
    ]
    return_lane = [
        (1109.34, 891.62),
        (1116.91, 891.85),
        (1124.85, 890.69),
        (1133.79, 888.2),
        (1141.92, 884.47),
        (1149.86, 879.26),
        (1159.64, 871.29),
    ]
    pad = Polygon(
        [(1132.48, 854.34), (1153.42, 850.06), (1163.4, 870.24), (1146.26, 878.23)]
    )
    south = sh.union_all(
        [
            center.buffer(11.82, quad_segs=16),
            pad,
            drive(6.85, west),
            drive(6.7, east),
            drive(7.7, return_lane),
            drive(
                6.81,
                [(1143, 883.8), (1146.8, 880.29), (1147.15, 875.4), (1145.26, 869.46)],
            ),
            drive(7.85, [(1125.61, 853.72), (1135.52, 850.85)]),
        ]
    )
    south = rounded(south, 1).difference(center.buffer(4.43, quad_segs=14))
    roads = roads.difference(box(1113.2, 831.7, 1168, 901)).union(south)
    for i in range(4):
        stalls.append([1146.53 + 1.42 * i, 855.42 + 2.57 * i, -1.485, 0])
    for offset in (-1, 1):
        stalls.append(
            [1128.4 + 0.481 * offset, 853.04 + 1.525 * offset, math.pi / 2 + 0.305, 0]
        )
    # Narrow the outside of the Everglades turn at the south doors.
    return roads.difference(
        Polygon(
            [
                (1077, 862),
                (1106, 862),
                (1106, 872.2),
                (1101.65, 870.45),
                (1098.9, 869.18),
                (1095.8, 867.08),
                (1092.1, 866.31),
                (1088.1, 866.76),
                (1084.7, 867.74),
                (1080.2, 869.09),
                (1077, 869.9),
            ]
        )
    )


def parkview(roads, stalls):
    # A two-way court leads from the crosswalk to the one opening in the
    # north garage wall. The lane to the west ends at the service apron.
    entry = drive(9.72, [(845.3, 720.14), (845.3, 749.65)])
    deck = rounded(
        Polygon(
            [
                (818.63, 743.11),
                (824.24, 743.11),
                (824.24, 739.32),
                (853.58, 739.32),
                (853.58, 820.25),
                (847.08, 820.25),
                (847.08, 827.35),
                (818.63, 827.35),
            ]
        ),
        0.7,
    )
    # Keep the end turns and the drive between the bays clear. The top
    # deck, with a sloping central divider, has its own exterior paint.
    for x, side in [(821.44, 1), (832.91, -1), (839.07, 1), (850.75, -1)]:
        for i in range(26):
            z = 747.69 + i * 2.69
            if 754 < z < 761 and 832 < x < 840:
                continue
            stalls.append([x, z, side * math.pi / 2, 0])
    return roads.union(entry).union(deck)


def tamiami(roads, stalls):
    # The two short rows off the lake road share an aisle. A second
    # outlet curves onto the bend at the edge of the campus.
    lot = sh.union_all(
        [
            box(1096.15, 954.05, 1123.24, 960.55),
            box(1096.15, 966.3, 1128.58, 972.35),
            drive(
                7.38,
                [
                    (1086.4, 963.03),
                    (1128.6, 963.03),
                    (1135.23, 963.16),
                    (1137.39, 964.51),
                    (1139.85, 970.58),
                    (1142.1, 974.1),
                ],
            ),
        ]
    )
    for s in (-1, 1):
        a = 0 if s < 0 else math.pi
        z = 957.05 if s < 0 else 969.39
        stalls.append(reserved(1097.84, z, a))
        for i in range(8 if s < 0 else 10):
            stalls.append([1102.91 + 2.67 * i, z, a, 0])
    # Short parallel pull-in on SW 17th. Leave the two tapers empty.
    for i in range(3):
        stalls.append([1007.2 + 13.05 * i, 977.65 - 0.26 * i, -1.55, 0])
    return roads.union(rounded(lot, 0.78))


def approaches(roads, stalls):
    first = len(stalls)
    roads = lakeview(roads, stalls)
    roads = parkview(roads, stalls)
    roads = tamiami(roads, stalls)
    for i in range(first, len(stalls)):
        x, z, a, level, *rest = stalls[i]
        stalls[i] = [round(x, 2), round(z, 2), round(a, 5), level, *rest]
    return roads


def walk_cuts():
    return sh.union_all(
        [
            box(1042.65, 761.4, 1168.42, 889.1),
            box(738, 730, 868, 870),
            box(1090, 953.1, 1147, 973.2),
        ]
    )
