import { rect } from '../../plan-ring.js'

// From the basketball court, +u points right toward the lake and +v
// points out toward the crossing. The origin is below the upper red doors.
export const origin = [1558.493, 875.956]
export const yaw = -2.24277
const c = Math.cos(yaw),
  s = Math.sin(yaw)
export const site = (u, v) => [origin[0] + u * c + v * s, origin[1] - u * s + v * c]
const eye = site(0, 21)
export const view = [eye[0], 1.7, eye[1], origin[0], 4.55, origin[1]]

export const wings = [
  [-8.9, -11.7, 8.9, 0],
  [-7.52, -17.52, 7.52, -11.7],
  [-5.39, -36.58, 5.39, -17.52],
]
export const porch = 0.6,
  upper = 4.24
export const stair = { inner: 1.55, outer: 3.16, top: 4.16, toe: 10.46, count: 21 }
export const side = { center: -7.2, wall: 8.9, start: 10.2, end: 11.16, join: 14.12 }
export const ramp = { head: 6.6, foot: 13.9, center: 3.6 }

// The broad lower steps bow out at the center. Use identical chords in
// the walking surface and the visible nosings.
export function nose(u) {
  const t = Math.min(2, Math.abs(u) / 1.6)
  const n = Math.floor(t)
  return stair.toe + 0.38 * (1 - (n * n + (t - n) * (2 * n + 1)) / 4)
}
export function tread(i) {
  return upper - ((upper - porch) * i) / stair.count
}

// A flight and its solid cheek form a single L. Keep the center aisle
// and the lateral passage from the ramp clear beneath the balcony.
const flight = [
  [stair.inner, 2.55],
  [stair.inner, stair.toe],
  [stair.outer, stair.toe],
  [stair.outer, stair.top],
  [5.04, stair.top],
  [5.04, 2.55],
]
export const SPE = [
  ...wings.map((bounds) => rect(...bounds)),
  flight,
  flight.toReversed().map(([u, v]) => [-u, v]),
].map((ring) => ring.map(([u, v]) => site(u, v)))

function local(x, z) {
  const a = x - origin[0],
    b = z - origin[1]
  return [a * c - b * s, a * s + b * c]
}

export function jelkeEye(x, z) {
  if (x < 1544 || x > 1565 || z < 862 || z > 894) return false
  const [u, v] = local(x, z)
  return (
    (Math.abs(u) < 6.8 && v > 0 && v < 11.9) ||
    (u > 6.4 && u < 14 && Math.abs(v - ramp.center) < 1) ||
    (u > side.wall && u < side.end && Math.abs(v - side.center) < 1)
  )
}

// The game samples steps at walk speed. Reject a jump between levels,
// including cutting through a stair stringer or walking off the balcony.
export function jelkeFloor(x, z, previous, pad) {
  if (x < 1544 || x > 1565 || z < 862 || z > 894) return
  const [u, v] = local(x, z),
    a = Math.abs(u)
  const reach = (y) => (Math.abs(previous - y) <= 0.28 ? y : null)
  if (u > side.wall - pad && u < side.end + pad && Math.abs(v - side.center) < 0.85 + pad) {
    if (u < side.wall + pad || Math.abs(v - side.center) > 0.85 - pad) return null
    return reach(porch - Math.max(0, Math.min(4, Math.floor((u - side.start) / 0.32) + 1)) * 0.15)
  }
  if (a > 14.4 || v < 0 || v > 12.5) return
  if (u >= ramp.head && u <= ramp.foot + pad && Math.abs(v - ramp.center) < 0.8 + pad) {
    if (Math.abs(v - ramp.center) > 0.8 - pad) return null
    return reach(porch * Math.max(0, (ramp.foot - u) / (ramp.foot - ramp.head)))
  }
  if (a > 6.6 + pad) return
  const { inner, outer, top, toe, count } = stair
  if (previous > upper - 0.28 && v <= top && a < 5.04) {
    if (
      v < pad + 0.15 ||
      a > 5.04 - pad ||
      (Math.abs(v - 2.7) < 0.2 + pad && (Math.abs(a - 1.5) < 0.2 + pad || Math.abs(a - 4.48) < 0.2 + pad))
    )
      return null
    if (v > top - pad && (a < inner + pad || a > outer - pad)) return null
    return upper
  }
  if (v < 0.15 + pad) return null
  if (v <= 2.55 - pad && a <= 6.6 - pad) return reach(porch)
  if (a > 5.04 + pad && (a <= 6.6 - pad || (u > 0 && Math.abs(v - ramp.center) <= 0.8 - pad))) {
    if (u > 0 && v <= 4.4 - pad) return reach(porch)
    if (v < 3.44 + pad)
      return reach(porch - Math.min(4, Math.max(0, Math.floor((v - 2.48) / 0.32) + 1)) * 0.15)
  }
  if (a > 5.04 - pad && v <= (u > 0 ? 4.4 : 3.44) + pad) return null
  if (a > 5.04 + pad || (a > outer + pad && v > top + pad)) return
  if (v < top && a > inner - pad) return null
  // The lower handrails continue down the fan to the edge of the court.
  if (v <= toe + 1.2 + pad && (Math.abs(a - inner) < pad || Math.abs(a - outer) < pad)) return null
  if (v < toe && a > inner - pad) {
    if (a < inner + pad || a > outer - pad) return null
    return reach(tread(Math.floor(((v - top) * count) / (toe - top)) + 1))
  }
  if (a > 3.2) return
  return reach(porch - 0.15 * Math.max(0, Math.min(4, Math.floor((v - nose(u)) / 0.32) + 1)))
}
