import { box, labelPanel, mesh } from '../../art.js'
import { face } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { halfDoor, reveal, walls } from './plan.js'

const plaster = 0xebeee5,
  clay = 0xce987a,
  navy = 0x263758,
  paving = 0xd6cebb
const lintel = 2.23

// Use the same panel instances as the campus. Keep only the outer skin
// beside the recessed doors, with a closed solid behind it.
function panel(root, color, u, y, offset, width, height) {
  return mesh(root, labelPanel, color, u, y, offset, width, height)
}

function horizontal(root, color, x, y, z, width, depth) {
  panel(root, color, x, y, z, width, depth).rotation.x = -Math.PI / 2
}

function door(side, u, r, paired) {
  const front = 0.005 - reveal
  panel(side, 0x0e1923, u, lintel / 2, front, 2 * r, lintel)
  const width = paired ? r : 2 * r
  for (const offset of paired ? [-r / 2, r / 2] : [0]) {
    const center = u + offset
    panel(side, 0x1c2c39, center, 1.08, front + 0.01, width - 0.06, 2.07)
    panel(side, 0x44505a, center, 0.12, front + 0.02, width - 0.07, 0.14)
    const latch = center + (offset > 0 ? -1 : 1) * (width / 2 - 0.14)
    panel(side, 0x667379, latch, 1.04, front + 0.025, 0.07, 0.21)
    panel(side, 0xd3d3c6, latch - 0.04, 1.04, front + 0.05, 0.14, 0.036)
  }
  // Dark wall plaque and a very shallow drip above the opening.
  panel(side, navy, u - r - 0.15, 1.48, 0.014, 0.14, 0.18)
  panel(side, 0x918d81, u, lintel + 0.03, 0.04, 2 * r + 0.12, 0.07)
}

function facade(root, wall) {
  const { x, z, yaw, span, doors } = wall
  const side = face(root, x, z, yaw)
  let left = -span / 2
  function pier(right) {
    const w = right - left,
      u = (left + right) / 2
    panel(side, clay, u, 0.29, 0, w, 0.58)
    panel(side, plaster, u, (0.58 + lintel) / 2, 0, w, lintel - 0.58)
  }
  for (const u of doors) {
    const r = halfDoor(wall, u)
    pier(u - r)
    for (const s of [-1, 1])
      panel(side, 0x918979, u + s * r, lintel / 2, -reveal / 2, reveal, lintel).rotation.y =
        (-s * Math.PI) / 2
    door(side, u, r, u === wall.pair)
    left = u + r
  }
  pier(span / 2)
  for (const u of wall.lights) {
    panel(side, 0x797b73, u, 1.92, 0.018, 0.61, 0.62)
    panel(side, glazing, u, 1.92, 0.026, 0.48, 0.5)
    panel(side, 0xc9c7bd, u, 1.61, 0.05, 0.66, 0.065)
  }
  // A thin parapet, distinct from the lower, dark membrane.
  const length = span === 22 ? span - 0.4 : span
  box(side, plaster, 0, 4.12, -0.1, length, 0.6, 0.2)
  box(side, 0xbcbeb5, 0, 4.46, -0.1, span === 22 ? span - 0.46 : span + 0.06, 0.08, 0.26)
}

function clubhouse(root) {
  box(root, 0x585858, 386.25, lintel / 2, 453.6, 12.6 - 2 * reveal, lintel, 22 - 2 * reveal)
  box(root, plaster, 386.25, (lintel + 3.82) / 2, 453.6, 12.6, 3.82 - lintel, 22)
  horizontal(root, 0x454646, 386.25, 3.823, 453.6, 12.22, 21.62)
  for (const [x, z, size] of [
    [381.55, 449.75, 0.72],
    [386.2, 462.1, 0.38],
  ]) {
    horizontal(root, 0x71726d, x, 3.84, z, size + 0.46, size + 0.46)
    box(root, 0x989994, x, 4.05, z, size, 0.46, size)
    horizontal(root, 0xcccac1, x, 4.29, z, size + 0.06, size + 0.06)
  }
  for (const wall of walls) facade(root, wall)
  // Shallow service panel beside the paired east doors.
  box(root, 0xb2b8b4, 392.62, 1.7, 455.48, 0.14, 0.98, 0.43)
  box(root, 0x7b8482, 392.59, 0.6, 455.48, 0.07, 1.22, 0.055)
}

// A pair of shallow U-shaped cantilevers. On the parking side the south
// canopy runs farther north to shelter the double doors.
function terraces(root) {
  for (const [x, z, east, south, h] of [
    [378.4, 441, 394.15, 442.6, 2.92],
    [378.4, 442.6, 379.95, 448.3, 2.92],
    [392.55, 442.6, 394.15, 448.3, 2.92],
    [378.4, 464.6, 394.15, 466.25, 2.94],
    [378.4, 457.15, 379.95, 464.6, 2.94],
    [392.55, 455.6, 394.15, 464.6, 2.94],
  ]) {
    const cx = (east + x) / 2,
      cz = (south + z) / 2
    box(root, navy, cx, h - 0.145, cz, east - x, 0.29, south - z)
    horizontal(root, 0xc8c8bf, cx, h + 0.006, cz, east - x, south - z)
    panel(root, 0x9a9d99, cx, h - 0.297, cz, east - x, south - z).rotation.x = Math.PI / 2
    // Seams across the shallow span. The lower face remains clear of posts.
    if (east - x > south - z) {
      for (let u = x + 1.48; u < east; u += 1.48)
        horizontal(root, 0x999b98, u, h + 0.015, cz, 0.029, south - z)
    } else {
      for (let v = z + 1.48; v < south; v += 1.48)
        horizontal(root, 0x999b98, cx, h + 0.015, v, east - x, 0.029)
    }
  }
}

function approaches(root) {
  for (const [x, z, east, south] of [
    [375.8, 437.4, 377.6, 470],
    // Keep a full-width turning pad where the spur meets the terrace.
    [393.4, 437.4, 395.4, 438.6],
    [392.3, 438.6, 395.4, 440.9],
    [377.6, 440.9, 394.3, 442.75],
    [377.6, 442.75, 380.1, 448.4],
    [392.4, 442.75, 394.3, 448.4],
    [377.6, 464.45, 394.3, 466.4],
    [377.6, 457, 380.1, 464.45],
    [392.4, 455.5, 394.3, 464.45],
  ])
    box(root, paving, (x + east) / 2, 0, (z + south) / 2, east - x, 0.098, south - z)
  for (let z = 438.7; z < 470; z += 1.82) horizontal(root, 0xaca594, 376.7, 0.055, z, 1.8, 0.029)
  for (const z of [441.82, 465.42])
    for (let x = 378.4; x < 394; x += 1.85) horizontal(root, 0xaba598, x, 0.055, z, 0.03, 1.81)
}

function gardens(root, plant) {
  // The first staggered row seen from the lot. The remaining palms are
  // across the shared boundary, east of x=402.
  for (const [x, z, h] of [
    [401.6, 446.4, 5.5],
    [401.3, 451.3, 5.15],
    [400.9, 456.1, 5.8],
    [400.7, 462.1, 4.9],
  ]) {
    plant(0, x, z, h)
    plant(0, x - 0.58, z + 0.81, h - 0.67)
  }
  // Two north beds frame the route from the courts. Leave the inner
  // edge of the terrace clear all the way to the adjoining doors.
  for (const [x, z, w, count] of [
    [382.85, 439.14, 7.1, 8],
    [389.97, 438.9, 1.79, 2],
  ]) {
    horizontal(root, 0x6c5e43, x, 0.052, z, w, 1.38)
    for (let i = 0; i < count; i++) {
      const u = x + (i - (count - 1) / 2) * 0.89
      plant(2, u, z + 0.18, 1.03 + 0.12 * Math.cos(i * 3))
      plant(2, u + 0.11, z - 0.38, 0.69 + 0.12 * Math.sin(i * 2))
    }
  }
  horizontal(root, 0x6f6249, 393.8, 0.052, 451.25, 2.2, 5.2)
  for (const [x, z, h] of [
    [393.8, 449.4, 1.39],
    [394.22, 450.2, 1.67],
    [393.8, 451.2, 1.9],
    [393.79, 452.64, 1.32],
    [393.97, 453.42, 0.91],
  ])
    plant(2, x, z, h)
}

export function tennisCenter(root, plant, wings, mainFaces) {
  clubhouse(root)
  terraces(root)
  approaches(root)
  gardens(root, plant)
}
