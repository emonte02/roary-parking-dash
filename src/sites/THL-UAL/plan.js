import { rect } from '../../plan-ring.js'

// The parking lot looks south into this court. Work in metres along the
// apartment walls and turn the complete site, including the walks, once.
export const origin = [1519.6, 448.25]
export const yaw = 0.04
const c = Math.cos(yaw)
const s = Math.sin(yaw)
export const world = (x, z) => [origin[0] + c * x + s * z, origin[1] - s * x + c * z]
export const view = [1516.65, 1.7, 447.9, 1517.32, 2.45, 464]
export const approach = { x: 1516.65, z: 447.75, width: 1.45 }

export function local(x, z) {
  const dx = x - origin[0],
    dz = z - origin[1]
  return [c * dx - s * dz, s * dx + c * dz]
}

// The four door walls are set back behind the edge of the upper slab.
// A separate one-storey service room projects into the eastern court.
const outside = [
  [0.2, 0.25],
  [14.2, 0.25],
  [14.2, 13.45],
  [19.75, 13.45],
  [19.75, 29.6],
  [14.3, 29.6],
  [14.3, 33.8],
  [5.8, 33.8],
  [5.8, 32.75],
  [-10.4, 32.75],
  [-10.4, 27.2],
  [-14.65, 27.2],
  [-14.65, 23.9],
  [-21.7, 23.9],
  [-21.7, 7.65],
  [-16.2, 7.65],
  [-16.2, 3.5],
  [-7.7, 3.5],
  [-7.7, 12.1],
]
export const walls = [
  ...outside,
  [-16.2, 12.1],
  [-16.2, 18.9],
  [-6.25, 18.9],
  [-6.25, 27.25],
  [-0.15, 27.25],
  [-0.15, 25.4],
  [12.95, 25.4],
  [12.95, 25],
  [14.35, 25],
  [14.35, 18.4],
  [7.4, 18.4],
  [7.4, 13.2],
  [8.7, 13.2],
  [8.7, 8.7],
  [0.2, 8.7],
]
export const roof = [
  ...outside,
  [-14.9, 12.1],
  [-14.9, 18.9],
  [-6.25, 18.9],
  [-6.25, 25.9],
  [-0.15, 25.9],
  [-0.15, 25.4],
  [13.05, 25.4],
  [13.05, 18.4],
  [7.4, 18.4],
  [7.4, 8.7],
  [0.2, 8.7],
]
export const service = rect(2.8, 15, 7.4, 18.4)
export const UAL = [walls, service].map((ring) => ring.map(([x, z]) => world(x, z)))

// Toe, direction of ascent. The passage under each landing leads to the
// ground doors. Widen the run slightly for steering between the two rails.
export const flights = [
  [4.1, 11.35, 1, 0],
  [-11.6, 15.1, -1, 0],
  [9.75, 22.2, 1, 0],
  [-2.9, 22.65, 0, 1],
]
export const stair = { run: 3.3, top: 2.72, steps: 14, half: 0.66, wall: 4.6, left: -1.07, right: 1.85 }
export function apartmentLFloor(x, z, previous, pad = 0.4) {
  if (x < 1501 || x > 1537 || z < 455 || z > 478) return
  const [u, v] = local(x, z)
  const { run, top, half, wall } = stair
  for (const [a, b, dx, dz] of flights) {
    const along = (u - a) * dx + (v - b) * dz
    const across = (v - b) * dx - (u - a) * dz
    if (along < -pad || along > wall || Math.abs(across) > 2.2) continue
    // Let the ordinary index check the ground doors, walls and plants.
    if (previous < 0.28 && along > run + pad) return
    if (along > wall - pad - 0.08) return null
    if (along >= run + pad && across > stair.left + pad + 0.03 && across < stair.right - pad - 0.03)
      return Math.abs(previous - top) < 0.28 ? top : null
    if (Math.abs(across) > half - pad - 0.04) {
      if (previous < 0.28 && Math.abs(across) > half + pad) return
      return null
    }
    const y = top * Math.max(0, Math.min(1, along / run))
    return Math.abs(previous - y) < 0.28 ? y : null
  }
}
