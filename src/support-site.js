import { cscPoint } from './csc-site.js'
import { rect } from './plan-ring.js'
import { ribbon } from './north-site.js'

// Lot 1's eastern aisle and the southbound lane through Lot 15.
export const supportArrivals = {
  INV1: [1534.8, 179, Math.PI],
  DC: [983.1, 619, 0.28],
}

export const supportReserves = [
  [1480, 52, 214, 145],
  [1554, 195, 136, 7],
  [925, 603, 71, 61],
  [996, 618, 11, 15],
  [309, 667, 28, 69],
  [238, 681, 147, 167],
]
export const supportSigns = {
  'Lot 1': [1480.5, 107.63, -1.28, 0.44],
  'Lot 15': [996.71, 636.81, -1.28, 0.42],
}

// Positive local Z faces into the aisle. Each pair shares a single hatch.
export function printHatch({ x, z, use }) {
  if (use !== 'accessible' || x < 973 || x > 978 || z < 613 || z > 630) return
  return z < 616 || (z > 621 && z < 624) ? -1 : 0
}

const promenade = [
  ribbon(5, [
    [1564.94, 200.86],
    [1632.47, 133.33],
  ]),
  ribbon(2.75, [
    [1534.62, 196.15],
    [1543.71, 193.39],
    [1550, 193.49],
    [1556.02, 194.95],
    [1565.46, 200.42],
    [1573.4, 204.13],
  ]),
  ribbon(2.22, [
    [1533.24, 189.82],
    [1542.85, 188.22],
    [1549.45, 189.78],
    [1555.66, 194.89],
  ]),
  ribbon(2.58, [
    [1548.6, 56.8],
    [1580.11, 56.32],
    [1589.97, 63.63],
  ]),
]
const print = [
  // Landing from the tower and the southern lawn fork.
  ribbon(2.7, [
    [927.35, 619.9],
    [931.58, 632.72],
    [935.17, 640.85],
    [936.21, 650.7],
    [933.1, 652.42],
  ]),
  ribbon(2.52, [
    [932.34, 652.61],
    [939.31, 651.28],
    [948.37, 650.41],
    [956.38, 651.2],
    [962.9, 653.31],
    [968.85, 654.03],
    [982.65, 659.29],
  ]),
  ribbon(2.48, [
    [962.9, 653.49],
    [963, 648.24],
  ]),
  ribbon(2.9, [
    [982.14, 659.12],
    [991.06, 662.26],
    [1001.51, 667.76],
  ]),
  ribbon(2.05, [
    [978.44, 634.54],
    [977.71, 639.98],
  ]),
  ribbon(2.06, [
    [968.4, 610.95],
    [971.77, 623.24],
    [974.29, 631.36],
    [977.89, 634.31],
    [981.72, 633.65],
  ]),
  ribbon(2.8, [
    [993.8, 629.91],
    [998.49, 627.54],
    [1005.64, 620.05],
  ]),
  ribbon(1.82, [
    [926.21, 609.7],
    [940.47, 609.51],
    [947.79, 612.38],
    [948.02, 638.63],
  ]),
]
// Outside the entrances the original local frame continues around both
// ends of the low wing. Leave an opening to the east arch and loading doors.
const court = [
  rect(46.28, -4.6, 60.48, -1.2),
  rect(56.38, -3.08, 60.48, 0.23),
  rect(31, -1.68, 34.6, 0.07),
  rect(43.5, -1.68, 46.8, 0.07),
  rect(43.15, -49.12, 75.6, -45.46),
].map((ring) => ring.map((p) => cscPoint(...p)))
export const supportPaths = [...promenade, ...print, ...court].map((path) => [path])

// The driver stops short of the posts. The shoulders remain walkable up
// to the slab of the L-shaped canopy and the Innovation loading apron.
export const serviceAprons = [
  [
    [1559.88, 61.38],
    [1585.84, 61.38],
    [1588.43, 63.54],
    [1571.95, 84.77],
    [1561.42, 84.77],
  ],
  [
    [19.9, -118.58],
    [31, -118.58],
    [31, -58.83],
    [19.9, -58.83],
    [19.9, -94.7],
    [16, -94.7],
    [16, -106.4],
    [19.9, -106.4],
  ].map((p) => cscPoint(...p)),
].map((ring) => [ring])

// The low, sloping lawn stops short of the Innovation arcade. The first
// vertex is the crest, the others follow the toe clockwise from the wall.
export const innovationBank = [
  [1640.6, 2.86, 91.42],
  [1597.53, -0.055, 70.29],
  [1644.23, -0.055, 106.36],
  [1650.72, -0.055, 91.41],
  [1645.92, -0.055, 79.62],
  [1617.96, -0.055, 65.1],
  [1602.91, -0.055, 63.33],
]
export const bankFaces = innovationBank.slice(1).map((_, i, ring) => [0, i + 1, ((i + 1) % ring.length) + 1])

// The bank is convex. Intersect the uphill half-spaces of the same
// triangles used for the mesh, so a walk across any ridge stays on it.
const slopes = bankFaces.map(([k, i, j]) => {
  const [x, y, z] = innovationBank[k],
    [a, h, b] = innovationBank[i],
    [c, , d] = innovationBank[j]
  const scale = (y - h) / ((x - a) * (d - b) - (z - b) * (c - a))
  return [a, b, (d - b) * scale, (a - c) * scale, h]
})
export function bankHeight(x, z) {
  if (x < 1597 || x > 1651 || z < 63 || z > 107) return 0
  let y = Infinity
  for (const [a, b, u, v, h] of slopes) y = Math.min(y, (x - a) * u + (z - b) * v + h)
  return Math.max(y, 0)
}
