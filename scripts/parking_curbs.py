"""Simplified MMC parking islands in the same metre frame as the bays."""

import math

import shapely as sh
from shapely.affinity import rotate


def bed(x, z, width, depth, angle=0):
    return rotate(
        sh.box(x - width / 2, z - depth / 2, x + width / 2, z + depth / 2), angle
    )


def parking_curbs(records, stalls):
    # Match individual former grass cutouts by their centroids, never by
    # polygon order. Keep the surveyed outer curb and all unlisted holes.
    holes = {}
    for i, rings in enumerate(records):
        for j, ring in enumerate(rings[1:], 1):
            shape = sh.Polygon(ring)
            if shape.area < 500:
                holes[i, j] = shape
    changes = {}
    # The north edge of the overflow row is a straight grass boundary.
    # Preserve the angled entry and west turnaround at the two ends.
    start, end = [1601.34, 1032.13], [1353.72, 1047.2]
    verge = next(r for group in records for r in group if start in r and end in r)

    def replace(x, z, *beds):
        key = min(holes, key=lambda k: holes[k].centroid.distance(sh.Point(x, z)))
        if key in changes or holes[key].centroid.distance(sh.Point(x, z)) > 6:
            raise ValueError(f"Recheck parking island near {x}, {z}")
        changes[key] = beds

    # Stadium south. Leave a continuous east-west circulation lane
    # across the row ends and restore separate islands under the canopy.
    for x, z, depth in [
        (684, 1140, 5.6),
        (703, 1131, 5.6),
        (722, 1130, 5.6),
        (741, 1129, 3),
        (760, 1128.5, 3.4),
        (779, 1125, 8),
        (797, 1127, 3),
        (835, 1126, 3),
        (854, 1125.5, 3),
    ]:
        replace(x, z, bed(x, z, 11.6, depth, -1))
    for x, z in [
        (685, 1160),
        (704, 1159),
        (723, 1156.5),
        (741, 1156),
        (762, 1157),
        (779, 1155),
        (854, 1153),
    ]:
        replace(x, z, bed(x, z, 11.6, 3, -1))
    replace(799, 1157, bed(800.5, 1158.6, 6, 6.4, -1))
    replace(817, 1141, *(bed(817, z, 11.5, 3, -1) for z in (1126, 1143, 1155)))
    replace(836, 1147, bed(836, 1148, 11.5, 12, -1))
    # Taper the two end caps along the curved stadium access lane.
    west = bed(702.5, 1102, 11.7, 14, -1)
    east = bed(835, 1103, 11.7, 13, -1)
    replace(704, 1105, west.difference(bed(703, 1090, 40, 13.6, 21)))
    replace(836, 1105, east.difference(bed(835, 1090, 40, 14.8, -19)))
    replace(684, 1109, bed(684, 1107, 11.7, 5.6, -1))
    for x, z in [
        (684, 1094),
        (723, 1106),
        (742, 1110),
        (760, 1112),
        (780, 1113),
        (798, 1111),
        (817, 1106),
        (855, 1095),
    ]:
        replace(x, z, bed(x, z, 11.5, 3.4, -1))

    # Keep the visitor lane separate, with a visible rounded divider.
    replace(381, 528, bed(380.7, 528.4, 1.5, 28, -0.6))
    replace(1426, 482, bed(1425.8, 482.0, 2.5, 4.6))
    replace(1544, 706, bed(1544, 706, 4.4, 11.6, -8))
    replace(1535, 687, bed(1535, 687, 3, 10, -38))
    replace(1536, 747, bed(1536, 747, 5.2, 24, 28))
    replace(1424, 915, bed(1424, 915, 10.5, 4.6, 15))

    # West ball fields. Align the narrow dividers between the facing
    # rows instead of cutting circular pockets out of the access aisle.
    for x, z, cx, cz in [
        (485, 927, 485, 926),
        (485, 945, 485.5, 944),
        (485, 961, 486, 962),
        (485, 980, 486, 980),
        (455, 981, 456, 980),
        (495, 961, 495.5, 962),
        (495, 979, 496, 980),
        (525, 961, 525.5, 961),
        (525, 977, 526, 979),
        (556, 980, 556, 978.5),
        (585, 974, 585.5, 978),
        (616, 976, 615, 977),
        (644, 977, 645, 977),
    ]:
        replace(x, z, bed(cx, cz, 2.6, 10.4, -1))
    replace(523, 944, bed(523, 944, 7, 9, -1))
    # Diagonal parking on both sides of the SW 16th circle. Keep the
    # two rows of end caps parallel to the stalls across the centre aisle.
    for x, z in [
        (1532.6, 716.7),
        (1527.3, 725.2),
        (1519.1, 705.8),
        (1512.8, 713.9),
        (1499.8, 703.4),
        (1486.4, 692.3),
        (1476.6, 759.5),
        (1461.7, 747.7),
        (1492.2, 769.3),
        (1497.4, 855.8),
        (1490.1, 865.8),
        (1482.4, 843.3),
        (1474.6, 852.8),
        (1472, 886.5),
        (1460.4, 841.7),
        (1457.2, 874.5),
        (1443.2, 863.4),
        (1423.9, 887),
    ]:
        replace(x, z, bed(x, z, 11.6, 2.55, 38))
    for x, z in [(1517.3, 831.6), (1494, 831.3), (1468.4, 831.2)]:
        replace(x, z, bed(x, z, 10, 3.6, 38))
    # South of SW 17th, long rows follow a slight diagonal. The
    # overflow field has no raised curb across the through aisle.
    for x, z, cx, cz in [
        (1373, 960, 1372, 959),
        (1373, 978, 1372.75, 976.5),
        (1374, 996, 1373.75, 994.5),
        (1455, 974, 1456.5, 972),
        (1480, 955, 1480.25, 953.25),
        (1490, 972, 1489.25, 970.5),
        (1491, 989, 1490.25, 988),
        (1558, 968, 1559.25, 968),
        (1558, 985, 1560.25, 984.75),
    ]:
        replace(x, z, bed(cx, cz, 1.4, 10.4, -2.7))
    replace(1565, 969)
    for x, z in [
        (1362, 1059),
        (1376, 1064),
        (1413, 1062),
        (1448, 1060),
        (1484, 1059),
        (1522, 1056),
        (1522, 1045),
        (1558, 1055),
        (1558, 1043),
        (1596, 1053),
        (1596, 1041),
        (1609, 1046),
        (1622, 1039),
        (1624, 1065),
        (1636, 1052),
        (1651, 1064),
        (1665, 1078),
    ]:
        replace(x, z)

    # Fit to the existing bay stripe envelope, including angled rows.
    # A buffer inside the clipped shape rounds the returns without
    # growing back into the stalls or creating hard-to-see grass shards.
    bays = [
        bed(
            x,
            z,
            (meta[0] if meta and meta[0] else 2.67) + 0.16,
            5.5,
            -math.degrees(angle),
        )
        for x, z, angle, level, *meta in stalls
        if not level
    ]
    tree = sh.STRtree(bays)
    result = []
    for i, rings in enumerate(records):
        updated = [rings[0]]
        for j, ring in enumerate(rings[1:], 1):
            if (i, j) not in changes:
                if ring is verge:
                    ring = (
                        ring[: ring.index(start) + 1]
                        + [[1480, 1039.1], [1390, 1044.35]]
                        + ring[ring.index(end) :]
                    )
                updated.append(ring)
                continue
            shape = sh.union_all(changes[i, j])
            nearby = tree.query(shape)
            shape = shape.difference(sh.union_all([bays[k] for k in nearby]))
            shape = (
                shape.buffer(-0.62, quad_segs=3)
                .buffer(0.62, quad_segs=3)
                .simplify(0.07)
            )
            for p in sh.get_parts(shape):
                if p.area > 4:
                    p = sh.orient_polygons(p)
                    updated.append(
                        [
                            [round(x, 2), round(z, 2)]
                            for x, z in list(p.exterior.coords)[:-1]
                        ]
                    )
        polygon = sh.Polygon(updated[0], updated[1:])
        if not polygon.is_valid:
            raise ValueError(sh.is_valid_reason(polygon))
        result.append(updated)
    return result
