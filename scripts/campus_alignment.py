"""Apply reviewed MMC ground geometry after the local site corrections.

Only simplified game coordinates are stored here. The MMC 12-08-26 pavement,
sidewalk and paint layers were registered and compared locally. Use the old
game coordinates as keys so a changed survey fails visibly instead of applying
a correction to a different parking space, carriageway or curb.
"""

import json
from pathlib import Path

import shapely as sh

_edits = json.loads(Path(__file__).with_name("campus-alignment.json").read_text())


def _complete(layer, remaining):
    if remaining:
        raise ValueError(f"Recheck {layer} alignment at {next(iter(remaining))}")


def _move(layer, points, dimensions):
    changes = {(x, z): values for x, z, *values in _edits[layer]}
    for point in points:
        values = changes.pop(tuple(point[:2]), None)
        if values is not None:
            point[:dimensions] = values
    _complete(layer, changes)


def align_traffic(lanes, corridors):
    # Lane paths use centimetres and paint stations use millimetres.
    # Update the corresponding points together, retaining intersection nodes.
    _move("lanes", (p for lane in lanes for p in lane[4]), 2)
    changes = {tuple(row[:4]): row[4:] for row in _edits["paint"]}
    for corridor in corridors:
        for i, point in enumerate(corridor[2]):
            target = changes.pop(tuple(point), None)
            if target is not None:
                corridor[2][i] = target
    _complete("paint", changes)


def align_parking(stalls):
    # Preserve parking IDs, reserved bays, occupancy and garage levels.
    _move("spaces", (b for b in stalls if not b[3] and len(b) == 4), 3)


def align_edges(records, layer):
    # Use directed edges, since a shared corner alone may belong to two
    # different rings. Evaluate all removals before changing the vertex order.
    remove = {tuple(edge) for edge in _edits[layer]}
    returns = {}
    islands = {}
    if layer == "curbs":
        returns = {tuple(a): (b, path) for a, b, path in _edits["returns"]}
        islands = {tuple(row[:4]): row[4] for row in _edits["islands"]}
    for group in records:
        for i, ring in enumerate(group):
            replacement = islands.pop((*ring[0], *ring[1]), None) if i else None
            if replacement is not None:
                group[i] = replacement
                continue
            keep = []
            for j, vertex in enumerate(ring):
                key = (*vertex, *ring[(j + 1) % len(ring)])
                if key in remove:
                    remove.remove(key)
                else:
                    keep.append(list(vertex))
            # Fit both edges of the athletics service road while retaining
            # the mouths of its two parking entrances. A span may wrap
            # around a ring's first vertex.
            for start in list(returns):
                if list(start) not in keep:
                    continue
                end, path = returns.pop(start)
                j = keep.index(list(start))
                keep = keep[j:] + keep[:j]
                keep = [keep[0], *path, *keep[keep.index(end):]]
            group[i] = keep
        polygon = sh.Polygon(group[0], group[1:])
        if not polygon.is_valid:
            raise ValueError(sh.is_valid_reason(polygon))
    _complete(layer, remove)
    _complete("islands", islands)
    _complete("returns", returns)
