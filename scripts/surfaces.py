"""Shared ground-level corrections in campus metres east and south.

Check visible curb returns and walkway widths against the Miami-Dade
orthophoto in scripts/aerial.py. Only simplified game shapes belong here.
"""
import json
from pathlib import Path

import shapely as sh


# Public game edits only. Keys are vertices of the existing generated mesh,
# with a displacement in metres. Links use [width, start, ..., end].
_adjustments = json.loads(Path(__file__).with_name("surface-adjustments.json").read_text())


bay_edges = _adjustments["bayEdges"]


def _adjust_edges(records, layer):
    shifts = {(x, z): (dx, dz) for x, z, dx, dz in _adjustments[layer]}
    result = []
    for rings in records:
        updated = []
        for ring in rings:
            points = []
            for x, z in ring:
                delta = shifts.pop((x, z), None)
                if delta:
                    x, z = round(x + delta[0], 2), round(z + delta[1], 2)
                points.append([x, z])
            updated.append(points)
        if not sh.Polygon(updated[0], updated[1:]).is_valid:
            raise ValueError(f"Invalid {layer} surface near {updated[0][0]}")
        result.append(updated)
    if shifts:
        raise ValueError(f"Recheck {layer} adjustments against the changed mesh at {next(iter(shifts))}")
    return result


def _merge(records, patches, cuts=()):
    """Rebuild only touched components. Preserve distant rings and all holes."""
    mask = sh.union_all(cuts)
    fill = sh.union_all(patches)
    zone = mask.union(fill)
    sh.prepare(zone)
    keep, parts = [], [fill]
    for rings in records:
        poly = sh.Polygon(rings[0], rings[1:])
        if not poly.is_valid:
            poly = poly.buffer(0)
        elif not zone.intersects(poly):
            keep.append(rings)
            continue
        parts.append(poly.difference(mask))
    merged = sh.union_all(parts, grid_size=0.01)
    for poly in sh.get_parts(merged):
        poly = sh.orient_polygons(poly, exterior_cw=True)
        keep.append([list(r.coords)[:-1] for r in [poly.exterior, *poly.interiors]])
    return keep


def drives(roads, stalls):
    # PG6's east exit curves into the southbound lane. The two apparent
    # spaces across the zebra belong in the diagonal row past the island.
    row_centers = {
        (1166.85, 154.22): 171.8,
        (1166.85, 157.05): 175.35,
        (1170.19, 181.1): 178.9,
        (1171.87, 183.26): 182.45,
    }
    for i, (x, z, _, level, *meta) in enumerate(stalls):
        if level == 0 and (x, z) in row_centers:
            stalls[i] = [1171.0, row_centers.pop((x, z)), 2.04, level, *meta]
    if row_centers:
        raise ValueError("Recheck the PG6 east exit against the source stalls")
    exit_turn = sh.Polygon([
        (1161, 147), (1181, 147), (1181, 167), (1173.7, 167),
        (1173.5, 162), (1172.8, 159.8), (1171.2, 157.6),
        (1169, 156.4), (1166, 156), (1161, 156),
    ])
    row = sh.Polygon([(1167.6, 169.9), (1173.5, 166.8), (1180, 167),
                      (1180, 184), (1169, 185.5), (1167.6, 184)])
    # PC service vehicles enter behind the north bend of the turnaround.
    loading = sh.Polygon([
        (1192, 703), (1198, 703), (1202, 706.3), (1205, 706.4),
        (1205, 711.7), (1203, 711.7), (1202.1, 712.5),
        (1201.9, 714), (1197, 714), (1193, 709),
    ])
    merged = _merge(roads, [exit_turn, row, loading], [sh.box(1163, 152, 1170, 159)])
    return panther_drives(_adjust_edges(merged, "roads"))


def panther_drives(roads):
    # PG3's southeast portal is a single outbound lane. Remove both
    # spurious connections to SW 11th and the parallel strip to the north.
    verge = sh.Polygon([
        (626, 333.9), (641, 333.9), (644, 334.6), (646, 336),
        (646.8, 338), (647, 356), (647.4, 362), (647.6, 365.3),
        (651, 367.5), (651, 372.5), (652, 375), (658, 393),
        (660, 400), (658, 405), (650, 408.7), (642, 409.7),
        (625, 408.4), (625, 375), (627, 372.5), (627, 367.5),
    ])
    exit_lane = sh.Polygon([
        (626.8, 367.5), (645, 367.5), (647, 367), (648.4, 365.4),
        (649, 363.5), (654, 363.5), (659, 378), (652, 378),
        (650.4, 375), (648.4, 373.2), (646, 372.5), (626.8, 372.5),
    ])
    # Flared corners around the skew intersection, including the east
    # arm into the lot. Keep the through lanes inside the curb returns.
    junction = sh.Polygon([
        (625, 409.5), (638, 409.5), (646, 408.5), (650, 407),
        (653, 405), (654.5, 403), (655, 400), (654.5, 397),
        (650.5, 375), (654, 375), (667, 395), (671, 395),
        (680, 390), (683, 396), (676, 401), (674, 404),
        (674, 408), (676, 416), (667, 426), (663, 420),
        (660.5, 418), (658, 416.8), (655, 416.6), (644, 418),
        (631, 418), (625, 417),
    ])
    return _merge(roads, [exit_lane, junction], [verge])


def walks(paths):
    # West of the library the narrow lake path flares into the palm walk.
    # Remove the doubled, tapering ends before joining the two widths.
    mall = sh.Polygon([
        (1047, 513.6), (1062, 513.4), (1071, 512.2), (1086, 511.7),
        (1093, 510.9), (1099, 509), (1102, 507), (1108, 507),
        (1108, 513.7), (1102, 513.7), (1099, 516), (1093, 514.6),
        (1086, 514.2), (1071, 514.7), (1062, 515.7), (1047, 515.9),
    ])
    # Preserve the short spur toward the garden south of the promenade.
    spur = sh.LineString([(1062.3, 514.6), (1060.5, 518.2)]).buffer(0.85)
    # Under the Ryder canopy the exact paving edges are inferred.
    # Follow the tangent of the surviving arc and keep the planting beds open.
    arc = sh.LineString([(938, 487.2), (943, 485.8), (948, 485.3),
                         (954, 484.8)]).buffer(1.15)
    link = sh.LineString([(974.8, 495.2), (980, 494.1), (985, 493.6),
                          (993, 493.5)]).buffer(1.17)
    garden = sh.LineString([(936, 504.1), (948, 503.1), (955, 502.3),
                            (968, 500.7)]).buffer(1.65)
    return _merge(paths, [mall, spur, arc, link, garden],
                  [sh.box(1049, 510.5, 1095, 519), sh.box(945, 500, 957, 505)])


def _walk(width, *points):
    """Keep the ends square at thresholds and round the outside of bends."""
    return sh.LineString(points).buffer(width / 2, cap_style="flat", quad_segs=4)


def courtyard_walks(paths):
    # Remove the old map fragments across each lawn before rebuilding it.
    # Overlap adjoining routes at the actual junctions, then dissolve them
    # so the map, grass exclusions and 3D mesh share the same garden holes.
    cuts = [
        sh.box(1223, 684, 1308, 748),
        sh.box(1240, 748, 1304, 764),
        sh.box(1029, 193, 1162, 225),
        sh.box(1032, 225, 1165, 276),
        sh.box(1164, 225, 1180, 261),
        sh.box(1000, 562, 1072, 648),
        sh.box(1012, 640, 1069, 672),
        sh.box(1070, 665, 1099, 698),
        sh.box(990, 663, 1017, 677).intersection(sh.Polygon([
            (990, 663), (1017, 663), (1017, 682), (990, 668),
        ])),
    ]

    # Graham's planter court has two forks, one entering the low arcade
    # and one feeding the high passage. Avoid thin tabs under the palms.
    graham = [
        sh.box(1223, 683, 1308, 690.8),
        _walk(4.4, (1222, 690), (1231, 690), (1231, 683)),
        _walk(3.6, (1247.5, 689), (1247.3, 710), (1246.9, 754)),
        _walk(2.5, (1233, 689), (1247.5, 699.6), (1258, 690)),
        _walk(2.6, (1247.5, 699.6), (1256.3, 708), (1256.3, 710)),
        _walk(3.6, (1272.8, 689), (1272.8, 710), (1272.25, 758.5)),
        _walk(5.2, (1293, 689), (1306, 702.4)),
        _walk(3, (1213, 710), (1307, 710)),
        _walk(2.4, (1306, 691), (1306, 756)),
        _walk(2.4, (1272.25, 758.5), (1306, 721)),
        _walk(2.7, (1272.25, 758.5), (1306, 777)),
        sh.Point(1272.25, 758.5).buffer(5.65, quad_segs=8),
        sh.box(1244.3, 751, 1249, 756.6),
    ]

    # Tech Station's curved south walk and the loop around its corner lawn.
    # Keep the two bridge piers outside the clear centre of the crossing.
    garage = [
        _walk(3.2, (1046, 193), (1046, 205.5)),
        _walk(3.3, (1028, 217.9), (1035, 216), (1046, 205.5),
              (1053.4, 210.5), (1057, 214), (1062, 216), (1070, 216.6),
              (1079, 216.1), (1086, 215.1), (1091, 213.6), (1102, 207)),
        _walk(2.6, (1035, 216), (1038, 220.4), (1044, 221.8),
              (1050, 221.4), (1054, 219.5), (1057, 214)),
        _walk(3.5, (1102, 205.2), (1102, 207), (1110, 209),
              (1124, 209.7), (1140, 207.3), (1157, 205.3), (1164, 205.3)),
        _walk(2.5, (1157, 204), (1157, 209)),
        _walk(2.4, (1030, 228.5), (1034, 226), (1038, 220.4)),
        _walk(2.2, (1164, 205.5), (1164, 198), (1161, 195)),
        _walk(2.4, (1157, 205.3), (1165, 207.6), (1171, 207.4)),
    ]

    # South of University Drive the crosswalk interrupts the sidewalk.
    # The two legs at the PCA workshop reach CW3 on either side of its lawn.
    studios = [
        _walk(2.3, (1036, 253), (1043, 253.2), (1052, 250.2), (1074, 245.5),
              (1092, 241), (1107, 236.5)),
        _walk(2.7, (1111, 235.8), (1130, 232), (1145, 229.6), (1168, 227),
              (1173, 224)),
        _walk(3.6, (1168, 227), (1168, 239), (1172, 246), (1172, 262)),
        _walk(2.5, (1162.75, 239.8), (1162.75, 236.6), (1168, 236.6)),
        _walk(2.6, (1130, 232), (1141, 238), (1154, 241.5)),
        _walk(2.4, (1047, 252), (1050.5, 258.5), (1067.7, 275.8), (1068, 277.5)),
        _walk(2.2, (1050.5, 258.5), (1051.5, 278)),
        _walk(2.2, (1068, 277.5), (1082, 243.5)),
        _walk(2.4, (1101.4, 277.5), (1101.4, 256)),
        _walk(3.6, (1100.3, 257), (1119, 257)),
        _walk(2.4, (1124, 257), (1136, 257), (1141, 258), (1144.5, 258)),
        _walk(2, (1030, 247.7), (1036, 247)),
        _walk(2.8, (1036, 244.5), (1036, 254), (1044, 254), (1047, 252)),
    ]

    # Lake edge, diagonal to Lot 15 and the shaded Maison garden.
    maison = [
        sh.Polygon([(990, 603), (998, 599), (1010, 609), (999, 621)]),
        _walk(4.9, (999, 621), (1015, 605), (1034, 587), (1050, 571), (1067.5, 553.5)),
        _walk(3.7, (1067.5, 554), (1067.5, 590)),
        _walk(3.8, (1050, 571), (1067.5, 590)),
        _walk(3.6, (1010, 674), (1024, 658.8), (1047, 658.1),
              (1047, 630), (1049, 624), (1053, 620), (1065, 610.3), (1067.5, 610.3)),
        _walk(2.2, (1047, 658), (1067.5, 643)),
        _walk(3, (1024, 658.8), (1047, 646.6)),
        _walk(3, (1067.5, 609), (1067.5, 645), (1076, 645)),
        _walk(1.5, (1027, 596), (1047, 613), (1053, 620)),
        _walk(3.5, (1052.5, 709.5), (1099, 662), (1099, 650)),
        _walk(2.4, (1010, 684), (1015, 676), (1014, 670)),
    ]
    return _merge(paths, [*graham, *garage, *studios, *maison], cuts)


def campus_walks(paths, roads):
    """Join approaches to the shared mesh, ending each landing at the curb."""
    paths = _adjust_edges(courtyard_walks(walks(paths)), "walks")
    links = [_walk(width, *points) for width, *points in _adjustments["links"]]
    # Include exterior floors also drawn by individual site models so the
    # minimap and landscaping use the same continuous pavement.
    landings = [sh.Polygon(shell, holes) for shell, *holes in _adjustments["landings"]]
    # Keep zebra stripes, lane paint and asphalt visible through the crossing.
    # The game mesh rounds to centimetres. Tuck the lower walk 2 cm under
    # the higher asphalt so independent rounding cannot leave grass at a curb.
    additions = sh.union_all([*links, *landings]).difference(roads.buffer(-0.02, quad_segs=1))
    return panther_walks(_merge(paths, [additions]), roads)


def panther_walks(paths, roads):
    # The four landings connect the garage sidewalk, the arena lot
    # sidewalk and both sides of SW 11th to the crossing perimeter.
    corners = [
        _walk(3.2, (651.3, 386), (652, 391), (653.6, 400), (652, 404), (646, 407)),
        _walk(3.2, (650, 419), (658, 417.8), (662.5, 421.6)),
        _walk(3, (668.5, 387), (671, 393.5), (676, 391)),
        _walk(3, (678, 404), (675.8, 406), (678, 414)),
        _walk(2, (645, 359), (646, 367.5), (648.6, 376), (654, 393)),
    ]
    area = sh.box(623, 334, 683, 425)
    asphalt = roads.intersection(area).buffer(-0.02, quad_segs=1)
    return _merge(paths, [sh.union_all(corners).difference(asphalt)], [asphalt])


def median_surfaces(road_rings, paths, patches):
    """Widen the roadway and retain sidewalk width along existing walks only."""
    extension = sh.union_all(patches, grid_size=0.01).simplify(0.05)
    updated = _merge(road_rings, [extension])
    asphalt = sh.union_all([sh.Polygon(r[0], r[1:]) for r in updated])
    walk = sh.union_all([sh.Polygon(r[0], r[1:]) for r in paths])
    # Carry existing walks around the curb, without bridging across side streets.
    fringe = extension.buffer(1.85).difference(asphalt.buffer(-0.02))
    outside = fringe.intersection(walk.buffer(1.5, quad_segs=3)).simplify(0.035)
    return updated, _merge(paths, [outside], [extension.buffer(-0.02)])


def entrance_surfaces(roads, paths):
    """Keep the two gateway gardens, arches and divided drives in one frame."""
    # Continue the SW 112th splitter towards the crossing. Only the tapered
    # nose changes. Keep both carriageways, including the exit turn pocket.
    island = sh.Polygon([
        (939.34, 105.12), (939.23, 79.5), (939.36, 79.12), (939.73, 78.92),
        (940.05, 78.91), (940.48, 79.11), (940.66, 79.52), (940.86, 93),
        (942.54, 104.99), (943.71, 110.48), (943.92, 116.4), (941, 116.4),
        (939.6, 106.5),
    ])
    (splitter,) = (
        hole for rings in roads for hole in rings[1:]
        if any(x == 940.87 and z == 103.45 for x, z in hole)
    )
    extended = sh.Polygon(splitter).union(island, grid_size=0.01)
    splitter[:] = list(sh.orient_polygons(extended).exterior.coords)[:-1]

    # Remove automatic sidewalk loops around the palm beds. Run the two
    # street walks through the stonework and preserve the crossing landings.
    cuts = [
        sh.box(937.9, 73.9, 946, 148),
        sh.box(888, 78, 930.5, 116), sh.box(953.6, 78, 995, 116),
        sh.box(1621, 771.6, 1720, 794.68), sh.box(1621, 802.6, 1710, 809.6),
        sh.box(1621, 818.6, 1721.5, 835.1), sh.box(1719, 827, 1726, 835.5),
    ]
    links = [
        _walk(1.84, (929.33, 76.8), (928.17, 111), (928.17, 116), (929.48, 122)),
        _walk(1.84, (954.78, 76.8), (955.95, 111), (955.95, 116), (954.62, 122)),
        _walk(1.85, (1620.5, 785.25), (1660, 786.4), (1703.24, 788.53), (1724, 789.54)),
        _walk(1.85, (1701.45, 830.25), (1726, 831.49)),
        # Keep the southern lawn spur at the palm walk, and the short
        # approach to the north planting bed and curb beside the tower.
        _walk(1.28, (1632, 827.4), (1632.65, 835.35)),
        _walk(2, (1704.4, 792.7), (1704.6, 788.7)),
        _walk(1.2, (1719.1, 783.2), (1715.3, 783)),
        _walk(1.8, (1715.5, 783.1), (1713.5, 782), (1702.9, 781.2)),
    ]
    return roads, _merge(paths, links, cuts)


def crossing_landings(paths):
    # Concrete only. Stop just beneath the asphalt lip so the car mask,
    # edge stripes and the protected verge between crossings stay intact.
    links = [
        (3.2, (953.1, 75.8), (955.3, 75.8)),
        (3.2, (1726.1, 825), (1726.2, 827.2)),
        (3.2, (1028.3, 226.1), (1032.3, 226.1)),
        (3.2, (1105.6, 235.5), (1103.7, 236.5)),
        (3.2, (1324.6, 789), (1326.2, 789)),
        (3.2, (1420.7, 730.5), (1422.5, 730.5)),
        (3.2, (787.7, 906.4), (787.7, 904.6)),
        (3.2, (646, 952.2), (643.2, 952.7)),
    ]
    # The east walk crosses the side streets at grade. Rejoin the
    # ramps while keeping the concrete below the asphalt.
    east = _walk(
        2.1,
        (1741.5, 54),
        (1742, 215),
        (1747.7, 343),
        (1750, 381),
        (1768.6, 787),
        (1769.2, 835),
        (1785, 1150),
        (1798.5, 1427),
    )
    links.extend(
        [
            (3.2, (1709.4, 342.4), (1712, 342.5)),
            (3.2, (1745.6, 343), (1748, 343)),
            (3.2, (1747.3, 381), (1750, 381)),
            (3.2, (1763.5, 789), (1768.8, 789)),
            (3.2, (1766.2, 834), (1769.6, 834)),
            (3.2, (1727.4, 834), (1730, 834)),
        ]
    )
    # Carry the lake-side walk around the change in direction behind
    # the ball-field stalls. Stay on the verge through the entire bend.
    field = _walk(1.85, (544, 945.6), (560.2, 952), (565, 953.6),
                  (575.8, 956.7), (595.5, 961.4), (601.8, 962.2))
    # Lot 9 has a single walk following the long diagonal median. Remove
    # the two disconnected pieces, one of which crossed the parking row.
    median = _walk(
        1.8, (701.6, 396.8), (713, 389.6), (717.2, 385.8),
        (767, 354.8), (783, 345.1), (792, 341.3), (805.8, 338.1),
    )
    return _merge(
        paths, [east, field, median, *[_walk(width, a, b) for width, a, b in links]],
        [sh.box(725, 373, 739, 383), sh.box(757, 344, 783, 361)],
    )
