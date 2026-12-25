"""Round the shared asphalt outline after registered site and curb edits."""

from itertools import pairwise

import numpy as np
import shapely as sh
from scipy.ndimage import gaussian_filter1d


def curved_ring(ring, streets):
    points = np.asarray(ring, dtype=float)
    near = sh.contains_xy(streets, *points.T)
    if not near.any():
        return ring
    # Sample by distance, so long straights carry the same weight as dense
    # survey vertices on either side of a driveway. Wrap around closed islands.
    lengths = np.linalg.norm(np.roll(points, -1, axis=0) - points, axis=1)
    stations = np.r_[0, np.cumsum(lengths)]
    perimeter = stations[-1]
    count = max(8, int(np.ceil(perimeter / 0.2)))
    step = perimeter / count
    s = np.arange(count) * step
    loop = np.vstack([points, points[0]])
    samples = np.column_stack([np.interp(s, stations, col) for col in loop.T])
    inside = sh.contains_xy(streets, *samples.T)
    # Integrate direction changes over a wider span on gentle bends. At
    # tight returns use the shortest fit that preserves the curb controls.
    smooth = samples.copy()
    for radius in (0.36, 0.65, 1.25, 2.5, 5):
        fit = gaussian_filter1d(samples, radius / step, axis=0, mode="wrap")
        error = np.linalg.norm(fit - samples, axis=1)
        # Average the residual over the same span to avoid abrupt changes
        # of filter width at the start and end of a bend.
        local = gaussian_filter1d(error, radius / step, mode="wrap")
        weight = 1 / (1 + (local / 0.22) ** 4)
        smooth += weight[:, None] * (fit - smooth)
    fade = gaussian_filter1d(inside.astype(float), 1.5 / step, mode="wrap")
    smooth = samples + (smooth - samples) * np.maximum(0, 2 * fade - 1)[:, None]
    # Keep the original vertices outside the street envelope. This protects
    # parking stalls, garage portals and flush aprons sharing the same polygon.
    keep = ~near
    order = np.argsort(np.r_[stations[:-1][keep], s[inside]])
    joined = np.vstack([points[keep], smooth[inside]])[order]
    if len(joined) < 3:
        return ring
    # Simplify only the fitted spans. Retain original parking and path
    # vertices exactly, even those within the curve tessellation tolerance.
    fixed = np.flatnonzero(order < keep.sum())
    if not len(fixed):
        outline = sh.LinearRing(joined).simplify(0.016)
        return np.round(outline.coords[:-1], 3).tolist()
    result = []
    for a, b in zip(fixed, np.r_[fixed[1:], fixed[0] + len(joined)]):
        if b == a + 1:
            result.append(joined[a].tolist())
        else:
            span = joined[np.arange(a, b + 1) % len(joined)]
            curve = sh.LineString(span).simplify(0.016)
            result.extend(np.round(curve.coords[:-1], 3).tolist())
    return result


def lane_clearance(lanes):
    # Check the same half-metre surface cells as the driving mask, including
    # the outer tyre paths. Keep the full registered carriageway open.
    cells = []
    for _, _, _, _, path, width in lanes:
        for a, b in pairwise(path):
            delta = np.subtract(b, a)
            length = np.linalg.norm(delta)
            if not length:
                continue
            tangent = delta / length
            normal = np.array([-tangent[1], tangent[0]])
            axis = a + np.arange(0, length, 0.5)[:, None] * tangent
            for offset in (0, width - 0.65, 0.65 - width):
                cells.append(np.floor(2 * (axis + normal * offset) + 0.5) / 2)
    return np.vstack(cells)


def smooth_roads(records, lanes):
    streets = sh.union_all(
        [sh.LineString(path).buffer(width + 2.4) for _, _, _, _, path, width in lanes]
    )
    # Preserve surveyed thresholds and fixed objects on narrow verges.
    controls = [
        (941.4, 113.12, 4),  # north gate centre pier
        (1463, 461, 7),  # medical service crossing and bridge landing
        (669.25, 393.7, 2),  # PG3 pedestrian scramble
        (554.7, 442.31, 2),  # arena planting strip
        (1577.6, 790.8, 2),  # SW 16th yield sign
        (1545.3, 778.4, 2),
        (1533.4, 802.5, 2),
        (1536.8, 824.2, 2),  # roundabout palms
        (1510.2, 802.3, 2),
        (401.5, 861, 2),  # stadium stop bar
    ]
    # The Class Dash pickup pads are registered to these curb edges.
    controls.extend(
        (x, z, 3.5)
        for x, z in [
            (1323, 223),
            (1482, 625),
            (1458, 583),
            (1482, 607),
            (1101, 229),
            (1557, 208),
            (933, 121),
        ]
    )
    streets = streets.difference(
        sh.union_all([sh.Point(x, z).buffer(r) for x, z, r in controls])
    )
    sh.prepare(streets)
    cells = lane_clearance(lanes)
    result = []
    for group in records:
        envelope = streets
        original = sh.Polygon(group[0], group[1:])
        protected = cells[sh.contains_xy(original, *cells.T)]
        for _ in range(4):
            rings = [curved_ring(ring, envelope) for ring in group]
            polygon = sh.Polygon(rings[0], rings[1:])
            lost = protected[~sh.contains_xy(polygon, *protected.T)]
            if not len(lost):
                break
            envelope = envelope.difference(sh.MultiPoint(lost).buffer(2))
            sh.prepare(envelope)
        else:
            raise ValueError("Road fit clips a registered lane")
        if not polygon.is_valid:
            raise ValueError(sh.is_valid_reason(polygon))
        result.append(rings)
    return result
