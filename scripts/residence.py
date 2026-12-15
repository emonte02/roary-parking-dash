"""Shared parking and public approaches to the first housing quad."""

import math

import shapely as sh
from shapely.geometry import Point, Polygon, box

from south import drive, replace_row, reserved, rounded


def north_lots(roads, stalls):
    # Lot 12x. The aisle stays straight and ends in a short hammerhead.
    # Two breaks in the west bank line up with the courts and grove.
    east = [[895.02, 704.56 + i * 2.67, -math.pi / 2, 0] for i in range(12)]
    east.extend([895.02, 744.08 + i * 2.67, -math.pi / 2, 0] for i in range(3))
    west = [[882.98, start + i * 2.67, math.pi / 2, 0]
            for start, n in [(708.7, 3), (722.52, 5)] for i in range(n)]
    replace_row(stalls, box(880, 703, 899, 753), east + west)
    panther = sh.union_all([
        box(885.49, 702, 892.51, 749),
        box(891, 703.13, 897.82, 735.44),
        box(880.18, 707.25, 887, 715.48),
        box(880.18, 721.08, 887, 734.74),
        box(881.75, 742.59, 897.83, 750.89),
    ])
    roads = roads.difference(box(879, 703.02, 900, 754)).union(rounded(panther, 0.7))

    # Lot 13. Face the two inner ranks away from their shared median.
    # End the south row on each side of the walk under University Towers.
    end = [[913.71, 698.35 + 2.67 * i, math.pi / 2, 0] for i in range(6)]
    replace_row(stalls, box(910, 696, 916, 714), end)
    north = [[928.95 + i * 2.67, 697.75, 0, 0] for i in range(18)]
    inner = [[929.03 + i * 2.67, 709.26, math.pi, 0] for i in range(16)]
    inner.extend([931.49 + i * 2.67, 717.39, 0, 0] for i in range(16))
    south = [[919.57 + i * 2.67, 730.13, math.pi, 0] for i in range(8)]
    # Diagonal hatching is to the west of each accessible space.
    south.extend(reserved(x, 730.02, math.pi) for x in [944.28, 949.6, 954.92])
    south.extend([963.6 + 2.67 * i, 730.02, math.pi, 0] for i in range(5))
    replace_row(stalls, box(918, 694, 979, 734), north + inner + south)
    # Preserve the curved access to the Loop, with a planted end on the
    # central island. The old outlines ran across the median in four places.
    roads = roads.difference(box(927, 694, 979, 701.4))
    roads = roads.difference(box(925, 705, 974, 721.5))
    roads = roads.difference(box(918.98, 726, 983, 735))
    tower = sh.union_all([
        box(927.45, 694.96, 975.91, 702),
        box(921, 700.49, 979, 706.52),
        box(927.57, 706, 970.58, 712.06),
        box(930, 714.59, 973.01, 721.97),
        box(916, 720.05, 980, 727.31),
        box(918.07, 725.97, 956.96, 732.93),
        box(962.15, 725.97, 975.74, 732.93),
        drive(6.14, [(976, 703.4), (977.2, 707.6), (977.3, 719.6), (977.8, 724.1)]),
    ])
    return roads.union(rounded(tower, 0.58))


def everglades(roads, stalls):
    # The pavement beside the north stair is pedestrian. The actual car
    # approach runs from the south loop, past Lakeview and up to the bays.
    roads = roads.difference(box(1033.3, 805, 1113.1, 885.6))
    delivery = sh.union_all([
        box(1035.22, 844.38, 1054.5, 856.23),
        drive(6.52, [(1050, 852.97), (1055.23, 853.01), (1056.8, 857.35),
                     (1057.38, 862.63), (1059.3, 869.4), (1063, 875.45),
                     (1068.16, 880.13), (1074.36, 883.38), (1082, 886.13),
                     (1092, 891.26)]),
        drive(6.47, [(1062, 874), (1067.7, 877.5), (1072.84, 877.41),
                     (1077, 874.3), (1082.19, 870.74), (1087.17, 868.87), (1092.2, 868.36),
                     (1097.27, 869.46), (1101.41, 872.09), (1105.68, 876.1),
                     (1108.1, 880.66), (1109.52, 885.41), (1109.72, 891.7)]),
        drive(6.6, [(1090, 891.25), (1091.41, 896.2), (1089.66, 905.74)]),
        drive(6.42, [(1080, 885.4), (1086.39, 889.7), (1091.49, 896.64)]),
    ])
    stalls.extend([1036.68 + i * 2.67, 847.12, 0, 0] for i in range(7))

    # The round court has a palm island and three short, oblique spaces
    # on the outside of the southeast exit. Fit the aisle to the bend.
    center = Point(1021.26, 893.83)
    loop = center.buffer(12.58, quad_segs=14)
    drive_out = drive(8.03, [
        (1022, 902.3), (1026.54, 903.28), (1031.8, 906.2),
        (1041.72, 916.07), (1047.81, 920.55), (1055.29, 924.89),
        (1063.68, 928.49), (1072, 930.2),
    ])
    angle = math.pi - 0.53
    def stripe(u, v=0):
        return (1036.58 - u * math.cos(angle) + v * math.sin(angle),
                900.87 + u * math.sin(angle) + v * math.cos(angle))

    stalls.extend([[*stripe(u), angle - math.pi, 0] for u in (0, 2.67)])
    stalls.append(reserved(*stripe(7.61), angle - math.pi))
    pad = Polygon([stripe(-1.42, 2.87), stripe(9.59, 2.87), stripe(9.59, -10.5),
                   stripe(-1.42, -6.54)])
    roads = roads.difference(box(1007, 880, 1045.6, 920.77))
    court = sh.union_all([loop, drive_out, pad]).difference(center.buffer(4.42, quad_segs=12))
    return roads.union(rounded(delivery, 0.67)).union(rounded(court, 0.6))


def panther_loop(roads):
    # Palms in the two islands. The bulb and the long narrow median
    # are separated by a paved turning lane in front of the hall.
    court = rounded(box(852.03, 872.43, 879.06, 905.75), 2.4)
    islands = sh.union_all([
        Point(867.24, 888.37).buffer(4.44, quad_segs=12),
        sh.LineString([(866.61, 909.34), (866.26, 916.02)]).buffer(4.68, quad_segs=10),
    ])
    cut = box(849.26, 870, 885, 921)
    gate = Polygon([(854.3, 902), (879.06, 902), (876.41, 923.55), (851.43, 923.21)])
    return roads.difference(cut).union(court.union(gate).difference(islands))


def approaches(roads, stalls):
    old_count = len(stalls)
    roads = panther_loop(roads)
    roads = north_lots(roads, stalls)
    roads = everglades(roads, stalls)
    for i, (x, z, angle, level, *rest) in enumerate(stalls):
        if i >= old_count or (not level and 880 < x < 980 and 693 < z < 755):
            stalls[i] = [round(x, 2), round(z, 2), round(angle, 5), level, *rest]
    return roads


def walk_cuts():
    return sh.union_all([
        box(875, 733, 986, 884),
        box(984, 753, 1036, 884),
        box(1033, 809, 1061, 864),
        box(957.4, 724, 962, 734),
    ])
