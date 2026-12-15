import { CylinderGeometry } from 'three'
import { approach } from './approach.js'
import { box, group, mesh, label } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { bearing, flights, floors, landings, origin, piers, shaft, walls } from './plan.js'

const plaster = 0xdadfe0,
  trim = 0xfaf9f1,
  gold = 0xf2b837,
  blue = 0x254062,
  reveal = 0x37434b,
  alloy = 0xdce2e1,
  steel = 0x8c9ba1
const half = Math.PI / 2
const deck = floors[3]

function door(p, x, glass = true) {
  box(p, reveal, x, 1.1, 0.018, 1.08, 2.2, 0.05)
  box(p, glass ? alloy : trim, x, 1.06, 0.047, 0.98, 2.11, 0.038)
  if (glass) box(p, glazing, x, 1.14, 0.071, 0.83, 1.82, 0.035)
  box(p, steel, x - 0.38, 1.06, 0.099, 0.042, glass ? 0.52 : 0.18, 0.056)
}

// The deep blue field stops on both sides of each opening. Set the
// glass behind the stucco and give the lower sash a projecting sill.
function office(p) {
  const south = face(p, 0, 6.72)
  for (const [a, b] of [
    [-17, -16.69],
    [-15.22, -13.18],
    [-12.1, -9.74],
    [-7.7, -4.93],
    [-2.9, -2.02],
  ])
    box(south, 0x6b9fbf, (a + b) / 2, 1.52, 0.085, b - a, 1.58, 0.18)
  for (const [x, w] of [
    [-15.95, 1.47],
    [-8.72, 2.04],
    [-3.915, 2.03],
  ]) {
    box(south, glazing, x, 1.52, 0.04, w, 1.6, 0.1)
    const divider = w > 1.6 ? 0.37 : 0
    if (divider) box(south, trim, x - 0.27, 1.52, 0.13, 0.062, 1.6, 0.065)
    box(south, alloy, x + divider, 1.26, 0.135, w - 2 * divider, 0.059, 0.074)
  }
  for (const [x, w] of [
    [-15.08, 3.82],
    [-7.06, 10.06],
  ])
    box(south, trim, x, 0.71, 0.14, w, 0.1, 0.29)
  box(south, trim, -9.51, 2.36, 0.125, 15.05, 0.12, 0.25)
  box(south, trim, -17.03, 1.51, 0.13, 0.13, 1.8, 0.25)
  door(south, -12.64, false)
  box(south, gold, -0.98, 1.34, 0.007, 1.78, 2.68, 0.02)
  door(south, -0.96)
  label(south, 'Veteran and Military', -6.28, 1.71, 0.19, 2.34, 0.27, 0, null, '#fff9e6')
  label(south, 'Affairs', -6.28, 1.43, 0.19, 0.97, 0.27, 0, null, '#fff9e6')
  box(p, plaster, -12.62, 2.79, 7.39, 1.84, 0.2, 1.37)
  box(p, trim, -12.62, 2.94, 7.4, 1.92, 0.12, 1.44)
  box(p, trim, -1.02, 2.82, 7.32, 2.46, 0.24, 1.45)
  box(p, steel, -11.57, 1.35, 7.18, 0.09, 2.7, 0.09)
  // West service recess and the former Public Safety gallery on the north.
  const west = face(p, -17.78, 0, -half)
  for (const [a, b] of [
    [-4.42, -1.05],
    [1.14, 6.72],
  ])
    box(west, 0xb58b3e, (a + b) / 2, 1.35, 0.021, b - a, 2.7, 0.05)
  door(west, 0.1, false)
  for (const x of [3.54, 4.96]) {
    box(west, steel, x, 1.32, 0.15, 0.33, 0.47, 0.21)
    box(west, alloy, x, 0.58, 0.15, 0.05, 1.16, 0.05)
  }
  box(south, alloy, -13.58, 2, 0.18, 0.21, 0.32, 0.14)
  box(south, trim, -13.58, 2, 0.26, 0.16, 0.27, 0.06)
  for (const x of [-15.89, -8.71, -3.94]) {
    box(south, 0x797e7a, x, 2.29, 0.116, 1.65, 0.042, 0.07)
  }
  box(p, trim, -18.32, 2.81, 0, 1.6, 0.26, 2.97)
  const north = face(p, 0, -4.42, Math.PI)
  door(north, 2.79)
  door(north, 10.04, false)
  for (const x of [7.28, 15.92]) {
    box(north, reveal, x, 1.54, 0.03, 1.14, 1.51, 0.08)
    box(north, glazing, x, 1.54, 0.08, 1.02, 1.4, 0.05)
    box(north, trim, x, 0.78, 0.11, 1.23, 0.096, 0.23)
  }
  const front = face(p, 3.88, -5.68, Math.PI)
  box(front, trim, 0, 1.55, 0.054, 2.46, 1.96, 0.13)
  box(front, glazing, 0, 1.55, 0.127, 2.22, 1.73, 0.053)
  for (let j = 1; j < 12; j++) box(front, 0x8b5441, 0, 0.25 * j, 0.012, 4.5, 0.023, 0.026)
  box(front, alloy, 0, 1.55, 0.17, 0.08, 1.73, 0.07)
  box(p, trim, 3.88, 3.13, -4.18, 4.66, 0.2, 3.14)
}

// The west and south bands wrap just one corner. The ground-level
// ribbon is short and clears the yellow entrance recess.
function shaftFaces(p) {
  const south = face(p, 0, shaft)
  const west = face(p, 0, 0, -half)
  for (const [i, y] of [1.57, 5.03, 8.23].entries()) {
    const h = i ? 1.38 : 1.07
    for (const g of i ? [south, west] : [south]) {
      const a = g === south ? 0 : 2.31
      const b = g === south ? (i ? 5.09 : 4.68) : shaft
      const centers = g === south ? (i ? [1.79, 4.51] : [0.88, 2.82]) : [2.86, 5.47]
      box(g, blue, (a + b) / 2, y, 0.018, b - a, h, 0.049)
      for (const x of centers) {
        box(g, alloy, x, y, 0.053, 1.05, h, 0.04)
        box(g, glazing, x, y, 0.078, 0.977, h - 0.054, 0.038)
        for (const j of [-1, 1]) box(g, alloy, x, y + (j * h) / 6, 0.103, 0.99, 0.024, 0.022)
      }
    }
  }
  box(south, steel, 3.22, 4.74, 0.12, 0.124, 9.48, 0.16)
  box(south, trim, 3.22, 4.74, 0.188, 0.09, 9.48, 0.06)
  const east = face(p, shaft, shaft, half)
  for (const y of [5.03, 8.23]) {
    box(east, glazing, 3.4, y, 0.018, 1.04, 1.36, 0.05)
    for (const j of [-1, 1]) box(east, alloy, 3.4, y + j * 0.22, 0.057, 1.06, 0.034, 0.032)
  }
  // Short rendered utility hood and the downpipe return at the service edge.
  box(south, alloy, 5.82, 0.45, 0.29, 0.83, 0.9, 0.61)
  box(south, steel, 5.82, 0.92, 0.31, 0.87, 0.09, 0.68).rotation.x = 0.22
  box(east, alloy, 6.7, 4.7, 0.088, 0.108, 9.4, 0.145)
  for (const [x, y] of [
    [5.62, floors[1]],
    [1.92, floors[2]],
  ]) {
    const landing = group(p, x, y, 0)
    landing.rotation.y = Math.PI
    door(landing, 0, false)
    box(landing, reveal, 0, 1.74, 0.074, 0.49, 0.38, 0.024)
  }
}

function cab(p) {
  const mid = shaft / 2
  box(p, alloy, mid, deck - 0.09, mid, 7.64, 0.18, 7.64)
  const t = group(p, mid, deck, mid)
  const octagon = (apothem) =>
    Array.from({ length: 8 }, (_, i) => {
      const a = ((i + 0.5) * Math.PI) / 4,
        r = apothem / Math.cos(Math.PI / 8)
      return [r * Math.sin(a), r * Math.cos(a)]
    })
  mass(t, octagon(2.69), 0, 2.53, trim)
  mass(t, octagon(2.94), 2.49, 2.61, steel)
  mass(t, octagon(3.03), 2.61, 2.79, alloy)
  mesh(t, new CylinderGeometry(0.16, 3.18, 0.19, 8, 1, false, Math.PI / 8), 0xc5c9c6, 0, 2.88, 0)
  for (let i = 0; i < 8; i++) {
    const g = face(t, 0, 0, (i * Math.PI) / 4)
    const fullHeight = i === 6
    box(g, glazing, 0, fullHeight ? 1.25 : 1.51, 2.7, 2.06, fullHeight ? 2.22 : 1.7, 0.06)
    box(g, alloy, 0, 1.48, 2.74, 0.09, 1.91, 0.076)
    box(g, trim, 0, 0.64, 2.74, 2.21, 0.09, 0.14)
    box(g, steel, 0, 2.9, 2.83, 2.35, 0.044, 0.046)
    for (const x of [-1.14, 0]) box(g, steel, x, 2.86, 2.83, 0.04, 0.13, 0.04)
  }
  for (let i = 0; i < 4; i++) {
    const g = face(t, 0, 0, i * half)
    const l = i === 2 ? -2.29 : -3.8
    for (let j = 0; j <= 5; j++) {
      const x = l + ((3.8 - l) * j) / 5
      box(g, alloy, x, 0.43, 3.85, 0.084, 1.32, 0.26)
    }
    for (let j = 0; j <= 6; j++)
      box(
        g,
        alloy,
        (l + 3.8) / 2,
        0.145 + j * 0.16,
        3.85 + 0.13 * Math.sin((j * Math.PI) / 6),
        3.8 - l,
        0.04,
        0.042,
      )
    box(g, reveal, 3.26, -0.43, 3.88, 0.39, 0.27, 0.22).rotation.x = 0.4
  }
}

function stair(p) {
  for (const [i, [a, b, z]] of flights.entries()) {
    const y = floors[i],
      rise = floors[i + 1] - y,
      run = b - a
    const steps = 14
    for (let j = 1; j <= steps; j++)
      box(
        p,
        alloy,
        a + ((j - 0.5) * run) / steps,
        y + (j * rise) / steps - 0.041,
        z,
        Math.abs(run) / steps + 0.018,
        0.082,
        1.06,
      )
    for (const edge of [z - 0.55, z + 0.55]) {
      for (const h of [0, 0.35, 0.7, 1.06])
        box(
          p,
          h ? alloy : steel,
          (a + b) / 2,
          y + rise / 2 + h,
          edge,
          Math.hypot(run, rise),
          h ? 0.048 : 0.16,
          0.052,
        ).rotation.z = Math.atan(rise / run)
      for (const f of [0, 0.5, 1]) box(p, steel, a + f * run, y + f * rise + 0.53, edge, 0.065, 1.1, 0.065)
    }
    const [left, right, back] = landings[i]
    const outer = i === 1 ? left : right
    box(p, steel, (left + right) / 2, y + rise - 0.089, back / 2, right - left, 0.178, -back)
    for (const h of [0.34, 0.7, 1.06]) {
      box(p, alloy, outer, y + rise + h, back / 2, 0.052, 0.046, -back)
      box(p, alloy, (left + right) / 2, y + rise + h, back, right - left, 0.046, 0.052)
    }
    for (const edge of [back, -0.04]) {
      box(p, steel, outer, y + rise + 0.53, edge, 0.075, 1.08, 0.075)
    }
    box(p, steel, outer, y + rise - 0.72, back / 2, 0.092, 0.11, Math.hypot(1.27, back)).rotation.x =
      Math.atan(1.27 / -back)
  }
}

function porchScreen(p) {
  // Perforated masonry in the west cheek of the gold porch.
  for (const z of [6.8, 7.73]) box(p, trim, -1.935, 1.66, z, 0.17, 2.08, 0.16)
  box(p, trim, -1.935, 2.59, 7.27, 0.17, 0.24, 1.08)
  for (const sign of [-1, 1]) {
    for (let k = -5; k <= 5; k++) {
      const intercept = 0.27 * k
      const a = Math.max(-0.4, -0.93 - intercept),
        b = Math.min(0.4, 0.93 - intercept)
      if (a >= b) continue
      const m = (a + b) / 2
      box(
        p,
        trim,
        -1.935,
        1.56 + intercept + m,
        7.27 + sign * m,
        0.15,
        0.08,
        (b - a) * Math.SQRT2,
      ).rotation.x = (-sign * Math.PI) / 4
    }
  }
}

export function veterans(root, plant, wings, mainFaces) {
  const p = face(root, ...origin, bearing)
  walls.forEach((ring, i) => mass(p, ring, 0, [2.74, deck - 0.13, 3.06][i], i === 2 ? 0xa96d51 : plaster))
  piers.forEach((ring, i) => mass(p, ring, 0, i === 0 ? 0.66 : 2.72, i === 1 ? gold : trim))
  porchScreen(p)
  box(p, 0xc2bfb2, -8.97, 2.776, 0.92, 18.36, 0.17, 13.12)
  box(p, trim, -8.97, 2.905, 0.92, 18.4, 0.1, 13.16)
  office(p)
  shaftFaces(p)
  cab(p)
  stair(p)
  approach(root, plant)
}

// Skyline still calls this hook. The complete silhouette now lives above.
export function controlTower() {}
