import { rect } from '../../plan-ring.js'

// The low press box sits below the center seats. Local +Z faces home plate,
// +X follows the row toward the northwest end of the grandstand.
export const booth = { x: 275.5, z: 410, yaw: (3 * Math.PI) / 4, width: 5.76, depth: 2.32 }
const { x, z, width, depth } = booth
export const W06C = [
  rect(-width / 2, -depth / 2, width / 2, depth / 2).map(([u, v]) => [
    x + (v - u) * Math.SQRT1_2,
    z - (u + v) * Math.SQRT1_2,
  ]),
]
