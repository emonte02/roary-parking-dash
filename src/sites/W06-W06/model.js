import { ExtrudeGeometry, Shape, Vector2 } from 'three'
import { box, group, labelPanel, mesh } from '../../art.js'
import { face } from '../../core-art.js'
import { at, east, entry, half, inset, length, north, west, yaw } from './plan.js'

const siding = 0xf1eeeb,
  sheet = 0xcbd3d5,
  edge = 0xc1c4c2,
  wallTop = 3.59,
  run = 4.86,
  rise = 1.08

// The two roof planes meet below a folded ridge cap. Close the space
// underneath with a triangular prism instead of a full-height parapet.
function gable(root, radius, base, rise, start, depth, color) {
  const profile = new Shape([
    new Vector2(-radius, base),
    new Vector2(0, base + rise),
    new Vector2(radius, base),
  ])
  mesh(root, new ExtrudeGeometry(profile, { depth, bevelEnabled: false }), color, 0, 0, start)
}

function roof(g) {
  const angle = Math.atan2(rise, run),
    slope = Math.hypot(run, rise),
    depth = length + 0.62
  gable(g, half, wallTop, rise, 0, length, 0xd0d5d6)
  for (const s of [-1, 1]) {
    box(g, sheet, (s * run) / 2, 4.14, length / 2, slope + 0.03, 0.11, depth).rotation.z = -s * angle
    box(g, edge, s * run, 3.55, length / 2, 0.12, 0.19, depth)
    for (const v of [-0.31, length + 0.31])
      box(g, edge, (s * run) / 2, 4.12, v, slope + 0.07, 0.17, 0.08).rotation.z = -s * angle
  }
  box(g, 0xd9dedd, 0, 4.715, length / 2, 0.27, 0.09, depth + 0.1)
}

// FIU's north view shows the powder-blue roof, much darker folded
// returns and slender posts. The two covers facing Lot 31 differ in span.
function canopy(g, { span, depth, open }) {
  const rise = open ? 0.42 : 0.48,
    run = span / 2,
    eave = open ? 2.85 : 2.46,
    slope = Math.hypot(run, rise) + 0.04,
    mid = eave + rise / 2
  if (!open) {
    gable(g, run, eave - 0.12, rise + 0.11, depth - 0.065, 0.08, 0x485072)
    box(g, 0x324565, 0, eave - 0.116, depth, span + 0.04, 0.09, 0.07)
  }
  for (const side of [-1, 1]) {
    const x = side * run
    const angle = -side * Math.atan2(rise, run)
    box(g, 0xacc8d6, x / 2, mid, depth / 2, slope, 0.075, depth).rotation.z = angle
    // The lot photo coverage ends above the valance. Leave the underside
    // open here so the high walking camera clears the last step.
    if (open) box(g, 0x324565, x / 2, mid - 0.046, depth, slope, 0.14, 0.07).rotation.z = angle
    box(g, 0x5b86b8, x, eave - 0.068, depth / 2, 0.076, 0.2, depth + 0.06)
    box(g, 0xc0c6c5, x - side * 0.12, eave / 2, depth - 0.15, 0.067, eave, 0.067)
  }
}

// Face coordinates increase to the viewer's right. The leaves sit
// behind a real return in the skin, flush with the recessed ground ring.
function door(wall, u, width, cover) {
  const g = face(wall, u, 0)
  const paired = width > 1.5
  box(g, siding, 0, (wallTop + 2.23) / 2, -inset / 2, width, wallTop - 2.23, inset)
  mesh(g, labelPanel, 0x585a59, 0, 1.115, 0.006 - inset, width, 2.23)
  const w = (width - 0.1) / (paired ? 2 : 1)
  for (const side of paired ? [-1, 1] : [1]) {
    const x = paired ? (side * w) / 2 : 0
    mesh(g, labelPanel, paired ? 0xd7d4cc : 0xb7bcb9, x, 1.11, 0.016 - inset, w - 0.019, 2.14)
    mesh(g, labelPanel, 0xabaead, x, 0.131, 0.026 - inset, w - 0.028, 0.17)
    box(g, 0x65584a, x - side * (w / 2 - 0.105), 1.05, 0.063 - inset, 0.032, 0.265, 0.092)
  }
  box(g, 0xabaea9, 0, 2.245, 0.032, width + 0.13, 0.047, 0.16)
  mesh(g, labelPanel, 0x844739, width / 2 + 0.14, 1.27, 0.015, 0.105, 0.155)
  // The first lot path lands slightly north of the door centre.
  const { span, depth, offset = 0 } = cover ?? { span: 1.48, depth: 0.96 }
  box(g, 0xcec9bb, offset, 0, depth / 2 - inset, span, 0.09, depth + 2 * inset)
  if (cover) canopy(face(g, offset, 0), cover)
}

function wall(wall, from, to, openings) {
  function sidingRun(a, b) {
    const u = (a + b) / 2,
      w = b - a
    box(wall, siding, u, wallTop / 2, -inset / 2, w, wallTop, inset)
    mesh(wall, labelPanel, 0xafafa6, u, 0.127, 0.009, w, 0.254)
    mesh(wall, labelPanel, 0xc0bfb8, u, 3.42, 0.009, w, 0.095)
    for (let x = a + 1.22; x < b - 0.28; x += 1.22)
      mesh(wall, labelPanel, 0xd2d3cf, x, 1.82, 0.01, 0.028, 3.12)
  }
  let a = from
  for (const [u, width, cover] of openings) {
    sidingRun(a, u - width / 2)
    door(wall, u, width, cover)
    a = u + width / 2
  }
  sidingRun(a, to)
}

function details(g) {
  for (const s of [-1, 1]) {
    // Narrow seams run down each roof pitch. Flat strips share the
    // campus panel batch, including the strips on the vertical siding.
    const side = group(g, 0, 4.14, length / 2)
    side.rotation.z = -s * Math.atan2(rise, run)
    for (let v = -33.7; v < 34; v += 0.76)
      mesh(side, labelPanel, 0xafbcbf, s * 2.48, 0.062, v, 4.78, 0.039).rotation.x = -Math.PI / 2
    for (const z of [0.04, length - 0.04]) box(g, edge, s * half, 1.78, z, 0.096, 3.56, 0.11)
  }
  // The three vent shadows lie along the west pitch, not the ridge.
  for (const v of [28.65, 41.36, 48.16]) {
    box(g, 0x969e9d, -3.98, 4.11, v, 0.32, 0.68, 0.32)
    box(g, 0x4a5252, -3.98, 4.47, v, 0.45, 0.14, 0.46)
    box(g, 0xcad0cc, -3.98, 4.56, v, 0.56, 0.079, 0.58)
  }
}

function beds(g, plant) {
  // A clipped hedge rounds the parking side of the north entrance.
  // The verge palms and the Lot 31 marker are already shared scenery.
  for (const [start, end] of [
    [0.4, 9.45],
    [22.12, 23.44],
    [27.98, 31.52],
    [46.28, 48.5],
    [53.07, 57.47],
    [64.1, 67.3],
  ]) {
    box(g, 0x7d6245, half + 0.61, 0.009, (start + end) / 2, 1.18, 0.059, end - start + 0.54)
    for (let v = start, i = 0; v < end; v += 0.78, i++)
      plant(i % 5 === 2 ? 3 : 2, ...at(half + 0.62, v), 0.83 + 0.11 * Math.sin(v * 4))
  }
  plant(1, ...at(half + 1.04, 4.85), 3.62)
  plant(0, ...at(0.66, -0.95), 4.2)
}

function northApron(g) {
  // The short return in the north photo ends before the SAAC service lane.
  box(g, 0xd0ccbf, entry[0], -0.01, -3.53, 2.1, 0.088, 1.36)
  const unit = face(g, -1.15, -0.87, Math.PI)
  box(unit, 0xb6b7af, 0, 0.06, 0, 1.88, 0.14, 1.46)
  box(unit, 0x848c8a, 0, 0.64, 0, 1.45, 1.04, 1.13)
  box(unit, 0xb4b6ae, 0, 1.18, 0, 1.54, 0.09, 1.2)
  for (let i = 0; i < 6; i++) mesh(unit, labelPanel, 0x4a5052, 0, 0.29 + i * 0.14, 0.572, 1.24, 0.088)
}

export function westSix(root, plant, rings, mainFaces) {
  const g = face(root, north[0], north[1], yaw)
  box(g, siding, 0, wallTop / 2, (length + inset) / 2, 2 * (half - inset), wallTop, length - inset)
  wall(face(g, 0, 0, Math.PI), -half, half, [[-entry[0], entry[1], { span: 3, depth: 2.87 }]])
  wall(face(g, -half, 0, -Math.PI / 2), inset, length, west)
  wall(face(g, half, 0, Math.PI / 2), -length, -inset, [
    [-east[1][0], east[1][1], { span: 3.34, depth: 2.54, offset: 0.14, open: true }],
    [-east[0][0], east[0][1], { span: 3.68, depth: 2.56, offset: 0.38, open: true }],
  ])
  roof(g)
  details(g)
  northApron(g)
  beds(g, plant)
}
