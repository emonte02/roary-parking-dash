import { CylinderGeometry } from 'three'
import { box, label, mesh } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { rect } from '../../plan-ring.js'
import { approaches } from './approaches.js'
import { glassBlockWall } from './glass.js'
import {
  bearing,
  clinic,
  diagonal,
  fins,
  hall,
  northDoor,
  origin,
  service,
  southDoor,
  step,
  west,
} from './plan.js'

const plaster = 0xeee8d8
const buff = 0xd4bfb0
const blue = 0x10518a
const chalk = 0xf7f6ef
const cap = 0xb4c1c5
const pane = 0x27495d
const bronze = 0x2e343e
const half = Math.PI / 2

function roof(g, ring, bottom, top) {
  mass(g, ring, bottom, top - 0.1, plaster)
  mass(g, ring, top - 0.1, top, 0xd3d2cb)
  for (const [i, [x, z]] of ring.entries()) {
    const [u, v] = ring.at(i - 1)
    box(
      g,
      cap,
      (x + u) / 2,
      top + 0.035,
      (z + v) / 2,
      Math.hypot(u - x, v - z) + 0.1,
      0.15,
      0.15,
    ).rotation.y = Math.atan2(z - v, u - x)
  }
}

// Both public entrances have dark sidelights, paired doors and white
// lettering. Only the diagonal canopy extends past the flanking fins.
function entrance(g, south) {
  const w = south ? 5.4 : 3.42
  const y = south ? 2.89 : 2.68
  const width = south ? 5.86 : 3.76
  const depth = south ? 2.57 : 1.23
  for (const d of [-1, 1]) {
    box(g, glazing, d * 0.465, 1.08, 0.04, 0.93, 2.16, 0.1)
    box(g, glazing, d * (w / 4 + 0.465), y / 2, 0.04, w / 2 - 0.93, y, 0.1)
    box(g, bronze, d * (w / 4 + 0.465), 0.76, 0.108, w / 2 - 0.93, 0.054, 0.08)
    box(g, 0xf3c02b, d * 0.43, 1.62, 0.105, 0.14, 0.14, 0.015)
    box(g, 0x287abc, d * 0.43, 1.46, 0.105, 0.14, 0.14, 0.015)
  }
  box(g, glazing, 0, (y + 2.12) / 2, 0.04, 1.86, y - 2.12, 0.1)
  box(g, bronze, 0, 1.06, 0.104, 0.075, 2.12, 0.07)
  for (const x of [-w / 2, -0.93, 0.93, w / 2]) box(g, bronze, x, y / 2, 0.104, 0.075, y, 0.07)
  for (const h of [0.11, 2.12, y - 0.04]) box(g, bronze, 0, h, 0.107, w, h === 0.11 ? 0.19 : 0.069, 0.08)
  for (const dir of [-1, 1]) box(g, cap, dir * 0.128, 1.04, 0.18, 0.037, 0.28, 0.09)
  box(g, blue, 0, y + 0.58, depth / 2, width, 1.16, depth)
  box(g, chalk, 0, y + 1.19, depth / 2, width + 0.06, 0.09, depth + 0.07)
  box(g, 0xd7d5c3, 0, y, depth / 2, width - 0.09, 0.05, depth - 0.08)
  for (const i of [-1, 0, 1]) box(g, 0xffefb5, i * 0.87, y - 0.04, depth * 0.7, 0.16, 0.04, 0.16)
  label(g, 'Student Health Center', 0, y + 0.59, depth + 0.02, 3.09, 0.35, 0, null)
}

function northWing(g) {
  mass(g, west, 0, 3.38, buff)
  mass(g, hall, 0, 6.62, buff)
  roof(g, rect(1.62, -27.48, 13.2, -13.35), 3.38, 4.35)
  roof(
    g,
    [
      [13.2, -27.48],
      [13.2, -13.35],
      [42.05, -13.35],
      [42.05, -26.05],
      [30.55, -26.05],
      [30.55, -27.48],
    ],
    6.62,
    8.51,
  )
  // The narrow stair window rises through the fascia on the SIPA side.
  box(g, blue, 29.4, 4.7, -26.41, 2.32, 9.4, 2.58)
  const light = face(g, 29.4, -27.7, Math.PI)
  box(light, pane, 0, 4.04, 0.02, 1.44, 5.52, 0.05)
  box(light, buff, 0, 7.56, 0.02, 1.44, 1.49, 0.06)
  box(light, bronze, 0, 4.04, 0.05, 0.053, 5.52, 0.05)
  for (let j = 0; j <= 9; j++) box(light, bronze, 0, 1.28 + j * 0.613, 0.05, 1.46, 0.05, 0.055)
  box(g, bronze, 29.4, 9.4, -26.43, 2.44, 0.16, 2.7)
  const hood = new CylinderGeometry(0.08, 1, 0.37, 4).rotateY(Math.PI / 4)
  mesh(g, hood, 0x795e53, 29.4, 9.65, -26.43, 1.72, 1, 1.9)
  const entry = face(g, northDoor, -26.45, Math.PI)
  entrance(entry, false)
  for (const i of [-1, 0, 1]) box(entry, glazing, i * 1.16, 5.2, 0.03, 1.16, 2.84, 0.08)
  for (const x of [-0.59, 0.59]) box(entry, bronze, x, 5.22, 0.1, 0.052, 2.77, 0.08)
  for (const x of [13.5, 19.15, 24.43, 36.18, 41.65])
    box(g, buff, x, 3.32, x > 31 ? -25.51 : -26.94, 0.61, 6.64, 1.07)
  glassBlockWall(g)
  // Top and bottom bands of glass sit well behind the roof beam.
  for (const x of [4.55, 10.2]) {
    for (const z of [-26.45, -13.95]) {
      const d = z < -20 ? -1 : 1
      box(g, glazing, x, 1.93, z + d * 0.03, 5.26, 1.94, 0.08)
      box(g, chalk, x, 0.96, z + d * 0.1, 5.37, 0.12, 0.22)
    }
  }
  for (const x of [16.1, 21, 33.42, 39.04]) {
    box(g, glazing, x, 5.39, -13.91, x === 21 ? 4.09 : 5.24, 2.28, 0.1)
    box(g, chalk, x, 4.21, -13.76, x === 21 ? 4.23 : 5.4, 0.14, 0.43)
  }
  for (const x of [7.34, 13.35, 18.8, 30.49, 36.21, 41.74])
    box(g, buff, x, x < 10 ? 1.69 : 3.31, -13.65, 0.47, x < 10 ? 3.38 : 6.62, 0.63)
  box(g, blue, 26.81, 3.24, -13.37, 3.88, 6.48, 1.24)
  box(g, glazing, 26.81, 3.23, -12.72, 2.72, 5.12, 0.1)
  box(g, bronze, 26.81, 3.32, -12.63, 2.8, 0.82, 0.09)
  secondaryDoor(face(g, 35.02, -13.95))
  secondaryDoor(face(g, 23.12, -13.95))
  for (const [x, z] of [
    [16.32, -26.45],
    [33.2, -25],
    [38.94, -25],
  ]) {
    box(g, glazing, x, 3.99, z - 0.03, 5.23, 5.32, 0.08)
    box(g, bronze, x, 3.27, z - 0.08, 5.23, 1.49, 0.08)
    box(g, chalk, x, 0.69, z - 0.05, 5.25, 1.38, 0.14)
  }
  for (const x of [1.7, 42]) {
    const end = face(g, x, -20.12, x < 10 ? -half : half)
    box(end, plaster, 0, 3.26, 0.83, 5.83, 0.45, 1.68)
    for (const side of [-1, 1]) box(end, buff, 2.73 * side, 1.54, 0.83, 0.29, 3.08, 1.66)
    box(end, bronze, 0, 1.12, 0.031, 2.05, 2.24, 0.08)
    box(end, glazing, 0, 1.16, 0.08, 1.87, 1.99, 0.05)
    box(end, bronze, 0, 1.11, 0.14, 0.066, 2.22, 0.08)
    box(end, blue, 0, 2.59, 0.06, 2.05, 0.7, 0.15)
    for (const side of [-1, 1]) box(end, cap, side * 0.14, 1.08, 0.21, 0.052, 0.39, 0.11)
  }
}

function secondaryDoor(g) {
  box(g, bronze, 0, 1.16, 0.04, 1.23, 2.32, 0.1)
  box(g, blue, 0, 1.12, 0.09, 1.1, 2.23, 0.05)
  box(g, glazing, 0, 1.52, 0.13, 0.72, 0.89, 0.06)
  box(g, cap, 0.4, 1.01, 0.19, 0.16, 0.06, 0.08)
}

// The lot elevation has three broad frames, each divided into four
// relatively narrow lights. Their deep sills also shade the lower row.
function lotSide(g) {
  const east = face(g, 36.55, 0, half)
  for (const x of [-3.94, -10.12, -16.3]) {
    for (const y of [2.27, 5.77]) {
      for (const shift of [-2.1, -0.7, 0.7, 2.1]) box(east, glazing, x + shift, y, 0.056, 1.23, 1.62, 0.13)
      box(east, chalk, x, y - 0.85, 0.134, 5.8, 0.14, 0.32)
      box(east, plaster, x, y + 0.9, 0.245, 5.8, 0.17, 0.53)
    }
  }
  for (const x of [-0.85, -7.03, -13.21, -19.39]) box(east, buff, x, 3.39, 0.22, 0.4, 6.78, 0.48)
  box(east, 0xc8bdb5, -8.32, 0.61, 0.009, 24.4, 1.22, 0.03)
  const end = face(g, 27.2, 20.55)
  box(end, glazing, 0, 5.61, 0.04, 5.64, 1.7, 0.1)
  box(end, chalk, 0, 4.72, 0.16, 5.82, 0.14, 0.34)
  secondaryDoor(end)
  const screen = face(g, 33.47, 23.98)
  box(screen, plaster, 0, 4.12, 0, 5.93, 0.23, 0.35)
  box(screen, bronze, 0, 1.56, 0.04, 4.89, 3.11, 0.12)
  for (let i = 0; i < 10; i++) box(screen, 0x849095, 0, 0.21 + i * 0.3, 0.13, 4.79, 0.21, 0.12)
  box(screen, cap, 0, 1.55, 0.21, 0.11, 3.1, 0.08)
}

function southWing(g) {
  mass(g, clinic, 0, 6.65, plaster)
  mass(g, service, 0, 4.25, buff)
  roof(g, clinic, 6.65, 8.5)
  mass(g, step, 0, 6.68, buff)
  roof(g, step, 6.68, 7.02)
  lotSide(g)
  secondaryDoor(face(g, 23.12, -3.9, Math.PI))
  box(g, blue, 5.32, 6.95, -6.09, 10.64, 0.64, 0.21)
  for (const x of [2.61, 7.97]) {
    box(g, glazing, x, 5.5, -6.04, 4.42, 1.64, 0.1)
    box(g, chalk, x, 4.62, -6.2, 4.6, 0.15, 0.44)
  }
  box(g, blue, 0.08, 3.45, -3.15, 0.24, 6.9, 5.66)
  box(g, glazing, -0.07, 5.5, -3.15, 0.09, 1.66, 4.17)
  const front = face(g, 0, 0, -diagonal)
  box(front, 0xc7b9b4, 15.52, 0.84, 0.004, 30.95, 1.68, 0.022)
  box(front, blue, 15.59, 7.37, 0.45, 31.18, 1.54, 0.92)
  box(front, chalk, 15.59, 8.31, 0.44, 31.18, 0.34, 0.94)
  for (const d of fins) box(front, blue, d, 3.34, 0.46, 0.38, 6.68, 0.96)
  for (let i = 1; i < fins.length; i++) {
    const x = (fins[i - 1] + fins[i]) / 2
    const w = fins[i] - fins[i - 1] - 0.34
    if (i === 3) {
      for (const j of [-1, 0, 1]) box(front, glazing, x + (j * w) / 3, 5.6, 0.04, w / 3, 2.09, 0.1)
      for (const j of [-1, 1]) box(front, bronze, x + (j * w) / 6, 5.62, 0.1, 0.065, 2.02, 0.06)
    } else box(front, glazing, x, 5.6, 0.04, w, 2.09, 0.1)
    box(front, chalk, x, 4.51, 0.19, w, 0.15, 0.4)
    if (i === 2 || i === 4) {
      box(front, blue, x, 3.5, 0.49, w, 1.16, 1.03)
      box(front, chalk, x, 4.11, 0.49, w, 0.09, 1.09)
    }
  }
  entrance(face(front, southDoor, 0.04), true)
  for (const dir of [-1, 1]) {
    const x = 9.14 + dir * 0.32
    box(front, bronze, x, 0.52, 0.48, 0.58, 1.04, 0.58)
    box(front, cap, x, 1.04, 0.48, 0.62, 0.07, 0.62)
    box(front, 0x172739, x, 0.84, 0.776, 0.36, 0.163, 0.035)
  }
}

export function studentHealth(root, plant, wings, mainFaces) {
  const g = face(root, ...origin, bearing)
  northWing(g)
  southWing(g)
  approaches(root, plant)
  // The inter-wing cover crosses the east-west walk. Only supports at
  // its ends reach the ground, keeping both approaches passable.
  box(g, plaster, 23.12, 3.84, -8.93, 2.69, 0.34, 10.18)
  for (const z of [-13.27, -4.6]) for (const x of [21.98, 24.25]) box(g, buff, x, 1.85, z, 0.29, 3.7, 0.34)
}
