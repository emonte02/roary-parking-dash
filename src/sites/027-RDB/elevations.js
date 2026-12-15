import { ExtrudeGeometry, Shape } from 'three'
import { box, mesh, labelPanel } from '../../art.js'
import { face } from '../../core-art.js'
import { glazing } from '../../materials.js'

const half = Math.PI / 2
const ivory = 0xfff7e7,
  sand = 0xdecaaf,
  shadow = 0x9c8870,
  frame = 0xbcb5a9
const step = 6.7

// The sill and head project from the wall. Thin inset fields and joints
// share the campus plane instances rather than four boxes per opening.
function field(g, color, x, y, w, h, d = 0.018) {
  mesh(g, labelPanel, color, x, y, d, w, h)
}
function pair(g, x, y, w = 3.04) {
  field(g, sand, x, y - 0.18, w + 0.94, 3.35)
  field(g, shadow, x, y, w + 0.22, 2.56, 0.032)
  box(g, glazing, x, y, 0.083, w, 2.32, 0.095)
  box(g, ivory, x, y, 0.14, 0.26, 2.52, 0.26)
  box(g, frame, x, y - 1.2, 0.14, w + 0.28, 0.12, 0.29)
  box(g, ivory, x, y + 1.28, 0.13, w + 0.32, 0.17, 0.32)
  field(g, frame, x, y - 0.72, w, 0.055, 0.138)
}
function light(g, x, y, w = 1.27) {
  field(g, shadow, x, y, w + 0.22, 2.45)
  box(g, glazing, x, y, 0.067, w, 2.22, 0.075)
  box(g, sand, x, y + 1.26, 0.11, w + 0.32, 0.32, 0.25)
  field(g, frame, x, y - 0.64, w, 0.064, 0.12)
}
function belt(g, w, y = 4.44) {
  box(g, sand, 0, y - 0.15, 0.065, w, 0.13, 0.17)
  box(g, ivory, 0, y, 0.105, w, 0.18, 0.25)
}

export function lightwell(g, w, h, y, cols, depth = 0.12) {
  box(g, glazing, 0, y, depth, w, h, 0.19)
  for (let i = 0; i <= cols; i++)
    box(g, frame, w * (i / cols - 0.5), y, depth + 0.13, i === cols / 2 ? 0.22 : 0.065, h, 0.115)
  for (const f of [-0.25, 0, 0.25]) box(g, frame, 0, y + h * f, depth + 0.12, w, 0.065, 0.09)
  for (const s of [-1, 1]) box(g, ivory, 0, y + s * (h / 2 + 0.14), depth / 2, w + 0.52, 0.28, depth + 0.68)
}

// The north and court elevations share a single projecting, two-level
// window. Narrow slots above individual openings flank it on both sides.
function library(p) {
  for (const side of [-1, 1]) {
    const g = face(p, 771.8, side < 0 ? 473 : 499.15, side < 0 ? Math.PI : 0)
    lightwell(g, 12.74, 8.2, 8.96, 10, 1.11)
    box(g, sand, 0, 13.62, 0.68, 13.58, 0.99, 1.58)
    for (const s of [-1, 1]) box(g, glazing, s * 6.32, 8.96, 0.56, 0.12, 8.18, 1.12)
    for (let i = side < 0 ? -4 : -3; i <= 2; i++) {
      const x = side * (i + 0.5) * step
      light(g, x, 2.21)
      if (i === -1 || i === 0) continue
      field(g, sand, x, 8.92, 0.82, 8.41)
      for (const y of [6.76, 11.34]) light(g, x, y, 0.66)
    }
    belt(
      face(p, side < 0 ? 764.8 : 770.6, side < 0 ? 473 : 499.15, side < 0 ? Math.PI : 0),
      side < 0 ? 53.9 : 42.1,
    )
  }
  const service = face(p, 747.6, 473, Math.PI)
  box(service, shadow, 0, 1.72, 0.06, 6.1, 3.44, 0.16)
  for (const s of [-1, 1]) {
    box(service, frame, s * 1.49, 1.62, 0.15, 2.87, 3.24, 0.09)
    light(service, s * 1.49, 6.7, 0.78)
    light(service, s * 1.49, 11.3, 0.78)
  }
  for (let i = 1; i < 11; i++) field(service, shadow, 0, i * 0.29, 5.84, 0.038, 0.206)
  box(service, ivory, 0, 3.72, 0.56, 7.6, 0.33, 1.27)
  const end = face(p, 737.75, 486, -half)
  for (const y of [2.21, 6.73, 11.32]) pair(end, 0, y, 4.48)
}

// A shallow arched head, shared by the lakeside bays. The supports stay
// flush to the wall so they never obstruct the narrow pond walk.
const profile = new Shape()
profile.moveTo(-1.84, 0)
profile.quadraticCurveTo(0, 1.16, 1.84, 0)
profile.lineTo(1.84, 0.71)
profile.lineTo(-1.84, 0.71)
profile.closePath()
const arch = new ExtrudeGeometry(profile, { bevelEnabled: false, depth: 0.19, curveSegments: 7 })

function lakeAndSouth(p) {
  const g = face(p, 737.75, 539.7, -half)
  belt(g, 81)
  for (let i = 0; i < 12; i++) {
    const x = (i - 5.5) * step
    pair(g, x, 6.82)
    if (i !== 1) {
      box(g, glazing, x, 2.16, 0.075, 3.47, 3.16, 0.14)
      box(g, sand, x, 1.98, 0.145, 0.19, 2.88, 0.21)
      field(g, frame, x, 2.88, 3.46, 0.09, 0.203)
    }
    mesh(g, arch, ivory, x, 3.21, 0.16)
  }
  const s = face(p, 768.2, 580.25)
  belt(s, 60.9)
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * step
    pair(s, x, 6.8)
    if (i !== 8) pair(s, x, 2.17)
  }
  const end = face(p, 805.4, 573.65)
  for (const x of [-3.36, 3.36]) for (const y of [2.15, 6.8]) light(end, x, y)
  const east = face(p, 812.15, 557, half)
  belt(east, 33.2)
  for (let i = -2; i <= 2; i++) {
    const x = i * step
    pair(east, x, 6.8)
    if (i !== 0) light(east, x, 2.2)
  }
  const avenue = face(p, 817.2, 526.9, half)
  belt(avenue, 26.9)
  for (const x of [-10.05, -3.35, 3.35, 10.05]) {
    for (const y of [6.82, 11.38]) pair(avenue, x, y)
    if (x > 0) light(avenue, x, 2.19)
  }
  const returnWall = face(p, 808, 540.4)
  for (const x of [-6.7, 0, 6.7]) light(returnWall, x, 11.38)
}

function courts(p) {
  const west = face(p, 749.5, 512.55, half)
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * step
    field(west, sand, x, 5.55, 5.56, 5.33)
    pair(west, x, 6.75, 3.29)
    if (i !== 2) {
      box(west, glazing, x, 1.66, 0.066, 4.81, 3.24, 0.13)
      box(west, ivory, x, 1.65, 0.15, 0.24, 3.3, 0.22)
    }
  }
  const crossing = face(p, 768.4, 526, Math.PI)
  for (let i = -2; i <= 2; i++) {
    pair(crossing, i * step, 6.75)
    if (i !== 0) box(crossing, glazing, i * step, 1.73, -3.32, 4.37, 3.35, 0.15)
  }
  // Glazed projection at the elbow, with the deeper lintel above.
  const elbow = face(p, 788.5, 520, Math.PI)
  lightwell(elbow, 5.94, 4.97, 6.93, 4, 0.18)
  box(elbow, ivory, 0, 10.18, 0.42, 6.77, 0.48, 1.03)
  for (const y of [2.2, 6.75, 11.34]) light(face(p, 791.75, 516, -half), 0, y, 0.8)
  for (const [x, z, angle] of [
    [764.1, 537.45, 0],
    [764.1, 568.85, Math.PI],
    [749.5, 553.24, half],
    [778.3, 553.24, -half],
  ]) {
    const g = face(p, x, z, angle)
    for (let j = -1.5; j <= 1.5; j++) {
      const u = j * step
      pair(g, u, 6.78)
      if (x === 778.3) box(g, glazing, u, 1.77, -4.96, 4.25, 3.4, 0.15)
      else if (z === 537.45 && j === 0.5) light(g, u - 1.93, 2.21, 0.79)
      else pair(g, u, 2.18)
    }
    if (x === 778.3) belt(g, 30.9)
  }
}

export function elevations(p) {
  library(p)
  lakeAndSouth(p)
  courts(p)
}
