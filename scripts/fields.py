"""Public athletics approaches in game metres, east and south positive."""

import math

import shapely as sh
from shapely.geometry import box

from south import drive, replace_row, rounded

# The old blue sliver is entirely inside the stands. Do not trim any of
# the real ponds north of SW 17th or at the east end of the soccer turf.
west_stand = box(684, 955, 698, 1044)


def approaches(roads, stalls, network):
    # One straight row on the east side of the stadium with an uninterrupted
    # return lane. Retain the ordering of all other spaces for occupancy.
    replace_row(stalls, box(880, 985, 889, 1037), [
        [884.28, round(987.32 + i * 2.78, 2), math.pi / 2, 0] for i in range(18)
    ])
    row = box(881.36, 985.87, 892.7, 1036.07)
    east = drive(7.6, [(892.38, 981.8), (892.38, 1044), (893.34, 1079.3)])
    # The south stands project beyond the two banks of parking. Follow
    # their curve round the central steps, linking every row to both exits.
    south = drive(7.1, [
        (654, 1079.9), (663.7, 1080), (684, 1087),
        (708, 1096.26), (726, 1101.82), (749, 1106),
        (768, 1107.32), (785, 1106.85), (807, 1103.82),
        (826, 1098), (846, 1091.1), (867, 1089.11), (891, 1089.1),
    ])
    cut = box(880.65, 985, 895.8, 1037)
    return roads.difference(cut.difference(network)).union(
        sh.union_all([rounded(row, 0.42), east, south]).simplify(0.035)
    )


def walk_cuts():
    # Remove obsolete through-walks inside the stands, new roofs and
    # courts. Matching replacement walks are also used by the overview.
    return sh.union_all([
        box(656.6, 948, 881.2, 1080), box(706, 923, 827, 1097),
        box(682, 934, 861, 960), box(744, 918, 811, 926),
        box(261, 439, 402, 479), box(377.5, 352, 437.7, 436),
        box(525, 234, 578, 281.8), box(428, 571, 536, 705),
        box(538, 574, 691, 705),
    ])
