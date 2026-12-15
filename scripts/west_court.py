"""The two West 2 court drives, West 3 apron and Lot 7 approach."""

import json
import math
from pathlib import Path

import shapely as sh
from shapely.geometry import Polygon, box

from south import replace_row


def approaches(roads, stalls):
    # Refit the diagonal detections to the marked east-west bays.
    # Leave both paths to the occupied buildings open at the head of the lot.
    east = math.pi / 2
    north_row = [
        [x + 0.045 * i, 889.72 + 2.75 * i, east, 0]
        for x in (355.76, 367.23, 373.06) for i in range(7)
    ]
    replace_row(stalls, box(352, 887, 390, 908), north_row)
    south_row = [
        [round(x + 0.038 * i, 3), round(917.82 + 2.72 * i, 2), east, 0]
        for x in (382.04, 387.69) for i in range(6)
    ]
    replace_row(stalls, box(380, 913, 391, 932), south_row)
    # Keep drive-through clearance west of the doorways and between
    # the last parked bumpers and the shallow covered walk.
    # Replace the superseded eight spaces beneath M06 with surveyed
    # court stalls before appending the rest. Keep other lots' draw order.
    court_row = [
        [round(284.1 + 2.87 * i, 2), round(920.4 - 0.063 * i, 3), 0.022, 0]
        for i in range(11)
    ]
    replace_row(stalls, box(1486, 181, 1492, 204), court_row)

    west_three = Path(__file__).parents[1] / "src/sites/W03-W03/drive-cut.json"
    court = Polygon(json.loads(west_three.read_text()))
    # Only the north end of each return touches the driving aisle.
    # The rear edge follows a straight post line then the diagonal gable.
    steel = Polygon([
        (261.8, 916.08), (277.68, 916.08), (277.68, 925.1), (316.14, 924.33),
        (316.14, 916.56), (346.54, 915.72), (346.8, 936.7), (345.4, 938.9),
        (336, 943.05), (279, 944.25), (270.5, 944.38), (270.5, 947.32), (261.8, 947.32),
    ])
    return sh.union_all([
        roads,
        box(272, 904, 330, 914),
        box(314, 907, 352.83, 915.4),
        box(352.75, 887.57, 382, 911),
        box(357, 914, 391, 932.4),
        box(325.7, 933.7, 355.2, 946.65),
        box(348, 932, 409.6, 941.42),
    ]).difference(sh.union_all([
        steel, court, box(354, 941.65, 410.5, 947.76),
    ]))


def walk_cuts():
    # The former U-turn is now on top of the two short south buildings.
    return box(384, 882.4, 405, 947)
