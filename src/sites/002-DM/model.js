import * as T from 'three'
import { box, cyl, group, label, mesh } from '../../art.js'
import { glazing } from '../../materials.js'
import { DM, maisonColumns } from './plan.js'
import { mass, face, coffers, windowGrid, concrete, bronze, shade } from '../../core-art.js'
import { doors, paving, planter } from '../../plazas.js'
const pi = Math.PI

function maisonWing(root, side) {
  // Mirrored setback strips leave the square pilotis visible under the slab.
  const end = face(root, 1093, 598.85 + side * 31.05, side < 0 ? pi : 0)
  for (let f = 0; f < 3; f++) {
    const y = 5.52 + f * 4.51
    box(end, concrete, 0, y, -9.95, 48.1, 2.18, 33.82)
    for (const sign of [-1, 1]) {
      box(end, concrete, sign * 15.24, y, 8.1, 17.62, 2.18, 4.8)
      if (f < 2) box(end, glazing, sign * 15.24, y + 2.26, 7.52, 14.68, 2.43, 3.12)
      box(end, bronze, sign * 15.24, y + 1.09, 8.79, 14.92, 0.2, 0.61)
    }
    if (f < 2) box(end, glazing, 0, y + 2.28, -9.98, 45.8, 2.49, 31.24)
    else box(end, 0xada99e, 0, y + 1.13, -9.95, 46.9, 0.14, 32.3)
  }
  coffers(end, 0, 0.6, 44, 13, 4.41)
  const entrance = group(end, 0, 0, 1.56)
  doors(entrance, 0, 0, 1)
  label(end, 'DEUXIÈME MAISON', -15.24, 5.55, 10.6, 11.65, 0.92, 0, null, '#373836')
  for (const sign of [-1, 1]) {
    const wall = face(end, 19 * sign, -6.2, (sign * pi) / 2)
    windowGrid(wall, 0, 2.54, 0.07, 8.8, 2.16, 4, 1, bronze)
    box(end, 0xd1a567, sign * 15.15, 2.22, 1.66, 5.86, 4.44, 0.14)
    box(end, concrete, sign * 15.24, 15.64, 7.81, 17.62, 0.18, 5.36)
  }
  // The rounded stair enclosure stands out from the end of each block.
  box(end, 0xd3b078, 0, 4.81, 7.74, 4.27, 9.62, 5.82)
  cyl(end, 0xd3b078, 0, 4.81, 10.64, 2.14, 9.62)
  for (let i = -6; i <= 6; i++) {
    const pier = face(end, 0, 10.64, (i * pi) / 12)
    box(pier, 0x976c45, 0, 4.8, 2.16, 0.072, 9.38, 0.06)
  }
  for (const y of [4.75, 9.68]) cyl(end, concrete, 0, y, 10.64, 2.21, 0.24)
  for (const x of [-12.3, 12.3]) windowGrid(end, x, 2.53, 1.67, 5.12, 2.3, 3, 1, bronze)
}
export function deuxiemeMaison(root, plant) {
  for (const [i, ring] of DM.entries()) {
    mass(root, ring, 0, i < 2 ? 4.47 : 7.72, 0xd1a567)
    if (i >= 2) mass(root, ring, 7.72, 8.28, concrete)
  }
  paving(root, 1093, 598.85, 48, 83.4)
  for (const [x, z] of [
    [1070.7, 567.1],
    [1115.3, 567.1],
    [1070.7, 630.6],
    [1115.3, 630.6],
  ]) {
    box(root, concrete, x, 4.32, z, 4.46, 0.32, 12.96)
  }
  for (const [x, z] of maisonColumns) box(root, concrete, x, 2.25, z, 0.73, 4.5, 0.73)
  for (const s of [-1, 1]) {
    maisonWing(root, s)
    planter(root, plant, 1093 + s * 8.8, 645.8, 1.68)
    // Faceted ends of the lecture wings and the approach from the mall.
    const east = face(root, 1093 + s * 33.46, 598.85, (pi * s) / 2)
    for (const z of [-3.6, 3.6]) box(east, concrete, z, 3.94, 0.03, 0.71, 7.88, 0.34)
    box(east, shade, 0, 7.48, 0.05, 7.4, 0.23, 0.25)
    const court = face(root, 1093, 598.85 + s * 6.87, s < 0 ? 0 : pi)
    doors(court, 0, 0, 2)
    for (const x of [-5.48, 5.48]) box(court, concrete, x, 4.57, 1.1, 0.56, 9.14, 0.56)
    const bench = group(court, 3.87, 0, 5.5)
    for (let i = 0; i < 4; i++) {
      const piece = new T.CylinderGeometry(
        2.54 - i * 0.41,
        2.54 - i * 0.41,
        0.3 + i * 0.23,
        16,
        1,
        false,
        pi * 0.5,
        pi * 1.5,
      )
      mesh(bench, piece, 0xc8b099, 0, 0.15 + i * 0.115, 0)
    }
  }
  for (const ring of DM.slice(2)) {
    for (const [j, [x, z]] of ring.entries()) {
      const [u, v] = ring[(j + 1) % ring.length],
        len = Math.hypot(x - u, z - v)
      if (len < 4) continue
      const wall = face(root, (x + u) / 2, (z + v) / 2, Math.atan2(z - v, u - x))
      box(wall, concrete, 0, 6.42, 0.07, len, 0.23, 0.27)
      box(wall, bronze, 0, 6.91, 0.05, len - 0.63, 0.65, 0.14)
      if (j > 0)
        for (const side of [-1, 1])
          box(wall, 0xc49460, side * (len / 2 - 0.54), 3.12, 0.057, 0.26, 6.24, 0.16)
    }
  }
  // Short glazed span shelters the central court between independent roofs.
  box(root, glazing, 1093, 9.02, 598.85, 24, 0.21, 10)
  for (let i = -7; i <= 7; i++) box(root, concrete, 1093 + i * 1.68, 9.09, 598.85, 0.12, 0.44, 10.4)
  for (let i = -3; i <= 3; i++) box(root, concrete, 1093, 9.09, 598.85 + i * 1.65, 24.32, 0.44, 0.16)
}
