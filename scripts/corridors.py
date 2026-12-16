"""Join aligned ways before designing lane tapers, pavement and paint."""

import itertools
from collections import defaultdict

import numpy as np
from shapely.geometry import LineString, Point


def chains(lines):
    # Pair only the straightest continuations at a junction. OSM frequently
    # reverses a two-way street between two adjacent pieces of the same road.
    nodes = defaultdict(list)
    for i, (_, _, _, _, line, _) in enumerate(lines):
        for end in [0, -1]:
            p = np.array(line.coords[end])
            v = np.array(line.coords[1 if end == 0 else -2]) - p
            nodes[tuple(p)].append((i, end, v / np.linalg.norm(v)))
    pairs = {}
    for arms in nodes.values():
        options = []
        for i, a, u in arms:
            for j, b, v in arms:
                if i >= j or lines[i][2] != lines[j][2]:
                    continue
                if lines[i][2] and a == b:
                    continue
                score = -u.dot(v)
                same = lines[i][0] == lines[j][0]
                if score > (0.77 if same else 0.97):
                    options.append((score + 0.15 * same, (i, a), (j, b)))
        for _, a, b in sorted(options, reverse=True):
            if a not in pairs and b not in pairs:
                pairs[a], pairs[b] = b, a
    used = set()
    ends = [(i, e) for i in range(len(lines)) for e in [0, -1]]
    for i, end in sorted(ends, key=lambda x: x in pairs):
        if i in used or (lines[i][2] and end == -1):
            continue
        parts = []
        while i not in used:
            used.add(i)
            n, c, o, t, line, w = lines[i]
            parts.append((n, c, o, t, line if end == 0 else line.reverse(), w))
            other = pairs.get((i, -1 - end))
            if other is None:
                break
            i, end = other
        yield parts
    assert len(used) == len(lines)


def smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def runs(lengths, selected):
    # Only start/end a taper at a real change. Two adjacent 3-lane ways
    # must share one flush median, including through the way boundary.
    edges = np.flatnonzero(np.diff(np.r_[False, selected, False]))
    return lengths[edges].reshape(-1, 2)


def build(lines, *, include_unmarked=False):
    corridors = []
    tapers = []
    for parts in chains(lines):
        name = next((p[0] for p in parts if p[0]), "")
        oneway = parts[0][2]
        # Several garage approaches are tagged for 3-4 movements but fit just
        # two full lanes. Do not project the extra stripes through their curb.
        if not name and all(not p[3] and p[5] <= 3.6 for p in parts):
            if include_unmarked:
                # Keep the actual aisle axes available for map drops without
                # adding painted lanes or widening the underlying asphalt.
                for *_, line, width in parts:
                    points = [[x, z, width - 1.06, 0.0] for x, z in line.coords]
                    corridors.append([name, oneway, np.round(points, 3).tolist(), False])
            continue
        coords = [parts[0][4].coords[0]]
        for part in parts:
            coords.extend(part[4].coords[1:])
        spine = LineString(coords)
        # Keep curve vertices. Add extra stations on the straight approaches
        # where lanes join, so the asphalt and the paint use the same easing.
        distances = np.r_[0, np.cumsum(np.linalg.norm(np.diff(coords, axis=0), axis=1))]
        lengths = np.r_[0, np.cumsum([p[4].length for p in parts])]
        sizes = np.array([min(p[1], 2) if p[5] <= 3.6 else p[1] for p in parts])
        # On East Campus Circle these short two-lane gaps sit between adjacent
        # turn pockets. The county aerial shows a continuous outer curb.
        for i in range(1, len(parts) - 1):
            if (
                sizes[i] == 2
                and sizes[i - 1] == sizes[i + 1] == 3
                and parts[i][4].length < 24
            ):
                sizes[i] = 3
        changes = [s for i, s in enumerate(lengths[1:-1]) if sizes[i] != sizes[i + 1]]
        stations = list(distances)
        for s in changes:
            stations.extend(np.arange(max(s - 21, 0), min(s + 21, spine.length), 1.5))
        ds = np.unique(np.round(stations, 4))
        ds = ds[np.r_[np.diff(ds) > 0.04, True]]
        # Ease each added lane relative to the one immediately beneath it.
        # Using the narrowest section as the origin of every transition
        # makes a 3-to-4 taper kink halfway through a longer 2-to-4 road.
        width = np.full(ds.shape, min(sizes) * 1.59)
        for level in range(min(sizes) + 1, max(sizes) + 1):
            extra = np.zeros_like(ds)
            for a, b in runs(lengths, sizes >= level):
                gap = np.maximum(a - ds, ds - b)
                extra = np.maximum(extra, smooth(1 - gap / 19))
            width += 1.59 * extra
        median = np.zeros_like(ds)
        if not oneway:
            for a, b in runs(lengths, sizes % 2 == 1):
                gap = np.maximum(a - ds, ds - b)
                median = np.maximum(median, smooth((8 - gap) / 16))
        # The centre of an odd-lane street is a flush painted median with
        # turn pockets. Keep its ends tapered into the double yellow lines.
        median = 0.15 + 1.22 * median
        pts = np.array(
            [
                [*spine.interpolate(d).coords[0], w, m]
                for d, w, m in zip(ds, width, median)
            ]
        )
        corridors.append([name, oneway, np.round(pts, 3).tolist()])
        if changes:
            for a, b in itertools.pairwise(pts):
                if abs(a[2] - b[2]) > 0.0001 or (
                    a[2] >= 4.77 and b[2] >= 4.77 and np.linalg.norm(a[:2] - b[:2]) < 24
                ):
                    tapers.append(
                        Point(a[:2])
                        .buffer(a[2] + 1.06, quad_segs=6)
                        .union(Point(b[:2]).buffer(b[2] + 1.06, quad_segs=6))
                        .convex_hull
                    )
    return corridors, tapers


def align_lanes(lines, adjustments):
    """Apply lateral offsets in metres, preserving every shared junction."""
    adjusted = list(lines)
    for index, x, z, u, v, controls in adjustments:
        *meta, line, width = lines[index]
        points = np.array(line.coords)
        if not np.array_equal(points[[0, -1]].round(2), [[x, z], [u, v]]):
            raise ValueError(f"Recheck lane adjustment {index} against the new road network")
        stations = np.r_[0, np.cumsum(np.linalg.norm(np.diff(points, axis=0), axis=1))]
        anchors, shifts = np.array([(0, 0), *controls, (line.length, 0)]).T
        if np.any(np.diff(anchors) <= 0):
            raise ValueError(f"Invalid correction stations on lane {index}")
        # Long straight ways need intermediate stations too. Avoid introducing
        # two almost coincident samples beside a curve vertex.
        extra = anchors[np.min(abs(anchors[:, None] - stations), axis=1) > 0.5]
        distances = np.sort(np.r_[stations, extra])
        axis = np.column_stack([np.interp(distances, stations, col) for col in points.T])
        tangent = np.diff(axis, axis=0)
        tangent /= np.linalg.norm(tangent, axis=1)[:, None]
        normal = (tangent[:-1] + tangent[1:])[:, ::-1] * [-1, 1]
        normal /= np.linalg.norm(normal, axis=1)[:, None]
        axis[1:-1] += normal * np.interp(distances[1:-1], anchors, shifts)[:, None]
        adjusted[index] = (*meta, LineString(axis), width)
    return adjusted


def join_approaches(lines):
    """Meet the smoothed roundabouts and the outside southbound lane of SW 107th."""
    result = list(lines)
    # Curve smoothing can move a ring away from the original turnout.
    # Project onto the finished curve, leaving the other end of each approach fixed.
    for ring_id, approaches in [
        (43, [(66, -1), (71, -1), (135, -1)]),
        (48, [(132, 0), (133, 0), (145, -1)]),
    ]:
        ring = lines[ring_id][4]
        for index, end in approaches:
            *meta, line, width = lines[index]
            points = list(line.coords)
            tip = Point(points[end])
            if not ring.is_ring or tip.distance(ring) > 0.4:
                raise ValueError(f"Recheck roundabout approach {index}")
            points[end] = ring.interpolate(ring.project(tip)).coords[0]
            result[index] = (*meta, LineString(points), width)

    # The slip lane ends at the survey boundary. Ease it into the
    # southbound outside lane instead of continuing across the median.
    *meta, line, width = lines[202]
    if line.coords[-1] != (1717.3, 236.0) or meta[3] != "right":
        raise ValueError("Recheck the SW 107th right turn")
    turn = [(1719.3, 238.4), (1720.8, 240.8), (1721.8, 243.2),
            (1722.1, 245.4), (1722.2, 247.6)]
    result[202] = (*meta, LineString([*line.coords, *turn]), width)
    return result


def painted_medians(corridors):
    """Fit the two broad flush medians and return their new pavement envelopes.

    The aerial shows two through lanes here, separated by a striped centre
    area. Keep the adjoining two-lane junctions and their lane counts intact.
    """
    sections = [
        ("East Campus Circle", (1480.5, 324.2), (1527.9, 264.7), 1.95),
        ("Southwest 17th Street", (1191.9, 949.9), (1514.1, 877), 1.8),
    ]
    patches = []
    for name, start, end, half in sections:
        for road, oneway, path, *_ in corridors:
            if road != name or oneway:
                continue
            xy = [tuple(p[:2]) for p in path]
            if start not in xy or end not in xy:
                continue
            lo, hi = sorted((xy.index(start), xy.index(end)))
            spine = LineString(xy[lo:hi+1])
            distances = np.r_[0, np.cumsum(np.linalg.norm(np.diff(spine.coords, axis=0), axis=1))]
            # Retain all source vertices, including both junction stations.
            extra = np.arange(2, spine.length, 2)
            extra = extra[np.min(abs(distances[:, None] - extra), axis=0) > 0.4]
            stations = np.sort(np.r_[distances, extra])
            blend = smooth(np.minimum(stations, spine.length - stations) / 19)
            rows, disks = [], []
            for d, t in zip(stations, blend):
                p = spine.interpolate(d)
                median = 0.15 + (half - 0.15) * t
                edge = median + 3.03
                rows.append([p.x, p.y, edge, median])
                disks.append(p.buffer(edge + 1.06 - 0.35*t, quad_segs=6))
            path[lo:hi+1] = np.round(rows, 3).tolist()
            patches.extend(a.union(b).convex_hull for a, b in itertools.pairwise(disks))
            break
        else:
            raise ValueError(f"Recheck painted median on {name}")
    # Panther Garage already has a three-lane envelope. Ease out the
    # painted separator within that curb pair, retaining the entrance taper.
    for road, oneway, path, *_ in corridors:
        if road != "East Campus Circle" or oneway:
            continue
        xy = [tuple(p[:2]) for p in path]
        if (653.2, 362.4) not in xy or (652.1, 335.7) not in xy:
            continue
        for p in path:
            if 649 < p[0] < 655 and 335.7 < p[1] < 362.4:
                weight = smooth(min(p[1] - 335.7, 362.4 - p[1]) / 10)
                p[3] = round(float(p[3] + 0.38 * weight), 3)
        break
    return patches


def north_approaches(lines):
    """Use straight four-lane carriageways across SW 8th, including the NW section."""
    result = list(lines)
    nodes = {}
    pavement = []
    for i, (name, count, oneway, turns, line, width) in enumerate(lines):
        if name != "Southwest 8th Street":
            continue
        start, end = line.coords[0], line.coords[-1]
        # Hold the two Snapper Creek junctions and the westbound 112th
        # and 109th junctions. Each carriageway has one constant bearing.
        east = end[0] > start[0]
        x0, z0, slope = (718.8, 61.9, -1 / 50.5) if east else (934.5, 36.5, -9.1 / 386.9)
        for point in (start, end):
            x = point[0]
            nodes[point] = (x, z0 + (x - x0) * slope)
        axis = LineString([nodes[start], nodes[end]])
        # Retain the outside turn movements, dropping surplus blank slots.
        if turns:
            moves = turns.split("|")
            while len(moves) > 4:
                moves.pop(next(k for k, v in enumerate(moves) if v in ("", "none")))
            turns = "|".join(moves)
        result[i] = (name, 4, oneway, turns, axis, 7.42)
        pavement.append(axis.buffer(7.42, cap_style="flat"))

    # Keep side streets attached to the same revised junctions.
    for i, (name, count, oneway, turns, line, width) in enumerate(lines):
        if name == "Southwest 8th Street":
            continue
        points = list(line.coords)
        southbound = name == "Southwest 109th Avenue" and points[0] == (1315.2, 49.9)
        if not southbound and points[0] not in nodes and points[-1] not in nodes:
            continue
        for k in (0, -1):
            points[k] = nodes.get(points[k], points[k])
        if southbound:
            # Follow the inner divider south of the turn-only lane.
            points[1:-1] = [(1316.8, 66), (1316.95, 78), (1317.5, 90), (1318.2, 101)]
        if points == list(line.coords):
            continue
        axis = LineString(points)
        result[i] = (name, count, oneway, turns, axis, width)
        pavement.append(axis.buffer(width, cap_style="flat"))
    return result, pavement
