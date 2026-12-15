"""Public drives on the athletics side of MMC. Coordinates in game metres."""

import math
import shapely as sh
from shapely.geometry import Polygon, box
from south import drive, replace_row, reserved, rounded


def wellness(stalls):
    # Keep the public bays north of the drive and a continuous walking
    # strip along its south edge. Only the loading spur reaches north.
    replace_row(stalls, box(832, 633, 842, 639), [
        [834.06, 636.56, 0, 0], [837.12, 636.56, 0, 0], [840.18, 636.56, 0, 0],
    ])
    apron = sh.union_all([
        box(786.48, 638.91, 850.6, 644.71),
        box(786.48, 635.85, 806.23, 643),
        box(816, 629.5, 820, 641),
        box(832.47, 633.76, 841.8, 640),
    ])
    return box(782, 628.5, 849, 646), rounded(apron, 0.44)


def academics(stalls):
    # Lot 31. Opposing bays look onto two aisles. The cut between
    # the two short rows leads directly to the building's east doors.
    row = []

    def run(x, z, count, direction, pitch=2.78, drift=0):
        for i in range(count):
            row.append([round(x + drift*i, 2), round(z + pitch*i, 2),
                        direction * math.pi / 2 - math.atan2(drift, pitch), 0])

    run(346.4, 574.8, 3, 1, 2.65)
    run(346.4, 585.38, 8, 1)
    run(358.7, 584.1, 9, -1)
    run(364.4, 584.1, 8, 1)
    run(377.26, 584.18, 3, -1)
    run(368.05, 609, 20, 1, 2.79, 0.047)
    # Access aisle at the south path. Keep the separator and the end
    # island clear instead of continuing the regular bays through them.
    row += [reserved(369.06, 665.1, math.pi / 2), reserved(369.15, 670.34, math.pi / 2)]
    run(369.21, 673.68, 3, 1, 2.8, 0.047)
    run(378.14, 604.68, 26, -1, 2.82, 0.047)
    replace_row(stalls, box(342, 571, 382, 686), row)

    # The long bay row needs its own driving lane between the parked
    # cars. Follow the gentle skew of the road past the field.
    drive_loop = drive(6.52, [
        (352.55, 566), (352.55, 576.42), (366.1, 576.42), (368.43, 576.77),
        (370.49, 577.87), (371.56, 580.13), (371.67, 585), (371.86, 600),
        (372.01, 608), (373.22, 681.5), (373.8, 683.6), (376, 685.32), (387, 685.32),
    ])
    parking = sh.union_all([
        drive_loop, box(343.55, 573.37, 356, 606.3), box(349.1, 603, 361.4, 610.25),
        box(355.78, 582.56, 369.48, 605.55), box(367.2, 582.62, 380.17, 591.23),
        box(366.4, 594.13, 387, 600.44),
        Polygon([(365.11, 607.52), (375, 607.52), (376.2, 681.2), (366.35, 681.2)]),
        Polygon([(374.9, 603.22), (380.98, 603.22), (382.22, 677), (376.06, 677)]),
    ])
    return box(342.2, 569.38, 411, 690.82), rounded(parking, 0.45)


def lot_eleven(stalls):
    # Diagonal bays facing SW 11th. Two access aisles serve the south row,
    # and the last three regular spaces turn toward the loading apron.
    angle = 0.548
    c, s = math.cos(angle), math.sin(angle)
    row, pads = [], []

    def section(x, z, count, a, spacing):
        dx, dz = math.cos(a), -math.sin(a)
        for i in range(count):
            row.append([round(x + spacing*i*dx, 2), round(z + spacing*i*dz, 2), a, 0])
        pads.append(drive(5.82, [(x - 1.42*dx, z - 1.42*dz),
                                 (x + ((count-1)*spacing+1.42)*dx, z + ((count-1)*spacing+1.42)*dz)]))

    section(552.76, 449.00, 11, angle, 2.74)
    section(578.2, 448.83, 4, angle + math.pi, 2.71)
    section(587.03, 450.24, 3, angle + math.pi / 2, 2.74)
    for offset in (-5.24, 0, 5.24):
        row.append(reserved(round(556.31 + offset*c, 2), round(462.17 - offset*s, 2), angle + math.pi))
    pads.append(drive(5.86, [(549.94, 466.05), (562.67, 458.29)]))
    replace_row(stalls, box(549, 430, 614, 469), row)

    aisle = drive(7.83, [(541.35, 439), (550.8, 455.3), (552.43, 456.41),
                         (554.4, 455.91), (581.45, 439.27), (584.97, 435.55)])
    link = drive(6.35, [(578.3, 411), (579.97, 422.13), (584.46, 436.69),
                        (590.48, 447.42), (593.99, 450.26), (600.9, 451.52)])
    dock = Polygon([(591.34, 448.25), (600.54, 448.25), (604.32, 442.5),
                    (611.86, 442.5), (617.3, 458.4), (617.3, 469.5), (608.8, 469.5), (608.8, 471.7), (592.1, 471.7)])
    cut = Polygon([(537, 441), (578, 414), (590, 414), (621, 445),
                   (621, 477), (547, 477), (547, 451)])
    # The gate beside the three perpendicular bays fronts the same
    # approach. Fill the turning wedge before subtracting the landing.
    turn = Polygon([(575.8, 442.8), (583, 437.9), (591.2, 451.8),
                    (584.7, 455.35), (580.1, 448.98)])
    south_entry = drive(8.25, [(546.5, 460.5), (555.3, 454.97)])
    joined = sh.union_all([aisle, south_entry, link, dock, turn, *pads])
    return cut, joined.buffer(0.74).buffer(-0.74).difference(box(580, 459, 592.1, 470))


def school(stalls):
    # Measure the four stepped rows along the diagonal. The center
    # divider has two pedestrian breaks rather than a single long row.
    angle = 0.86
    c, s = math.cos(angle), math.sin(angle)

    def point(u, v):
        return round(302.6 + u*c + v*s, 2), round(291.6 + v*c - u*s, 2)

    def pad(left, right, top, bottom):
        return Polygon([point(left, top), point(right, top),
                        point(right, bottom), point(left, bottom)])

    row = []
    for u, v, count, a in [(0, 0, 19, angle), (0, 12, 16, angle+math.pi),
                           (2.65, 19.76, 6, angle), (24.4, 19.76, 2, angle),
                           (32.65, 19.76, 2, angle), (14.8, 33.7, 5, angle+math.pi)]:
        for i in range(count):
            row.append([*point(u + i*2.715, v), a, 0])
    replace_row(stalls, box(295, 245, 352, 306), row)
    aisles = sh.union_all([
        pad(-1.46, 50.42, -2.92, 9.25), pad(-1.46, 42.29, 8.4, 14.88),
        pad(1.2, 17.66, 16.86, 24), pad(22.93, 37.05, 16.86, 24),
        pad(1.2, 37.05, 22.4, 30.93), pad(13.3, 27.24, 30.5, 36.58),
    ])
    # At the inner curb the path through the arch has priority over
    # asphalt. Trim the two service corners to the actual return walls.
    return sh.union_all([
        box(353.55, 267.6, 381, 283.9),
        box(362.76, 283.9, 395, 306.4),
        box(358.93, 306.4, 395, 321.4),
    ]), aisles


def approaches(roads, stalls, network):
    for cut, surface in [wellness(stalls), academics(stalls), lot_eleven(stalls), school(stalls)]:
        roads = roads.difference(cut.difference(network)).union(surface.simplify(0.04))
    return roads


def walk_cuts():
    return sh.union_all([
        box(506, 470, 661, 558), box(641, 479, 672, 554),
        box(704, 591, 828, 696), box(747, 675, 829, 711),
        box(315, 569.03, 344.5, 644), box(344.5, 571, 383, 685),
    ])
