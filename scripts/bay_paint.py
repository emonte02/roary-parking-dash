"""Fit surface parking stripes without moving the parking targets."""

import math

import shapely as sh


def stripe_limits(stalls, pavement, corrections):
    # A shared edge is checked against both bays. Keep hatch markings and
    # upper garage decks in their dedicated site renderers.
    offsets = {(x, z, side): delta for x, z, side, delta in corrections}
    clear = pavement.buffer(-0.054, quad_segs=3)
    sh.prepare(clear)
    result = []
    for x, z, angle, deck, *meta in stalls:
        if deck or (meta and meta[0]):
            continue
        u, v = math.sin(angle), math.cos(angle)
        for side in (-1, 1):
            shift = offsets.pop((x, z, side), 0)
            for inset in (0, 0.05, 0.1, 0.15, 0.2, 0.22):
                delta = shift - inset * side
                a, b = x + v * (1.335 * side + delta), z - u * (1.335 * side + delta)
                line = sh.LineString([(a - u * 2.675, b - v * 2.675), (a + u * 2.675, b + v * 2.675)])
                if clear.covers(line):
                    lo, hi = -2.675, 2.675
                    break
                # At an angled curb, keep the continuous stripe containing
                # the bay midpoint. Round the end inwards to a centimetre.
                segment = max(sh.get_parts(line.intersection(clear)), key=sh.length, default=None)
                if segment is not None and segment.length >= 4.6 and segment.distance(sh.Point(a, b)) < 0.001:
                    start, end = sorted(line.project(sh.Point(p)) for p in [segment.coords[0], segment.coords[-1]])
                    lo = math.ceil((start - 2.675) * 100) / 100
                    hi = math.floor((end - 2.675) * 100) / 100
                    break
            else:
                raise ValueError(f"Check pavement beneath bay at {(x, z)}")
            if delta or lo > -2.675 or hi < 2.675:
                result.append([x, z, side, round(delta, 3), lo, hi])
    if offsets:
        raise ValueError("Recheck the shared bay stripes after changing the parking layout")
    return result
