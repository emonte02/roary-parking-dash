import * as T from 'three'
import { box, cyl, group, mesh } from '../../art.js'
import { clearForProp } from '../../route.js'
import { face, concrete } from '../../core-art.js'
import { glazing } from '../../materials.js'

export const pink = 0xe5c3bb,
  limestone = 0xeee8d8,
  bronze = 0x39393a,
  reveal = 0x827768
export const pi = Math.PI

// Turn the local +Z face toward the exterior of the shoreline ring.
export function frontage(root, [x, z], [u, v]) {
  const g = face(root, (x + u) / 2, (z + v) / 2, Math.atan2(z - v, u - x))
  return [g, Math.hypot(u - x, v - z)]
}

export function entry(g, x, z, base = 0, pairs = 2, leaf = 0.9) {
  const p = group(g, x, base, z)
  const w = 2 * leaf * pairs
  box(p, bronze, 0, 1.46, 0, w + 0.18, 2.92, 0.13)
  box(p, glazing, 0, 2.6, 0.07, w, 0.47, 0.06)
  for (let i = 0; i < 2 * pairs; i++) {
    const u = leaf * (i + 0.5 - pairs)
    box(p, glazing, u, 1.22, 0.08, leaf - 0.075, 2.12, 0.08)
    box(p, bronze, u, 1.03, 0.135, leaf - 0.05, 0.075, 0.04)
    if (i) box(p, bronze, u - leaf / 2, 2.62, 0.11, 0.047, 0.52, 0.045)
    box(p, 0xbfb9a9, u + (i % 2 ? -0.32 : 0.32), 1.14, 0.19, 0.045, 0.49, 0.08)
    box(p, 0xaaa79c, u, 0.12, 0.09, leaf - 0.07, 0.21, 0.07)
  }
}

export function roof(g, x, z, w, d, y, h, finish = concrete) {
  box(g, finish, x, y + h / 2, z, w, h, d)
  box(g, limestone, x, y + h, z, w + 0.23, 0.21, d + 0.23)
  box(g, 0xb6b5ae, x, y + h + 0.11, z, w - 0.65, 0.06, d - 0.65)
}

const parasol = new T.ConeGeometry(1.41, 0.5, 8)
export function cafe(root, x, z, color) {
  if (!clearForProp(x, z, 1.65)) return
  const g = group(root, x, 0, z)
  mesh(g, parasol, color, 0, 2.65, 0)
  cyl(g, bronze, 0, 1.28, 0, 0.048, 2.55)
  cyl(g, 0x929d96, 0, 0.78, 0, 0.62, 0.09)
  for (const s of [-1, 1]) {
    box(g, 0x41607a, 0.87 * s, 0.34, 0, 0.37, 0.49, 0.52)
    box(g, 0x244663, 1.05 * s, 0.72, 0, 0.09, 0.35, 0.51)
  }
}
