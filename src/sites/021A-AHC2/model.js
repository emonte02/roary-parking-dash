import { box, cyl } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { approaches } from './grounds.js'
import { silver, alloy } from '../../health-art.js'
import { origin, local, plate } from './plan.js'
import { panel, court, north, bridgeEnd } from './facades.js'

const parapet = 26.65

function roof(g) {
  mass(g, plate, 25.76, 25.9, 0x9d9c99)
  for (const [i, [x, z]] of plate.entries()) {
    const [u, v] = plate[(i + 1) % plate.length]
    const w = Math.hypot(u - x, v - z)
    const edge = face(g, (u + x) / 2, (v + z) / 2, Math.atan2(z - v, u - x))
    box(edge, panel, 0, 26.2, 0, w + 0.12, 0.9, 0.24)
    box(edge, silver, 0, parapet, 0, w + 0.16, 0.08, 0.31)
  }
  for (const [x, z, w, d] of [
    [4.15, 17.1, 12.1, 11.75],
    [42.1, 9.86, 13, 12.1],
  ]) {
    box(g, panel, x, 27.56, z, w, 3.42, d)
    box(g, silver, x, 29.27, z, w + 0.17, 0.13, d + 0.17)
    box(g, 0xb7b8b8, x, 29.35, z, w - 0.35, 0.06, d - 0.35)
  }
  for (const [x, z, h] of [
    [40, 12, 2.7],
    [42.8, 12, 2.7],
    [45.9, 5.7, 1.46],
  ]) {
    cyl(g, alloy, x, 29.36 + h / 2, z, 0.29, h)
    cyl(g, silver, x, 29.6, z, 0.46, 0.55)
  }
}

export function ahc2(root, plant) {
  const g = face(root, ...origin, -Math.PI / 4)
  const [main, annex] = local
  mass(g, main, 0, 4.18, 0xbabdc0)
  mass(g, plate, 4.18, 25.78, panel)
  mass(g, annex, 0, 5.01, 0xc3c6cb)
  box(g, 0xa2a3a4, 40, 5.05, -5.5, 19.8, 0.2, 11)
  roof(g)
  court(g)
  north(g)
  bridgeEnd(g)
  service(g)
  approaches(root, g, plant)
}

function service(g) {
  // Solid service block with high parapet, a utility ladder and two
  // recessed entries with bollards. Keep the loading apron driveable.
  for (const z of [-10.96, -0.15]) box(g, silver, 40, 5.19, z, 19.78, 0.24, 0.14)
  for (const x of [30.18, 49.82]) box(g, silver, x, 5.19, -5.5, 0.16, 0.24, 10.95)
  for (const x of [33.32, 45.76]) {
    box(g, alloy, x, 1.57, -11.04, 2.65, 3.14, 0.1)
    box(g, 0x979da6, x, 1.5, -11.1, 2.42, 2.98, 0.06)
    box(g, silver, x, 3.29, -11.52, 3.16, 0.14, 1.15)
    for (const s of [-1, 1]) cyl(g, 0xe3b22d, x + 1.39 * s, 0.54, -11.49, 0.08, 1.08)
  }
  for (const z of [-8.03, -7.34]) box(g, alloy, 50.14, 3.09, z, 0.053, 6.1, 0.05)
  for (let i = 0; i < 18; i++) box(g, silver, 50.14, 0.27 + i * 0.32, -7.69, 0.075, 0.046, 0.72)
  box(g, alloy, 33.1, 5.39, -8.4, 1.98, 0.48, 0.9)
  box(g, silver, 33.1, 5.64, -8.4, 2.08, 0.09, 1.02)
  for (const x of [42.8, 45.3, 46.4]) cyl(g, silver, x, 5.46, -5.22, 0.16, 0.65)
}
