"""Fetch the public MMC basemap and auxiliary OSM way tags for offline tracing."""

import concurrent.futures as cf
import os
from pathlib import Path

import requests
from PIL import Image
from tiles import get, tile

source = Path(os.environ.get("FIU_SOURCE", "artifacts/survey"))
source.mkdir(parents=True, exist_ok=True)
os.chdir(source)
z = 18
x0, y1 = map(int, tile(z, -80.3854, 25.76135))
x1, y0 = map(int, tile(z, -80.3676, 25.7481))
grid = [(x, y, z) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]
im = Image.new("RGB", ((x1 - x0 + 1) * 512, (y1 - y0 + 1) * 512))
with cf.ThreadPoolExecutor(4) as pool:
    for (x, y, z), img in zip(grid, pool.map(get, grid)):
        im.paste(img, ((x - x0) * 512, (y1 - y) * 512))
im.save("m18.png")
if not Path("street.json").exists():
    r = requests.get(
        "https://api.openstreetmap.org/api/0.6/map.json?bbox=-80.388,25.748,-80.368,25.762",
        headers={"User-Agent": "RoaryParkingDash/1.0 (MMC offline geometry import)"},
        timeout=90,
    )
    r.raise_for_status()
    Path("street.json").write_bytes(r.content)
