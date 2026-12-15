import { rect } from '../../plan-ring.js'

// The second pale rectangle appears east of the older one by 2021.
// Keep the offset and the clear space between the two facing ends.
export const yaw = 0.019
export const length = 10.48
export const depth = 2.45
export const units = [
  { x: 391.56, z: 944.68, height: 2.73 },
  { x: 404.44, z: 944.34, height: 2.69 },
]

const c = Math.cos(yaw),
  s = Math.sin(yaw)
const outline = rect(-length / 2, -depth / 2, length / 2, depth / 2)
export const W02C = units.map(({ x, z }) => outline.map(([u, v]) => [x + c * u + s * v, z - s * u + c * v]))
