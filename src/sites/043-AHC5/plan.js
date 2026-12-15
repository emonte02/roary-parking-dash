// Angles run east along the convex face. The two sides of the crescent
// have different centres, so the garden walk widens toward the east.
export function outside(angle, radius) {
  return [1478 - radius * Math.sin(angle), 205.07 + radius * Math.cos(angle)]
}

export function inside(x) {
  return [x, 181.9 + Math.sqrt(97.92 ** 2 - (1490 - x) ** 2)]
}

export const court = Array.from({ length: 11 }, (_, i) => inside(1425.55 + i * 4.5))

export function crescent(radius, upper) {
  const curve = Array.from({ length: 20 }, (_, i) => outside(0.839 - ((0.839 - 0.158) * i) / 19, radius))
  return [
    [upper ? 1403.4 : 1409, 255.15],
    ...court,
    [1470.55, 284],
    [1473.2, 284],
    [1473.2, 287.1],
    [1464.72, 287.1],
    ...curve.reverse(),
    [1409, 261.65],
  ]
}

export const AHC5 = [
  [
    [1401.4, 241.55],
    [1401.4, 245.6],
    [1414.7, 252],
    [1465, 252],
    [1465, 237.5],
    [1458.5, 237.5],
    [1458.5, 241.55],
  ],
  crescent(84.35, false),
]

export const view = [1395, 3, 211, 1416, 10, 239]

// Both stairs reach the same sheltered landing. Keep the grade route
// under its centre, with shoulder room beyond the cheeks of each stair.
export const stair = {
  x: 1471.52,
  width: 3.4,
  north: 232,
  south: 261.7,
  count: 14,
  tread: 0.28,
  pause: 1.36,
  height: 4.78,
}

export function ahc5Floor(x, z, previous, pad) {
  const p = stair,
    side = Math.abs(x - p.x),
    end = Math.min(z - p.north, p.south - z)
  if (side > p.width / 2 + pad || end < -pad) return
  const run = p.count * p.tread
  // Pass below the upper flights as well as the landing. The return
  // clears the east-west garden walk for both Roary and the camera.
  if (end >= run * 1.5 + p.pause && previous < 0.3) return
  if (side > p.width / 2 - pad - 0.14) return null
  const depth = Math.max(0, Math.min(run, end)) + Math.max(0, Math.min(run, end - run - p.pause))
  const y = (p.height * depth) / (2 * run)
  return Math.abs(previous - y) <= 0.28 ? y : null
}
