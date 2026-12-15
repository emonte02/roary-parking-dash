import { box } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { clearForProp } from '../../route.js'
import { center, campusPoint } from './plan.js'

// A low, planted wedge wraps the projecting glass. The diagonal kerbs
// have their own collisions, separate from the raised entry landings.
export function garden(g, plant) {
  function grow(species, x, z, h, base = 0) {
    const [u, v] = campusPoint([x, z])
    if (clearForProp(u, v, 0.24)) plant(species, u, v, h, base)
  }
  const bed = [
    [28.32, -3.53],
    [34, -10.49],
    [39.6, -10.39],
    [45.28, -3.53],
    [39.72, -3.53],
    [center, -6.45],
    [33.88, -3.53],
  ]
  mass(g, bed, 0, 0.59, 0xbab7aa)
  mass(g, bed, 0.59, 0.625, 0x514937)
  for (let i = 0; i < 5; i++) {
    const [x, z] = bed.at(i - 1),
      [u, v] = bed[i]
    const rim = face(g, (x + u) / 2, (z + v) / 2, Math.atan2(z - v, u - x))
    box(rim, 0xbfc2ba, 0, 0.315, 0, Math.hypot(u - x, v - z), 0.63, 0.18)
    box(rim, 0xe0d7c4, 0, 0.635, 0, Math.hypot(u - x, v - z) + 0.08, 0.071, 0.23)
  }
  for (const side of [-1, 1]) {
    const offset = (x) => center + side * x
    for (const [dx, z, h] of [
      [5.5, -4.62, 6.1],
      [3.64, -6.7, 6.3],
      [1.79, -8.59, 6.8],
    ])
      grow(0, offset(dx), z, h, 0.63)
    for (let i = 0; i < 13; i++) {
      const dx = 0.24 + i * 0.51
      grow(i % 4 === 1 ? 3 : 2, offset(dx), -9.51 + dx * 0.76 + (i % 2) * 0.52, 0.85 + (i % 3) * 0.19, 0.63)
    }
  }

  // Shaded edges of the lawns. Leave slots opposite the steps and both
  // curb approaches, and a gap for the walk winding out towards the lake.
  for (const [x, z, h] of [
    [2, -5.4, 10.8],
    [70.2, -6.8, 7.15],
    [8.6, 31, 10.5],
    [29.4, 32.1, 11.3],
    [32, 40, 9.5],
    [44.3, 36.4, 8.3],
    [58.4, 32.4, 9.5],
    [66, 27.8, 8.4],
    [71, 20.6, 11.2],
  ])
    grow(1, x, z, h)
  for (const [x, z, h] of [
    [5.8, 28, 7.6],
    [-1.78, 18.33, 6.75],
    [3.2, -2.7, 9.7],
    [67.7, -2.18, 7.2],
    [51.3, 35.6, 8],
    [70.3, 30, 9.3],
  ])
    grow(0, x, z, h)
  for (const [x, z, n] of [
    [1, -1.54, 7],
    [65.2, -1.21, 4],
    [25, 26.4, 5],
    [48, 34.22, 5],
    [58, 29.8, 4],
  ])
    for (let i = 0; i < n; i++)
      grow(i % 5 === 2 ? 3 : 2, x + i * 1.02, z + Math.sin(i * 2) * 0.32, 1.12 + 0.19 * Math.cos(i * 3))
}
