"""Local ground survey for the Campus Support Complex, in metres east and south.

The MMC plan supplies stall pitches, islands and curb returns. Register these
to the aerial using the fountain, the two avenue entrances and the south walk.
The single shared frame also drives the Three.js elevations and site planting.
"""

import json
import math
from pathlib import Path

import shapely as sh
from shapely.affinity import affine_transform
from shapely.geometry import LineString, Polygon, box

site = json.loads((Path(__file__).parents[1] / "data/csc.json").read_text())
X, Z = site["origin"]
angle = site["angle"]
c, s = math.cos(angle), math.sin(angle)


def world(shape):
    return affine_transform(shape, [c, s, -s, c, X, Z])


def rounded(x, z, u, v, r):
    return box(x + r, z + r, u - r, v - r).buffer(r, quad_segs=5)


def path(points, width):
    return LineString(points).buffer(width / 2, cap_style="flat", quad_segs=4)


# Preserve the surveyed avenue centerlines through all four drive cuts.
block = world(box(-63, -93, 88, 66))


def pavement(roads, network):
    # Main lot perimeter, including the southwest step, the three accessible
    # spaces, the cart recess and the two independent eastern curb cuts.
    apron = Polygon(
        [
            (-64, -1.15),
            (-53, -1.15),
            (-53, -6.94),
            (-17.25, -6.94),
            (-17.25, -1.58),
            (-14.3, -1.58),
            (-3, 10),
            (-3, 14.9),
            (0.35, 14.9),
            (0.35, 22.3),
            (-2.8, 22.3),
            (-2.8, 29.9),
            (2.6, 29.9),
            (2.6, 24.2),
            (17.1, 24.2),
            (17.1, 29.9),
            (34.4, 29.9),
            (34.4, 27.85),
            (88, 27.85),
            (88, 35.7),
            (76.3, 35.7),
            (76.3, 56.16),
            (70.27, 56.16),
            (70.27, 62.1),
            (31.42, 62.1),
            (31.42, 56.8),
            (28.63, 56.8),
            (28.63, 62.1),
            (-10.1, 62.1),
            (-10.1, 51.65),
            (-12.23, 51.65),
            (-12.23, 56),
            (-48.4, 56),
            (-48.4, 49.73),
            (-55.03, 49.73),
            (-55.03, 6.1),
            (-64, 6.1),
        ]
    )
    east = sh.union_all(
        [
            box(63.22, -14.12, 81.18, 22.45),
            box(68.35, 22, 76, 24.35),
            box(75, -10.6, 88, -3.6),
            box(63, 20, 68.25, 21.4),
        ]
    ).difference(
        sh.union_all(
            [
                rounded(62, -2.47, 68.8, 2.59, 1.15),
                rounded(75.4, -7.37, 82, -5.55, 0.86),
            ]
        )
    )
    # Opposing rows share a planted spine. Round the projecting ends
    # independently so the aisle stays straight between the end caps.
    islands = []
    for x in [-36.3, -16.58]:
        islands.extend(
            [
                rounded(x - 1, 6.75, x + 1, 42.55, 0.85),
                rounded(x - 6.25, 5.81, x + 6.25, 8, 1.05),
                rounded(x - 6.25, 41.45, x + 6.25, 43.8, 1.15),
            ]
        )
    islands.extend(
        [
            rounded(-2.84, 42.31, 64.08, 44.36, 1),
            rounded(-2.87, 37.02, -0.65, 50.32, 1.08),
            rounded(62.12, 36.63, 64.32, 50.34, 1.08),
            rounded(27.33, 36.74, 31.38, 50.13, 1.25),
            rounded(-58, 5.9, -50.05, 8.08, 1),
            rounded(71, 35.3, 79, 38.89, 1.63),
        ]
    )
    # A connected northern service court, separate from Lot 27.
    lot27 = sh.union_all(
        [
            box(-50.21, -86.87, -32.45, -50.13),
            box(-45.35, -89.47, -38.73, -86),
            box(-64, -70.38, -47, -62.42),
        ]
    ).difference(box(-38.45, -55.72, -31.9, -49))
    yard = Polygon(
        [
            (-31.1, -93.1),
            (83.75, -93.1),
            (83.75, -89.4),
            (75.96, -89.4),
            (75.96, -72),
            (79.6, -68),
            (79.6, -54),
            (76.7, -50.2),
            (43.65, -50.2),
            (43.65, -53.22),
            (22.31, -53.22),
            (22.31, -54.1),
            (-31.1, -54.1),
        ]
    ).difference(
        sh.union_all(
            [box(21, -95, 27.17, -61.1), rounded(66.65, -67.65, 74.74, -56.69, 1.3)]
        )
    )
    pads = sh.union_all([apron, east, lot27, yard]).difference(sh.union_all(islands))
    pads = pads.buffer(0.64, quad_segs=4).buffer(-0.64, quad_segs=4)
    pads = pads.buffer(-0.44, quad_segs=4).buffer(0.44, quad_segs=4)
    return sh.union_all(
        [roads.difference(block), network.intersection(block.buffer(1)), world(pads)],
        grid_size=0.01,
    )


def parking(stalls, annex):
    # Keep the rest of campus in place. Occupancy in the simulation is
    # seeded by array index, so reuse the old block's slots first.
    # Include the two false detections straddling the end of 22A.
    def replaced(x, z, a, deck):
        if deck:
            return False
        if sh.contains_xy(block, x, z):
            return True
        if not sh.intersects_xy(annex_margin, x, z):
            return False
        u, v = math.sin(a), math.cos(a)
        pad = Polygon(
            [
                (x + r * u + t * v, z + r * v - t * u)
                for r, t in [(-2.7, -1.38), (-2.7, 1.38), (2.7, 1.38), (2.7, -1.38)]
            ]
        )
        return pad.intersects(annex)

    annex_margin = annex.buffer(3.2)
    replacements = (i for i, b in enumerate(stalls) if replaced(*b))
    result = stalls.copy()
    for zone, rows in site["rows"].items():
        for side, u, v, count, *pitch in rows:
            width = pitch[0] if pitch else 2.74
            for i in range(count):
                dist = (i + 0.5) * width
                x, z = (u + dist, v) if side in "NS" else (u, v + dist)
                a = angle + (0 if side in "NS" else math.pi / 2)
                bay = [
                    round(X + c * x + s * z, 2),
                    round(Z - s * x + c * z, 2),
                    round(a, 6),
                    0,
                    width,
                ]
                if zone == "yard":
                    bay.append("fleet")
                elif width > 3.5:
                    bay.append("accessible")
                index = next(replacements, None)
                if index is None:
                    result.append(bay)
                else:
                    result[index] = bay
    for index in replacements:
        result[index] = None
    return [bay for bay in result if bay]


def paths(walks):
    court = [
        box(-50.5, -10, -17, -6.95),
        box(-33.6, -56.4, 75.6, -48.8),
        box(-51.8, -49, -49.9, -7),
        path([(-16.5, -8.9), (-12.3, -2.2), (-2.2, 8.2)], 2.45),
        path([(-9, 2.5), (6.6, -10.6)], 3.5),
        box(-3.2, -20.4, 58, -16.6),
        box(31, -20.2, 34.6, 0),
        box(31, -4.6, 46.8, -1.2),
        box(43.5, -18.5, 46.8, -4.4),
        box(56.38, -1.75, 60.9, 3.24),
        box(58, -20.1, 76.6, -14.12),
        box(60.65, -1.88, 69, 1.94),
        box(2.58, 22, 17.28, 24.17),
        box(28.4, 23, 34.43, 30),
        box(34.4, 25.85, 87, 27.85),
        box(29.52, 36.76, 31.35, 50.14),
        box(29.49, 56.55, 31.35, 75),
        sh.Point(6.6, -10.6).buffer(6.04),
        path([(12.8, 18), (16.6, 20.5), (22.4, 22.9), (29.5, 24.5)], 1.63),
        path(site["arcade"], 3.27),
        Polygon(
            [*site["arcade"][4:], (36, 18.4), (29, 17.9), (15, 18.5), (8, 16.2)]
        ).buffer(0.06),
    ]
    return walks.difference(block).union(world(sh.union_all(court)))


def buildings():
    for code, key in [("CSC", "admin"), ("CSCS", "shops")]:
        yield code, world(Polygon(site[key]))
    yield "22B", world(box(67.78, -66.82, 74.18, -57.50))
