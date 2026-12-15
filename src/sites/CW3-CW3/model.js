import { box, group, label } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { studioWalk, studioPostOffset, studioPostWidth } from './plan.js'

const trim = 0xecebe4
const aluminum = 0x95a19f
const shadow = 0x313d40

// The north column line leaves the palm court open. Narrow roof ribs,
// outriggers and a single rear beam replace the twin rows of arcade piers.
export function studioCanopy(root) {
  const [[x, z], [u, v]] = studioWalk
  const g = group(root, x, 0, z)
  g.rotation.y = -Math.atan2(v - z, u - x)
  const length = Math.hypot(u - x, v - z)
  box(g, 0xd9d2c4, length / 2, 0.026, 0.69, length, 0.081, 4.98)
  box(g, 0xc6bdad, length / 2, 0.068, 0.17, length, 0.008, 0.036)
  for (let i = 1; i < 26; i++) box(g, 0xbcb7ab, (length * i) / 26, 0.067, 0.69, 0.023, 0.012, 4.98)
  box(g, aluminum, length / 2, 3.81, 0, length, 0.123, 2.89)
  box(g, 0x668185, length / 2, 3.66, -1.34, length, 0.31, 0.18)
  for (const s of [-1, 1]) box(g, trim, length / 2, 3.77, s * 1.43, length, 0.225, 0.083)
  for (let i = 0; i <= 47; i++) {
    const t = ((i + 0.5) * length) / 48
    box(g, 0x617676, t, 3.68, 0, 0.091, 0.185, 3.08)
    box(g, trim, t, 3.9, 0, 0.043, 0.06, 2.88)
  }
  for (const t of [5.65, 14.8, 23.96, 33.1, 59.52]) {
    box(g, trim, t, 1.9, -studioPostOffset, studioPostWidth, 3.8, studioPostWidth)
    box(g, aluminum, t, 3.54, -0.1, 0.24, 0.235, 3.31)
    box(g, shadow, t, 3.38, -0.1, 0.14, 0.07, 0.98)
  }
}

export function fabricationShop(root, rings) {
  const wall = 0xddd8c9
  mass(root, rings[0], 0, 5.89, wall)
  mass(root, rings[0], 5.89, 6.09, trim)
  const g = face(root, 1090.25, 275.5, 0.022)
  for (const x of [-5.4, 0, 5.15]) {
    box(g, shadow, x, 1.66, 0.07, 3.66, 3.3, 0.15)
    box(g, glazing, x, 1.66, 0.16, 3.48, 3.14, 0.074)
    for (let i = -1; i <= 1; i++) box(g, aluminum, x + i * 0.9, 1.65, 0.22, 0.062, 3.12, 0.088)
    box(g, aluminum, x, 2.5, 0.23, 3.5, 0.072, 0.07)
    box(g, trim, x, 3.65, 0.7, 4.08, 0.24, 1.6)
  }
  label(g, 'PCA', 8.1, 1.91, 0.12, 0.71, 0.37)
  const east = face(root, 1099.86, 265.3, Math.PI / 2 + 0.022)
  for (let i = -3; i <= 3; i++) {
    box(east, aluminum, i * 2.51, 4.13, 0.04, 2.29, 1.2, 0.19)
    box(east, glazing, i * 2.51, 4.13, 0.15, 2.14, 1.05, 0.07)
  }
  box(east, aluminum, 0, 1.87, 0.093, 4.17, 3.7, 0.2)
  for (let i = 0; i < 12; i++) box(east, 0x788481, 0, 0.23 + i * 0.289, 0.197, 4.14, 0.038, 0.072)
}
