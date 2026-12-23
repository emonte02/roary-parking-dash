"""Surface parking clearance in the public game coordinate system."""

import math

import shapely as sh
from parking_curbs import bed
from parking_rows import align_rows, parking_edges


def align_spaces(stalls, edges):
    # Corner transitions where two surveyed headings put a stall across
    # its neighbour. Keep the same occupancy indices and special-use bays.
    corners = {
        (312.28, 653.34): (312.9, 653.1, 0),
        (311.6, 656.71): (319.1, 653.45, 1.571),
        (313.62, 659.05): (319.1, 656.3, 1.571),
        (316.02, 660.48): (319.1, 659.15, 1.571),
        (1647.63, 1011.2): (1646.94, 1010.76, 0.77),
        (1649.75, 1009.79): (1651.35, 1009.9, 0),
        (1652.44, 1009.92): (1653.7, 1009.85, 0),
        (312.69, 686.42): (290.42, 685.95, 0),
        (178.02, 496.29): (180.32, 526.35, 1.571),
        (1548.14, 1057.44): (1548.3, 1057.44, 0.025),
        (1646.31, 1052.08): (1646.5, 1052.08, 0.025),
    }
    studio = sorted(
        [
            b
            for b in stalls
            if 179 < b[0] < 181 and 526 < b[1] < 550 and not b[3] and len(b) == 4
        ],
        key=lambda b: b[1],
    )
    for i, b in enumerate(studio):
        b[1] = round(528.84 + 2.49 * i, 2)
    for row in stalls:
        x, z, _, deck, *_ = row
        if not deck and (x, z) in corners:
            row[:3] = corners[x, z]

    # Relax close pairs along the row, never across an aisle. Fix the
    # special markings and only change ordinary stalls with mirror conflicts.
    bays = [r for r in stalls if not r[3]]
    points = sh.points([b[:2] for b in bays])
    tree = sh.STRtree(points)
    fixed = {(x, z) for x, z, *_ in edges}
    pairs = []
    for i, j in tree.query(points, predicate="dwithin", distance=3.5).T:
        if i >= j:
            continue
        a, b = bays[i], bays[j]
        if (
            tuple(a[:2]) in fixed
            or tuple(b[:2]) in fixed
            or len(a) > 4
            or len(b) > 4
            or abs(math.sin(a[2] - b[2])) > 0.12
        ):
            continue
        u, v = math.cos(a[2]), -math.sin(a[2])
        if abs((b[0] - a[0]) * v - (b[1] - a[1]) * u) > 1:
            continue
        if (b[0] - a[0]) * u + (b[1] - a[1]) * v < 0:
            a, b = b, a
        pairs.append((a, b, u, v))
    moved = set()
    for _ in range(16):
        for a, b, u, v in pairs:
            delta = (2.29 - (b[0] - a[0]) * u - (b[1] - a[1]) * v) / 2
            if delta > 0.001:
                moved.update([id(a), id(b)])
                a[0] -= u * delta
                a[1] -= v * delta
                b[0] += u * delta
                b[1] += v * delta
    for b in bays:
        if id(b) in moved:
            b[:2] = [round(t, 2) for t in b[:2]]

    align_rows(stalls)


def access_curbs(records):
    # Short returns at the ends of aisles. Keep changes inside the
    # individual parking courts, away from the parallel pedestrian paths.
    additions = []

    def apron(x, z, right, bottom, r=0.75):
        additions.append(
            sh.box(x + r, z + r, right - r, bottom - r).buffer(r, quad_segs=4)
        )

    # West studio, field support, and the athletics service lots.
    apron(169, 1008.5, 180, 1014)
    apron(174.55, 492, 181, 498.6, 0.4)
    apron(195, 546, 209, 552)
    apron(256, 1137, 263, 1145)
    apron(239, 547, 277, 551.8, 0.45)
    apron(368, 671, 377, 681)
    apron(353, 721, 363, 733)
    apron(364, 722, 368.85, 734)
    apron(293, 726, 324, 737.4)
    apron(300, 649, 315, 658)
    apron(316, 651.6, 327, 656)
    apron(315.8, 651.8, 322.5, 686.5)
    # Tennis access, the north end of the practice courts and ball fields.
    apron(510, 422, 541, 428)
    apron(419, 501, 450, 505.4)
    apron(449, 968, 472, 976.9)
    apron(462, 954, 467, 964)
    apron(477, 933, 490, 940.4)
    apron(603, 966, 633, 973.5)
    apron(691, 1102, 701, 1106)
    # Library, music, and medical parking courts.
    apron(1014, 414, 1023.6, 421.55)
    additions.append(bed(1566.36, 895.6, 3.3, 8, -51.5))
    apron(1112, 478, 1124, 492.75)
    apron(1155, 778, 1166, 785.4)
    apron(1383, 492, 1446, 498.5)
    # Close the short scallops between pairs along the medical court.
    apron(1383, 496, 1424.3, 504.6)
    apron(1423, 495, 1448, 499.6)
    additions.append(bed(1464, 157.6, 5.9, 10, 46))

    # Southern lots. Keep the aisles straight all the way through the
    # narrow breaks between the four pairs of rows.
    additions.extend(
        [
            bed(1461, 969.5, 24, 6, -2.7),
            bed(1463, 985.9, 6, 6.3, -2.7),
            bed(1559, 962, 21, 6.5, -2.7),
            bed(1489.3, 884, 6.6, 36, 38),
        ]
    )
    apron(1646, 1006.4, 1682, 1014)
    apron(1251.7, 1316, 1255.8, 1327)

    # Fit the long straight curb behind each row as one run. Using a
    # separate buffer for each bay left a tooth at every missing stripe.
    def strip(x1, z1, x2, z2, width):
        additions.append(
            sh.LineString([(x1, z1), (x2, z2)]).buffer(width / 2, cap_style="flat")
        )

    # Keep the stop short of the utility screen while allowing for the
    # front axle, and flare the library service road at the bend.
    apron(1007.2, 375.32, 1017.1, 381.0, 0.95)
    strip(1052, 460.8, 1068, 465.5, 7.8)
    # Tangents at the two ends of the visitor drive and PG5 splitter.
    additions.append(
        sh.LineString([(919.6, 157.4), (915.5, 158.7), (912.1, 162.1)]).buffer(
            2.12, quad_segs=5
        )
    )
    additions.append(
        sh.LineString(
            [(912, 188.5), (914, 190.5), (917.4, 192.3), (921, 193.2)]
        ).buffer(2.05, quad_segs=5)
    )
    strip(1323, 217.2, 1332, 206.4, 4.4)
    strip(650, 1366.91, 901, 1360.68, 7.4)
    strip(648, 1399.35, 720, 1397.49, 7.2)
    strip(773, 1396.12, 857, 1393.93, 7.2)
    strip(1377, 1013.36, 1622, 1001.23, 7.6)
    strip(1383, 1065.96, 1689.6, 1050.05, 7.8)
    strip(307.98, 1081, 310.78, 1206, 7.3)
    strip(320.23, 1039, 324.17, 1205, 7.2)
    strip(260.62, 1012, 261.78, 1083, 7.4)
    strip(274.27, 1013, 274.65, 1081, 7.2)
    strip(683.8, 329, 684.4, 368, 5.4)
    # Follow the outside curve of the south cross aisle. The old
    # outline doubled back into the aisle between the last two rows.
    arc = next(r for group in records for r in group if [1398.51, 925.3] in r)
    a, b = arc.index([1398.51, 925.3]), arc.index([1475.2, 902.94])
    if a >= b:
        raise ValueError("Recheck SW 16th curb orientation")
    arc[a + 1 : b] = [
        [1411, 926.2],
        [1424, 925.6],
        [1434, 924.2],
        [1445, 921.6],
        [1455, 917.8],
        [1465, 912.3],
        [1471, 907.6],
    ]
    # Keep the row end separate from the continuous perimeter verge.
    return_island = bed(1451.6, 907.6, 8, 3.4, 38).buffer(-1).buffer(1, quad_segs=4)
    # Set back two unused pockets flanking the medical court exit.
    verge = sh.box(1424.3, 499.6, 1444, 506.5)
    patches = sh.union_all(additions)
    result = []
    for rings in records:
        p = sh.Polygon(rings[0], rings[1:])
        parts = [q for q in sh.get_parts(patches) if q.intersects(p)]
        if not parts:
            result.append(rings)
            continue

        def points(r):
            return [[round(x, 2), round(y, 2)] for x, y in list(r.coords)[:-1]]

        merged = (
            p.union(sh.union_all(parts)).difference(verge).difference(return_island)
        )

        # Preserve the original order, starting vertex and precision for
        # all untouched rings, including garage and building cutouts.
        def rebuild(old, ring):
            return old if old and sh.LinearRing(old).equals(ring) else points(ring)

        lookup = {sh.LinearRing(r).bounds: r for r in rings[1:]}
        updated = [rebuild(rings[0], merged.exterior)]
        for h in merged.interiors:
            old = lookup.get(h.bounds)
            if not old and sh.Polygon(h).area < 2:
                continue
            updated.append(rebuild(old, h))
        poly = sh.Polygon(updated[0], updated[1:])
        if not poly.is_valid:
            raise ValueError(sh.is_valid_reason(poly))
        result.append(updated)
    return parking_edges(result)
