import { box } from '../../art.js'
import { face, mass } from '../../core-art.js'
import edges from './edges.json' with { type: 'json' }
import { center } from './plan.js'

export const landing = 0.62
const paving = 0xcac2b3

function approach(g, side) {
  const mirror = (x) => center + side * (center - x)
  box(g, paving, mirror(21.15), landing / 2, -0.35, 23.7, landing, 6.4)
  for (let i = 0; i < 4; i++) {
    const y = ((i + 1) * landing) / 4
    box(g, paving, mirror(19.8), y / 2, -4.88 + i * 0.38, 16.8, y, 0.386)
  }
  for (const x of [15.55, 18.65, 21.7, 24.75, 27.88]) {
    handrail(g, mirror(x), -5.41, -3.24, 0.04, landing)
  }
  for (const x of [9.31, 11.39]) handrail(g, mirror(x), -8.06, -3.54, 0.04, landing)
  // Each shallow ramp layer runs back under the landing. Long boxes
  // are indexed as walkable steps by the shared movement code.
  for (let i = 0; i < 9; i++) {
    const toe = -9 + i * 0.605
    const y = 0.16 + 0.051 * i
    box(g, paving, mirror(10.35), y / 2, (toe + 2) / 2, 2 - toe, y, 2.1).rotation.y = Math.PI / 2
  }
}

function handrail(g, x, a, b, low, high) {
  const blue = 0x506772
  for (const [z, h] of [
    [a, low],
    [b, high],
  ])
    box(g, blue, x, h + 0.47, z, 0.068, 0.96, 0.068)
  box(
    g,
    blue,
    x,
    (low + high) / 2 + 0.94,
    (a + b) / 2,
    0.077,
    0.076,
    Math.hypot(b - a, high - low) + 0.06,
  ).rotation.x = -Math.atan2(high - low, b - a)
}

export function approaches(root, g) {
  for (const side of [-1, 1]) approach(g, side)
  // Headings point out of RB. Local +Z goes into the site.
  for (const {
    point: [x, , z],
    width,
    heading,
    kind,
  } of edges) {
    const entry = face(root, x, z, (-heading * Math.PI) / 180)
    if (kind === 'covered-walk') {
      // The canopy ends at the soffit, leaving
      // the opening free of an extra pair of columns at the seam.
      box(entry, paving, 0, 0.033, 2.05, 4.12, 0.07, 4.1)
      box(entry, 0xe9e8df, 0, 3.9, 1.78, width + 1.57, 0.38, 3.56)
      box(entry, 0xafa89c, 0, 4.12, 1.78, width + 1.18, 0.12, 3.56)
    } else box(entry, paving, 0, 0.018, 1.18, width, 0.06, 2.36)
  }
  box(g, paving, 19, 0.018, -7.53, 21.8, 0.061, 5.02)
  box(g, paving, 54.6, 0.018, -7.1, 21.8, 0.061, 4.16)
  box(g, paving, 2.7, 0.01, 22.25, 5.62, 0.068, 12.4)
  box(g, paving, 5.9, 0.012, 18.2, 3, 0.068, 4.5)
  box(g, 0xbeb8aa, 2.5, 0.048, 20.65, 5.02, 0.014, 9.34)
  for (const x of [1.55, 3.1, 4.65]) box(g, 0xa19c91, x, 0.056, 20.65, 0.027, 0.01, 9.3)
  box(g, paving, 36.85, 0.016, 24.5, 5.7, 0.07, 9.1)
  box(g, paving, 74.41, 0.018, 5.4, 1.7, 0.068, 11.2)
  // Join the shared paths at grade, with a flared apron at the east curb.
  mass(
    g,
    [
      [75.2, 1],
      [67.7, -3.82],
      [65.05, -4.94],
      [64.35, -4.94],
      [64.35, -7.9],
      [67.4, -6.5],
      [74.3, -3.2],
      [77.2, -0.32],
      [75.28, -0.32],
    ],
    0,
    0.041,
    paving,
  )
  box(g, paving, 21.6, 0.017, 27.4, 5.74, 0.05, 6.52)
  box(g, paving, 28.4, 0.013, 28.55, 14.23, 0.049, 2.42).rotation.y = -0.06
  box(g, paving, 37.6, 0.012, 31.53, 3.55, 0.05, 5.8).rotation.y = 0.24
  box(g, paving, 22, 0.013, 25.24, 3.66, 0.048, 4.9)
  for (let i = 0; i < 4; i++) box(g, 0xa59f91, 36.85, 0.052, 21.74 + i * 2.08, 5.68, 0.009, 0.027)
  for (const side of [-1, 1]) {
    const wing = face(g, center + side * 17, 0)
    for (let i = -3; i <= 3; i++) {
      box(wing, 0xaca896, i * 2.56, 0.622, -0.33, 0.026, 0.007, 6.37)
      box(wing, 0xa89d89, i * 2.56, 0.05, -7.02, 0.035, 0.008, 3.86)
    }
  }
}
