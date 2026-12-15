import * as T from 'three'
import { box, group, label, mesh } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { greenhouses } from './glass.js'
import { grounds } from './garden.js'
import { west, WC } from './plan.js'

const stone = 0xb4a7a7,
  cap = 0xefe8dd,
  teal = 0x08757c,
  dark = 0x182b32
const half = Math.PI / 2

// External door faces only. The opening in the porch is a separate passage.
function door(root, x, z, yaw, w, paired = false) {
  const g = face(root, x, z, yaw)
  box(g, 0x182126, 0, 1.24, 0.09, w + 0.22, 2.48, 0.17)
  for (const side of [-1, 1]) {
    box(g, stone, side * (w / 2 + 0.08), 1.24, 0.19, 0.15, 2.48, 0.38)
  }
  box(g, cap, 0, 2.5, 0.18, w + 0.32, 0.12, 0.4)
  box(g, 0x536667, 0, 2.29, 0.18, w, 0.27, 0.032)
  for (const offset of paired ? [-w / 4, w / 4] : [0]) {
    const width = paired ? w / 2 : w
    box(g, 0x3a4441, offset, 1.055, 0.181, width - 0.052, 2.1, 0.034)
    box(g, 0x2a4043, offset, 1.31, 0.21, width - 0.18, 1.3, 0.045)
    box(g, 0xc3b99d, offset + (offset > 0 ? -1 : 1) * (width / 2 - 0.14), 1.05, 0.27, 0.045, 0.41, 0.067)
  }
}

function auditorium(root) {
  const [hall, link] = WC
  mass(root, hall, 0, 4.37, stone)
  mass(root, link, 0, 3.96, stone)
  mass(root, link, 3.96, 4.14, cap)
  // Flat parapet stops at the southern shade house.
  box(root, 0x99958b, 1252.36, 4.16, 263.3, 13.85, 0.05, 6.96)
  box(root, teal, 1259.63, 3.13, 263.3, 0.14, 0.18, 7.6)

  const g = group(root, 1238.8, 0, 259.5)
  // Offset gable with a raised blade on the east slope. Standing seams
  // run across the fall of each pale roof sheet.
  const span = 6.35
  const shape = new T.Shape()
  shape.moveTo(-span, 4.35)
  shape.lineTo(0, 7.52)
  shape.lineTo(0, 6.62)
  shape.lineTo(span, 4.35)
  const roof = new T.ExtrudeGeometry(shape, { depth: 10.42, bevelEnabled: false })
  mesh(g, roof, stone, 0, 0, 0)
  for (const sign of [-1, 1]) {
    const rise = sign < 0 ? 3.17 : 2.27
    const sheet = group(g, (sign * span) / 2, 4.38 + rise / 2, 5.16)
    sheet.rotation.z = -sign * Math.atan2(rise, span)
    const length = Math.hypot(span, rise)
    box(sheet, 0xd3d4cb, 0, 0, 0, length + 0.1, 0.115, 10.55)
    for (let j = -8; j <= 8; j++) box(sheet, cap, 0, 0.085, j * 0.627, length, 0.082, 0.065)
  }
  box(g, cap, 0, 7.55, 5.17, 0.26, 0.12, 10.58)
  for (const x of [-5.76, -3.76, -1.76, 0.24, 2.24, 4.24]) {
    box(g, 0xa99b91, x, 2.2, -0.02, 0.029, 4.38, 0.03)
  }
  // Shaded reveal below the teal ribbon, turning the western corner.
  box(g, 0x897f75, -1.26, 1.53, -0.032, 10.16, 3.05, 0.075)
  for (let i = 0; i < 32; i++) {
    box(g, stone, -6.26 + i * 0.32, 1.55, -0.126, 0.19, 3.1, 0.22).rotation.y = 0.24
  }
  box(g, teal, -1.23, 3.15, -0.164, 10.34, 0.22, 0.4)
  box(g, teal, -6.39, 3.15, 5.2, 0.19, 0.22, 10.4)
  box(g, 0xb7a69a, -6.4, 2.13, 3.45, 0.11, 1.5, 6.2)
  for (let j = 0; j < 9; j++) box(g, stone, -6.5, 2.21, 0.63 + j * 0.71, 0.21, 1.7, 0.14)
  box(g, dark, -0.2, 3.77, -0.116, 8.57, 1.06, 0.19)
  label(g, 'Herbert and Nicole', -0.2, 3.99, -0.23, 5.47, 0.49, Math.PI, null, '#fcf9ec')
  label(g, 'Wertheim Conservatory', -0.2, 3.53, -0.23, 6.31, 0.52, Math.PI, null, '#fcf9ec')
  // The two clipped back corners enclose the projecting garden elevation.
  box(g, cap, 0, 4.37, 11.26, 6.61, 0.18, 2.13)
  box(g, teal, 0, 3.1, 12.28, 6.5, 0.19, 0.14)
  for (const x of [-2.9, 0, 2.9]) box(g, 0xb09f8c, x, 1.57, 12.31, 0.14, 3.04, 0.16)

  door(root, 1232.45, 268.05, -half, 0.94)
  door(root, 1259.6, 262, half, 1.04)
}

function porch(root) {
  const g = group(root, 1245.55, 0, 256.62)
  box(g, 0x978d79, 0, 3.09, 0, 5.77, 0.19, 5.78)
  box(g, dark, 0, 3.34, 0, 5.84, 0.62, 5.84)
  const hip = new T.ConeGeometry(4.1, 1.13, 4)
  mesh(g, hip, 0x4c5056, 0, 4.2, 0).rotation.y = Math.PI / 4
  for (const x of [-2.61, 2.61]) {
    box(g, cap, x, 1.51, -2.72, 0.32, 3.04, 0.32)
    box(g, 0x8c867a, x, 0.16, -2.72, 0.38, 0.32, 0.38)
  }
  door(root, 1244.9, 259.5, Math.PI, 1.12)
  door(root, west, 255.26, -half, 1.84, true)
}

export function conservatory(root, plant) {
  greenhouses(root)
  auditorium(root)
  porch(root)
  grounds(root, plant)
}
