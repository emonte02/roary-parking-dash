"""Project geographic coordinates onto the north-up Navigate digitizing grid."""

import math

from tiles import tile

sc = 7168 / 1620
mpp = 40075016.68558 * math.cos(math.radians(25.756)) / (512 * 2**18)


def xy(lon, lat):
    x, y = tile(18, lon, lat)
    return (x - 72537) * 512 / sc, (150497 - y) * 512 / sc
