import { box, cyl, group, white } from './art.js'

const blue = 0x387eab

// Positive local Z points to the aisle, regardless of the direction of
// the parked vehicle. All markings stay in the campus instance batch.
export function reservedBay(parent, bay, angle, hatch = 0, wheelStop = true) {
  const root = group(parent, bay.x, 0, bay.z)
  root.rotation.y = angle
  const accessible = bay.use === 'accessible'
  const color = accessible ? blue : white
  const half = bay.width / 2
  for (const side of [-1, 1]) {
    box(root, color, side * half, 0.071, 0, 0.108, 0.012, 5.6)
    if (accessible) box(root, white, side * (half + 0.12), 0.071, 0, 0.108, 0.012, 5.6)
  }
  if (wheelStop) box(root, color, 0, 0.115, -2.19, 1.8, 0.16, 0.17)
  if (!accessible) return
  function line(x, z, u, v) {
    box(root, white, (x + u) / 2, 0.071, (z + v) / 2, 0.108, 0.012, Math.hypot(u - x, v - z)).rotation.y =
      Math.atan2(u - x, v - z)
  }
  cyl(root, white, -0.1, 0.07, 1.55, 0.122, 0.015)
  stencil(line, half, hatch)
}

// A flat stripe only needs two triangles. Bake the curbside markings into
// the existing road tiles, with no extra scene objects or shadow pass.
export function paintedBay(stripe, { x, z, width, angle }, hatch) {
  const c = Math.cos(angle),
    s = Math.sin(angle)
  const edge = stripe(blue, 0.077),
    paint = stripe(white, 0.078)
  const half = width / 2
  function line(a, b, u, v, ink = paint, w = 0.108) {
    const dx = (u - a) * c + (v - b) * s,
      dz = (v - b) * c - (u - a) * s
    const length = Math.hypot(dx, dz)
    const X = x + a * c + b * s,
      Z = z + b * c - a * s
    ink.add([X, Z, dz / length, -dx / length], [X + dx, Z + dz, dz / length, -dx / length], 0, w)
  }
  for (const side of [-1, 1]) {
    const a = side * half,
      b = side * (half + 0.12)
    line(a, -2.8, a, 2.8, edge)
    line(b, -2.8, b, 2.8)
  }
  for (let j = 0; j < 4; j++) {
    const a = (j * Math.PI) / 4
    line(
      -0.1 - 0.117 * Math.cos(a),
      1.55 - 0.117 * Math.sin(a),
      -0.1 + 0.117 * Math.cos(a),
      1.55 + 0.117 * Math.sin(a),
      paint,
      0.091,
    )
  }
  stencil(line, half, hatch)
}

function stencil(line, half, hatch) {
  if (hatch) {
    const x = hatch * (half + 0.12)
    for (const z of [-2.77, 2.77]) line(x, z, x + hatch * 1.41, z)
    for (let j = 0; j < 5; j++) line(x, -2.67 + j * 1.08, x + hatch * 1.41, -1.68 + j * 1.08)
  }
  // Wheelchair pavement stencil.
  function mark(x, z, u, v) {
    line(x, z + 2.09, u, v + 2.09)
  }
  mark(-0.1, -0.41, -0.03, 0.08)
  mark(-0.03, 0.08, 0.27, 0.08)
  mark(0.27, 0.08, 0.48, 0.42)
  mark(0.48, 0.42, 0.63, 0.35)
  for (let i = 0; i < 8; i++) {
    const a = -2.03 - i * 0.48,
      b = a - 0.48
    mark(
      -0.16 + 0.32 * Math.cos(a),
      0.23 + 0.32 * Math.sin(a),
      -0.16 + 0.32 * Math.cos(b),
      0.23 + 0.32 * Math.sin(b),
    )
  }
}
