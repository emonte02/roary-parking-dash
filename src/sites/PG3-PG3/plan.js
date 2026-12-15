// Exterior datums above the east apron. The two opposed falls on the open
// parking deck are scenery only. The playable level stays at grade.
export const top = 16.25
export const ramps = [
  { left: 537.25, right: 605.95, north: 316.14, south: 341.35, fall: 3.1 },
  { left: 547.45, right: 614.75, north: 341.35, south: 360, fall: -3.1 },
]

// Keep the breaks in the gaps between surveyed paint rectangles. A stripe
// and all four of its corners must sit on the same plane, including at the
// high landing. Slopes describe height per metre east and south.
export function roofProfile(x, z) {
  for (const { left, right, north, south, fall } of ramps) {
    if (x < left || x > right || z < north || z > south) continue
    const slope = -fall / (right - left)
    return [(x - (fall > 0 ? left : right)) * slope, slope, 0]
  }
}

// Insets from the outside corners to the adjacent wall panels. Both
// halves of the cutaway must meet at the same return.
export const stair = { x: 7.28, z: 4.72, height: 20.5 }
export const southeast = { x: 10.86, z: 7.03, height: 21.8 }
