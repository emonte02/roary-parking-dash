import { rect } from '../../plan-ring.js'

// Western of the two small gables north of the canopies. The narrow
// concrete foot is solid. The eaves and the apron are outside that solid.
export const center = [248.64, 614.96]
export const yaw = 0.02
export const baseX = 1.48
export const baseZ = 1.7

const c = Math.cos(yaw),
  s = Math.sin(yaw)
export const W07C = [
  rect(-baseX, -baseZ, baseX, baseZ).map(([x, z]) => [center[0] + c * x + s * z, center[1] - s * x + c * z]),
]
