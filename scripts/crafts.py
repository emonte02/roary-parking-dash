"""Fine arts service loop and the detached west glasshouse."""

import shapely as sh
from shapely.geometry import box

from south import drive


def approaches(roads):
    # The north and south aprons wrap the bays. The west fence separates
    # the field and the south return ends inside the yard, before parking.
    trimmed = roads.difference(sh.union_all([
        box(264, 951, 299.5, 1005),
        box(267, 992, 427.8, 998.2),
    ]))
    return sh.union_all([
        trimmed,
        box(295.65, 949.6, 299.4, 996.91),
        box(295.65, 957.98, 302.4, 962.82),
        box(297.2, 962.75, 300, 963.6),
        drive(4.10, [(302, 960.36), (385.9, 959.85), (420, 959.55), (426, 959.55)]),
        box(320.12, 995.6, 345.3, 1000.6),
        box(270, 993.72, 303.45, 997.75),
        box(298.5, 991.44, 301.18, 994.52),
        drive(4.06, [(298, 995.82), (307.4, 995.71), (320, 995.43),
                     (347.7, 994.79), (367.3, 994.20), (392.7, 993.84),
                     (424, 993.07), (432, 993.05)]),
    ])


def walk_cuts():
    # Replaced by the studio slabs, the nursery crossing between fences
    # and the walk between the painting studio and the training center.
    return sh.union_all([
        box(298.6, 963, 374.2, 994.2),
        box(551.3, 826.5, 572.2, 831.5),
        box(276.6, 499.12, 305.72, 540.54),
    ])
