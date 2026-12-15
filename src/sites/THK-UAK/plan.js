// Local east and south axes follow the court, just west of true north.
// The southwest wing opens onto the walk from the parking lot.
export const origin = [1538.22, 426.98]
export const yaw = 0.036
const c = Math.cos(yaw)
const s = Math.sin(yaw)
export const site = (u, v) => [origin[0] + c * u + s * v, origin[1] - s * u + c * v]
export const local = (x, z) => [
  c * (x - origin[0]) - s * (z - origin[1]),
  s * (x - origin[0]) + c * (z - origin[1]),
]
export const view = [1536.7, 1.7, 425.6, 1551.15, 2.15, 424.86]
export const joint = { point: [1536, 425.65], width: 1.6 }

// Follow the recessed walls behind the four galleries. Only the short
// projection between the two southern flights stops at the first storey.
export const walls = [
  [12, -16],
  [19, -16],
  [19, -5.95],
  [27.3, -5.95],
  [27.3, 1],
  [25.5, 1],
  [25.5, 14.3],
  [18.55, 14.3],
  [18.55, 7.4],
  [15.2, 7.4],
  [15.2, 8.65],
  [8.85, 8.65],
  [8.85, 0.15],
  [0.25, 0.15],
  [0.25, 14.2],
  [13.6, 14.2],
  [13.6, 19.85],
  [29.7, 19.85],
  [29.7, 14.3],
  [34, 14.3],
  [34, 6.15],
  [32.8, 6.15],
  [32.8, -10.3],
  [27.3, -10.3],
  [27.3, -14.55],
  [24.2, -14.55],
  [24.2, -21.5],
  [7.85, -21.5],
  [7.85, -16],
  [3.6, -16],
  [3.6, -7.6],
  [12, -7.6],
]
export const lowWing = [
  [15.2, 2.95],
  [15.2, 7.4],
  [18.55, 7.4],
  [18.55, 2.95],
]
export const UAK = [walls, lowWing].map((ring) => ring.map(([x, z]) => site(x, z)))

export const upper = 2.7
export const landing = 1.35
export const run = 3.35
export const half = 0.61
export const treads = 14
// The right-hand edge of each flight points along (dz, -dx).
// left/right give the clearance from the stair axis to each return wall.
export const courts = [
  { x: 15.3, z: -16, dx: 0, dz: 1, left: 3.3, right: 3.7 },
  { x: 27.3, z: -2.7, dx: -1, dz: 0, left: 3.25, right: 3.7 },
  { x: 22.3, z: 14.3, dx: 0, dz: -1, left: 3.2, right: 3.75 },
  { x: 11.7, z: 8.65, dx: 0, dz: -1, left: 3.5, right: 2.85 },
]

export function apartmentKFloor(x, z, previous, pad) {
  if (x < 1546 || x > 1567 || z < 409 || z > 442) return
  const [u, v] = local(x, z)
  for (const court of courts) {
    const { x: a, z: b, dx, dz, left, right } = court
    const out = (u - a) * dx + (v - b) * dz
    const across = (u - a) * dz - (v - b) * dx
    if (out < 0 || out > landing + run + pad + 0.015 || across < -left || across > right) continue
    // A pedestrian can reach the lower doors beneath the gallery.
    // Only someone already upstairs may turn onto the elevated slab.
    if (out <= landing) {
      if (previous < 0.28) {
        if (Math.abs(across) < half + pad && out > landing - pad) return null
        return
      }
      if (out < pad + 0.12 || across < -left + pad || across > right - pad) return null
      if (Math.abs(across) > half - pad - 0.035 && out > landing - pad - 0.035) return null
      return Math.abs(previous - upper) < 0.28 ? upper : null
    }
    if (Math.abs(across) > half + pad + 0.036) continue
    if (Math.abs(across) > half - pad - 0.035)
      return out > landing + run && previous < 0.28 ? undefined : null
    const y = upper * Math.max(0, (landing + run - out) / run)
    return Math.abs(previous - y) < 0.28 ? y : null
  }
}
