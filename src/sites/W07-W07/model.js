import { ExtrudeGeometry, Shape, Vector2 } from 'three'
import { box, group, label, labelPanel, mesh } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { bays, east, entry, half, length, north, outline, west, yaw } from './plan.js'

const wall = 0xd0d1d9,
  gable = 0xcecbcd,
  sheet = 0xd6d8d5,
  metal = 0xb9b6b0,
  shadow = 0x4b4846,
  concrete = 0xbeb8af,
  base = 4.14

function roof(g) {
  const run = half + 0.15,
    rise = 4.11,
    pitch = Math.atan2(rise, run),
    slope = Math.hypot(run, rise),
    depth = length + 0.56
  const profile = new Shape([new Vector2(-half, base), new Vector2(0, base + rise), new Vector2(half, base)])
  mesh(g, new ExtrudeGeometry(profile, { depth: length, bevelEnabled: false }), gable, 0, 0, 0)
  for (const sign of [-1, 1]) {
    const wing = group(g, (sign * run) / 2, base + rise / 2 + 0.025, length / 2)
    wing.rotation.z = -sign * pitch
    box(wing, sheet, 0, 0, 0, slope + 0.04, 0.14, depth)
    // Thin, sun-facing folds share the campus panel batch.
    for (let i = -12; i <= 12; i++)
      mesh(wing, labelPanel, 0xb5bbbb, 0, 0.077, i * 1.2, slope, 0.034).rotation.x = -Math.PI / 2
    for (const v of [-depth / 2, depth / 2]) box(wing, metal, 0, -0.025, v, slope + 0.1, 0.21, 0.085)
    box(g, metal, sign * run, base - 0.025, length / 2, 0.14, 0.22, depth)
  }
  // Both raised lengths lie on the middle and southern parts of the ridge.
  box(g, 0xf1f0e6, 0, 8.33, length / 2, 0.34, 0.14, depth + 0.07)
  for (const v of [14.7, 27.4]) {
    box(g, 0x767c7c, 0, 8.45, v, 0.51, 0.62, 3.12)
    box(g, 0xe3e3dc, 0, 8.79, v, 0.72, 0.14, 3.26)
  }
}

// These faces point outwards. The closing plane and the jambs use the
// same recess as the ground collision, also at the two narrow side doors.
function opening(g, { width, inset }, tall = false) {
  const h = tall ? 3.18 : 2.18
  box(g, wall, 0, (base + h) / 2, -inset / 2, width, base - h, inset)
  mesh(g, labelPanel, shadow, 0, h / 2, 0.008 - inset, width, h)
  mesh(g, labelPanel, tall ? 0x656575 : 0xc2c5c4, 0, h / 2, 0.017 - inset, width - 0.12, h - 0.12)
  if (tall) {
    for (let y = 0.4; y < 2.9; y += 0.4)
      mesh(g, labelPanel, 0x525262, 0, y, 0.026 - inset, width - 0.12, 0.026)
    mesh(g, labelPanel, 0x403f4a, 0, 3.01, 0.027 - inset, width, 0.2)
    for (const s of [-1, 1]) mesh(g, labelPanel, 0x767071, s * (width / 2 + 0.04), h / 2, 0.012, 0.08, h)
  } else {
    mesh(g, labelPanel, 0x969693, 0, 0.16, 0.025 - inset, width - 0.13, 0.2)
    box(g, shadow, width / 2 - 0.17, 1.04, 0.06 - inset, 0.045, 0.23, 0.08)
    box(g, metal, 0, h + 0.04, 0.044, width + 0.15, 0.08, 0.16)
  }
}

function siding(g, span, openingCenter) {
  mesh(g, labelPanel, 0xb1ada8, 0, 4, 0.01, span, 0.15)
  for (let x = 1; x < span; x += 2) {
    if (openingCenter && Math.abs(x - openingCenter) < 0.57) continue
    mesh(g, labelPanel, 0xbfbdbb, x - span / 2, 2.06, 0.009, 0.028, 3.75)
  }
}

function gableSeams(end) {
  for (let i = -7; i <= 7; i++) {
    const h = 3.87 - Math.abs(i) * 0.5
    mesh(end, labelPanel, 0xb8b2ae, i * 1.52, base + h / 2, 0.012, 0.031, h)
  }
}

function frontage(g) {
  // The shadow band spans both openings. Only the two short returns
  // come forward of the bay wall, leaving the central apron open.
  box(g, 0x968477, 0, 4.13, 0.12, 20.08, 0.25, 0.29)
  box(g, 0xc0b6a8, 0, 4.26, 0.16, 20.25, 0.075, 0.4)
  for (const sign of [-1, 1]) {
    box(g, 0xb9b6b3, sign * 9.95, 2.05, 0.105, 0.19, 4.1, 0.22)
    box(g, 0xc5c4bf, 11.13 * sign, 2.86, 0.22, 2.19, 0.12, 0.52)
    mesh(g, labelPanel, 0xaaa9a7, 11.13 * sign, 2.67, 0.013, 2.12, 0.29)
  }
  box(g, 0x928e86, 0, 5.62, 0.07, 0.16, 0.7, 0.18)
  box(g, 0xebe6ce, 0, 5.94, 0.19, 0.29, 0.19, 0.31)
  mesh(g, labelPanel, 0x415971, 0.91, 1.84, 0.016, 0.72, 0.45)
  label(g, 'W07', -entry.center, 1.66, 0.03 - entry.inset, 0.59, 0.24, 0, '#284663')
}

function landings(g) {
  // Lapped onto the north yard pavement. The yellow lip stops short
  // of both vehicle bays and is low enough to cross on foot.
  box(g, concrete, 0.45, 0, -1.46, 23.75, 0.116, 3.44)
  box(g, concrete, 3.7, 0, -3.84, 17.25, 0.116, 1.32)
  box(g, 0xb69a63, -9.25, 0.059, -0.37, 4.28, 0.07, 0.75)
  box(g, 0xe5b350, -9.25, 0.065, -0.77, 4.28, 0.086, 0.085)
  for (const u of [-7, 0, 7])
    mesh(g, labelPanel, 0x938e87, u, 0.061, -1.59, 0.028, 3.18).rotation.x = -Math.PI / 2
  for (const [s, door] of [
    [-1, west],
    [1, east],
  ])
    box(g, concrete, s * (half + 0.54), 0, door.center, 1.42, 0.096, 1.52)
}

export function westSeven(root, plant, rings, mainFaces) {
  const g = face(root, north[0], north[1], yaw)
  mass(g, outline, 0, base, wall)
  roof(g)
  const front = face(g, 0, 0, Math.PI)
  const rear = face(g, 0, length)
  gableSeams(front)
  gableSeams(rear)
  siding(rear, 2 * half)
  siding(face(g, -half, length / 2, -Math.PI / 2), length, west.center)
  siding(face(g, half, length / 2, Math.PI / 2), length, length - east.center)
  frontage(front)
  landings(g)
  for (const bay of bays) opening(face(front, -bay.center, 0), bay, true)
  opening(face(front, -entry.center, 0), entry)
  opening(face(g, -half, west.center, -Math.PI / 2), west)
  opening(face(g, half, east.center, Math.PI / 2), east)
  // Low cluster at the north end of the grass strip. SAAC supplies
  // the taller line to the east. Leave the side door approach clear.
  plant(0, 316.88, 591.6, 5.4)
  plant(0, 317.04, 594.4, 4.6)
}
