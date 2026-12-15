import { box, label } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { booth, entryApron, palms, roundEnd } from './plan.js'

const stucco = 0xe4c39b,
  stone = 0xd4b38a,
  coping = 0xf5ebd6,
  bronze = 0x354950
const half = Math.PI / 2

function windowBay(p, x, w) {
  box(p, bronze, x, 1.9, 0.015, w, 1.94, 0.064)
  box(p, glazing, x, 1.9, 0.047, w - 0.09, 1.8, 0.056)
  box(p, bronze, x, 2.49, 0.083, w, 0.042, 0.068)
  box(p, coping, x, 0.94, 0.084, w + 0.08, 0.109, 0.21)
}
export function informationCenter(root, plant) {
  const { x, z, angle, radius, back } = booth
  const g = face(root, x, z, angle)
  mass(root, entryApron, -0.05, 0.05, 0xe0d9c8)
  mass(g, roundEnd(radius, back), 0, 4.27, stucco)
  mass(g, roundEnd(radius + 0.06, back + 0.06), 0.04, 0.36, stone)
  mass(g, roundEnd(radius + 0.14, back + 0.14), 3.25, 3.46, coping)
  mass(g, roundEnd(radius + 0.09, back + 0.09), 4.18, 4.36, coping)
  mass(g, roundEnd(radius - 0.14, back - 0.14), 4.36, 4.38, 0x777672)
  // Follow the chords of the curved wall. Each pair shares a jamb.
  for (let j = 0; j < 20; j++) {
    const a = ((j + 0.5) * Math.PI) / 20
    const r = radius * Math.cos(Math.PI / 40)
    const bay = face(g, r * Math.cos(a), r * Math.sin(a), half - a)
    if (j % 5 !== 0 && j % 5 !== 4) windowBay(bay, 0, 2 * radius * Math.sin(Math.PI / 40) - 0.02)
    if (j % 5 === 0) box(bay, stone, 0, 1.8, 0.047, 0.24, 2.89, 0.113)
  }
  for (const side of [-1, 1]) {
    const wall = face(g, side * radius, -back / 2, side * half)
    for (const i of [-1, 0, 1]) windowBay(wall, 1.52 * i, 1.41)
    if (side < 0) {
      box(wall, coping, 0.3, 1, 0.16, 3.91, 0.12, 0.39)
      box(wall, bronze, 0, 3.03, 0.25, 4.87, 0.085, 0.59)
      label(wall, 'INFORMATION', 0, 3.83, 0.036, 3.53, 0.49, 0, null, '#112c42')
    }
  }
  const door = face(g, 0, -back, Math.PI)
  box(door, bronze, -1.33, 1.39, 0.012, 1.32, 2.7, 0.09)
  box(door, glazing, -1.33, 1.43, 0.066, 1.17, 2.4, 0.062)
  box(door, coping, -1.81, 1.17, 0.12, 0.047, 0.35, 0.055)
  box(door, bronze, -1.33, 2.3, 0.12, 1.31, 0.054, 0.079)
  for (const u of [0.58, 1.98]) windowBay(door, u, 1.34)
  label(door, 'FIU', 0, 3.82, 0.03, 1.2, 0.49, 0, null, '#152d4d', 'Georgia')
  for (const row of palms) plant(0, ...row)
  for (const [u, v] of [
    [916, 162.1],
    [918.3, 165.2],
    [917.2, 167.7],
    [915.2, 185.2],
    [917.6, 185.9],
    [917.4, 188.3],
  ])
    plant(2, u, v, 0.83)
}
