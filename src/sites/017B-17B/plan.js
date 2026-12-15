import { rect } from '../../plan-ring.js'

// Southern CCLC shed. Only the walls block the walk across the common pad.
export const center = [324.2, 550.85]
export const yaw = Math.PI / 180
export const halfLength = 2.02
export const halfWidth = 1.45

const c = Math.cos(yaw),
  s = Math.sin(yaw)
export const shedBPlan = [
  rect(-halfLength, -halfWidth, halfLength, halfWidth).map(([x, z]) => [
    center[0] + x * c + z * s,
    center[1] + z * c - x * s,
  ]),
]
