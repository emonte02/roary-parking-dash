"""Inspect public Miami-Dade roof datums near an MMC game location.

Run with two game coordinates, e.g. python scripts/heights.py 1396 146.
Only a fixed public MMC envelope and public object IDs go to ArcGIS. The
coordinate search and measurements run locally. Never reads the plan archive.
"""

import argparse
import base64
import json
import math
import struct
import zlib
from collections import defaultdict
from pathlib import Path

import numpy as np
import requests
import shapely as sh

API = ("https://services1.arcgis.com/6677msI40mnLuuLr/ArcGIS/rest/services/"
       "MiamiBuildingFeatures/FeatureServer/0/query")
CACHE = Path(__file__).resolve().parents[1] / "artifacts" / "county-2015"
WORLD = 40075016.68558
SCALE = math.cos(math.radians(25.756))
WEST = WORLD * (72537 / 2**18 - 0.5)
NORTH = WORLD * (150497 / 2**18 - 0.5)


def public_features(name, **params):
    path = CACHE / (name + ".json")
    if path.exists():
        return json.loads(path.read_text())
    response = requests.get(
        API,
        params=dict(f="json", outFields="OBJECTID,HEIGHT,YEARUPDATE", **params),
        timeout=60,
    )
    response.raise_for_status()
    data = response.json()
    if "error" in data or data.get("exceededTransferLimit"):
        raise ValueError(data.get("error", "Incomplete county response"))
    if data["spatialReference"].get("latestWkid", 3857) != 3857:
        raise ValueError("Unexpected horizontal CRS")
    CACHE.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data["features"]))
    return data["features"]


def nearby(x, z):
    # Query by public extent once. A footprint can include detached towers.
    features = public_features(
        "mmc", geometry="-80.385,25.746,-80.366,25.763",
        geometryType="esriGeometryEnvelope", inSR=4326, outSR=3857,
        spatialRel="esriSpatialRelIntersects", multipatchOption="xyFootprint",
    )
    pt = sh.Point(WEST + x / SCALE, NORTH - z / SCALE)
    for f in features:
        rings = f.get("geometry", {}).get("rings", [])
        distances = [sh.Polygon(r).distance(pt) * SCALE for r in rings if len(r) >= 3]
        if distances:
            yield min(distances), f["attributes"]["OBJECTID"]


def surfaces(binary):
    # ArcGIS stripMaterials uses the little-endian multipatch layout.
    # Read just the part index, XY vertices and Z values, skipping normals.
    data = base64.b64decode(binary)
    if data[2] & 128:
        data = zlib.decompress(data[12:])
    kind, _, _, _, _, parts, count = struct.unpack_from("<I4d2i", data)
    if kind & 255 not in (31, 54) or not 0 < parts <= count:
        raise ValueError("Expected a multipatch with Z values")
    starts = np.frombuffer(data, "<i4", parts, 44)
    offset = 44 + 8 * parts
    points = np.frombuffer(data, "<f8", 2 * count, offset).reshape(-1, 2)
    heights = np.frombuffer(data, "<f8", count, offset + 16 * count + 16)
    # The service exposes horizontal coordinates in Web Mercator and
    # elevations in feet. Ground is local to this individual feature.
    xy = (points - [WEST, NORTH]) * [SCALE, -SCALE]
    above = (heights - heights.min()) * 0.3048
    levels = defaultdict(list)
    for start, end in zip(starts, [*starts[1:], count]):
        z = above[start:end]
        if len(z) < 3 or z.min() < 0.5 or np.ptp(z) > 0.05:
            continue
        poly = sh.Polygon(xy[start:end])
        if poly.area > 0.01:
            levels[round(float(z.mean()), 2)].append(poly)
    return above.max(), levels


def describe(oid):
    row, = public_features(str(oid), objectIds=oid, multipatchOption="stripMaterials", returnZ=True)
    attributes = row["attributes"]
    peak, levels = surfaces(row["geometry"]["binaryPatches"])
    if abs(peak - attributes["HEIGHT"] * 0.3048) > 0.5:
        raise ValueError("Check the vertical units and ground reference for this feature")
    print(f"MDC {oid} · {attributes['YEARUPDATE']} · maximum {peak:.2f} m")
    for level, faces in sorted(levels.items()):
        area = sum(p.area for p in faces)
        if area < 4:
            continue
        x, z = sh.GeometryCollection(faces).centroid.coords[0]
        print(f"  {level:6.2f} m · {area:7.0f} m² horizontal faces · near {x:.1f}, {z:.1f}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("x", type=float)
    parser.add_argument("z", type=float)
    args = parser.parse_args()
    for distance, oid in sorted(nearby(args.x, args.z))[:3]:
        if distance > 25:
            print("No further nearby 2015 structures.")
            break
        print(f"Footprint distance {distance:.1f} m")
        describe(oid)
