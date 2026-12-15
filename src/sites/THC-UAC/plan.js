import { rect } from '../../plan-ring.js'

// The apartment grid turns slightly north toward the east lot. Work in
// metres along the walls and turn the map, stairs and mesh together.
export const yaw = 0.049
const c = Math.cos(yaw),
  s = Math.sin(yaw)
const west = 1588.28,
  north = 391.49
export const campusPoint = (u, v) => [west + u * c + v * s, north - u * s + v * c]
export const localPoint = (x, z) => [c * (x - west) - s * (z - north), s * (x - west) + c * (z - north)]
export const view = [1616.2, 2.05, 425.12, 1613.76, 2.3, 414.6]

// Recesses below the landings stay open at grade. Only the last, low
// return on the east stair court stops at the first floor.
export const wings = [
  [13.9, 0, 21, 5.25],
  [8.8, 0, 13.9, 6.8],
  [5.5, 6.8, 13.9, 15.3],
  [0, 11.1, 5.5, 27.7],
  [5.5, 22.2, 12.4, 27.7],
  [5.8, 27.7, 11.15, 32.35],
  [5.8, 32.35, 19.5, 41],
  [21, 0, 25.1, 5.5],
  [21, 5.5, 29.4, 13.8],
  [29.4, 8.85, 37.5, 13.8],
  [31.15, 13.8, 37.5, 22.2],
  [29.4, 22.2, 37.5, 25.45],
]
export const lowWing = [24.5, 22.2, 29.4, 25.45]
export const UAC = [...wings, lowWing].map((bounds) => rect(...bounds).map(([u, v]) => campusPoint(u, v)))

// Local +Z points down each flight into the court. Broaden the narrow
// flights for a 0.4 m player radius and room to steer on a touch screen.
export const top = 2.78,
  run = 4.28,
  steps = 15,
  halfWidth = 0.72,
  depth = 1.35
export const flights = [
  { x: 17.9, z: 6.6, direction: 0, left: 4, right: 3.1 },
  { x: 6.85, z: 18.6, direction: 1, left: 3.6, right: 3.3 },
  { x: 12.5, z: 29.6, direction: 1, left: 2.75, right: 1.9 },
  { x: 29.8, z: 17.3, direction: -1, left: 3.5, right: 4.9 },
]
export function flightPoint({ x, z, direction: d }, across, out) {
  return d ? campusPoint(x + d * out, z - d * across) : campusPoint(x + across, z + out)
}

export function apartmentCFloor(x, z, previous, pad) {
  if (x < 1594 || x > 1621 || z < 395 || z > 424) return
  const [u, v] = localPoint(x, z)
  for (const f of flights) {
    const a = u - f.x,
      b = v - f.z
    const out = f.direction ? a * f.direction : b
    const side = f.direction ? -b * f.direction : a
    if (out < -depth || out > run + pad || side < -f.left || side > f.right) continue
    if (out <= 0 && Math.abs(previous - top) < 0.28) {
      if (out < -depth + pad + 0.1 || side < -f.left + pad || side > f.right - pad) return null
      // Keep the rail across the outer edge except for the stair cut.
      if (out > -pad && Math.abs(side) > halfWidth - pad - 0.04) return null
      return top
    }
    if (Math.abs(side) > halfWidth + pad || out < -pad) continue
    // The grade-level walk crosses underneath the high end of the stair.
    if (previous < 0.28 && out < 0.22) return 0
    if (Math.abs(side) > halfWidth - pad - 0.04) return out > run && previous < 0.28 ? 0 : null
    const height = top * (1 - Math.max(0, Math.min(1, out / run)))
    return Math.abs(height - previous) < 0.28 ? height : null
  }
}
