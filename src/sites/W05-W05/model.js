import { BufferGeometry, Color, Float32BufferAttribute, MeshLambertMaterial } from 'three'
import { mesh } from '../../art.js'
import { center, end, jamb, recess, side, yaw } from './plan.js'

const wall = 0xe5e3dc,
  roof = 0x6f7371,
  pane = 0x6a8792,
  paving = 0xe5dfca,
  edge = 0xb5b7b4,
  shadow = 0x555959
const length = 4,
  run = 2.6,
  ridge = 3.86,
  eave = 2.92,
  fold = 0.11
const peak = ridge - fold,
  top = peak - ((ridge - eave) * side) / run

// Break the long walls at the lower edge of the eave shadow.
function gables(face) {
  function plain(x, z, u, v) {
    const band = top - 0.24
    face(wall, [x, -0.06, z], [u, -0.06, v], [u, band, v], [x, band, z])
    face(wall, [x, band, z], [u, band, v], [u, top, v], [x, top, z])
  }
  plain(-end, -side, -end, side)
  for (const s of [-1, 1]) {
    const x = s * end,
      z = s * side
    plain(-x, z, x, z)
    face(wall, [x, top, z], [x, top, -z], [x, peak, 0])
    face(
      0xb4b1a6,
      [-x, -0.06, z + s * 0.01],
      [x, -0.06, z + s * 0.01],
      [x, 0.19, z + s * 0.01],
      [-x, 0.19, z + s * 0.01],
    )

    // Each pitch overhangs both gables. The return closes the underside.
    const l = -s * length,
      r = s * length,
      v = s * run
    face(roof, [l, ridge, 0], [l, eave, v], [r, eave, v], [r, ridge, 0])
    face(shadow, [l, peak, 0], [r, peak, 0], [r, eave - fold, v], [l, eave - fold, v])
    face(edge, [l, eave - fold, v], [r, eave - fold, v], [r, eave, v], [l, eave, v])
    face(edge, [r, eave - fold, v], [r, peak, 0], [r, ridge, 0], [r, eave, v])
    face(edge, [l, peak, 0], [l, eave - fold, v], [l, eave, v], [l, ridge, 0])
  }
}

// Looking west from Lot 31, the centre bay goes all the way to grade.
// The two smaller bays have deep returns and a sloped lower lip.
function east(face) {
  function front(color, x, a, b, low, high) {
    face(color, [x, low, b], [x, low, a], [x, high, a], [x, high, b])
  }
  function ledge(color, a, b, from, to, y, outer = y) {
    face(color, [from, y, a], [from, y, b], [to, outer, b], [to, outer, a])
  }
  const back = end - recess,
    head = 2.2,
    sill = 1.02
  function opening(a, b, low) {
    face(0xaaa99e, [back, low, a], [end, low, a], [end, head, a], [back, head, a])
    face(0xaaa99e, [end, low, b], [back, low, b], [back, head, b], [end, head, b])
    face(shadow, [back, head, a], [end, head, a], [end, head, b], [back, head, b])
    front(0x484e51, back, a, b, low, head)
  }

  front(wall, end, -side, side, head, top)
  for (const s of [-1, 1]) {
    const a = s * 1.36 - 0.5,
      b = a + 1
    const lo = s < 0 ? -side : jamb,
      hi = s < 0 ? -jamb : side
    front(wall, end, lo, hi, -0.06, sill)
    front(wall, end, lo, a, sill, head)
    front(wall, end, b, hi, sill, head)
    opening(a, b, sill)
    front(pane, back + 0.01, a + 0.06, b - 0.06, sill + 0.06, head - 0.06)
    front(0xa1acaa, back + 0.024, a + 0.04, b - 0.04, 1.58, 1.62)
    ledge(0xddd9c9, a, b, back, end + 0.05, sill + 0.045, sill)
    front(0xa8a99e, end + 0.05, a, b, sill - 0.06, sill)
  }

  opening(-jamb, jamb, 0.04)
  front(0xa7b2b6, back + 0.01, -jamb + 0.055, jamb - 0.055, 0.085, head - 0.06)
  front(0x828b8b, back + 0.02, -0.59, 0.59, 0.09, 0.25)
  front(0x394040, back + 0.04, 0.43, 0.49, 0.94, 1.16)
  ledge(0xb9b8a9, -jamb, jamb, back, end + 0.14, 0.083, 0.066)
  front(shadow, end + 0.14, -jamb, jamb, 0.041, 0.066)

  // A short, offset landing stops in the grass before the last bay.
  const lip = end + 2.12,
    north = -1.72,
    south = 2.32
  ledge(paving, north, south, back, lip, 0.045)
  ledge(0x918e83, north, south, end + 1.04, end + 1.06, 0.05)
  front(0x99988c, lip, north, south, -0.06, 0.045)
  for (const z of [north, south]) {
    const x = z === south ? end : lip,
      u = z === south ? lip : end
    face(0xa09c90, [x, -0.06, z], [u, -0.06, z], [u, 0.045, z], [x, 0.045, z])
  }
}

// Soften the reflected light under the rakes and at the foot of the
// walls. Vertex shading keeps the whole exterior in one untextured draw.
function light(color, x, y) {
  if (color === wall) {
    if (y >= top) return 0.66
    return y < 0 ? 0.78 : 1
  }
  if (color === pane) return y > 1.6 ? 0.92 : 0.38
  if (color === roof) return y === ridge ? 1 : 0.83
  if (color === paving) return x < end ? 0.71 : 1
  return 1
}

export function westFive(root, plant) {
  const positions = [],
    colors = [],
    indices = []
  const tint = new Color()
  function face(color, a, b, c, d) {
    const i = positions.length / 3
    tint.setHex(color)
    for (const p of d ? [a, b, c, d] : [a, b, c]) {
      positions.push(...p)
      const k = light(color, p[0], p[1])
      colors.push(tint.r * k, tint.g * k, tint.b * k)
    }
    indices.push(i, i + 1, i + 2)
    if (d) indices.push(i, i + 2, i + 3)
  }
  gables(face)
  east(face)
  const geometry = new BufferGeometry()
  geometry.setIndex(indices)
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  const shell = mesh(root, geometry, new MeshLambertMaterial({ vertexColors: true }), center[0], 0, center[1])
  shell.rotation.y = yaw
  shell.castShadow = shell.receiveShadow = true

  // The nearby oak and palm at the end of the parking row belong to Lot 31.
  plant(1, 354.45, 693.1, 7.65)
  return shell
}
