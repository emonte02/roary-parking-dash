import { rect } from '../../plan-ring.js'

// Set out from the long west wall and the north face of the projecting end.
// Local east runs slightly north of east. Use one frame for mesh and map.
export const yaw = 0.047
const c = Math.cos(yaw),
  s = Math.sin(yaw)
export const court = (x, z) => [1653 + x * c + z * s, 448.5 + z * c - x * s]
export const view = [1675.6, 1.7, 447.1, 1669, 2.4, 458.76]
export const roof = 5.85
export const rise = 2.85

// The upper walks are open beneath. Keep all three recesses in the map,
// including the short turn at the back of the south walk.
export const wings = [
  [0, 4, 5.4, 15.6],
  [5.4, 0, 8.55, 7.9],
  [8.55, 0, 14, 8.5],
  [0, 15.6, 7, 20.7],
  [1.9, 20.7, 7, 27.7],
  [7, 22.45, 18.4, 27.7],
  [14.35, 14, 31.3, 19.05],
  [15.9, 19.05, 31.3, 22.45],
  [29.85, 4.25, 35.3, 9.4],
  [31.3, 9.4, 36.4, 22.45],
]
export const annex = [25.55, 4.25, 29.85, 7.15]
export const UAE = [...wings, annex].map((bounds) => rect(...bounds).map(([x, z]) => court(x, z)))

export const contacts = {
  north: [1675.6, 444, 1.8],
  west: [1651.3, 449.55, 1.5],
  east: [1693, 449, 1.5],
}

// Along each flight, t increases uphill. Across it, v increases to the
// right in plan. The landing continues in both directions to the returns.
export const run = 3.05
export const halfWidth = 0.58
export const steps = 14
export const stairs = [
  {
    x: 9.85,
    z: 11.75,
    dx: -1,
    dz: 0,
    depth: 1.4,
    left: -3.85,
    right: 3.85,
    turn: { edge: 2.3, end: 3.85, length: 1.75 },
  },
  {
    x: 10.95,
    z: 17.95,
    dx: 0,
    dz: 1,
    depth: 1.45,
    left: -4.95,
    right: 3.95,
    turn: { edge: -3.4, end: -4.95, length: 1.95 },
  },
  { x: 26.8, z: 11.2, dx: 1, dz: 0, depth: 1.45, left: -1.8, right: 2.8 },
]

export function apartmentEFloor(x, z, previous, pad) {
  if (x < 1657 || x > 1686 || z < 454 || z > 472) return
  const u = (x - 1653) * c - (z - 448.5) * s
  const v = (x - 1653) * s + (z - 448.5) * c
  for (const stair of stairs) {
    const { dx, dz, left, right, depth, turn } = stair
    const along = (u - stair.x) * dx + (v - stair.z) * dz
    const across = (v - stair.z) * dx - (u - stair.x) * dz
    // Keep the first tread nosing and rail posts within the approach.
    if (along < -pad - 0.04 || along > run + depth + pad || across < left - pad || across > right + pad)
      continue

    // A lower door is directly behind each flight. At grade, retain
    // ordinary wall and prop checks on the path underneath the gallery.
    if (previous < 0.28 && along > run + pad) continue
    if (previous > rise - 0.3 && turn) {
      // The last door of each long walk faces a short return. Clip both
      // the free edge of the return and the far wall behind that door.
      const side = Math.sign(turn.end)
      const lateral = (across - turn.edge) * side
      if (
        lateral >= pad + 0.03 &&
        lateral <= Math.abs(turn.end - turn.edge) - pad - 0.12 &&
        along >= run - turn.length + pad + 0.12 &&
        along <= run + depth - pad - 0.12
      )
        return rise
    }
    if (along >= run - pad && previous > rise - 0.62) {
      if (along > run + depth - pad - 0.12 || across < left + pad || across > right - pad) return null
      if (along >= run + pad + 0.03) return Math.abs(previous - rise) < 0.3 ? rise : null
    }
    if (Math.abs(across) > halfWidth + pad) continue
    if (along < 0 && previous < 0.28) return 0
    if (previous < 0.28 && along >= run - 0.14) return 0
    if (Math.abs(across) > halfWidth - pad - 0.035) return null
    const height = rise * Math.max(0, Math.min(1, along / run))
    return Math.abs(height - previous) < 0.3 ? height : null
  }
}
