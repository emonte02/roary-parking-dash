import { rect } from '../../plan-ring.js'

// Local origin at the NW corner of the square shaft. The low wing runs
// west. Keep the campus survey's small turn, even across the north stair.
export const bearing = 0.0135
export const origin = [927.31, 601.16]
const c = Math.cos(bearing),
  s = Math.sin(bearing)

export function point(x, z) {
  return [origin[0] + c * x + s * z, origin[1] - s * x + c * z]
}

export const shaft = 7.43
export const floors = [0, 3.2, 6.4, 9.6]
export const view = [928.25, 2.25, 624, 928.6, 5.35, 607]

// Keep the three principal volumes separate from the porch and its supports.
export const walls = [rect(-17.78, -4.42, 0, 6.72), rect(0, 0, shaft, shaft), rect(1.62, -5.68, 6.14, -2.68)]
export const piers = [
  rect(-2.02, 6.72, -1.85, 7.81),
  rect(-0.17, 6.72, 0, 7.81),
  rect(-17.78, -5.53, -17.6, -4.42),
  rect(-11.36, -5.53, -11.2, -5.36),
  rect(-1.84, -5.53, -1.68, -5.36),
]
// Trace the attached cheeks with the wing itself. The two freestanding
// north posts use the campus mesh collision index, leaving air between them.
const [wing, tower, annex] = walls
const [screen, jamb, west] = piers
const office = [west[0], wing[1], ...screen, ...jamb, wing[3], west[2], west[3]]
export const TWR = [office, tower, annex].map((ring) => ring.map(([x, z]) => point(x, z)))

// Flight extents along X and centre Z. The west turn at L3 is offset
// from the foot of the stair. These values drive treads, rails and motion.
export const flights = [
  [1.7, 5.2, -0.56],
  [5.2, 2.85, -1.66],
  [2.85, 6.06, -0.56],
]
export const landings = [
  [5.2, 6.62, -2.22],
  [1.36, 2.85, -2.22],
  [6.06, shaft, -1.12],
]

// Select by prior height as well as position. In particular Roary can
// walk beneath the west turn, but can't jump to it through a stringer.
export function towerFloor(x, z, previous, pad) {
  const dx = x - origin[0],
    dz = z - origin[1]
  if (dx < 0 || dx > 8 || dz < -3 || dz > 0.5) return
  const u = dx * c - dz * s,
    v = dx * s + dz * c
  const margin = pad + 0.035
  if (u < 1.36 - pad || u > shaft + pad || v < -2.22 - pad || v > 0.4) return
  if (u < 1.7 && Math.abs(v + 0.56) <= 0.55 - margin && previous <= 0.28) return 0
  if (previous === 0 && (u < 1.7 || u > 5.2 || v < -1.12)) return

  for (const [i, [start, end, center]] of flights.entries()) {
    const [left, right, back] = landings[i]
    const side = Math.sign(end - start)
    const top = floors[i + 1]
    if (
      Math.abs(previous - top) <= 0.28 &&
      v >= back + margin &&
      v <= -margin &&
      u >= left + margin &&
      u <= right - margin
    )
      return top
    if (Math.abs(v - center) > 0.55 - margin) continue
    const t = (u - start) / (end - start)
    const height = floors[i] + (top - floors[i]) * Math.max(0, Math.min(t, 1))
    if (t < 0 && (i === 0 || (u - start) * side < -margin)) continue
    if (t > 1 && (u - end) * side > margin) continue
    if (Math.abs(height - previous) <= 0.28) return height
  }
  return null
}

// The high switchback and braces sit above the ground camera index.
// Use the existing close-quarters eye view only inside the stair slot.
export function towerStairCamera(x, z) {
  const dx = x - origin[0],
    dz = z - origin[1]
  if (dx < 0 || dx > 8 || dz < -3 || dz > 0) return false
  const u = dx * c - dz * s,
    v = dx * s + dz * c
  return u >= 0.36 && u <= shaft && v > -2.45 && v < 0
}
