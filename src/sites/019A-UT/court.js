import { box } from '../../art.js'
import { at, walkEnds } from './plan.js'

// Keep the center strip continuous across both portals. The wider apron
// stops at the panels on either side of the walk.
export function court(g, plant) {
  const [lo, hi] = walkEnds
  box(g, 0xd9d5c9, (lo + hi) / 2, 0.004, 0, hi - lo, 0.106, 4)
  box(g, 0xbdb6a7, -10.3, 0, 0, 7.4, 0.1, 15.4)
  // Run the entire door apron across the east end, clear of the palm beds.
  box(g, 0xc6c0b0, -5.68, 0, 0, 1.84, 0.111, 15.5)
  for (const side of [-1, 1]) {
    const v = side * 4.45
    for (const [a, b] of [
      [lo + 0.28, -14.64],
      [-4.58, hi - 0.4],
    ]) {
      const x = (a + b) / 2
      box(g, 0x7c914c, x, 0.01, v, b - a, 0.08, 4.45)
      for (const d of [2.14, 6.76]) box(g, 0xc4c0a9, x, 0.05, side * d, b - a, 0.08, 0.14)
      for (const u of [a, b]) box(g, 0xc4c0a9, u, 0.05, v, 0.14, 0.08, 4.72)
      for (let i = 0; i < 3; i++) {
        const u = a + (b - a) * (0.12 + 0.38 * i)
        plant(0, ...at(u, v), i === 0 ? 8.55 : 7.94 + 0.35 * side)
        plant(2, ...at(u + 0.7, v + side * 0.58), 0.86)
        plant(2, ...at(u - 0.66, v - side * 0.48), 1.08)
      }
    }
    for (const [a, b] of [
      [lo, -14],
      [-4.76, hi],
    ]) {
      box(g, 0xbfb8a7, (a + b) / 2, 0, 7.31 * side, b - a, 0.096, 1.04)
    }
    for (const u of [-15.75, -3.5]) {
      for (let i = 0; i < 3; i++)
        plant(0, ...at(u + (i - 1) * 0.71, side * (3.45 + i * 0.64)), 3.12 + i * 0.61)
    }
    for (const u of [-24.65, 2.35]) {
      box(g, 0x435050, u, 1.84, 2.64 * side, 0.091, 3.68, 0.091)
      box(g, 0x374543, u, 3.83, 2.64 * side, 0.48, 0.11, 0.48)
      box(g, 0xf0e6c5, u, 3.66, 2.64 * side, 0.32, 0.23, 0.32)
    }
  }
  for (let i = 0; i < 15; i++) {
    const u = lo + ((hi - lo) * (i + 0.5)) / 15
    box(g, 0xb6afa2, u, 0.054, 0, 0.023, 0.015, 3.98)
  }
}
