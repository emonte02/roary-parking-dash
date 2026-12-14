import math
import os
from pathlib import Path

import requests
from PIL import Image


def tile(z, lon, lat):
    return (lon + 180) / 360 * 2**z, (
        1 + math.asinh(math.tan(math.radians(lat))) / math.pi
    ) / 2 * 2**z


def get(xyz):
    x, y, z = xyz
    name = f"{z}-{x}-{y}.png"
    if not os.path.isfile(name):
        u = f"https://assets.concept3d.com/assets/2317/2317_Main_6aff31cb19a4c/{z}/{x}/{y}"
        r = requests.get(u, timeout=30)
        r.raise_for_status()
        Path(name).write_bytes(r.content)
    return Image.open(name)
