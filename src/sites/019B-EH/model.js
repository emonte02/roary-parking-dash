import { CircleGeometry, ExtrudeGeometry, Shape } from 'three'
import { box, group, label, mesh } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { glazing } from '../../materials.js'
import {
  bars,
  columns,
  highRoof,
  lake,
  lobby,
  lowRoof,
  north,
  pier,
  pitch,
  quad,
  stairRoof,
  towers,
  west,
} from './plan.js'

const cream = 0xece0c5,
  sand = 0xe0bf8d,
  ochre = 0xb29772,
  white = 0xf6f2df,
  reveal = 0x9f9079,
  frame = 0x465052,
  floor = 0xcfc5af,
  shade = 0xb4a995
const right = Math.PI / 2
const seal = new CircleGeometry(0.174, 8)
const spring = 2.88
const archShape = new Shape()
const radius = (pitch - pier) / 2
archShape.moveTo(-radius, 4.14)
for (let i = -3; i <= 3; i++) archShape.lineTo((i * radius) / 3, spring + 0.82 * (1 - (i * i) / 9))
archShape.lineTo(radius, 4.14)
const arch = new ExtrudeGeometry(archShape, { depth: pier, bevelEnabled: false })

// Recess the continuous glazing behind split widths of masonry. One
// vertical panel spans all floors. A four-light sequence repeats every
// two arches, alternating pairs of broad and narrow openings.
function bays(p, start, length, z, bottom, top, rows, count) {
  const gaps = []
  const bay = length / count
  for (let j = 0; j < count; j++) {
    const center = start + (j + 0.5) * bay
    const width = j % 4 === 1 || j % 4 === 2 ? 1.55 : 0.99
    gaps.push([center - width / 2, center + width / 2])
  }
  let last = start
  for (const [a, b] of [...gaps, [start + length, start + length]]) {
    box(p, cream, (last + a) / 2, (top + bottom) / 2, z - 0.1, a - last, top - bottom, 0.2)
    last = b
  }
  let sill = bottom
  for (const y of rows) {
    box(p, cream, start + length / 2, (y - 0.745 + sill) / 2, z - 0.105, length, y - 0.745 - sill, 0.198)
    box(p, glazing, start + length / 2, y, z - 0.187, length - 0.18, 1.51, 0.074)
    box(p, reveal, start + length / 2, y - 0.75, z - 0.097, length, 0.048, 0.22)
    sill = y + 0.745
  }
  box(p, cream, start + length / 2, (sill + top) / 2, z - 0.105, length, top - sill, 0.198)
}

function door(p, x, z, w = 2.05) {
  box(p, frame, x, 1.33, z + 0.035, w + 0.18, 2.66, 0.1)
  box(p, glazing, x, 1.29, z + 0.105, w, 2.5, 0.078)
  box(p, frame, x, 1.29, z + 0.16, 0.07, 2.58, 0.06)
  for (const side of [-1, 1]) box(p, white, x + side * 0.13, 1.13, z + 0.21, 0.032, 0.42, 0.048)
  box(p, shade, x, 0.045, z + 0.45, w + 0.38, 0.09, 0.94)
}

function gallery(p, x, length, front, depth, reverse) {
  const span = pitch * 10
  for (let j = 0; j < 10; j++) {
    const u = x + pitch * (j + 0.5)
    mesh(p, arch, sand, u, 0, front - pier)
    if (j % 2) box(p, shade, u, 3.84, front - 2.15, 0.18, 0.32, 3.49)
    const index = reverse ? 9 - j : j
    const z = front - depth
    // Mix wider storefront glazing with paired lights behind the arches.
    if (index < 3 || index === 5 || !reverse) {
      box(p, frame, u, 1.83, z + 0.025, 3.41, 2.61, 0.09)
      box(p, glazing, u, 1.83, z + 0.075, 3.27, 2.49, 0.055)
      box(p, frame, u, 2.61, z + 0.108, 3.4, 0.064, 0.06)
      if (reverse ? index === 2 : index === 1 || index === 7) door(p, u, z + 0.099)
    } else {
      for (const side of [-1, 1]) box(p, glazing, u + side * 0.96, 1.87, z + 0.038, 1.3, 1.64, 0.1)
    }
    if (j % 2) box(p, white, u, 3.655, front - 2, 0.42, 0.062, 0.42)
  }
  box(p, cream, x + span / 2, 4.28, front - 0.262, length, 0.8, 0.5)
  box(p, white, x + span / 2, 4.69, front - 0.22, length, 0.085, 0.58)
  box(p, floor, x + span / 2, 0.025, front - 1.93, length + 0.5, 0.08, 4.9)
  box(p, reveal, x + span / 2, 0.15, front - depth + 0.034, length, 0.244, 0.086)
  box(p, ochre, x + span / 2, 3.46, front - depth + 0.035, length, 0.13, 0.12)
  box(p, shade, x + span / 2, 0.068, front - 0.15, length, 0.012, 0.28)
  for (let j = 0; j <= 10; j++) {
    const u = x + pitch * j
    mesh(p, seal, ochre, u, 4.3, front + 0.021)
    box(p, ochre, u, 2.85, front - pier / 2, pier + 0.044, 0.088, pier + 0.045)
  }
}

function lowerWings(root) {
  for (const ring of bars) mass(root, ring, 0, 3.95, shade)
  for (const [x, z] of columns) box(root, sand, x, 1.96, z, pier, 3.92, pier)
  const rows = [5.57, 8.65, 11.73]
  const westFront = face(root, ...west, Math.PI)
  const northFront = face(root, ...north, -right)
  // Front faces at the quad. The upper rooms cantilever over the
  // continuous footway and turn the corner above the foyer.
  for (const [p, from] of [
    [westFront, -46.4],
    [northFront, 0],
  ]) {
    gallery(p, from, 47.1, 0.28, p === westFront ? 4.31 : 4.39, p === northFront)
    bays(p, from - 0.3, 47.0, 0.28, 4.72, lowRoof, rows, 20)
  }
  box(root, cream, 991.55, 8.945, 867.67, 51.5, 10.03, 16.26)
  box(root, cream, 1025.74, 8.945, 831.92, 16.4, 10.03, 51.54)
  const south = face(root, 965.8, 876)
  const east = face(root, 1034, 806.15, right)
  for (const [p, u] of [
    [south, 0],
    [east, -51.55],
  ]) {
    bays(p, u, 47.6, 0.19, 0, lowRoof, [1.98, ...rows], 20)
    box(p, sand, u + 23.8, 4.04, 0.204, 47.6, 0.33, 0.14)
  }
  door(east, -13.85, 0.22)
  box(east, sand, -13.85, 2.96, 0.61, 3.17, 0.16, 1.16)
  box(east, floor, -13.85, 0.026, 1.12, 3, 0.077, 2.26)
  for (const ring of towers) mass(root, ring, 0, lowRoof + 0.33, sand)
  // Roof membrane, bright coping and the short stair returns.
  for (const [x, z, w, d] of [
    [991.55, 867.74, 51.6, 16.95],
    [1025.7, 831.92, 16.96, 51.7],
  ]) {
    box(root, white, x, lowRoof, z, w, 0.105, d)
    box(root, 0xc1bfb5, x, lowRoof + 0.057, z, w - 0.57, 0.041, d - 0.57)
  }
  for (const [p, dx] of [
    [westFront, -23.2],
    [northFront, 23.2],
  ]) {
    for (const i of [-1.5, -0.5, 0.5, 1.5]) box(p, 0xa7a69d, dx + i * 9.28, 14.17, -8.1, 0.83, 0.235, 1.12)
  }
  box(root, white, 964.58, 14.32, 871.13, 3.12, 0.13, 8.55)
  box(root, white, 1029.38, 14.32, 804.83, 8.95, 0.13, 3.3)
  for (const [x, z, yaw] of [
    [963.15, 870, -right],
    [1027, 803.3, Math.PI],
  ]) {
    const p = face(root, x, z, yaw)
    door(p, 0, 0, 1.65)
    for (const y of rows) box(p, glazing, 1.14, y, 0, 1.06, 1.62, 0.12)
    box(p, floor, 0, 0.026, 0.45, 3, 0.082, 1.47)
    box(p, ochre, 0, 3.3, 0.016, 3.15, 0.15, 0.17)
    box(p, cream, 0, 2.87, 0.55, 3.3, 0.18, 1.4)
  }
}

function upperWing(root) {
  mass(root, lake, 0, highRoof, cream)
  const p = face(root, 1022, 864, -right / 2)
  const rear = face(root, 1022, 864, (3 * right) / 2)
  for (const [f, u, z] of [
    [p, 12.7, 3.22],
    [rear, -60.3, 13.5],
  ]) {
    bays(f, u, 47.6, z + 0.2, 0, highRoof, [1.98, 5.57, 8.65, 11.73, 14.81, 17.89], 20)
    box(f, sand, u + 23.8, 4.04, z + 0.204, 47.6, 0.33, 0.14)
  }
  box(p, white, 36.08, highRoof, -5.14, 49.28, 0.12, 17.26)
  box(p, 0xc1bfb5, 36.08, highRoof + 0.061, -5.14, 48.88, 0.035, 16.72)
  for (const i of [18, 27, 36, 45, 54]) {
    box(p, 0xaaa99f, i, 20.28, -5, 0.95, 0.28, 0.9)
  }
  box(p, sand, 63.8, 10.26, -8.39, 6.44, 20.52, 2.47)
  box(p, white, 63.8, 20.55, -8.39, 6.69, 0.11, 2.7)
  const tip = face(p, 67.8, -1.4, right)
  door(tip, 0, 0)
  for (const y of [5.57, 8.65, 11.73, 14.81, 17.89]) {
    box(tip, glazing, 1.7, y, 0.04, 1.43, 1.48, 0.09)
    box(tip, glazing, -1.7, y, 0.04, 1.02, 1.48, 0.09)
  }
  box(tip, ochre, 0, 4, 0.04, 9.15, 0.22, 0.12)
  box(tip, white, 0.34, 20.125, -3.42, 10.75, 0.14, 7)
  box(tip, sand, 0, 2.92, 0.6, 3.78, 0.23, 1.46)
  box(tip, floor, 0, 0.02, 1.37, 4.2, 0.08, 2.8)
  box(p, sand, 5.7, 21.68, -0.2, 7.6, 3.16, 7.62)
  box(p, 0xc5bfb0, 5.7, stairRoof - 0.06, -0.2, 7.83, 0.12, 7.85)
  box(p, ochre, 6.65, 21.48, 4.34, 6.55, 2.8, 1.63)
  box(p, white, 6.65, 22.93, 4.34, 6.71, 0.13, 1.75)
}

function rotunda(root) {
  mass(root, lobby, 0, 6.56, frame)
  const front = face(root, ...quad, (-3 * right) / 2)
  // Chord across the curved drum. The two porticoes frame the glazing.
  const ring = Array.from({ length: 23 }, (_, i) => {
    const a = (Math.PI * (i + 1)) / 12
    return [9.5 * Math.sin(a), 9.5 * Math.cos(a) - 9.18]
  })
  mass(front, ring, 6.56, highRoof, sand)
  mass(front, ring, highRoof, highRoof + 0.103, 0xd7d1bf)
  for (const a of [0, right]) {
    // The rear chords face the two vehicle approaches.
    const g = face(root, 1022, 864, a)
    const u = a === 0 ? -0.9 : 2.1
    box(g, sand, u, 13.31, 9.29, 3.56, 13.5, 0.6)
    for (const y of [8.65, 11.73, 14.81, 17.89]) {
      box(g, glazing, u, y, 9.64, 3.07, 1.4, 0.134)
      box(g, ochre, u, y - 0.75, 9.63, 3.16, 0.096, 0.22)
    }
  }
  for (const [x, z, yaw] of [
    [1021, 874.95, 0],
    [1032.1, 860, right],
  ]) {
    const p = face(root, x, z, yaw)
    door(p, 0, 0)
    box(p, sand, 0, 3.1, 1, 4.7, 0.27, 2.45)
    box(p, white, 0, 3.26, 1, 4.83, 0.09, 2.55)
    for (const side of [-1, 1]) {
      box(p, glazing, side * 1.67, 1.56, 0.064, 1.02, 2.79, 0.13)
      box(p, cream, side * 2.32, 3.24, 0.07, 0.24, 6.49, 0.23)
    }
    box(p, glazing, 0, 4.84, 0.035, 4.28, 2.55, 0.12)
    box(p, floor, 0, 0.02, 2.36, 4.9, 0.08, 5.72)
    box(p, ochre, 0, 6.52, 0.07, 4.92, 0.14, 0.31)
  }
  for (const side of [face(root, 1013.7, 861.65, -right), face(root, 1019.77, 855.7, Math.PI)]) {
    box(side, glazing, 0, 1.89, 0.041, 3.76, 3.68, 0.083)
    for (const x of [-0.69, 0.69]) box(side, frame, x, 1.87, 0.1, 0.078, 3.74, 0.08)
    box(side, frame, 0, 2.6, 0.087, 3.83, 0.085, 0.1)
  }
  box(front, glazing, 0, 3.26, -0.12, 5.86, 6.51, 0.12)
  for (let i = -3; i <= 3; i++) box(front, frame, i * 0.96, 3.27, 0, 0.077, 6.54, 0.135)
  for (const y of [2.54, 3.4, 4.2, 5.2, 6.49])
    box(front, frame, 0, y, 0, 5.78, y === 4.2 ? 0.19 : 0.082, 0.16)
  door(front, 0.49, 0, 1.91)
  box(front, frame, 0.49, 3.18, 0.45, 2.67, 0.085, 1.15)
  box(front, white, 0.49, 3.12, 0.6, 2.53, 0.032, 0.76)
  box(front, shade, 0, 6.49, 0.24, 5.38, 0.15, 0.8)
  for (const x of [-1.58, 1.58]) box(front, white, x, 6.3, 0.44, 0.19, 0.26, 0.19)
  for (const [y, h] of [
    [8.65, 1.5],
    [11.73, 1.5],
    [16.16, 4.18],
  ]) {
    box(front, glazing, 0, y, 0.073, 4.55, h, 0.12)
    for (const x of [-0.756, 0.756]) box(front, frame, x, y, 0.164, 0.061, h, 0.08)
    if (h > 2) for (const v of [-0.7, 0.7]) box(front, frame, 0, y + v, 0.16, 4.54, 0.08, 0.08)
  }
  label(front, 'Everglades Hall', 0, 7.18, 0.148, 5.05, 0.78, 0, null, '#d3d9d6')
  // Join the two sheltered slabs at the recessed glass. A rectangle
  // parallel to the foyer would leave triangular patches of grass.
  mass(
    root,
    [
      [1010.44, 855.39],
      [1013.39, 852.44],
      [1021.75, 852.44],
      [1021.75, 855.74],
      [1017.8, 855.74],
      [1013.74, 859.8],
      [1013.74, 863.65],
      [1010.44, 863.65],
    ],
    0,
    0.075,
    floor,
  )
  box(front, shade, 0, 0.079, 0.75, 3.36, 0.014, 1.58)
}

function approaches(root, plant) {
  // Narrow steel loops behind the columns at the east arcade. They have
  // their own ground collisions, clear of the lengthwise pedestrian lane.
  for (let i = 0; i < 7; i++) {
    const z = 845.4 + i * 0.56
    for (const side of [-1, 1]) box(root, 0x535c59, 1020.94, 0.49, z + side * 0.19, 0.062, 0.84, 0.058)
    box(root, 0x777e79, 1020.94, 0.91, z, 0.062, 0.06, 0.44)
  }
  // Confine planting to the edges of the two attached rear aprons.
  for (const [x, z] of [
    [1017.85, 877.55],
    [1024.12, 877.25],
    [1035, 858.43],
  ]) {
    box(root, 0x867559, x, 0.053, z, 1.39, 0.12, 1.54)
    for (const dz of [-0.36, 0.29]) plant(2, x, z + dz, 0.79, 0.111)
  }
}

export function evergladesHall(root, plant) {
  const p = group(root)
  lowerWings(p)
  upperWing(p)
  rotunda(p)
  approaches(p, plant)
}
