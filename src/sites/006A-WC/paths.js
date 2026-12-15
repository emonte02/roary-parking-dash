import { rect } from '../../plan-ring.js'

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
function sidewalk() {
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
  return [...east, ...west.reverse()]
}
export const serviceWalk = sidewalk()
// Short transition onto the corner of the parking apron, short of paint.
export const parkingTurn = [
  [1250.98, 296.48],
  [1253.93, 300.85],
  [1255.25, 299.73],
  [1252.38, 295.65],
]

// Meet the existing CASE concourse and northern sidewalk. A single
// pale apron runs past the west glass, under the hip and between wings.
export const palmCourt = [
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
export const glassPaths = [
  [1227.1, 266.8, 1232.45, 269.2],
  [1259.6, 259.5, 1263.1, 265.2],
  [1263.1, 259.5, 1264.5, 263.05],
  [1264.5, 257, 1268.99, 259],
  [1264.5, 261.1, 1268.45, 262.9],
].map(([x, z, u, v]) => rect(x, z, u, v))
// Line up the northern leg with the path from the PG4 crossing.
export const northWalk = [
  [1235.4, 227.75],
  [1248, 227],
  [1267, 225.7],
  [1273.1, 225.65],
  [1273.1, 227.67],
  [1267, 227.7],
  [1248, 229],
  [1235.4, 229.75],
]
