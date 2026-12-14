"""Build metric geometry from Navigate's public plan and OSM transport attributes."""

import json
import math
import os
from pathlib import Path

import cv2 as cv
import numpy as np
from look import mpp, sc, xy
from shapely.geometry import Polygon

base = Path("data")
source = Path(os.environ.get("FIU_SOURCE", "artifacts/survey"))
scale = sc * mpp


def save(name, data):
    directory = source if name in {"roads", "buildings", "water", "walks"} else base
    (directory / (name + ".json")).write_text(
        json.dumps(data, separators=(",", ":"), ensure_ascii=False) + "\n"
    )


labels = [
    [c or n, n, *[round(v, 2) for v in xy(lon, lat)]]
    for c, n, lon, lat in json.loads((base / "navigate.json").read_text())
]
save("labels", labels)
zones = [
    json.loads(line) for line in (base / "parking.ndjson").read_text().splitlines()
]


def contour(mask, minarea, eps):
    result = []
    cnt, hier = cv.findContours(mask, cv.RETR_CCOMP, cv.CHAIN_APPROX_SIMPLE)
    for i, c in enumerate(cnt):
        if hier[0][i, 3] != -1 or cv.contourArea(c) * mpp**2 < minarea:
            continue

        def ring(p):
            return np.round(cv.approxPolyDP(p, eps / mpp, True)[:, 0] * mpp, 1).tolist()

        poly = [ring(c)]
        j = hier[0][i, 2]
        while j >= 0:
            if cv.contourArea(cnt[j]) * mpp**2 > minarea:
                poly.append(ring(cnt[j]))
            j = hier[0][j, 0]
        result.append(poly)
    return result


im = cv.imread(str(source / "m18.png"))[: round(1200 * sc)]
h, w = im.shape[:2]
gray = cv.cvtColor(im, cv.COLOR_BGR2GRAY)
b, g, r = cv.split(im)
ch = im.max(axis=2) - im.min(axis=2)


def morph(img, op, d):
    return cv.morphologyEx(img, op, cv.getStructuringElement(cv.MORPH_ELLIPSE, (d, d)))


def clean(mask, opend, closed):
    return morph(
        morph(mask.astype("uint8"), cv.MORPH_CLOSE, closed), cv.MORPH_OPEN, opend
    )


def fill(mask, coords, c=1):
    cv.fillPoly(mask, [np.rint(np.array(coords) * sc).astype(np.int32)], c)


asphalt = clean((ch < 19) & (gray >= 41) & (gray < 127), 7, 9)
# Close gaps at road labels, crossings and under tree shadows.
asphalt = morph(asphalt, cv.MORPH_CLOSE, 13)
for i, n, _, _, _, points in zones:
    if n.startswith("Student Parking PG") and points:
        fill(asphalt, [xy(*p) for p in points], 0)
# Reject objects isolated from vehicle access.
# Small gaps under letterforms, zebra stripes and canopy shadows. Control
# points digitized on the same campus plan as the automatic contours.
fill(asphalt, [(0, 200), (70, 200), (70, 1200), (0, 1200)], 0)
fill(asphalt, [(692, 793), (727, 793), (727, 880), (692, 880)], 0)
for width, spine in [
    # The canopy in the north aisle of Lot 10 obscures its through lane.
    (4.8, [(376, 357.6), (429, 357.6)]),
    (4, [(930, 193), (932, 200), (939, 209)]),
    (3, [(1322, 761), (1336, 769)]),
    (4, [(812, 351), (821, 352), (837, 372), (863, 381), (908, 392), (932, 392)]),
    (6, [(858, 199), (859, 181)]),
    (4, [(762, 209), (775, 212), (787, 221)]),
    (4.2, [(806, 216), (818, 203), (841, 201)]),
    (5, [(936, 188), (968, 182)]),
    (5, [(531, 295), (529, 285), (521, 282)]),
    (5.3, [(1109, 668), (1205, 669), (1277, 669)]),
    (4.5, [(1319, 670), (1459, 669)]),
    (
        4,
        [
            (1245, 341),
            (1236, 401),
            (1227, 470),
            (1234, 496),
            (1245, 516),
            (1265, 533),
            (1288, 548),
            (1309, 572),
            (1316, 598),
            (1312, 626),
            (1304, 651),
            (1303, 664),
        ],
    ),
    (
        5,
        [
            (182, 475),
            (357, 475),
            (378, 454),
            (397, 422),
            (410, 401),
            (424, 390),
            (464, 366),
            (499, 349),
            (536, 348),
        ],
    ),
    (4, [(528, 348), (531, 333), (531, 282), (524, 282)]),
    (5, [(844, 201), (861, 200), (879, 199)]),
    (4, [(968, 182), (997, 180)]),
    (
        5,
        [
            (873, 829),
            (915, 823),
            (967, 815),
            (1003, 796),
            (1048, 768),
            (1084, 762),
            (1122, 770),
            (1160, 782),
        ],
    ),
    (
        5,
        [
            (643, 768),
            (674, 768),
            (711, 774),
            (738, 790),
            (756, 818),
            (783, 830),
            (849, 829),
        ],
    ),
]:
    cv.polylines(
        asphalt,
        [np.rint(np.array(spine) * sc).astype(np.int32)],
        False,
        1,
        round(width * sc),
    )
count, cc, stats, centers = cv.connectedComponentsWithStats(asphalt)
asphalt = ((stats[cc, cv.CC_STAT_AREA] > 9000) & (cc > 0)).astype("uint8")
del cc
water = clean((b > 207) & (g > 173) & (r < 196) & (ch > 50), 16, 9)
paths = clean((gray > 209) & (ch < 36), 4, 4)
paths[:, : int(100 * sc)] = 0
paths[:, int(1490 * sc) :] = 0
paths[: int(55 * sc)] = 0
roofs = clean((gray > 151) & (gray < 184) & (ch < 11), 10, 9)
# Campus footprint edges, interior courtyards and setbacks.
buildings = []
for poly in contour(roofs, 24, 0.54):
    shape = Polygon(poly[0], poly[1:]).buffer(0)
    if not shape.area:
        continue
    x, z = shape.centroid.x / scale, shape.centroid.y / scale
    if shape.area < 105 or (545 < x < 742 and 781 < z < 918):
        continue
    if not (120 < x < 1450 and 55 < z < 1195):
        continue
    code, title, lx, lz = min(
        (l for l in labels if not l[0].startswith("Lot")),
        key=lambda l: math.hypot(l[2] - x, l[3] - z),
    )
    if math.hypot(lx - x, lz - z) > 70:
        code = "Annex"
    buildings.append([code, poly])
    print(code, round(x), round(z), round(shape.area))
save("buildings", buildings)
for name, mask, area, err in [
    ("roads", asphalt, 5, 0.36),
    ("water", water, 36, 0.6),
    ("walks", paths, 17, 0.46),
]:
    save(name, contour(mask, area, err))
cv.imwrite(str(source / "mask.png"), asphalt * 255)
vis = cv.resize(
    cv.merge(
        [
            roofs * 165 + water * 240,
            paths * 155 + asphalt * 180,
            asphalt * 230 + roofs * 220,
        ]
    ),
    (1620, 1200),
    interpolation=cv.INTER_AREA,
)
cv.imwrite(str(source / "plan.png"), vis)
els = json.loads((source / "street.json").read_text())["elements"]
nodes = {e["id"]: xy(e["lon"], e["lat"]) for e in els if e["type"] == "node"}
ways = []
for e in els:
    t = e.get("tags", {})
    if e["type"] != "way" or t.get("highway") not in (
        "service",
        "tertiary",
        "unclassified",
        "residential",
        "trunk",
        "tertiary_link",
    ):
        continue
    line = [nodes[i] for i in e["nodes"] if i in nodes]
    if not line or not all(74 < x < 1490 and 12 < z < 1200 for x, z in line):
        continue
    ways.append(
        [
            t.get("name", ""),
            int(t.get("lanes", "0")),
            t.get("oneway") == "yes",
            t.get("turn:lanes", ""),
            [[round(x * scale, 1), round(z * scale, 1)] for x, z in line],
            t.get("service", t.get("junction", t["highway"])),
            e["id"],
        ]
    )
save("ways", ways)
save(
    "zones",
    [
        [
            id,
            n,
            [
                [round(x * scale, 2), round(z * scale, 2)]
                for x, z in (xy(*p) for p in points)
            ],
        ]
        for id, n, lon, lat, t, points in zones
        if t == "polygon" and points
    ],
)
