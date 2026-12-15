import { rect } from '../../plan-ring.js'

// 34A / NFSB. North is the natural grass pitch. PG3 is beyond the south walk.
// Only the three enclosed volumes are solid. Both crossing walks pass under
// metal roofs and the two shade structures out on the turf side are open.
export const west = 547.8,
  passage = 556.2,
  counter = 560.45,
  east = 563.45,
  back = 241.35,
  elbow = 257.05,
  toe = 553.2,
  front = 262.55
export const northField = [
  [
    [west, back],
    [west, elbow],
    [toe, elbow],
    [toe, front],
    [passage, front],
    [passage, back],
  ],
  rect(counter, 245.25, east, 248.65),
  rect(counter, 252.25, east, 261.4),
]

export const shades = [
  { left: 564.7, start: 240.8, end: 248.35 },
  { left: 566.5, start: 252.35, end: 260.3 },
]

export const stair = { top: 564.95, tread: 0.36, rise: 0.15, count: 3 }
export const ramp = { top: 252.25, end: 258.85, edge: 565.05 }

// Also consumed by the shared map and paving generator. End the field apron
// at the two shade pads, leaving a narrower walk to the east fence gate.
export const northPaths = [
  rect(556.9, 263.95, 560.5, 269),
  rect(551.9, front, east, 263.95),
  rect(551.9, elbow, toe, front),
  rect(passage, back, counter, front),
  rect(counter, 261.4, east, front),
  rect(556.6, 238.5, 560.2, back),
  rect(counter, back, east, 245.25),
  rect(counter, 248.65, 569.6, 252.25),
  rect(569.6, 249, 570, 252),
  rect(east, 252.25, 571.5, 260.35),
  rect(564.7, 240.8, 571.5, 248.65),
  rect(544, 246.25, west, 249.35),
  rect(547.1, 250.6, west, 254.6),
]

// Use the walking camera's eye-level fallback where the short roof and the
// folded shades would push the chase camera into the player on a phone.
export function northFieldEye(x, z) {
  if (x < passage || x > 571.4 || z < 240.8 || z > 262.05) return false
  if (x <= counter) return z >= back
  if (x <= east) return (z >= back && z <= 245.25) || (z >= 248.65 && z <= ramp.top)
  if (z >= 248.65 && z <= 260.3) return true
  return x >= shades[0].left
}
