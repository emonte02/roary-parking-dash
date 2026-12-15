import { box, labelPanel, mesh } from '../../art.js'
import { glazing } from '../../materials.js'
import { face } from '../../core-art.js'
import { campusPoint, origin, outline, porch, yaw } from './plan.js'

const stucco = 0xfff7de,
  cornice = 0xe1d6ba,
  trim = 0xfff9e8,
  flashing = 0xadafa6,
  membrane = 0xd8d7cc

function slab(g, color, x, z, u, v, low, high) {
  box(g, color, (x + u) / 2, (low + high) / 2, (z + v) / 2, u - x, high - low, v - z)
}

// The 2015 county survey separates the main roof and a 64 m² raised T.
// Anchor them to the walls rather than the displaced aerial roof edges.
function shell(g) {
  const { left, right, back } = porch
  for (const [x, z, u, v] of [
    [-3.32, 2.82, -0.05, 12.48],
    [-0.05, -0.22, left, back],
    [right, -0.22, 16.45, back],
    [-0.05, back, 16.45, 6.42],
    [-0.05, 6.42, 14.95, 12.48],
    [3.26, 12.48, 14.95, 17.3],
  ]) {
    slab(g, membrane, x, z, u, v, 3.04, 3.11)
  }
  for (const [x, z, u, v] of [
    [3.26, 6.42, 14.95, 11.28],
    [6.55, 11.28, 11.8, 12.62],
  ]) {
    slab(g, cornice, x, z, u, v, 3.11, 3.61)
    slab(g, membrane, x, z, u, v, 3.61, 3.69)
  }
  // Shallow metal canopy seated below the flanking parapets.
  slab(g, 0xb3b4a8, left, -0.26, right, back, 2.62, 2.77)
  slab(g, 0xe0e6e1, left, -0.34, right, -0.25, 2.61, 2.82)
}

const enamel = 0x19344e,
  alloy = 0xe9e7d9,
  bronze = 0x665849

// The jambs and opaque backing carry the depth and collision. Use one
// shared, outward-facing plane per inset pane, including the door lights.
function windowPair(g, x, width) {
  box(g, alloy, x, 1.55, -0.135, width, 1.2, 0.06)
  mesh(g, labelPanel, glazing, x, 1.55, -0.069, width - 0.1, 1.09)
  box(g, trim, x, 1.55, -0.052, 0.055, 1.11, 0.05)
  box(g, alloy, x, 0.94, -0.064, width + 0.05, 0.075, 0.23)
}

function entrance(g, x, width, type) {
  const desk = type === 'desk'
  const doors = type === 'double' || type === 'lounge'
  const height = desk ? 2.34 : 2.15
  const frame = desk || type === 'lounge' ? enamel : bronze
  box(g, frame, x, height / 2, -0.16, width, height, 0.08)
  if (desk || type === 'lounge') {
    const panels = desk ? 3 : 2
    const span = (width - 0.15) / panels
    for (let i = 0; i < panels; i++)
      mesh(
        g,
        labelPanel,
        glazing,
        x + (i - (panels - 1) / 2) * span,
        height / 2 + 0.04,
        -0.074,
        span,
        height - 0.24,
      )
    // A single leaf next to the fixed lights at the check-in desk.
    if (desk) {
      for (const dx of [-span / 2, span / 2]) box(g, frame, x + dx, 1.16, -0.05, 0.075, 2.29, 0.06)
      box(g, frame, x, 2.08, -0.05, width, 0.067, 0.075)
      box(g, frame, x, 1.04, -0.05, width, 0.085, 0.08)
      for (const [dx, y, color] of [
        [-0.79, 1.44, 0xf9efd0],
        [-1.23, 1.73, 0xe5e4e0],
        [-0.84, 1.78, 0x4c78a4],
      ]) {
        // Suggest the posted notices at eye level without copying their text.
        const ink = color === 0x4c78a4 ? trim : enamel
        mesh(g, labelPanel, color, x + dx, y, -0.06, 0.23, 0.29)
        mesh(g, labelPanel, ink, x + dx, y + 0.085, -0.055, 0.196, 0.038)
        for (let i = 0; i < 4; i++)
          mesh(g, labelPanel, ink, x + dx, y + 0.025 - i * 0.032, -0.055, i === 3 ? 0.12 : 0.17, 0.008)
      }
      box(g, 0xf3cb63, x - 0.93, 0.99, 0, 0.54, 0.04, 0.04)
    }
  } else {
    box(g, type === 'utility' ? 0x524e46 : 0xb8ae98, x, 1.04, -0.08, width - 0.12, 2.05, 0.07)
    if (type === 'utility') {
      box(g, 0xbaa148, x, 0.94, 0.035, width, 0.035, 0.035)
      box(g, enamel, x + width * 0.73, 1.58, 0.018, 0.19, 0.15, 0.045)
      return
    }
  }
  if (doors) box(g, frame, x, 1.07, -0.02, 0.06, 2.14, 0.065)
  for (const dx of doors ? [-0.12, 0.12] : [desk ? -0.62 : 0.33])
    box(g, alloy, x + dx, 1.04, 0.02, 0.036, 0.36, 0.07)
}

// Stations are distances along the building axes. Split the actual wall
// around each opening so sills and jambs shade the glass from both sides.
function wall(g, i, openings = []) {
  const [x, z] = outline[i],
    [u, v] = outline[(i + 1) % outline.length]
  const width = Math.hypot(u - x, v - z)
  const edge = face(g, x, z, Math.atan2(z - v, u - x))
  const finish = i >= 10 && i <= 12 ? 0x81765b : stucco
  function fill(a, b, low = -0.03, high = 3.04) {
    if (b > a) slab(edge, finish, a, -0.23, b, 0, low, high)
  }
  let cursor = 0
  for (const [station, w, type] of openings) {
    const mid = Math.abs(station - (u === x ? z : x))
    const start = mid - w / 2,
      end = mid + w / 2
    fill(cursor, start)
    fill(start, end, type === 'desk' ? 2.34 : 2.15)
    if (type) entrance(edge, mid, w, type)
    else {
      fill(start, end, -0.03, 0.95)
      windowPair(edge, mid, w)
    }
    cursor = end
  }
  fill(cursor, width)
  if (i >= 10 && i <= 12) return
  box(edge, cornice, width / 2, 2.89, 0, width, 0.39, 0.064)
  box(edge, trim, width / 2, 2.65, 0, width, 0.105, 0.1)
  box(edge, flashing, width / 2, 3.1, 0, width, 0.052, 0.13)
}

function elevations(g) {
  wall(g, 0)
  wall(g, 1, [[-1.55, 1.4]])
  wall(g, 2, [
    [7.3, 1.12],
    [10, 1.02, 'single'],
  ])
  wall(g, 3, [[-0.3, 1.82]])
  wall(g, 4)
  wall(g, 5, [
    [5, 1.65],
    [9.1, 1.94, 'lounge'],
    [13.2, 1.58],
  ])
  wall(g, 6, [[7.8, 1.78]])
  wall(g, 7)
  wall(g, 8, [[2, 1.96, 'double']])
  wall(g, 9, [[10.3, 1.04, 'utility']])
  wall(g, 10)
  wall(g, 11, [[4.925, 2.95, 'desk']])
  wall(g, 12)
  wall(g, 13)
}

function checkIn(g) {
  const front = face(g, 7.01, -0.22, Math.PI)
  // Raised metal A on stand-offs and blue identification plaque.
  for (const side of [-1, 1])
    box(front, 0x878a78, 0.114 * side, 2.108, 0.071, 0.102, 0.495, 0.1).rotation.z = side * 0.35
  box(front, 0x878a78, 0, 2.044, 0.07, 0.26, 0.078, 0.095)
  box(front, enamel, 0.25, 1.68, 0.021, 0.177, 0.118, 0.04)
  // Recess lights and the contrasting equipment cabinet on the inner cheek.
  const side = face(g, porch.right, 1.18, -Math.PI / 2)
  box(side, bronze, 0, 1.08, 0.02, 1, 2.16, 0.045)
  box(side, 0x993638, 0, 0.54, 0.077, 0.9, 0.93, 0.105)
  box(side, alloy, 0, 1.03, 0.14, 0.95, 0.061, 0.06)
  box(side, enamel, -0.75, 1.33, 0.065, 0.17, 0.3, 0.135)
  box(g, 0xfff2d7, 4.93, 2.606, 1.1, 0.41, 0.04, 0.28)
  for (const u of [1.16, 11.8]) {
    box(g, 0xe2d4b2, u, 1.24, -0.317, 0.16, 2.48, 0.2)
    box(g, trim, u, 2.61, -0.37, 0.36, 0.35, 0.33)
  }
}

function approaches(g) {
  const paving = 0xfff9ed
  slab(g, paving, 3.08, -4.28, 6.7, porch.back, -0.04, 0.035)
  slab(g, 0xf3e8d6, 6.7, -3.98, 14.57, -0.21, -0.04, 0.032)
  // Separate pours between the shared walk, canopy drip and the glass.
  for (const v of [-2.02, -0.26, 1.35]) slab(g, 0xaea496, 3.08, v - 0.012, 6.7, v + 0.012, 0.034, 0.041)
  slab(g, 0xbeb7a9, 4.64, -4.28, 4.66, porch.back, 0.033, 0.04)
  slab(g, paving, -5.38, 8.82, -3.3, 11.08, -0.04, 0.04)
  slab(g, 0xc5c1b5, 16.4, 0.45, 17.6, 3.4, -0.04, 0.032)
  slab(g, paving, 6.65, 17.28, 11.92, 18.81, -0.04, 0.035)
}

// The pink concrete table has two detached-looking seats carried by a
// shared pair of splayed supports. Keep the through walk north of it.
function picnic(g) {
  const table = face(g, 8.3, -2.51)
  const coral = 0xc48374,
    cast = 0xe9d8c6
  box(table, coral, 0, 0.819, 0, 1.92, 0.095, 0.81)
  for (const s of [-1, 1]) {
    box(table, coral, 0, 0.49, s * 0.676, 1.93, 0.094, 0.31)
    box(table, cast, s * 0.62, 0.414, 0, 0.19, 0.73, 0.44)
    for (const t of [-1, 1])
      box(table, cast, s * 0.62, 0.265, t * 0.4, 0.19, 0.16, 0.8).rotation.x = -t * 0.48
  }
  for (const [u, paint] of [
    [13.41, 0x115a69],
    [14.19, 0x206fb0],
  ]) {
    box(g, paint, u, 0.53, -1.21, 0.69, 1.02, 0.7)
    box(g, paint, u, 1.065, -1.22, 0.75, 0.088, 0.74)
    box(g, 0x172b34, u, 0.8, -1.575, 0.46, 0.19, 0.042)
    box(g, trim, u, 0.55, -1.575, 0.23, 0.15, 0.022)
  }
}

function planting(g, plant) {
  const mulch = 0x935940
  const grow = (kind, u, v, height) => plant(kind, ...campusPoint(u, v), height)
  slab(g, mulch, -0.98, -2.04, 3.07, -0.24, -0.04, 0.06)
  grow(0, 1.06, -1.61, 3.7)
  grow(0, -0.38, -0.91, 4.15)
  for (let i = 0; i < 6; i++) {
    grow(2, -0.72 + i * 0.67, -0.65, 0.91 - (i % 3) * 0.08)
    grow(2, -0.71 + i * 0.67, -1.72, 0.51 + (i % 2) * 0.07)
  }
  slab(g, mulch, 14.57, -2.54, 16.42, -0.23, -0.04, 0.052)
  grow(0, 15.51, -1.85, 5.4)
  for (const u of [14.95, 15.58, 16.1]) grow(2, u, -1.16, 0.82)
  // The east crown shades the elbow of the roof. Leave room to go
  // around the rear landing or turn north into the court.
  grow(1, 15.47, 13.53, 6.55)
  grow(2, 15.53, 12.74, 0.99)
  grow(2, 15.48, 14.32, 0.86)
  grow(2, -3.92, 12.89, 0.91)
}

export function apartmentA(root, plant) {
  const g = face(root, origin[0], origin[1], yaw)
  shell(g)
  elevations(g)
  checkIn(g)
  approaches(g)
  picnic(g)
  planting(g, plant)
}
