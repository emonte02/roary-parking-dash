"""Georeferenced reference photography from Miami-Dade County GIS."""

import json
import math
import os
import subprocess
from pathlib import Path
from urllib.parse import urlencode

import requests
from look import mpp, sc

source = Path(os.environ.get("FIU_SOURCE", "artifacts/survey"))
source.mkdir(exist_ok=True, parents=True)
dest = Path("public/photos")
url = "https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer"
metres = 40075016.68558
cosine = math.cos(math.radians(25.756))
west = metres * (72537 / 2**18 - 0.5)
north = metres * (150497 / 2**18 - 0.5)
scale = mpp * sc


def export(name, x, z, w, h, pixels):
    bbox = [
        west + x / cosine,
        north - (z + h) / cosine,
        west + (x + w) / cosine,
        north - z / cosine,
    ]
    size = (pixels, round(pixels * h / w))
    query = urlencode(
        {
            "bbox": ",".join(f"{n:.3f}" for n in bbox),
            "bboxSR": 3857,
            "imageSR": 3857,
            "layers": "show:6",
            "format": "jpg",
            "size": f"{size[0]},{size[1]}",
            "f": "image",
        }
    )
    raw = source / f"{name}-aerial.jpg"
    if not raw.exists():
        r = requests.get(url + "/export?" + query, timeout=100)
        r.raise_for_status()
        if not r.content.startswith(b"\xff\xd8"):
            raise ValueError(r.text[:300])
        raw.write_bytes(r.content)
    subprocess.run(
        ["cwebp", "-quiet", "-q", "85", raw, "-o", dest / f"{name}.webp"], check=True
    )
    return [0, url + "/export?" + query, *size]


if __name__ == "__main__":
    dest.mkdir(parents=True, exist_ok=True)
    manifest = Path("data/photos.json")
    data = json.loads(manifest.read_text())
    for code, _, u, v in json.loads(Path("data/labels.json").read_text()):
        if code in ("FSB", "W7", "W9"):
            data[code] = export(code, u * scale - 56, v * scale - 40, 112, 80, 768)
    manifest.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n")
    export("MMC", 0, 0, 1620 * scale, 1200 * scale, 3888)
