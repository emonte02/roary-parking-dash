import { box, cyl } from '../../art.js'
import { mass, face, concrete } from '../../core-art.js'
import { paving } from '../../plazas.js'
import { clearForProp } from '../../route.js'
import { cx, cz } from './plan.js'

const gold = 0xd4ab5b
function stripe(g, x, z, u, v, width = 0.14) {
  box(g, gold, (x + u) / 2, 0.06, (z + v) / 2, Math.hypot(x - u, z - v), 0.009, width).rotation.y =
    Math.atan2(z - v, u - x)
}

function stairGarden(g, curves, plant, s) {
  const z = 45.12 * s
  // A shallow, clipped bed follows the round landing, leaving a clear path
  // around the outside. Reserve the approach to CW1 for the shared arcade.
  if (!clearForProp(cx, cz + z, 3)) return
  const edge = [
    [-2.58, -0.47],
    [-1.82, -1.14],
    [1.82, -1.14],
    [2.58, -0.47],
    [2.58, 0.47],
    [1.82, 1.14],
    [-1.82, 1.14],
    [-2.58, 0.47],
  ]
  const rim = (scale) => edge.map(([x, d]) => [x * scale, z + d * scale])
  mass(curves, rim(1), 0.02, 0.14, concrete)
  mass(curves, rim(0.94), 0.14, 0.18, 0x6e543c)
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.64
    plant(3, cx + x, cz + z, 0.88 + 0.28 * Math.cos(i))
    plant(2, cx + x, cz + z + s * (0.82 - 0.035 * i * i), 0.59)
  }
  for (const t of [-1, 1]) {
    box(g, 0x986e4e, t * 2.1, 0.15, z, 0.42, 0.3, 1.03)
    box(g, 0x986e4e, t * 0.89, 0.15, z, 1.79, 0.3, 1.79)
  }
}

export function approaches(g, curves, plant) {
  paving(g, 0, 0, 48, 83)
  // Light court pavers, a wider north/south apron and the lecture entrances.
  // Keep this pavement below the shared walk surface and out of the mall.
  for (const s of [-1, 1]) {
    box(g, 0xded4be, 0, 0.008, s * 44.58, 40.5, 0.046, 6.18)
    box(g, 0xded4be, s * 27.8, 0.009, 0, 7.6, 0.046, 26.1)
    stairGarden(g, curves, plant, s)
    // A pair of low seats is tucked beneath each projecting wing.
    for (const t of [-1, 1]) {
      const seat = face(g, 10.4 * t, 33.32 * s)
      box(seat, 0x957e62, 0, 0.48, 0, 2.85, 0.14, 0.51)
      for (const x of [-1, 1]) box(seat, 0x4c5052, x, 0.225, 0, 0.095, 0.45, 0.44)
    }
  }
  box(g, 0xded4be, 33.25, 0.009, 0, 3.28, 0.046, 22.5)
  box(g, 0xded4be, -37.1, 0.009, 0, 11, 0.046, 20.5)
  for (let i = -3; i <= 3; i++) box(g, 0xb8ae9d, 33.22, 0.035, i * 2, 3.23, 0.006, 0.033)
  for (const s of [-1, 1]) {
    stripe(g, s * 3.8, 44.2, s * 7.4, 44.2)
    stripe(g, s * 7.4, 44.2, s * 10.1, 46.9)
    stripe(g, s * 10.1, 46.9, s * 10.1, 49.4)
    stripe(g, s * 10.1, 49.4, s * 7, 52.5)
  }
  stripe(g, -7, 52.5, 7, 52.5)
  // Low foundation plants frame the lawn. Larger trees outside the landing
  // come from the shared campus planting pass.
  for (const x of [-18.6, -17.4, -16.2, 12.25, 13.27]) {
    if (clearForProp(cx + x, cz + 47.1, 1.2)) plant(2, cx + x, cz + 47.1, 1.02)
  }
  for (const x of [-9.6, 9.6]) {
    cyl(g, 0x4b5054, x, 2.16, 51, 0.064, 4.32)
    cyl(g, 0xeedbb6, x, 4.26, 51, 0.22, 0.26)
    cyl(g, 0x505450, x, 4.44, 51, 0.47, 0.09)
  }
}
