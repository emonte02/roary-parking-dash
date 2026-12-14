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


def build(lines):
    corridors = []
    tapers = []
    for parts in chains(lines):
        name = next((p[0] for p in parts if p[0]), "")
        oneway = parts[0][2]
        # Several garage approaches are tagged for 3-4 movements but fit just
        # two full lanes. Do not project the extra stripes through their curb.
        if not name and all(not p[3] and p[5] <= 3.6 for p in parts):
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
