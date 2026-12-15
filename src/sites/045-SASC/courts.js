import { box, cyl } from '../../art.js'
import { mass } from '../../core-art.js'
import { rect } from '../../plan-ring.js'
import { campusPoint } from './plan.js'
import { wall } from './elevations.js'

const paving = 0xe0d7c6,
  limestone = 0xeae2d2,
  grass = 0x80a348,
  steel = 0x737878
// Joins land inside the curb walks. The shared road builder owns all the
// asphalt and crossings, the mall west of 1365 and the walk to PG1.
const approaches = [
  [
    [1365, 644],
    [1379, 635],
    [1388, 636],
    [1400, 657],
    [1391, 667],
    [1376, 675],
    [1365, 667],
  ],
  [
    [1390, 649],
    [1398, 644],
    [1428, 677],
    [1425, 685.4],
    [1418, 685.4],
    [1389, 658],
  ],
  [
    [1397.35, 601.85],
    [1400.65, 606.15],
    [1407, 616.3],
    [1399, 621],
    [1391.6, 610.2],
  ],
  [
    [1451, 630],
    [1455, 632],
    [1467.5, 641],
    [1467.5, 655],
    [1445, 667.5],
    [1433, 645],
  ],
  [
    [1440, 665],
    [1458, 669.5],
    [1469, 669.5],
    [1469, 673.1],
    [1459, 673.1],
    [1443, 671.5],
  ],
  [
    [1435, 667],
    [1441, 663],
    [1459, 692],
    [1459, 696],
    [1455, 696],
    [1455, 694],
    [1437, 673],
  ],
  [
    [1421, 678],
    [1439, 665],
    [1446, 668],
    [1443, 676],
    [1428, 685.65],
    [1421, 685.65],
  ],
]
const localAprons = [
  [
    [-56.6, -10.35],
    [-53.3, -13.5],
    [-34, -13.5],
    [-27, -9],
    [-22, -6],
    [-21, 9],
    [-33, 9],
    [-53.3, 2],
    [-53.3, -6.1],
    [-56.6, -7.6],
  ],
  [
    [-55, -4],
    [-49, -4],
    [-55.6, 31],
    [-53.8, 63],
    [-59, 64],
    [-61.9, 30],
  ],
  [
    [-33.6, -3],
    [-21.3, -3],
    [-21.3, 45],
    [-36.9, 45],
    [-42.35, 49],
    [-43.9, 36],
    [-33.4, 7.8],
  ],
  [
    [-44.8, 40],
    [-25, 40],
    [-25, 68.2],
    [-35.5, 69.4],
    [-37.7, 72.4],
    [-49, 72.4],
    [-50, 61.9],
    [-42.7, 61.9],
  ],
  rect(-26.1, 44, 1.55, 62.4),
  rect(-26.2, 60, -23, 88.4),
  rect(-38.6, 68, -34.1, 89.3),
  rect(-35.1, 71.1, -25.4, 73.4),
  rect(-35.1, 76.2, -25.4, 78.7),
  rect(-35.1, 82, -25.4, 84.1),
]
function lamp(g, x, z) {
  box(g, steel, x, 2.14, z, 0.103, 4.28, 0.103)
  box(g, 0xfff4cf, x, 4.26, z, 0.23, 0.31, 0.23)
  cyl(g, steel, x, 4.45, z, 0.44, 0.078)
}
function seat(p, x, z) {
  box(p, 0xb2a793, x, 0.24, z, 2.91, 0.47, 0.63)
  box(p, 0xe1daca, x, 0.46, z, 2.76, 0.102, 0.68)
  box(p, 0x7c7468, x, 0.27, z + 0.324, 0.72, 0.139, 0.028)
  box(p, 0xffedbd, x, 0.27, z + 0.341, 0.58, 0.071, 0.016)
}
function mall(root, plant) {
  // Three palm islands angle toward the covered walk opposite the bookstore.
  for (const [a, b, n] of [
    [[1365.7, 649.45], [1377.8, 643.1], 2],
    [[1366.2, 658.9], [1384.5, 649.15], 3],
    [[1372.3, 665.1], [1390.6, 655.35], 3],
  ]) {
    const g = wall(root, a, b),
      w = g.userData.width
    box(g, grass, 0, 0.065, 0, w, 0.064, 2.45)
    for (let j = 0; j < n; j++) {
      const t = (0.5 + j) / n
      plant(0, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 10.7 + 1.4 * Math.sin(a[1] + j))
    }
  }
  lamp(root, 1379.4, 642.2)
  lamp(root, 1392.2, 654.7)
  for (const x of [1382, 1391, 1400, 1409]) {
    const z = x > 1400 ? 683 : 678.4
    box(root, 0x7b7545, x, 0.052, z, 5.75, 0.085, 2.68)
    plant(1, x, z, 5.6 + Math.sin(x))
    for (const d of [-2, -0.85, 0.85, 2]) plant(2, x + d, z, 0.92)
  }
}

export function courts(root, p, plant) {
  for (const ring of approaches) mass(root, ring, 0.01, 0.058, paving)
  for (const ring of localAprons) mass(p, ring, 0.012, 0.068, limestone)
  // Darker pavers continue below the elevated walkway.
  mass(
    p,
    [
      [-33, 8],
      [-22.95, 8],
      [-22.95, 43],
      [-42.2, 43],
      [-42.2, 32],
    ],
    0.068,
    0.072,
    0xaca291,
  )
  mass(
    p,
    [
      [-42.3, 43],
      [-35.6, 43],
      [-35.6, 59],
      [-42.3, 63],
    ],
    0.068,
    0.072,
    0xcabbab,
  )
  // Keep a continuous aisle through the benches to all three door pairs.
  for (const u of [-18.75, -8.7]) for (const v of [51.5, 57.6, 63.7]) seat(p, u, v)
  for (let i = 0; i < 7; i++) box(p, 0xbfb29e, -11.1, 0.069, 46.05 + 3.04 * i, 24.6, 0.004, 0.025)
  for (let i = 0; i < 8; i++) box(p, 0xc8baa4, -21.15 + 3.04 * i, 0.069, 53.4, 0.026, 0.004, 17)
  for (const z of [70.2, 74.84, 80.34, 85.7]) {
    box(p, grass, -30.55, 0.064, z, 8.88, 0.068, 2.61)
    if (z < 80) continue
    for (const u of [-34.15, -26.95]) plant(0, ...campusPoint([u, z]), 10.6 + Math.sin(z + u))
    for (let i = 0; i < 11; i++) plant(2, ...campusPoint([-34.56 + 0.8 * i, z]), 0.71 + 0.15 * Math.cos(i))
  }
  for (const u of [-35, -25.75]) lamp(p, u, 74.6)
  for (const u of [-24, -23.35])
    for (let v = 49; v <= 62; v += 1.32) plant(2, ...campusPoint([u, v]), 0.96 + 0.28 * Math.sin(v))
  // Two curving ranks on the east lawn, with the corner sightline clear.
  for (const [x, z] of [
    [1431, 594],
    [1435.6, 600],
    [1439, 605],
    [1443.6, 611.6],
    [1447.3, 616.5],
    [1452, 621],
    [1456.6, 625.5],
    [1447, 589],
    [1452, 592.4],
    [1455, 598.4],
    [1458.4, 604],
    [1462.1, 609.5],
    [1464.7, 615.4],
    [1466, 621],
  ])
    plant(0, x, z, 10.94 + 1.52 * Math.cos(x))
  lamp(root, 1453, 617.8)
  lamp(root, 1463, 631.5)
  mall(root, plant)
}
