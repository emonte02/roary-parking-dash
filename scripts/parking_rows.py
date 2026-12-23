"""Shared curb and stripe layout for MMC's west parking courts."""

import json
from math import sin
from pathlib import Path

import shapely as sh


# Simplified playable islands and bay centres fitted to the pavement and
# paint layers of MMC 12-08-26. Keep this court independent of the generic
# buffer around cars, which can sever a continuous divider into fragments.
LOT_NINE = json.loads(Path(__file__).with_name("lot-nine.json").read_text())


def lot_nine_rows(stalls):
    # Preserve original occupancy indices and the separate ZEB and CBC
    # frontage parking. New spaces go at the end to keep other lots stable.
    targets = [
        b
        for b in stalls
        if not b[3]
        and 670 < b[0] < 830
        and 230 < b[1] < 444
        and not (b[2] > 1.4 and b[1] > 410)
    ]
    if len(targets) != 468 or any(len(b) != 4 for b in targets):
        raise ValueError("Reconcile Lot 9 with the updated surface parking survey")
    spaces = LOT_NINE["spaces"]
    for bay, xyz in zip(targets, spaces[: len(targets)], strict=True):
        bay[:3] = xyz
    stalls.extend([*xyz, 0] for xyz in spaces[len(targets) :])


def align_rows(stalls):
    lot_nine_rows(stalls)
    # Row starts and counts, ordered along each aisle. A single 2.67 m
    # pitch makes adjacent painted edges coincide. Retain the survey IDs.
    surface = [b for b in stalls if not b[3] and len(b) == 4]

    def row(bays, station, *runs, vertical=False):
        offsets = [round(x + i * 2.67, 2) for x, count in runs for i in range(count)]
        if len(bays) != len(offsets):
            raise ValueError((station, len(bays), len(offsets)))
        for bay, u in zip(
            sorted(bays, key=lambda b: b[int(vertical)]), offsets, strict=True
        ):
            bay[:3] = [station, u, 1.571] if vertical else [u, station, 0]

    for z, runs in [
        (419.8, [(450, 6), (472, 7), (496, 4), (522.5, 8)]),
        (431, [(458.5, 4), (477, 5), (498, 3)]),
        (439.5, [(455.83, 6), (477, 6), (498, 4)]),
        (450, [(440, 6), (465, 8)]),
        (458.5, [(432, 10), (465, 6)]),
        (469, [(429.53, 5), (451.5, 6)]),
        (477.6, [(424.19, 8), (451.5, 4)]),
        (488.49, [(407.48, 1), (410.3, 6), (429.2, 8)]),
        (497, [(399.47, 10), (429.2, 8)]),
        (507.9, [(396, 7), (423, 7)]),
        (516.5, [(396, 8), (423, 8)]),
        (527.5, [(395.5, 6), (414.5, 8)]),
        (536, [(395.5, 6), (414.5, 7)]),
        (547.2, [(400, 6), (423, 4)]),
    ]:
        row(
            [
                b
                for b in surface
                if 380 < b[0] < 545 and abs(b[1] - z) < 1.5 and abs(sin(b[2])) < 0.2
            ],
            z,
            *runs,
        )

    next(b for b in surface if b[:2] == [407.48, 488.49])[2] = 3.14

    # West studios. Keep the accessible pair, shared hatch and east end
    # fixed. Stagger the breaks in the opposite row at the planting bays.
    row(
        [b for b in surface if 220 < b[0] < 266 and 542 < b[1] < 546],
        543.87,
        (221.4, 8),
        (245.4, 8),
    )
    row(
        [b for b in surface if 225 < b[0] < 290 and 552 < b[1] < 557],
        556,
        (231, 4),
        (244, 4),
        (258, 2),
        (269, 7),
    )

    # The NOAA frontage jogs slightly east at the southern entrance.
    for left, right, top, bottom, x, start, n in [
        (214, 220, 690, 720, 217.3, 692.6, 9),
        (214, 220, 724, 736, 217.8, 726.3, 4),
        (225, 232, 690, 720, 228.1, 694, 8),
        (225, 232, 724, 750, 228.9, 727.6, 8),
        (225, 232, 765, 784, 230, 767, 6),
    ]:
        row(
            [b for b in surface if left < b[0] < right and top < b[1] < bottom],
            x,
            (start, n),
            vertical=True,
        )


def parking_edges(records):
    rings = max(records, key=len)

    def edge(a, b, *points):
        ring = next(r for r in rings if list(a) in r)
        i, j = ring.index(list(a)), ring.index(list(b))
        if i > j:
            ring[:] = ring[i:] + ring[:i]
            i, j = 0, ring.index(list(b))
        # A reversed source ring must never remove the rest of campus.
        if not points and j - i > 50:
            raise ValueError(f"Recheck curb orientation at {a}")
        ring[i + 1 : j] = [list(p) for p in points]

    # Join the two existing game vertices bracketing each isolated
    # intrusion. Limit edits to surveyed stretches with clear shoulders.
    edge((170.57, 1079.59), (171.18, 1096.1))
    edge((273.13, 1093.48), (278.25, 1080.98))
    edge((307.13, 1206.08), (308.7, 1214.17))
    edge((308.53, 310.47), (324.6, 319.64))
    edge((321.02, 265.29), (314.79, 271.27))
    edge((321.36, 696.38), (322.5, 685.75))
    edge((324.6, 319.64), (330.28, 323.15))
    edge((330.06, 255.22), (327.39, 256.97))
    edge((358.93, 313.68), (362.61, 306.4))
    edge((370.11, 207.2), (381.99, 216.88))
    edge((384.19, 187.51), (397.15, 198.63))
    edge((387.17, 839.14), (388.18, 848.48))
    edge((402.15, 180.02), (398.67, 183.78))
    edge((453.76, 898.74), (439.95, 894.18))
    edge((511.72, 387.74), (510.91, 395.07))
    edge((519.9, 934.07), (510.29, 928.92))
    edge((676.9, 298.78), (674.4, 308.13))
    edge((690.7, 277.3), (680.98, 291.86))
    edge((720.09, 1401.09), (732.26, 1399.99))
    edge((728.05, 250.61), (711.56, 260.35), (720, 254.5))
    edge((747.51, 244.47), (734.01, 248.01))
    edge((759.62, 1399.49), (773.09, 1399.72))
    edge((852.46, 652.24), (863.58, 660.63))
    edge((872.19, 1395.62), (887.9, 1395.2))
    edge((888.28, 1062.59), (889.0, 1079.11))
    edge((907.49, 165.4), (906.55, 180.69))
    edge((923.11, 716.04), (923.22, 711.54))
    edge((984.13, 660.52), (980.0, 666.86))
    edge((985.0, 643.75), (984.13, 660.52))
    edge((1033.22, 159.28), (1032.9, 163.43))
    edge((1075.65, 927.96), (1072.69, 926.85))
    edge((1105.16, 218.65), (1090.53, 221.29))
    edge((1185.05, 117.02), (1184.0, 105.31))
    edge((1214.57, 915.32), (1219.12, 910.09))
    edge((1249.52, 1060.7), (1241.22, 1062.81))
    edge((1253.1, 948.06), (1270.36, 943.95))
    edge((1274.9, 303.0), (1271.94, 314.16))
    edge((1289.32, 1350.18), (1301.84, 1349.4))
    edge((1362.58, 934.69), (1360.33, 943.52))
    edge((1376.86, 526.12), (1378.09, 534.87))
    edge((1435.51, 520.29), (1431.2, 517.51))
    edge((1443.97, 571.55), (1427.93, 575.79))
    edge((1451.8, 827.83), (1445.48, 838.11))
    edge((1458.83, 163.82), (1459.41, 176.57))
    edge((1459.41, 176.57), (1458.92, 180.33))
    edge((1463.48, 68.31), (1463.0, 75.07))
    edge((1470.91, 673.8), (1470.79, 683.78))
    edge((1476.58, 1388.04), (1467.74, 1380.63))
    edge((1502.3, 205.84), (1505.58, 205.86))
    edge((1505.41, 689.94), (1514.87, 674.45))
    edge((1513.85, 205.05), (1518.03, 204.31))
    edge((1514.96, 654.92), (1513.12, 659.61))
    edge((1540.2, 145.43), (1551.15, 155.18))
    edge((1570.67, 657.32), (1568.37, 667.13))
    edge((1593.0, 1205.43), (1594.41, 1210.37))
    edge((1633.8, 1141.49), (1631.51, 1141.92))
    edge((1672.79, 384.39), (1674.3, 393.16))
    edge((1729.69, 1111.26), (1729.68, 1121.56))

    # Keep both sides of the field service lane on concentric bends.
    edge(
        (601.04, 1037.04),
        (535.74, 1013.23),
        (589, 1024.8),
        (582, 1019),
        (575, 1014.5),
        (567, 1011),
        (559, 1008.7),
        (550, 1007.5),
        (535, 1007.5),
        (533.5, 1008.2),
        (532.8, 1009.7),
        (533, 1011.2),
        (534, 1012.6),
    )
    edge(
        (535.74, 1013.23),
        (601.65, 1046.64),
        (550, 1013.4),
        (558, 1014.5),
        (566, 1017),
        (573, 1020.3),
        (580, 1025),
        (586, 1030.5),
    )

    # Replace the old islands together so no slivers of a previous row survive.
    def old_island(ring):
        p = sh.Polygon(ring)
        return p.area < 2600 and 670 < p.centroid.x < 846 and 242 < p.centroid.y < 443

    rings[1:] = [r for r in rings[1:] if not old_island(r)]
    rings.extend(LOT_NINE["islands"])

    # Straight tangent under the canopy on the arena approach.
    edge((746.76, 451.67), (831.78, 453.7), (791.78, 453.65))

    # West studios, NOAA and tennis have their own continuous medians.
    # Remove only the old internal islands contained in each court.
    courts = [
        sh.box(219, 541, 294, 563),
        sh.box(225, 684, 236, 766),
        sh.box(385, 423, 532, 541),
    ]
    rings[1:] = [
        r for r in rings[1:] if not any(c.contains(sh.Polygon(r)) for c in courts)
    ]

    def island(*points, radius=0.65):
        p = sh.Polygon(points).buffer(-radius).buffer(radius, quad_segs=4)
        rings.append(
            [[round(x, 2), round(z, 2)] for x, z in list(p.exterior.coords)[:-1]]
        )

    edge((282.85, 540.91), (219.56, 541.55), (220.6, 540.91), (219.9, 541.08))
    # Keep the direct parking approach to W07D west of the sidewalk.
    island(
        (239.3, 559),
        (240.6, 559),
        (240.6, 553),
        (242.4, 553),
        (242.4, 559),
        (254, 559),
        (254, 553),
        (256.3, 553),
        (256.3, 559),
        (263.6, 559),
        (263.6, 553),
        (266.3, 553),
        (266.3, 559),
        (287.8, 559),
        (287.8, 561.1),
        (239.3, 561.8),
    )

    edge(
        (213.38, 674.45),
        (220.53, 737.99),
        (214.7, 734.7),
        (215.1, 735.5),
        (216, 736),
        (219.5, 736.1),
    )
    island((230.95, 693.5), (233.8, 693.5), (234.35, 718.8), (230.95, 718.8))
    island((231.8, 725), (234.8, 725), (234.9, 752), (231.8, 752))
    island((232.9, 760), (235.2, 760), (235.65, 784), (232.9, 784))

    # Athletic fields. The west driveway curves into a straight back curb
    # behind the north row. Keep the field path clear of the parking stalls.
    edge(
        (646.1, 955.72),
        (519.9, 934.07),
        (646.4, 961.3),
        (646, 962.1),
        (645, 962.5),
        (565, 962.9),
        (563.8, 962.5),
        (563.3, 961.5),
        (563.3, 955),
        (562.7, 953.7),
        (561.4, 953),
        (538, 944),
        (535, 942.2),
        (532, 940),
    )
    edge((459.32, 1000.1), (644.34, 998.72), (554.67, 999.7), (584.5, 999.81))
    edge((510.29, 928.92), (493.68, 928.21), (495, 928.85), (494.1, 928.65))

    # Tennis. Fit the two long boundaries separately from the six planted
    # spines. The connected spine and its end caps share a single outline.
    edge(
        (505.56, 416.98),
        (373.85, 512.9),
        (448, 416.94),
        (446.8, 417.4),
        (446, 418.5),
        (444.7, 426),
        (443, 430),
        (438, 437),
        (426, 445),
        (423, 448),
        (421, 452),
        (415, 463),
        (411, 468),
        (401, 479),
        (396, 482),
        (389, 486),
        (385, 490),
    )
    edge(
        (390.24, 544.15),
        (509.94, 446.56),
        (391.7, 544.5),
        (393, 545.6),
        (395, 549),
        (396, 550),
        (431.5, 550.3),
        (433.2, 549.8),
        (436, 546),
        (444, 533),
        (469, 489),
        (478, 475),
        (490, 461),
        (497, 454),
    )
    for z, left, center, right in [
        (435.25, 451, 473, 511),
        (454.25, 427, 460.7, 487),
        (473.3, 421.4, 446.8, 468.5),
        (492.75, 395, 426.37, 452),
        (512.2, 392, 418.7, 445.8),
        (531.75, 391.5, 411.7, 437),
    ]:
        spine = sh.box(left, z - 1.2, right, z + 1.2)
        bars = [
            sh.box(x - 1.25, z - 6.8, x + 1.25, z + 6.8) for x in (left, center, right)
        ]
        island(*sh.union_all([spine, *bars]).exterior.coords)

    p = sh.Polygon(rings[0], rings[1:])
    if not p.is_valid:
        raise ValueError(sh.is_valid_reason(p))
    return records
