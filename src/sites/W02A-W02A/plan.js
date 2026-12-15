import { rect } from '../../plan-ring.js'

// The later low roof runs along the north side of the hedge. The earlier
// north–south map symbol to the east is on open ground in the newer survey.
export const center = [361.92, 945.56]
export const yaw = 0.031
export const halfLength = 5.18
export const halfDepth = 1.24

const c = Math.cos(yaw),
  s = Math.sin(yaw)
export const W02A = [
  rect(-halfLength, -halfDepth, halfLength, halfDepth).map(([x, z]) => [
    center[0] + c * x + s * z,
    center[1] - s * x + c * z,
  ]),
]
