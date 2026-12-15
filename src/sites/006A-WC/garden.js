import { box, cyl } from '../../art.js'
import { mass } from '../../core-art.js'
import { lamp } from '../../grounds.js'
import { rect } from '../../plan-ring.js'

const limestone = 0xebeae5,
  trim = 0xd9cdbc,
  mulch = 0x995d41

// The service sidewalk turns south-west above the last angled parking row.
// Keep the widths perpendicular to the path even at the two tight bends.
export const eastWalk = [
  [1272.5, 225.1],
  [1273, 230],
  [1272.8, 242],
  [1271.5, 251],
  [1269, 258],
  [1268, 272],
  [1265.6, 287.6],
  [1251.8, 296.4],
  [1245, 301],
  [1243.2, 304],
  [1243.2, 310],
]
function sidewalk(root) {
  const east = [],
    west = []
  let angle = 0
  for (const [i, [x, z]] of eastWalk.entries()) {
    const next = eastWalk[i + 1]
    const heading = next ? Math.atan2(next[0] - x, next[1] - z) : angle
    if (!i) angle = heading
    const half = (heading + angle) / 2
    const width = 0.8 / Math.cos(heading - half)
    const dx = width * Math.cos(half),
      dz = -width * Math.sin(half)
    east.push([x + dx, z + dz])
    west.push([x - dx, z - dz])
    angle = heading
  }
  mass(root, [...east, ...west.reverse()], -0.04, 0.019, trim)
  // Short transition onto the corner of the parking apron, short of paint.
  mass(
    root,
    [
      [1250.98, 296.48],
      [1253.93, 300.85],
      [1255.25, 299.73],
      [1252.38, 295.65],
    ],
    -0.04,
    0.018,
    trim,
  )
}

function paving(root) {
  // Meet the existing CASE concourse and northern sidewalk. A single
  // pale apron runs past the west glass, under the hip and between wings.
  const paving = [
    [1220, 249.95],
    [1223, 249.95],
    [1223, 225],
    [1235.4, 225],
    [1235.4, 230],
    [1239, 234],
    [1245.4, 235.9],
    [1247.55, 237.85],
    [1247.55, 253.5],
    [1248.45, 253.5],
    [1248.45, 256.5],
    [1264.5, 256.5],
    [1264.5, 259.5],
    [1232.45, 259.5],
    [1232.45, 257.9],
    [1226.9, 257.9],
    [1226.9, 259.5],
    [1220, 259.5],
  ]
  mass(root, paving, -0.045, 0.024, limestone)
  for (const [x, z, u, v] of [
    [1227.1, 266.8, 1232.45, 269.2],
    [1259.6, 259.5, 1263.1, 265.2],
    [1263.1, 259.5, 1264.5, 263.05],
    [1264.5, 257, 1268.99, 259],
    [1264.5, 261.1, 1268.45, 262.9],
  ])
    mass(root, rect(x, z, u, v), -0.04, 0.024, limestone)
  // Line up the northern leg with the path from the PG4 crossing.
  mass(
    root,
    [
      [1235.4, 227.75],
      [1248, 227],
      [1267, 225.7],
      [1273.1, 225.65],
      [1273.1, 227.67],
      [1267, 227.7],
      [1248, 229],
      [1235.4, 229.75],
    ],
    -0.04,
    0.018,
    limestone,
  )
  sidewalk(root)
  // Scored plaza slabs and a warmer band across the front of the porch.
  for (let i = 0; i < 8; i++) {
    const x = 1224.5 + i * 3
    const start = i < 4 ? 225 : i < 5 ? 232 : 236.5
    box(root, trim, x, 0.026, (start + 257.8) / 2, 0.028, 0.009, 257.8 - start)
  }
  for (let i = 0; i < 10; i++) {
    const z = 228 + i * 3
    const x = z < 231 ? 1235.4 : z < 237 ? 1236.25 : 1246.5
    box(root, trim, (1223 + x) / 2, 0.026, z, x - 1223, 0.009, 0.03)
  }
  box(root, trim, 1245.47, 0.027, 253.5, 5.8, 0.012, 0.38)
  box(root, 0xb5a796, 1245.47, 0.026, 256.5, 5.8, 0.01, 5.6)
  for (let i = 0; i <= 5; i++) box(root, trim, 1243.15 + i * 0.92, 0.034, 256.5, 0.04, 0.01, 5.6)
  for (let i = 0; i <= 5; i++) box(root, trim, 1245.47, 0.034, 254.2 + i * 0.92, 5.8, 0.01, 0.04)
}

// Three square wells with pale stone rims sit in the open paving. Place the
// trees through the surveyed API so trunks, shadows and camera fade agree.
function court(root, plant) {
  for (const [x, z, h] of [
    [1226.6, 229.8, 10.1],
    [1228.45, 238.1, 9.6],
    [1235.35, 244.1, 10.4],
  ]) {
    box(root, trim, x, 0.073, z, 2.96, 0.105, 2.96)
    box(root, mulch, x, 0.109, z, 2.59, 0.052, 2.59)
    plant(0, x, z, h)
    for (const dx of [-0.77, 0.77]) for (const dz of [-0.72, 0.72]) plant(2, x + dx, z + dz, 0.68, 0.12)
  }
  // Narrow planting strips leave a clear east-west aisle in front of WC.
  for (const [x, z, w, d] of [
    [1237.3, 258.12, 9.44, 1.89],
    [1247.98, 245.68, 0.83, 15.62],
    [1243.87, 246.05, 2.26, 6.25],
    [1238.5, 251.78, 7.16, 2.32],
    [1229.23, 249.42, 2.98, 6.98],
  ]) {
    box(root, trim, x, 0.073, z, w, 0.102, d)
    box(root, 0x815d48, x, 0.11, z, w - 0.19, 0.052, d - 0.18)
  }
  for (let i = 0; i < 9; i++)
    plant(i % 4 === 1 ? 3 : 2, 1233.14 + i * 1.02, 258.2, 1.44 + 0.25 * Math.sin(i), 0.13)
  for (let i = 0; i < 13; i++) plant(2, 1247.93, 238.56 + i * 1.15, 0.52 + 0.1 * Math.cos(i), 0.13)
  for (const [x, z] of [
    [1229.2, 246.8],
    [1229.5, 251.9],
    [1236.1, 251.95],
    [1239.35, 251.9],
    [1243.85, 248.2],
  ]) {
    plant(0, x, z, 9.45 + 0.7 * Math.cos(z + x))
    for (const sign of [-1, 1]) plant(2, x + 0.55 * sign, z - 0.64, 0.71, 0.13)
  }
  for (let j = 0; j < 4; j++) {
    plant(2, 1243.9, 243.6 + j * 0.92, 0.77, 0.13)
    plant(2, 1237.3 + j * 0.86, 252, 0.8, 0.13)
    plant(2, 1229.4, 247.7 + j, 0.82, 0.13)
  }
  for (const [x, z] of [
    [1229.45, 230.5],
    [1240.3, 235.2],
    [1247.34, 243.2],
    [1230.5, 257.3],
    [1262.6, 293.7],
  ])
    lamp(root, x, z)
  for (const z of [230.2, 232.2]) {
    cyl(root, trim, 1223.6, 0.45, z, 0.21, 0.87)
    cyl(root, stoneCap, 1223.6, 0.87, z, 0.18, 0.09)
  }
}
const stoneCap = 0xc8c2b6

function garden(root, plant) {
  // Tightly planted patch in the elbow of the L, enclosed by a low hedge.
  box(root, 0x584e36, 1238.7, 0.01, 279.8, 12.66, 0.07, 12.8)
  for (const x of [1232.45, 1245]) {
    box(root, 0x44532b, x, 0.34, 279, 0.56, 0.69, 14.7)
    for (let j = 0; j < 12; j++) plant(2, x, 272.4 + 1.26 * j, 1.32 + 0.2 * Math.cos(j))
  }
  for (const [x, z, r] of [
    [1235.6, 280.4, 1.06],
    [1237, 282.3, 0.92],
    [1238.9, 276.35, 0.97],
    [1241.3, 278.4, 1.14],
    [1243.2, 276.35, 0.84],
    [1243, 280.75, 1.02],
  ]) {
    cyl(root, 0x809594, x, 0.4, z, r, 0.78)
    cyl(root, 0xb3b8a2, x, 0.82, z, r + 0.065, 0.13)
    cyl(root, 0x544631, x, 0.9, z, r - 0.09, 0.045)
    plant(2, x, z, r * 1.52, 0.92)
  }
  for (const [i, x, z, h] of [
    [0, 1235.8, 274.5, 5.1],
    [0, 1242.4, 284.2, 5.9],
    [1, 1233.8, 287.8, 7.1],
    [1, 1244.1, 290.35, 8.5],
    [1, 1237.2, 297.75, 8.1],
    [1, 1234, 305.7, 8.4],
    [1, 1247.6, 304.9, 6.9],
    [1, 1229.4, 264.7, 6.6],
    [1, 1231.3, 274.6, 7.4],
    [1, 1246, 230.9, 7.3],
    [0, 1250.3, 232.7, 8.55],
    [1, 1258.7, 232.4, 6.1],
    [0, 1267.7, 233.25, 9.4],
    [0, 1264.9, 239.2, 8.92],
    [0, 1266.6, 245.8, 9.57],
    [0, 1266.75, 251.85, 9.4],
    [0, 1264.2, 265.1, 8.85],
    [0, 1263.85, 269.5, 9.4],
    [1, 1271.8, 273.05, 7.01],
    [1, 1262.2, 282.1, 6.85],
  ])
    plant(i, x, z, h)
  for (const [x, z] of [
    [1245.2, 233],
    [1246, 235],
    [1248, 235],
    [1261.9, 240],
    [1265.7, 247],
    [1266.2, 250],
    [1267.2, 253.2],
    [1232, 262],
    [1231, 280],
    [1237.4, 285],
    [1240, 284],
  ]) {
    for (let i = -1; i <= 1; i++) plant(2, x + i * 0.72, z, 1.22 + 0.22 * Math.cos(x + i))
  }
}
export function grounds(root, plant) {
  paving(root)
  court(root, plant)
  garden(root, plant)
}
