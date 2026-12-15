import { building } from '../../facades.js'
import { glazing } from '../../materials.js'
import { group, box, cyl, white, label } from '../../art.js'
const steel = 0x829197,
  cream = 0xe8dfcb,
  pi = Math.PI

export function veterans(root, plant, wings, mainFaces) {
  for (const rings of wings) building(root, 'TWR', rings, mainFaces)
}

function stair(p, flights, run, rise) {
  for (let f = 0; f < flights; f++) {
    const sign = f % 2 ? -1 : 1,
      y = f * rise,
      z = 0.76 + sign * 0.36
    const tilt = Math.atan2(sign * rise, run)
    for (let i = 0; i < 11; i++)
      box(
        p,
        steel,
        sign * run * ((i + 0.5) / 11 - 0.5),
        y + (rise * (i + 1)) / 11,
        z,
        run / 11 + 0.025,
        0.11,
        1.28,
      )
    box(p, steel, sign * (run / 2 + 0.61), y + rise, 0.71, 1.24, 0.18, 2.02)
    for (const depth of [z - 0.64, z + 0.64]) {
      for (const dy of [0, 0.59, 1.06])
        box(p, steel, 0, y + dy + rise / 2, depth, Math.hypot(run, rise), dy ? 0.06 : 0.19, 0.08).rotation.z =
          tilt
      for (const j of [-0.5, 0, 0.5])
        box(p, steel, j * run * sign, y + rise * (j + 0.5) + 0.53, depth, 0.065, 1.06, 0.065)
    }
  }
}
export function controlTower(p) {
  const t = group(p, 932, 0, 605)
  box(t, cream, 0, 6, 0, 8.82, 12, 9.87)
  box(t, white, 0, 12.08, 0, 9.55, 0.29, 10.56)
  box(t, 0x80949c, 0, 13.44, 0, 5.38, 2.72, 5.38)
  box(t, aluminum, 0, 15.02, 0, 6.02, 0.47, 6.02)
  for (let i = 0; i < 4; i++) {
    const side = group(t)
    side.rotation.y = (i * pi) / 2
    const edge = i % 2 ? 4.43 : 4.96
    for (const x of [-1.87, 1.87])
      for (let j = 0; j < 3; j++) {
        box(side, glazing, x, 2.7 + 3.48 * j, edge, 1.41, 1.58, 0.16)
        box(side, white, x, 1.91 + 3.48 * j, edge + 0.08, 1.72, 0.12, 0.27)
      }
    box(side, glazing, 0, 13.83, 2.77, 5.41, 1.67, 0.24)
    for (let j = -3; j <= 3; j++) {
      box(side, white, j * 0.89, 13.83, 2.9, 0.1, 1.77, 0.15)
      box(side, steel, (j * edge) / 3, 12.71, edge, 0.08, 1, 0.08)
    }
    for (const y of [12.67, 13.16]) box(side, steel, 0, y, edge, edge * 2, 0.07, 0.07)
  }
  const stairs = group(t, 0, 0, -5.35)
  stairs.rotation.y = pi
  stair(stairs, 6, 4.8, 2)
  cyl(t, steel, 1.4, 17.76, 1.6, 0.048, 5.73)
  label(t, 'VETERAN AND MILITARY AFFAIRS', -10.75, 4.34, 5.77, 10.2, 0.81)
}
const aluminum = 0xe2e6e2
