import { rect } from '../../plan-ring.js'

// Northern CCLC shed. The long walls run slightly north of east.
// Only the closed body blocks walking. The eaves span the apron.
export const center = [324.08, 545.55]
export const yaw = Math.PI / 180
export const halfLength = 2.02
export const halfWidth = 1.45

const c = Math.cos(yaw),
  s = Math.sin(yaw)
export const shedAPlan = [
  rect(-halfLength, -halfWidth, halfLength, halfWidth).map(([x, z]) => [
    center[0] + x * c + z * s,
    center[1] + z * c - x * s,
  ]),
]
