"""West 7 yard and the two lots on the studio side of the street."""

import math

import shapely as sh
from shapely.geometry import Polygon, box

from south import reserved, replace_row


def studio_parking(stalls):
    # Move the three misplaced perpendicular spaces off the West 7
    # forecourt. Complete the two blue pairs at the studio buildings,
    # preserving the occupancy sequence in all the other lots.
    face_east = math.pi / 2
    limits = sh.union_all([
        box(292, 585, 295, 593),
        box(172, 487, 190.5, 519),
        box(270, 541, 274, 546),
    ])
    row = [
        [175.9, 490.61, math.pi, 0],
        [178.67, 490.61, math.pi, 0],
        reserved(181.88, 490.61),
        reserved(187.17, 490.61),
        [178.02, 496.29, face_east, 0],
        [178.02, 499.12, face_east, 0],
        reserved(179.8, 502.32, face_east),
        reserved(179.95, 507.58, face_east),
        [180.04, 510.93, face_east, 0],
        [180.12, 514.12, face_east, 0],
        [180.19, 517.38, face_east, 0],
        [264.49, 543.87, 0, 0],
        reserved(267.89, 543.87),
        reserved(273.15, 543.87),
    ]
    replace_row(stalls, limits, row)
    replace_row(stalls, box(180, 535, 183, 538), [[180.55, 536.51, 1.55, 0]])
    # Six orthogonal spaces under the east tongue of the lot.
    replace_row(stalls, box(191, 493, 196, 511), [
        [194.47 + i * 0.04, 494.91 + i * 2.86, face_east, 0] for i in range(6)
    ])


def approaches(roads, stalls):
    studio_parking(stalls)
    # The small sheds face the open yard. Neither of the two long
    # covered slabs is part of the drivable street. The east aisle
    # continues south and turns behind both of them.
    clipped = roads.difference(sh.union_all([
        box(245, 575, 250.1, 581.05),
        box(245.55, 611.6, 279.4, 632.25),
        box(246, 632, 264.6, 639.32),
        box(288.2, 595, 315.1, 628.34),
        box(170.2, 494.24, 175.16, 500.34),
    ]))
    return sh.union_all([
        clipped,
        box(262.3, 541.18, 267.23, 543.02),
        box(290.14, 589, 314.07, 595),
        box(280.86, 610, 287.4, 633),
        box(265, 632.28, 279.96, 639.14),
        box(250.7, 639.4, 274.55, 645.24),
        box(175.16, 494.26, 189.5, 500.37),
        Polygon([(191, 492.21), (197.77, 492.46), (197.96, 510.68), (191, 510.68)]),
        box(176.9, 499.9, 184, 510.85),
    ])


def walk_cuts():
    return sh.union_all([
        box(159, 479.56, 174, 487.05),
        box(173.4, 482.6, 206.25, 490.8),
        box(200.28, 490.55, 206.24, 513.94),
        box(254, 499.55, 277.4, 540.7),
    ])
