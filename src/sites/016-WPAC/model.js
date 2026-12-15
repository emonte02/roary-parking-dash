import * as T from 'three'
import { scale } from '../../streets.js'
import { glazing } from '../../materials.js'
import { box, cyl, group, mesh, navy, white, label, glass } from '../../art.js'
import { building, photo } from '../../facades.js'

export function wertheim(root, plant, wings, mainFaces) {
  for (const rings of wings) building(root, 'WPAC', rings, mainFaces)
}

const pi = Math.PI,
  stone = 0xe4d6bb
function arch(g, x, z, r, y, c) {
  const hoop = new T.TorusGeometry(r, 0.28, 5, 20, pi)
  mesh(g, hoop, c, x, y, z)
  for (const s of [-1, 1]) cyl(g, c, x + s * r, y / 2, z, 0.28, y)
}

export function hallDetails(p, plant) {
  const at = (x, z) => group(p, x * scale, 0, z * scale)
  const hall = at(1088, 805)
  cyl(hall, navy, 0, 7, 0, 15, 14)
  box(hall, navy, 0, 6, -12, 24, 12, 6)
  // The Wertheim's banners hang on the curve of the drum above glass doors.
  box(hall, glazing, 0, 2.5, -15.12, 21.4, 5.01, 0.37)
  for (let j = -5; j <= 5; j++) box(hall, 0xadb3b1, j * 2.04, 2.49, -15.41, 0.14, 5.01, 0.18)
  const banners = photo(hall, 'WPAC', 0, 7.85, -15.44, 22.28, 6.68, pi)
  const pos = banners.geometry.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const angle = pos.getX(i) / 17
    pos.setXYZ(i, 17 * Math.sin(angle), pos.getY(i), 17 * (Math.cos(angle) - 0.79))
  }
  banners.geometry.computeBoundingSphere()
  for (const sign of [-1, 1]) {
    box(hall, 0x485260, sign * 11.03, 5.76, -15.29, 1, 11.52, 1.39)
    if (sign > 0)
      for (let i = 0; i < 4; i++)
        box(hall, 0xe0d7c8, 0, 0.08 + i * 0.14, -17.65 + i * 0.61, 22, 0.17 + i * 0.28, 0.68)
  }
  box(hall, navy, 0, 12, -16.61, 22.98, 2.46, 4.42)
  label(hall, 'The Wertheim', 0, 12, -18.85, 20, 2.29, pi, null, '#fffdfa', 'Georgia')
  for (const s of [-1, 1]) {
    box(hall, stone, s * 27, 6, 0, 25, 12, 16)
    for (let i = 0; i < 5; i++) box(hall, glass, s * (15 + i * 5), 4, -8.12, 4.4, 7.9, 0.19)
    for (let k = 0; k < 4; k++) plant(0, (1088 + s * (14 + k * 6)) * scale, 804 * scale, 9)
  }

  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) arch(hall, s * (15 + i * 5), -9, 2.45, 5, white)
}
