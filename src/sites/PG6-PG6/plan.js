import access from '../../../data/garage-access.json' with { type: 'json' }

const [left, , right, bottom] = access.PG6.bounds
export const canopyDepth = 3.12
export const southDepth = 5
export const westShop = 54
export const eastShop = 38

// The garage cutaway does not index overhead slabs in the walking map.
// Use eye height only under the three awnings, never on the ramp aprons.
export function walkCamera(x, z) {
  if (x < left) return x >= left - canopyDepth && z >= bottom - westShop && z <= bottom
  if (x > right) return x <= right + canopyDepth && z >= bottom - eastShop && z <= bottom
  return z >= bottom && z <= bottom + southDepth
}

// Metres above the approach, independent of the playable L2 ramp height.
// The two scenic inclines meet the roof at opposite ends. Small steps in
// their plan edges clear the full length of the existing skewed stall paint.
export const top = 23.22
export const divide = 139.12
export const ramps = [
  {
    high: 1147,
    slope: 0.038,
    strips: [
      [1063, 1069.5, 129.55, divide],
      [1069.5, 1123.5, 115.7, divide],
      [1123.5, 1141, 114.91, divide],
      [1141, 1147, 115.1, divide],
    ],
  },
  { high: 1063, slope: -0.04, strips: [[1063, 1135.86, divide, 155.3]] },
]

export function roofProfile(x, z) {
  for (const { high, slope, strips } of ramps)
    for (const [west, east, north, south] of strips)
      if (x >= west && x <= east && z >= north && z <= south) return [(x - high) * slope, slope, 0]
}
