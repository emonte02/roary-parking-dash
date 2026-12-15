import { rect } from '../../plan-ring.js'

// The house follows University Drive. The timber deck and the two ramp
// runs have a second bearing, rotated clockwise relative to the house.
export const center = [865.12, 223.52]
export const yaw = 0.031
const c = Math.cos(yaw),
  s = Math.sin(yaw)
export const site = (x, z) => [center[0] + c * x + s * z, center[1] + c * z - s * x]
export const halfWidth = 5.08,
  halfDepth = 4.16
export const SH = [rect(-halfWidth, -halfDepth, halfWidth, halfDepth).map(([x, z]) => site(x, z))]

const skew = (13 * Math.PI) / 180
const cos = Math.cos(skew),
  sin = Math.sin(skew)
export const timber = (u, v) => [u * cos - v * sin, u * sin + v * cos]
export const level = 0.72
export const edge = 7.32,
  outside = 9.34,
  north = -7.36
export const ramps = [
  { sign: -1, foot: -6.62, head: 2.44, end: 4.37 },
  { sign: 1, foot: north, head: 1.54, end: 6.05 },
]
export function rise({ foot, head }, v) {
  return 0.04 + (level - 0.04) * Math.max(0, Math.min(1, (v - foot) / (head - foot)))
}

// Each end of a guard carries its own deck elevation. Leave the low
// ends completely open and interrupt the inside guards at the landings.
export const front = [
  [-edge, 7.2],
  [0.95, 7.2],
  [3.25, 6.05],
  [edge, 6.05],
]
export const guards = [[-edge, north, edge, north, level, level]]
for (let i = 1; i < front.length; i++) guards.push([...front[i - 1], ...front[i], level, level])
for (const { sign, foot, head, end } of ramps) {
  const outer = sign * outside,
    inner = sign * edge
  guards.push(
    [inner, north, inner, head, level, level],
    [outer, foot, outer, head, 0.04, level],
    [outer, head, outer, end, level, level],
    [outer, end, inner, end, level, level],
  )
}
guards.push([-edge, ramps[0].end, -edge, 7.2, level, level])

// Asphalt and sidewalk stay in the shared survey. These low, tapered
// beds fill the wedges between the square apron and the skewed timber.
export const beds = [
  [
    [-10.75, -8.58],
    [-10.75, 0.16],
    [-9.83, 0.16],
    [-7.81, -8.18],
  ],
  [
    [-10.75, 2.34],
    [-10.75, 7.25],
    [-9.68, 7.25],
    [-8.83, 2.71],
  ],
  [
    [-4.88, -9.09],
    [-4.88, -8.84],
    [8.24, -6.03],
    [8.45, -9.09],
  ],
  [
    [10.41, -3.09],
    [8.1, 7.58],
    [10.79, 7.91],
    [10.79, -3.09],
  ],
  [
    [3.45, 7.46],
    [3.25, 8.79],
    [10.79, 8.79],
    [10.79, 8.05],
  ],
]

function inBed(x, z, pad) {
  for (const ring of beds) {
    let inside = true
    let [a, b] = ring.at(-1)
    for (const [u, v] of ring) {
      const dx = u - a,
        dz = v - b
      if (dx * (z - b) - dz * (x - a) > pad * Math.hypot(dx, dz)) {
        inside = false
        break
      }
      a = u
      b = v
    }
    if (inside) return true
  }
  return false
}

function touchesGuard(u, v, pad) {
  for (const [a, b, x, z] of guards) {
    const du = x - a,
      dv = z - b
    const t = Math.max(0, Math.min(1, ((u - a) * du + (v - b) * dv) / (du * du + dv * dv)))
    if ((u - a - t * du) ** 2 + (v - b - t * dv) ** 2 < (pad + 0.04) ** 2) return true
  }
  return false
}

// exteriorFloors runs before the ordinary solid index. Keep the shoulders
// clear of the house, even on the narrow turn behind the north-east corner.
export function solarFloor(x, z, previous = 0, pad = 0.4) {
  const dx = x - center[0],
    dz = z - center[1]
  if (Math.abs(dx) > 13 || Math.abs(dz) > 12) return
  const a = dx * c - dz * s,
    b = dz * c + dx * s
  if (inBed(a, b, pad)) return null
  const u = a * cos + b * sin,
    v = b * cos - a * sin
  if (Math.abs(u) > outside + pad + 0.04 || v < north - pad - 0.04) return
  if (touchesGuard(u, v, pad)) return null
  // Low tilted display panels outside the south guard.
  if (u > -3.65 - pad && u < 0.97 + pad && v > 7.25 - pad && v < 8.58 + pad) return null
  if (v < north) return
  let y = level
  if (Math.abs(u) > edge) {
    const ramp = ramps[u < 0 ? 0 : 1]
    if (Math.abs(u) > outside || v > ramp.end) return
    y = rise(ramp, v)
  } else {
    const [, [l, high], [r, low]] = front
    const t = Math.max(0, Math.min(1, (u - l) / (r - l)))
    if (v > high + t * (low - high)) return
    const ex = Math.max(0, Math.abs(a) - halfWidth),
      ez = Math.max(0, Math.abs(b) - halfDepth)
    if (ex * ex + ez * ez <= pad * pad) return null
  }
  return Math.abs(previous - y) <= 0.28 ? y : null
}
