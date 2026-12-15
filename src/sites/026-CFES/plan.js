import { rect } from '../../plan-ring.js'

// Local +Z points out through the opening, toward the inside of the bend.
export const portal = [389.85, 246.25]
export const portalYaw = 0.741 - Math.PI

function frame(x, z, yaw) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  return ([u, v]) => [x + c * u + s * v, z - s * u + c * v]
}

export const entryPoint = frame(...portal, portalYaw)
// Line up the named walk with the clear lane left of the middle bollard.
const [startX, startZ] = entryPoint([-0.85, 16.6])
const [aimX, aimZ] = entryPoint([-0.85, 0])
export const view = [startX, 3.25, startZ, aimX, 3.25, aimZ]

export const axis = [410.6, 265.55]
export const yaw = -0.149
export const spinePoint = frame(...axis, yaw)

export const north = [
  [398.35, 242.6],
  [398.35, 217.9],
  [397.1, 217.9],
  [397.1, 205.8],
  [419.25, 205.8],
  [418.75, 209.65],
  [422.75, 210.25],
  [423.45, 205.8],
  [461.9, 205.8],
  [461.9, 217.9],
  [457.4, 217.9],
  [457.4, 231.9],
  [415.6, 231.9],
  [414, 242.6],
]

// The semicircular elevation is tangent to the west plaza. Its straight
// back follows the long diagonal, which continues over two open walks.
export function drum(radius) {
  return Array.from({ length: 25 }, (_, i) => {
    // Start at the plaza so its extrusions batch with the entry arch.
    const a = ((((i + 12) % 25) - 12) * Math.PI) / 24
    return [-radius * Math.cos(a), radius * Math.sin(a)]
  })
}

export const east = [
  [0, -17.1],
  [13.2, -17.1],
  [13.2, -12.9],
  [15.1, -12.9],
  [15.1, -6.6],
  [16, -6.6],
  [16, 6.55],
  [15.1, 6.55],
  [15.1, 12.8],
  [13.3, 12.8],
  [13.3, 17.1],
  [0, 17.1],
]

export const tall = [
  [411, 289.6],
  [462.65, 289.6],
  [462.65, 314.9],
  [459.1, 314.9],
  [459.1, 319.45],
  [411.6, 319.45],
  [411.6, 318.75],
  [405, 317.75],
  [402.75, 317.75],
  [405.1, 302.55],
  [407.8, 284.85],
  [411.75, 284.85],
]

export const west = rect(357, 269.5, 387.9, 281.9)
export const hall = rect(363.95, 284.85, 393.6, 302.55)
export const returnWing = [
  [393.6, 284.85],
  [407.8, 284.85],
  [405.1, 302.55],
  [393.6, 302.55],
]
export const south = [
  [363.95, 302.55],
  [393.55, 302.55],
  [393.55, 310.8],
  [386.1, 310.8],
  [386.1, 319.48],
  [362.6, 319.48],
  [362.6, 307.65],
  [363.95, 307.65],
]
export const yard = rect(386.1, 310.8, 393.55, 319.48)

// The walking index picks up the arch jambs and small posts as boxes and cylinders.
// The roofs over the breezeways and play court have no collision slab.
export const CFES = [
  north,
  west,
  hall,
  returnWing,
  south,
  yard,
  tall,
  drum(16.85).map(spinePoint),
  east.map(spinePoint),
]
