import { box, mesh, labelPanel } from '../../art.js'
import { glazing } from '../../materials.js'
import { face, windowGrid } from '../../core-art.js'
import { along, half, pearl, silver } from '../../health-art.js'
import { wing } from './plan.js'

const concrete = 0xe3e6e7
const wallBand = 0xd7dbda
const edge = 0x999e9e
const metal = 0xc7cece
const sea = glazing.clone()
sea.color.setHex(0x63918b)
sea.reflectivity = 0.092

// Local +Z faces the public side. Use the shared unit plane for the
// hairline joints, shades and dividers. Only the deep reveals need solids.
function panel(g, color, x, y, z, w, h) {
  return mesh(g, labelPanel, color, x, y, z, w, h)
}

// Slim curtain wall at the bridge. Its frame must stay inside the
// landing trim even where the span meets the wall at an angle.
export function landingGlass(g, x, width, panes) {
  panel(g, sea, x, 11.31, 0.018, width, 13.14)
  for (let i = 0; i <= panes; i++) panel(g, metal, x + width * (i / panes - 0.5), 11.31, 0.039, 0.083, 13.18)
  for (let i = 0; i <= 9; i++) panel(g, silver, x, 4.74 + i * 1.46, 0.042, width, i % 3 ? 0.073 : 0.16)
}

function light(g, x, y, width, height, panes, row) {
  panel(g, sea, x, y, 0.053, width, height)
  const pitch = width / panes
  for (let i = 0; i < panes; i++) {
    const u = x - width / 2 + i * pitch
    if (i) panel(g, metal, u, y, 0.073, 0.057, height)
    const drop = (Math.round((x + 48) * 4) + 3 * row + 7 * i) % 11
    if (drop < 4) {
      const h = height * (0.18 + drop * 0.2)
      panel(g, drop % 2 ? 0x83a59c : 0x597974, u + pitch / 2, y + (height - h) / 2, 0.061, pitch - 0.04, h)
    }
  }
  panel(g, 0x354f52, x, y + height / 2 - 0.063, 0.074, width, 0.13)
  // The sill slopes down from the glass and ends just past the reveal.
  panel(g, silver, x, y - height / 2, 0.137, width, 0.18).rotation.x = -1.24
}

// Build the outer precast skin around real openings. Each jamb runs
// between horizontal bands instead of a glass strip on top of a wall.
function bays(g, width, openings, grade = false) {
  let bottom = grade ? 0 : 4.42
  function band(y, top) {
    box(g, concrete, 0, (y + top) / 2, 0.09, width, top - y, 0.2)
  }
  for (let row = grade ? 0 : 1; row <= 3; row++) {
    const sill = row ? 5.87 + (row - 1) * 4.32 : 0.52
    const h = row ? 1.98 : 3.05
    const y = sill + h * 0.5
    band(bottom, sill)
    let left = -width / 2
    for (const [x, w, panes] of openings) {
      const right = x - w / 2
      box(g, concrete, (left + right) / 2, y, 0.09, right - left, h, 0.2)
      light(g, x, y, w, h, panes, row)
      left = x + w / 2
    }
    box(g, concrete, (left + width / 2) / 2, y, 0.09, width / 2 - left, h, 0.2)
    bottom = sill + h
    for (const line of [sill, bottom, bottom + 1.12]) panel(g, edge, 0, line, 0.199, width, 0.032)
  }
  band(bottom, 18.1)
}

function laboratories(root) {
  // Seven four-light bays, with two narrow isolated lights on the
  // west end. A joint marks the break before the longer run.
  for (const s of [1, -1]) {
    const long = face(root, 1414.94, s > 0 ? 448.32 : 420.92, s > 0 ? 0 : Math.PI)
    const baysAt = Array.from({ length: 7 }, (_, i) => [6.46 * (i - 3), 4.24, 4])
    bays(long, 45.96, baysAt)
    for (let i = -3; i < 3; i++) panel(long, edge, (i + 0.5) * 6.46, 11.26, 0.199, 0.035, 13.68)
    const end = face(root, 1387.15, s > 0 ? 448.32 : 420.92, s > 0 ? 0 : Math.PI)
    bays(end, 9.58, [
      [-2.39, 1.17, 1],
      [2.39, 1.17, 1],
    ])
    panel(end, edge, s, 11.26, 0.2, 0.055, 13.68)
  }
  const west = face(root, 1382.34, 434.62, -half)
  windowGrid(west, 0.25, 10.9, 0.02, 4.05, 12.56, 3, 10, silver, 0.072)
  for (const s of [-1, 1]) {
    const end = face(root, 1382.34, 434.87 + 7.93 * s, -half)
    bays(end, 11.26, [
      [-3.55, 1.74, 2],
      [0, 3.94, 3],
      [3.55, 1.74, 2],
    ])
  }
  for (const x of [1390, 1395.6, 1402.1])
    light(face(root, x, 448.22), 0, 2.12, x === 1390 ? 1.29 : 2.44, 3.21, 2, 0)
  for (let i = 0; i < 7; i++) {
    const x = 1395.5 + i * 6.46
    if (i) windowGrid(face(root, x, 424.24, Math.PI), 0, 2.16, -0.038, 4.24, 2.75, 4, 1, silver, 0.07)
    box(root, silver, x, 4.31, 423.04, 0.55, 0.1, 0.55)
    box(root, pearl, x, 4.24, 423.04, 0.38, 0.05, 0.38)
  }
}

function street(root) {
  const north = along(root, wing[1], wing[2])
  const south = along(root, wing[2], wing[3])
  // Looking from the roadway, +X runs north. Keep the spacing
  // across the bend close to the pitch of the other eight intervals.
  bays(
    north,
    12.3,
    [-5.12, -2.23, 1.04, 4.32].map((x) => [x, 1.68, 2]),
    true,
  )
  bays(
    south,
    21.62,
    [-8.96, -5.64, -2.3, 1.02, 4.41, 7.99].map((x) => [x, 1.68, 2]),
    true,
  )
  for (const [g, width] of [
    [north, 12.3],
    [south, 21.62],
  ]) {
    box(g, pearl, 0, 18.38, 0, width, 0.56, 0.42)
    panel(g, edge, 0, 4.42, 0.2, width, 0.046)
    for (const x of g === north ? [-3.69, 2.72] : [-7.24, -0.6, 6.19])
      panel(g, edge, x, 9.08, 0.2, 0.031, 18.04)
  }

  const front = face(root, 1443.54, 443.28)
  const back = face(root, 1442.26, 424.42, Math.PI)
  windowGrid(front, 0, 11.28, 0.04, 10.98, 13.46, 8, 9, silver, 0.11)
  windowGrid(back, 0, 11.28, 0.04, 8.54, 13.46, 6, 9, silver, 0.11)
  for (const y of [4.6, 8.98, 13.3, 17.8]) {
    box(front, wallBand, 0, y, 0.17, 11.1, 0.39, 0.38)
    box(back, wallBand, 0, y, 0.17, 8.61, 0.39, 0.38)
  }
  const slot = face(root, 1446.92, 434.04, half)
  for (const x of [-6, -2, 2, 6]) light(slot, x, 2.14, 3.7, 3.75, 3, 0)
  const wingDoor = along(root, wing[7], wing[0])
  for (const x of [-4.04, 0.48, 2.56, 4.64]) light(wingDoor, x, 2.14, 1.84, 3.75, 2, 0)
  windowGrid(along(root, wing[3], wing[4]), -0.93, 9.16, 0.04, 3.87, 17.8, 3, 14, silver, 0.098)
  const stair = along(root, wing[4], wing[5])
  box(stair, 0x667075, 0, 9.18, 0.05, 5.96, 17.24, 0.18)
  for (const x of [-3.14, 3.14]) box(stair, concrete, x, 9.35, 0.51, 0.29, 18.7, 1.6)
  // Short projecting landings within the concrete cheeks. No stair
  // geometry descends into the through path under the overhang.
  for (let i = 0; i < 4; i++) {
    const y = 2.07 + i * 4.3
    box(stair, 0xb59459, 0.7, y, 0.86, 2.54, 0.19, 1.55)
    for (const x of [-0.5, 0.7, 1.9]) box(stair, metal, x, y + 0.54, 1.57, 0.053, 1.02, 0.053)
    for (const h of [0.53, 1.02]) {
      box(stair, metal, 0.7, y + h, 1.57, 2.46, 0.062, 0.058)
      for (const x of [-0.5, 1.9]) box(stair, metal, x, y + h, 0.83, 0.054, 0.062, 1.46)
    }
  }
}

export function facades(root) {
  laboratories(root)
  street(root)
}
