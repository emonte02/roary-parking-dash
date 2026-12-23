"""SW 107th Avenue, beyond the eastern limit of the street extract."""

import numpy as np
import shapely as sh

NAME = "SW 107th Ave"
# Southing, centre of reservation, and separation to each three-lane axis.
# The flush turning areas narrow to planted splitters. Keep the campus
# entrances, the median breaks and the south service road distinct.
PROFILE = [
    (20, 1721, 8.5),
    (100, 1722, 8.5),
    (180, 1724, 8.5),
    (225, 1726, 8.5),
    (250, 1727, 8.5),
    (327, 1731.5, 8.5),
    (366, 1732, 8.5),
    (465, 1734, 8.5),
    (515, 1736, 8.5),
    (570, 1740, 9.6),
    (635, 1743, 9.6),
    (690, 1745, 8.5),
    (810, 1749, 8.5),
    (900, 1752, 8.5),
    (950, 1755, 8.5),
    (1040, 1760, 8.5),
    (1120, 1765, 8.5),
    (1210, 1771, 7.6),
    (1280, 1773, 7.6),
    (1420, 1779, 7.6),
]


def divided_avenue(lanes, corridors):
    # Replace the coarse construction envelope only after the original
    # survey has been fitted. Both steering and paint use the same axes.
    if lanes[-1][0] != NAME:
        raise ValueError("Check the eastern perimeter lane")
    lanes.pop()
    corridors[:] = [c for c in corridors if c[0] != NAME]
    for side in (-1, 1):
        path = [[round(x + side * w, 2), z] for z, x, w in PROFILE]
        if side > 0:
            path.reverse()
        lanes.append([NAME, 3, True, "", path, 5.83])
        corridors.append([NAME, True, [[x, z, 4.77, 0.15] for x, z in path]])


def reservation(records):
    southings, centres, _ = np.array(PROFILE).T

    def strip(start, end, radius):
        stations = [
            start + radius,
            *[s for s in southings if start + radius < s < end - radius],
            end - radius,
        ]
        spine = sh.LineString([(np.interp(z, southings, centres), z) for z in stations])
        curb = spine.buffer(radius, quad_segs=4)
        return [
            [round(x, 2), round(z, 2)]
            for x, z in list(sh.orient_polygons(curb).exterior.coords)[:-1]
        ]

    # Trim the former SW 8th median and the slip island back to the
    # through lanes. Only rebuild rings touching the new envelope.
    envelope = sh.union_all(
        [
            sh.LineString([(x + side * w, z) for z, x, w in PROFILE]).buffer(
                5.95, cap_style="flat"
            )
            for side in (-1, 1)
        ]
    )

    def outline(poly):
        return [[round(x, 2), round(z, 2)] for x, z in list(poly.exterior.coords)[:-1]]

    result = []
    matched = False
    for rings in records:
        if [1767.72, 1427.7] not in rings[0]:
            result.append(rings)
            continue
        # Remove leftover fragments of the old divider under the northbound
        # lanes. The long verge west of the street protects the service road.
        matched = True
        boundary = rings[0]
        a, b = boundary.index([1748.0, 1396.82]), boundary.index([1784.9, 1427.7])
        # Keep the service road separate to the south edge of the map.
        boundary = (
            boundary[: a + 1]
            + [
                [1746, 1350],
                [1747, 1331],
                [1748, 1329],
                [1759, 1329],
                [1760.6, 1331],
                [1765, 1427.7],
            ]
            + boundary[b:]
        )
        outer = sh.Polygon(boundary).union(envelope)
        kept = [outline(sh.orient_polygons(outer, exterior_cw=True))]
        for r in rings[1:]:
            p = sh.Polygon(r)
            x, z = p.centroid.coords[0]
            if (
                (z > 1100 and x > 1758)
                or (1750 < x < 1760 and 930 < z < 940)
                or (1717 < x < 1724 and 350 < z < 380)
            ):
                continue
            if p.intersects(envelope):
                for part in sh.get_parts(p.difference(envelope)):
                    if part.area > 5:
                        kept.append(outline(sh.orient_polygons(part)))
            else:
                kept.append(r)
        for args in [
            (196, 222, 1.5),
            (244, 351, 2.15),
            (391, 511, 1.1),
            (525, 638, 2.9),
            (660, 783, 1.7),
            (894, 921, 1.4),
            (975, 1068, 1.05),
            (1154, 1206, 1.05),
            (1242, 1419, 1.1),
        ]:
            kept.append(strip(*args))
        shape = sh.Polygon(kept[0], kept[1:])
        if not shape.is_valid:
            raise ValueError(sh.is_valid_reason(shape))
        result.append(kept)
    if not matched:
        raise ValueError("Recheck the southern SW 107th boundary")
    return result
