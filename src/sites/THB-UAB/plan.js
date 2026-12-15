import { rect } from '../../plan-ring.js'

// Local X follows the long north wall. Both the minimap solids and the
// scenery pivot about the west elbow, just east of the C walk.
export const origin = [1631.71, 381.89]
export const yaw = 0.0445
const c = Math.cos(yaw)
const s = Math.sin(yaw)
export const site = (u, v) => [origin[0] + u * c + v * s, origin[1] - u * s + v * c]

// Ground walls stop behind the galleries. The small southeastern return
// is just one storey. The two folded ends make deep sheltered doorways.
const wings = [
  [
    [0, 0, 7.15, 5.1],
    [0, 5.1, 5.55, 16.5],
  ],
  [
    [8.8, 12.2, 14, 14],
    [5.55, 14, 14, 16.5],
    [5.3, 16.5, 14, 20.75],
  ],
  [
    [2, -7, 18.45, -1.45],
    [2, -1.45, 7.15, 0],
  ],
  [
    [14.2, -1.45, 18.45, -0.2],
    [16, -0.2, 18.45, 1.75],
    [14.2, 1.75, 18.45, 7],
  ],
  [
    [18.45, -1.6, 36.55, 7],
    [30.9, 7, 36.55, 11.55],
    [29.7, 11.55, 36.55, 11.8],
    [29.7, 11.8, 35.2, 16.95],
  ],
]
export const blocks = wings.flat()
export const annex = [25.15, 13.6, 29.7, 16.95]

// The renderer batches rectangular courses. Join each wing's north-to-south
// courses into one perimeter so the map has no internal seams or slivers.
function perimeter(rows) {
  const side = (i) =>
    rows.flatMap((row, j) => {
      const x = row[i]
      const edge = []
      if (rows[j - 1]?.[i] !== x) edge.push(site(x, row[1]))
      if (rows[j + 1]?.[i] !== x) edge.push(site(x, row[3]))
      return edge
    })
  return [...side(0), ...side(2).reverse()]
}
export const UAB = [...wings.map(perimeter), rect(...annex).map(([x, z]) => site(x, z))]
export const view = [1652.6, 1.82, 401.6, 1652, 2.45, 389.4]
export const approach = { center: 20.04, end: 24.02, width: 1.7 }

export const upper = 2.74
export const run = 4.06
export const steps = 14
export const halfWidth = 0.59
// Each landing origin is at the top nosing. (dx,dz) points downhill.
export const flights = [
  { x: 6.85, z: 9, dx: 1, dz: 0, left: 3.9, right: 1.9 },
  { x: 11, z: -0.15, dx: 0, dz: 1, left: 3.85, right: 1.9 },
  { x: 29.6, z: 9.25, dx: -1, dz: 0, left: 2.25, right: 2.3 },
]
export const galleries = [
  [5.55, 5.1, 6.85, 10.9],
  [5.55, 10.9, 8.8, 14],
  [7.15, -1.45, 12.9, -0.15],
  [12.9, -1.45, 16, 1.75],
  [29.6, 7, 30.9, 11.55],
]

function supported(u, v) {
  return galleries.some(([x, z, a, b]) => u >= x && u <= a && v >= z && v <= b)
}

export function apartmentBFloor(x, z, previous, pad) {
  if (x < 1636 || x > 1664 || z < 379 || z > 397) return
  const u = (x - origin[0]) * c - (z - origin[1]) * s
  const v = (z - origin[1]) * c + (x - origin[0]) * s

  // The return landings have a protected right-angle turn. Keep grade
  // under the slabs on the ordinary walking index, including door frames.
  if (Math.abs(previous - upper) < 0.28) {
    // Test the union across both seams of the L-shaped galleries.
    if (
      supported(u - pad, v - pad) &&
      supported(u + pad, v - pad) &&
      supported(u - pad, v + pad) &&
      supported(u + pad, v + pad)
    )
      return upper
  }
  for (const stair of flights) {
    const along = (u - stair.x) * stair.dx + (v - stair.z) * stair.dz
    const side = Math.abs((v - stair.z) * stair.dx + (u - stair.x) * stair.dz)
    // Include the nosing overlap and the same shoulder margin as the
    // box index, including the exact transition at the bottom tread.
    if (along > run + pad + 0.01 || along < -pad - 0.01 || side > halfWidth + pad) continue
    if (previous < 0.28 && along < 0) return
    if (side > halfWidth - pad - 0.025) return along > run && previous < 0.28 ? undefined : null
    const h = upper * (1 - Math.min(1, Math.max(0, along / run)))
    return Math.abs(previous - h) < 0.28 ? h : null
  }
}
