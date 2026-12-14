"""Pack the photos in the reviewed source manifest for the texture loader."""

import json
import os
import subprocess
from pathlib import Path

import requests

src = Path(os.environ.get("FIU_SOURCE", "artifacts/survey"))
src.mkdir(exist_ok=True, parents=True)
dest = Path("public/photos")
dest.mkdir(exist_ok=True, parents=True)


def download(url, path):
    if not path.exists():
        r = requests.get(url, timeout=45)
        r.raise_for_status()
        path.write_bytes(r.content)
    return path


def run(*args):
    subprocess.run([str(x) for x in args], check=True)


def inventory(code, url):
    pdf = download(url.partition("#")[0], src / "ref.pdf")
    if code == "PG1":
        run(
            "pdftoppm",
            "-r",
            144,
            "-x",
            88,
            "-y",
            86,
            "-W",
            1052,
            "-H",
            628,
            "-f",
            26,
            "-l",
            26,
            "-png",
            "-singlefile",
            pdf,
            src / code,
        )
        return src / "PG1.png"
    page = 34 if code == "PG2" else 37
    prefix = src / f"inventory-{page}"
    raw = Path(f"{prefix}-{0 if code == 'PG3' else 1:03}.png")
    if not raw.exists():
        run("pdfimages", "-png", "-f", page, "-l", page, pdf, prefix)
    return raw


for code, (id, url, _, _) in json.loads(Path("data/photos.json").read_text()).items():
    if url.startswith("https://gisweb.miamidade.gov/"):
        raw = download(url, src / f"{code}-aerial.jpg")
    elif id:
        raw = download("https://assets.concept3d.com/assets/" + url, src / f"{id}.jpg")
    elif url.startswith("https://facilities.fiu.edu/"):
        raw = inventory(code, url)
    else:
        raw = download(url, src / f"{code}.jpg")
    run(
        "cwebp",
        "-quiet",
        "-resize",
        768,
        0,
        "-q",
        81 if id else 85 if "gisweb." in url else 84,
        raw,
        "-o",
        dest / f"{code}.webp",
    )
