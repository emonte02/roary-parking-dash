import { rect } from '../../plan-ring.js'

// Only the clubhouse is enclosed at grade. W06C owns the low booth beneath
// the three banks of seating. Both upper landings are open underneath.
export const SC = [rect(297.5, 415.65, 327.5, 428)]
export const view = [288.65, 3.8, 434.25, 288.65, 3.05, 413.4]
export const plate = [284.2, 401.9]
export const deck = 2.88,
  run = 0.68,
  rise = 0.32,
  rows = 12,
  aisle = 2.24
export const flights = [
  { x: 263.9, start: 403.7 },
  { x: 288.65, start: 418.6 },
]
export const tread = 0.35,
  steps = 16
export const landing = 0.42
export const frontSeats = [
  [1.05, 3],
  [3.4, 4],
  [6.1, 3],
]
export const seatDepth = aisle - 0.1,
  seatWidth = 0.43

// Offset each side of the chamfer by the same distance. The three sections
// meet at the two aisles, without overlaps at the mitres.
export function section(d) {
  const k = (Math.SQRT2 - 1) * d
  return [
    [275.4 - d, 398],
    [275.4 - d, 405.1 + k],
    [280.4 - k, 410.1 + d],
    [287.6, 410.1 + d],
  ]
}

function elevated(x, z, previous, r) {
  for (const f of flights) {
    const along = f.start - z
    if (Math.abs(x - f.x) < 1.05 && along >= 0 && along < steps * tread) {
      const y = ((1 + Math.floor(along / tread)) * deck) / steps
      // The final steps have headroom above the path to the dugout.
      if (previous < 0.28 && y - deck / steps - 0.23 > 2.1) return
      if (Math.abs(x - f.x) > 1.05 - r || Math.abs(y - previous) > 0.28) return null
      return y
    }
  }
  if (previous < deck - 0.3) return
  // The west flight turns across the north end toward the field.
  if (x >= 262.85 + r && x <= 275.4 - r && z >= 395.3 + r && z < 398 + r) {
    if (z > 398 - r && x > 264.95 - r && x < 273.16 + r) return null
    return deck
  }
  if (x >= 287.6 - r && x <= 289.7 - r && z >= 410.1 + r && z <= 413) {
    if (z > 412.34 - r && x < 287.6 + r) return null
    return deck
  }
  const d = Math.max(275.4 - x, z - 410.1, (z - x - 129.7) * Math.SQRT1_2)
  if (z < 398 + r || x > 287.6 - r || d < r || d > aisle + rows * run - r) return null
  if (d <= aisle) {
    // Resolve the three short seating banks along the diagonal front row.
    const normal = (z - x - 129.7) * Math.SQRT1_2
    if (normal > seatDepth - r) {
      const [u, v] = section(seatDepth)[1]
      const along = (x - u + z - v) * Math.SQRT1_2
      for (const [start, count] of frontSeats)
        if (along > start - r && along < start + seatWidth * count + r) return null
    }
    return deck
  }
  const [, b, c] = section(d)
  const lane = Math.min(Math.hypot(b[0] - x, b[1] - z), Math.hypot(c[0] - x, c[1] - z))
  if (lane > 0.55) return null
  return deck + (Math.ceil(((d - aisle) * 2) / run) * rise) / 2
}

export function softballFloor(x, z, previous, r = 0.4) {
  if (x >= 262 && x <= 290 && z >= 395 && z <= 421) return elevated(x, z, previous, r)
  if (x < 291.55 || x > 311.5 || z < 421 || z > 435.8) return
  // South ramp, level turn and the terrace under the thin blade canopy.
  const ramp = x <= 293.45 && z >= 429.8
  const turn = x <= 297.5 - r && z <= 429.8
  const porch = x >= 297.5 - r && z >= 428 && z <= 430.12
  if (!ramp && !turn && !porch) return
  if (Math.abs(x - 293.9) < r + 0.075 && Math.min(Math.abs(z - 421.25), Math.abs(z - 427.5)) < r + 0.075)
    return null
  if (x < 291.55 + r || z < 421 + r || (x > 297.5 - r && (z < 428 + r || z > 430.12 - r || x > 311.5 - r)))
    return null
  if (z > 430.12 - r && x > 293.45 - r) return null
  const y = ramp ? 0.05 + ((435.8 - z) * (landing - 0.05)) / 6 : landing
  return Math.abs(previous - y) < 0.28 ? y : null
}

// The camera otherwise clips the landing, table cover or ramp fascia.
export function softballEye(x, z) {
  return (
    (x >= 262.5 && x <= 290 && z >= 395.2 && z <= 421) ||
    (x >= 272 && x <= 276.25 && z >= 370 && z <= 393.1) ||
    (x >= 269 && x <= 280 && z >= 393.1 && z < 398) ||
    (x >= 288 && x <= 293.3 && z >= 406 && z <= 418.8) ||
    (x >= 293.3 && x <= 318.5 && z >= 410 && z <= 415.6) ||
    (x >= 291.5 && x <= 311.6 && z >= 421 && z <= 434 && (x < 297.5 || z > 428))
  )
}
