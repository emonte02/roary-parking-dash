import * as T from 'three'
import { box, cyl, mesh } from '../../art.js'
import { face, mass } from '../../core-art.js'
import {
  axis,
  yaw,
  north,
  west,
  hall,
  returnWing,
  south,
  yard,
  tall,
  drum,
  east,
  spinePoint,
} from './plan.js'
import { entrance } from './entrance.js'
import { grounds } from './grounds.js'

const stucco = 0xe9e6da,
  warm = 0xe8d9bc,
  shadow = 0x9f998d,
  metal = 0xc9c8c0,
  oldRoof = 0x94928b,
  coolRoof = 0xdedfd9,
  gold = 0xe9ae52

// Most of the roofs read as low, flat parapets with a hairline dark return.
function shell(root, ring, height, finish, roof = oldRoof) {
  mass(root, ring, 0, height - 0.22, finish)
  mass(root, ring, height - 0.22, height - 0.14, shadow)
  mass(root, ring, height - 0.14, height, roof)
}

function link(root) {
  const p = face(root, ...axis, yaw)

  mass(root, drum(16.85).map(spinePoint), 0, 7.15, gold)
  mass(root, drum(17.15).map(spinePoint), 7.15, 7.37, oldRoof)
  shell(p, east, 4.86, warm)
  // Clerestory spine. Short piers carry it across the gaps between wings.
  box(p, stucco, 1.81, 5.68, 8.1, 3.64, 4.94, 88)
  box(p, shadow, 1.81, 8.17, 8.1, 3.82, 0.12, 88.15)
  box(p, oldRoof, 1.81, 8.305, 8.1, 3.88, 0.15, 88.2)
  for (const z of [-18, 18.25]) for (const x of [0.26, 3.37]) box(p, warm, x, 1.63, z, 0.44, 3.26, 0.5)
}

// The blue roof is barrel-shaped and open on all four sides. Its supports
// use the same upright boxes that enter the campus walking index.
function play(root) {
  const p = face(root, 447.25, 270.2, yaw)
  box(p, 0xc7c6ba, 0, 0.008, 0, 25.8, 0.064, 12.5)
  const curve = new T.Shape()
  curve.moveTo(-6.1, 4.43)
  for (let i = 1; i <= 12; i++) {
    const t = i / 6 - 1
    curve.lineTo(6.1 * t, 5.55 - 1.12 * t * t)
  }
  for (let i = 12; i >= 0; i--) {
    const t = i / 6 - 1
    curve.lineTo(6.1 * t, 5.35 - 1.12 * t * t)
  }
  const roof = new T.ExtrudeGeometry(curve, { depth: 25.1, bevelEnabled: false })
  mesh(p, roof.rotateY(Math.PI / 2), 0x7293b2, -12.55, 0, 0)
  for (const z of [-5.55, 5.55]) {
    box(p, metal, 0, 4.23, z, 25.1, 0.26, 0.31)
    for (const x of [-11.85, -4, 4, 11.85]) box(p, stucco, x, 2.08, z, 0.32, 4.16, 0.32)
  }
}

// The return to the play roof drops twice. Keep the canopy off the
// ground mask and leave the middle of each span open for walking.
function gallery(root) {
  const route = [
    [415.65, 285.55],
    [423.25, 286],
    [428, 284.9],
    [432.3, 282.1],
    [435.4, 278.65],
    [437.15, 275],
  ]
  for (let i = 1; i < route.length; i++) {
    const [x, z] = route[i - 1],
      [u, v] = route[i]
    const span = face(root, (x + u) / 2, (z + v) / 2, Math.atan2(z - v, u - x))
    const length = Math.hypot(u - x, v - z)
    box(span, metal, 0, 3.4 - i * 0.004, 0, length + 0.6, 0.24, 3.6)
    if (i < route.length - 1) box(span, stucco, length / 2, 1.64, 1.43, 0.23, 3.28, 0.23)
  }
  box(root, warm, 413.5, 4.26, 286.4, 5.28, 0.42, 7.12)
  box(root, stucco, 415.56, 2.04, 289.12, 0.42, 4.08, 0.42)
  const link = face(root, 435.6, 268.4, yaw)
  box(link, metal, 0, 3.08, 0, 1.7, 0.22, 11.1)
  for (const z of [-5, 5]) box(link, stucco, -0.55, 1.49, z, 0.24, 2.98, 0.24)
}

export function finlaySchool(root, plant) {
  shell(root, north, 4.87, stucco, coolRoof)
  shell(root, west, 5.45, stucco)
  shell(root, hall, 7.2, warm)
  shell(root, returnWing, 5.6, stucco)
  shell(root, south, 5.5, stucco)
  shell(root, tall, 8.95, stucco, coolRoof)
  mass(root, yard, 0, 3.45, shadow)
  link(root)
  play(root)
  gallery(root)
  entrance(root, plant)
  elevations(root)
  rooftop(root)
  grounds(root, plant)
}

// Most of the perimeter is plain masonry. Keep the blue leaves well back
// from the outer edge of the painted reveals and the little rain hoods.
function doorway(g, u, wide = false) {
  const width = wide ? 2.06 : 1.12
  box(g, 0x55595d, u, 1.18, 0.038, width + 0.16, 2.36, 0.12)
  box(g, 0x235287, u, 1.135, 0.104, width, 2.27, 0.065)
  for (const side of [-1, 1]) box(g, 0xd8d4c8, u + side * (width / 2 + 0.15), 1.19, 0.12, 0.17, 2.38, 0.28)
  box(g, metal, u, 2.41, 0.25, width + 0.62, 0.15, 0.62)
  if (wide) box(g, 0x193049, u, 1.14, 0.143, 0.04, 2.28, 0.035)
  box(g, 0xb3b3a7, u + (wide ? 0.16 : 0.36), 1.06, 0.17, 0.055, 0.42, 0.072)
}

function elevations(root) {
  const pi = Math.PI
  const round = face(root, ...axis, yaw)
  // Door on the left return of the gold drum, away from the canopy axis.
  const a = (-8.5 * pi) / 24,
    r = 16.85 * Math.cos(pi / 24)
  const recess = face(round, -r * Math.cos(a), r * Math.sin(a), a - pi / 2)
  doorway(recess, 0, true)
  box(recess, 0x80402c, 0, 2.72, 0.58, 3.03, 0.36, 1.28)
  const lot = face(root, 397.1, 205.8, -pi / 2)
  doorway(lot, 7.9)
  const corner = face(root, 398.35, 242.6)
  box(corner, 0xbebcb1, 5.65, 0.18, 0.03, 11.3, 0.36, 0.12)
  box(corner, 0xbcbbae, 5.65, 3.28, 0.04, 11.3, 0.09, 0.12)
  const end = face(root, 357, 269.5, -pi / 2)
  doorway(end, 8.8, true)
  const low = face(root, 357, 269.5, pi)
  doorway(low, -17.65, true)
  for (const x of [-4.8, -10.85, -16, -22.72, -28.7]) box(low, 0xc2bbaa, x, 2.6, 0.008, 0.067, 5.2, 0.035)
  box(low, metal, -15.45, 3.58, 0.085, 30.9, 0.16, 0.23)
  const high = face(root, 363.95, 284.85, -pi / 2)
  box(high, 0xd7c6a6, 8.85, 4.58, 0.055, 17.7, 0.22, 0.17)
  for (const x of [2.85, 8.85, 14.85]) box(high, 0xd2c2a7, x, 3.42, 0.06, 0.32, 6.84, 0.23)
  doorway(face(root, 362.6, 307.65, -pi / 2), 5.9, true)
  // The upper band stops at the step on the field elevation.
  const field = face(root, 462.65, 289.6, pi / 2)
  const back = face(root, 411.6, 319.45)
  for (const [g, w] of [
    [back, 47.5],
    [field, -25.3],
  ]) {
    box(g, 0xd3d1c8, w / 2, 4.26, 0.065, Math.abs(w), 0.22, 0.21)
    box(g, shadow, w / 2, 4.11, 0.032, Math.abs(w), 0.066, 0.1)
    for (let i = 6; i < Math.abs(w) - 1; i += 6)
      box(g, 0xcac7bd, Math.sign(w) * i, 4.32, 0.017, 0.08, 8.64, 0.058)
  }
  doorway(field, -5.65, true)
  doorway(back, 6.25)
  const lotSide = face(root, 397.1, 205.8, pi)
  box(lotSide, 0xd2d1c8, -45.65, 3.34, 0.05, 38.25, 0.1, 0.16)
  doorway(lotSide, -52.4, true)
  doorway(face(root, 457.4, 217.9, pi / 2), -7.3)
}

function rooftop(root) {
  // Two roof generations. Low scattered curbs on the newer white
  // membranes, a darker patchwork and a sunken yard on the older side.
  for (const [y, locations] of [
    [
      4.87,
      [
        [400.8, 221.6],
        [408.1, 228.2],
        [416.9, 224],
        [423.9, 212.9],
        [424.65, 215.6],
        [429.6, 219.6],
        [441.3, 222.2],
        [443.5, 216.1],
        [456, 221.7],
        [460.8, 216.5],
      ],
    ],
    [
      8.95,
      [
        [418, 301.9],
        [426.5, 301.9],
        [438, 301.9],
        [447, 301.9],
        [456, 301.9],
        [432.5, 310.4],
        [448, 310.4],
      ],
    ],
    [
      7.2,
      [
        [371.1, 293.5],
        [390.1, 296.4],
      ],
    ],
    [
      5.45,
      [
        [369.9, 278.45],
        [377.6, 271.2],
      ],
    ],
    [
      7.37,
      [
        [405.4, 253.2],
        [405.4, 266],
        [403.5, 275],
      ],
    ],
  ])
    for (const [x, z] of locations) {
      box(root, metal, x, y + 0.21, z, 0.82, 0.42, 0.95)
    }
  box(root, metal, 389.85, 3.61, 315.42, 5.6, 0.31, 7.56)
  for (const z of [313.7, 317.2]) cyl(root, 0x575c5a, 389.85, 3.82, z, 1.35, 0.24)
}
