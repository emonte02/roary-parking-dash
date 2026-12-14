"""Identify stripe pairs at measured spacing, including oblique and paired rows."""

import json
import math
import os
from collections import Counter
from pathlib import Path

import cv2 as cv
import numpy as np
from look import mpp, sc
from scipy.spatial import cKDTree

src = Path(os.environ.get("FIU_SOURCE", "artifacts/survey"))
img = cv.imread(str(src / "m18.png"), 0)[: round(1200 * sc)]
mask = cv.imread(str(src / "mask.png"), 0)
out = mask.copy()
h, w = img.shape
garages = [
    (1136, 622, 76, 64),
    (1136, 716, 76, 61),
    (484, 285, 86, 69),
    (1047, 124, 84, 69),
    (1173, 117, 95, 90),
    (928, 122, 95, 78),
]
decks = np.zeros_like(mask)
for i, (x, z, a, b) in enumerate(garages):
    decks[
        round((z - b / 2) * sc) : round((z + b / 2) * sc),
        round((x - a / 2) * sc) : round((x + a / 2) * sc),
    ] = i + 1


def lines():
    # Bright, narrow paint, measured against the local asphalt on each side.
    high = cv.subtract(
        img,
        cv.morphologyEx(
            img, cv.MORPH_OPEN, cv.getStructuringElement(cv.MORPH_ELLIPSE, (6, 6))
        ),
    )
    high = cv.min(high, 80)
    valid = ((mask > 0) | (decks > 0)) & (img < 136) & (img > 48)
    candidates = []
    for x, z, W, H in [
        (106, 206, 445, 635),
        (107, 841, 420, 355),
        (527, 990, 550, 209),
        (533, 187, 500, 415),
        (539, 610, 246, 380),
        (854, 52, 593, 131),
        (1040, 180, 409, 812),
        (285, 106, 90, 68),
    ]:
        a, b = round(x * sc), round(z * sc)
        area = high[b : b + round(H * sc), a : a + round(W * sc)]
        road = valid[b : b + area.shape[0], a : a + area.shape[1]]
        found = cv.createLineSegmentDetector(
            cv.LSD_REFINE_NONE, 1, 0.6, 2, 17, 0, 0.52
        ).detect(area)[0]
        if found is None:
            continue
        for x1, y1, x2, y2 in found.reshape(-1, 4):
            dx, dy = x2 - x1, y2 - y1
            d = math.hypot(dx, dy)
            if d < 11 or d > 59:
                continue
            dx, dy = dx / d, dy / d
            # LSD points with light on its left side in image coordinates.
            for k in [0] if d < 28 else [-1, 1]:
                cx = (x2 + x1) / 2 + k * dx * (d / 2 - 10)
                cy = (y2 + y1) / 2 + k * dy * (d / 2 - 10)
                for s in [-1, 1]:
                    px, py = cx - 5.25 * dy * s, cy + 5.25 * dx * s
                    if (
                        14 <= px < area.shape[1] - 14
                        and 14 <= py < area.shape[0] - 14
                        and road[round(py), round(px)]
                    ):
                        candidates.append((a + px, b + py, dx, dy))
    c = np.asarray(candidates)
    print("candidates", len(c), flush=True)

    # Optimize center, width and orientation using the two parallel dividers.
    def gather(c, u, v):
        x, y, dx, dy = c.T
        px = np.rint(x + u * dx - v * dy).astype(int)
        py = np.rint(y + u * dy + v * dx).astype(int)
        return high[py, px].astype(float)

    def score(c):
        sides = []
        for s in [-1, 1]:
            across = []
            for dist in [4.5, 5.5, 6.25]:
                vals = np.stack([gather(c, u, dist * s) for u in range(-8, 9, 2)])
                across.append(np.mean(vals, axis=0))
            sides.append(np.max(across, axis=0))
        return (
            np.minimum(*sides)
            + 0.3 * np.maximum(*sides)
            - 0.38 * np.mean([gather(c, u, 0) for u in [-6, -3, 0, 3, 6]], axis=0)
        )

    best = score(c)
    for delta in [-1, 1, -0.5, 0.5]:
        t = c.copy()
        t[:, 0] += t[:, 3] * delta
        t[:, 1] -= t[:, 2] * delta
        q = score(t)
        c[q > best] = t[q > best]
        best = np.maximum(q, best)
    tree = cKDTree(c[:, :2] * mpp)
    selected = []
    used = set()
    for i in np.argsort(-best):
        if best[i] < 19:
            break
        if i in used:
            continue
        x, y, dx, dy = c[i]
        angle = math.atan2(dx, dy) % math.pi
        # Suppress duplicate line fragments without losing adjacent bays.
        near = tree.query_ball_point([x * mpp, y * mpp], 4.55)
        for j in near:
            u, v = (c[j, :2] - c[i, :2]) * mpp
            if abs(u * dy - v * dx) < 2.05:
                used.add(j)
        selected.append(
            [
                round(float(x * mpp), 2),
                round(float(y * mpp), 2),
                round(angle, 3),
                int(decks[round(y), round(x)]),
            ]
        )
        cv.line(
            out,
            (round(x - 9 * dx), round(y - 9 * dy)),
            (round(x + 9 * dx), round(y + 9 * dy)),
            90,
            6,
        )
    return selected


bays = lines()

print(Counter(b[-1] for b in bays))
cv.imwrite(
    str(src / "lot.png"),
    out[round(180 * sc) : round(380 * sc), round(555 * sc) : round(715 * sc)],
)
cv.imwrite(
    str(src / "roof.png"),
    out[round(70 * sc) : round(174 * sc), round(850 * sc) : round(1100 * sc)],
)
# Crosswalk paint and roof edges can look like dividers. Require a row.
tree = cKDTree([b[:2] for b in bays])


def aligned(b):
    x, z, a, d = b
    for j in tree.query_ball_point([x, z], 3.4):
        X, Z, A, D = bays[j]
        if (
            d == D
            and abs(math.sin(A - a)) < 0.11
            and abs((X - x) * math.sin(a) + (Z - z) * math.cos(a)) < 0.95
            and math.hypot(X - x, Z - z) > 2.05
        ):
            return True
    return False


# Exclude the striped pedestrian crossing at Lot 16. A small angled row
# at Lot 23 is too short for the automatic pair test. Digitize it directly.
bays = [
    b
    for b in bays
    if aligned(b) and not (922 < b[0] / mpp / sc < 926 and 389 < b[1] / mpp / sc < 397)
]
for j in range(3):
    bays.append(
        [
            round((1314.2 - j * 1.35) * mpp * sc, 2),
            round((751.2 + j * 1.84) * mpp * sc, 2),
            0.94,
            0,
        ]
    )
print(Counter(b[-1] for b in bays))
(src / "stalls.json").write_text(json.dumps(sorted(bays), separators=(",", ":")) + "\n")
