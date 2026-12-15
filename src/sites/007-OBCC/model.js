import * as T from 'three'
import { scale } from '../../streets.js'
import { glazing } from '../../materials.js'
import { box, cyl, group, mesh, white, label } from '../../art.js'
import { building } from '../../facades.js'

export function convocationCenter(root, plant, wings, mainFaces) {
  for (const rings of wings) building(root, 'OBCC', rings, mainFaces)
}

const pi = Math.PI,
  stone = 0xe4d6bb
export function arenaDetails(p, plant) {
  const at = (x, z) => group(p, x * scale, 0, z * scale)
  const arenaEntry = group(p, 641.5, 0, 510)
  arenaEntry.rotation.y = -pi / 2
  box(arenaEntry, stone, 0, 8, 3, 42, 16, 10)
  box(arenaEntry, glazing, 0, 6.23, -2.19, 39, 12.46, 0.42)
  for (let j = -16; j <= 16; j++) box(arenaEntry, white, j * 1.16, 6.2, -2.48, 0.087, 12.4, 0.21)
  for (const y of [3.15, 4.82, 12.57]) box(arenaEntry, white, 0, y, -2.57, 39.63, 0.21, 0.52)
  for (let j = -11; j <= 11; j++) box(arenaEntry, 0xadaca0, j * 1.57, 8.73, -2.8, 0.19, 7.66, 0.6)
  box(arenaEntry, 0xd5cdc1, 0, 0.01, -11.91, 42, 0.048, 20.58)
  for (let j = -10; j <= 10; j++) box(arenaEntry, 0xa89e90, j * 2, 0.039, -11.91, 0.033, 0.012, 20.58)
  for (let j = 0; j < 10; j++) box(arenaEntry, 0xb5ad9f, 0, 0.039, -2.77 - j * 2, 42, 0.012, 0.03)
  for (let j = -4; j <= 4; j++) {
    box(arenaEntry, 0xb6b8b5, j * 4.51, 1.57, -2.68, 3.77, 3.14, 0.18)
    for (const side of [-1, 1]) {
      box(arenaEntry, glazing, j * 4.51 + side * 0.9, 1.59, -2.82, 1.71, 2.91, 0.13)
      box(arenaEntry, white, j * 4.51 + side * 0.9, 1.43, -2.94, 1.77, 0.1, 0.08)
    }
  }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) plant(0, 649 + i * 6, 510 + s * 16, 10 + i)
  label(arenaEntry, 'OCEAN BANK CONVOCATION CENTER', 0, 14.1, -2.22, 27, 1.54, pi, null, '#11264a')
  for (let j = -4; j <= 4; j++) cyl(arenaEntry, white, 4.5 * j, 6, -2.42, 0.2, 12)
  const arena = at(493, 426)
  mesh(arena, new T.SphereGeometry(1, 32, 10, 0, 2 * pi, 0, pi / 2), 0xb4bbbf, 0, 16, 0, 43, 6, 34)
}
