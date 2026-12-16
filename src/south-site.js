import { rect } from './plan-ring.js'
import { ribbon } from './north-site.js'

// The poses use the actual curb side of each building. They are also
// checked against pavement, parked cars and the full chase-camera arm.
export const southArrivals = {
  WPAC: [1291, 937, Math.PI / 2],
  RH: [1619.5, 697, -Math.PI / 2],
  NOAA: [209, 837, Math.PI / 2],
  AS: [436, 920, -Math.PI / 2],
}

export const southReserves = [
  [1232, 919, 128, 142], // The Wertheim and motor court
  [413, 929, 45, 37], // Studio walks
  [1587, 620, 71, 73], // Reagan House
  [1594, 692, 44, 65], // Palm avenue
  [155, 715, 69, 119], // Hurricane Center
  [161, 827, 72, 23], // South arrival
]

// The sign is the side of the bay that carries the shared access stripes.
// A zero identifies the other bay of the same pair.
export function southHatch({ x, z, use }) {
  if (use !== 'accessible') return
  if (x > 1326 && x < 1336 && z > 946 && z < 954) return x < 1331 ? -1 : 0
  if (x > 429 && x < 443 && z > 924 && z < 972) return z > 960 ? -1 : x < 433 ? 1 : 0
  if (x > 196 && x < 206 && z > 830 && z < 833) return x < 200 ? 1 : 0
}

export const southPaths = [
  // Both SW 17th crossings converge in front of the rotunda approach.
  ribbon(2.72, [
    [1281.98, 918.6],
    [1284, 921.9],
    [1293.6, 927.6],
    [1293.6, 934.2],
  ]),
  ribbon(2.72, [
    [1302.6, 916.94],
    [1300.85, 921.25],
    [1293.4, 927.6],
  ]),
  ribbon(2.2, [
    [1281.55, 914.3],
    [1293.7, 914.18],
    [1305.16, 914.32],
    [1314.8, 915.9],
    [1325.29, 919.68],
  ]),
  rect(1291.94, 940.38, 1295.75, 944.4),
  ribbon(3.12, [
    [1240.55, 959.8],
    [1247, 965],
    [1253, 960],
    [1261, 954],
    [1273, 949],
    [1285, 945.5],
    [1294, 942.76],
    [1307.75, 942.33],
    [1317.8, 945.6],
    [1328.58, 953.64],
    [1339.5, 960.9],
  ]),
  ribbon(2.4, [
    [1336.52, 958.8],
    [1346, 959.9],
    [1346.7, 974.2],
    [1357.42, 974.2],
  ]),
  // Miter the short inside turn so the two edges cannot fold over.
  [
    [1358.5, 979.18],
    [1358.5, 954.45],
    [1358.45, 936.19],
    [1360.2, 928.87],
    [1358.1, 928.37],
    [1356.29, 935.93],
    [1356.35, 954.45],
    [1356.35, 977.02],
    [1354.74, 977.02],
    [1354.74, 979.18],
  ],
  rect(1357.17, 940.11, 1364.9, 942.96),
  rect(1372.7, 940.11, 1375.32, 942.96),
  rect(1298.35, 1053.6, 1300.65, 1060.32),
  ribbon(2.05, [
    [1333.79, 1043.29],
    [1339.5, 1048.9],
  ]),
  // Digital Art Studio. The two ramps lead to different rows.
  ribbon(1.65, [
    [416.32, 898],
    [416.51, 932.6],
    [423, 932.6],
    [447.08, 932.1],
    [447.1, 950.45],
  ]),
  rect(421, 929.55, 425, 933.6),
  rect(432.94, 929.56, 434.5, 932.86),
  ribbon(3, [
    [429.1, 968.5],
    [435.25, 965],
    [439, 963.4],
    [443.9, 963.3],
    [460.6, 963.3],
  ]),
  rect(442.83, 963.3, 444.6, 966.35),
  // Low curving sidewalk from the drop-off onto the portal walk.
  // Miter the short inside turn so the two edges cannot fold over.
  [
    [186.8, 827.99],
    [189.97, 828.28],
    [208.09, 827.45],
    [221.38, 826.2],
    [221.75, 823.82],
    [219.17, 823.42],
    [219.12, 823.8],
    [207.91, 824.85],
    [190.03, 825.68],
    [187.2, 825.41],
    [180.58, 823.95],
    [180.02, 826.49],
  ],
  rect(187.4, 824.24, 206.55, 826.64),
  rect(218.8, 821.85, 220.74, 825.18),
  ribbon(2.13, [
    [220.45, 825.2],
    [220.4, 811],
    [219.9, 793],
    [219.5, 777],
    [219, 762],
    [222.1, 758],
  ]),
  rect(206.26, 824.84, 212.04, 833.45),
  rect(200.78, 826.04, 202.42, 828.57),
  ribbon(1.95, [
    [228.75, 826.85],
    [230.55, 828.82],
    [231.72, 832.55],
    [237.65, 832.84],
  ]),
  // The palm island ends just before the small street crossing in Lot 34.
  rect(1609.96, 719.6, 1611.87, 756.32),
  rect(1634.4, 692.56, 1636.1, 756.43),
  ribbon(1.82, [
    [1589, 759.7],
    [1609.4, 759.8],
    [1613.85, 763.3],
    [1616.75, 765.1],
    [1628.64, 765.1],
    [1632.2, 760.35],
    [1655.3, 760.44],
  ]),
  ribbon(2.2, [
    [1589.77, 665.05],
    [1586.7, 660.43],
    [1583.66, 658.61],
    [1571.15, 658.6],
  ]),
]
