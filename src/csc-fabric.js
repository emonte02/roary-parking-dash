import * as T from 'three'
import { box, group, mesh } from './art.js'
import { glazing } from './materials.js'

const stucco = 0xffedce,
  ivory = 0xfff8ec,
  shadow = 0x655e55,
  base = 0xe8c5ae
const sill = 0x9eaba7,
  coping = 0x50716d,
  frame = 0x354744,
  joint = 0x918e80
const archShape = new T.Shape()
archShape.moveTo(-0.5, 0)
archShape.quadraticCurveTo(0, 1.95, 0.5, 0)
archShape.lineTo(0.5, 1.7)
archShape.lineTo(-0.5, 1.7)
archShape.closePath()
const arch = new T.ExtrudeGeometry(archShape, { depth: 1, bevelEnabled: false, curveSegments: 16 })

function mass(p, ring, color, bottom, top) {
  const shape = new T.Shape(ring.map(([x, z]) => new T.Vector2(x, -z)))
  const geo = new T.ExtrudeGeometry(shape, { depth: top - bottom, bevelEnabled: false })
  mesh(p, geo.rotateX(-Math.PI / 2), color, 0, bottom, 0)
}

// A segment's local x runs along the wall. Its local z points out.
function wall(p, [x, z], [u, v]) {
  const bay = group(p, (x + u) / 2, 0, (z + v) / 2)
  bay.rotation.y = Math.atan2(z - v, u - x)
  return { bay, w: Math.hypot(u - x, v - z) }
}
function run(p, points, fn) {
  for (let i = 1; i < points.length; i++) {
    const { bay, w } = wall(p, points[i - 1], points[i])
    fn(bay, w, i - 1)
  }
}
function band(p, w, y, h, color, depth = 0.1) {
  box(p, color, 0, y, depth * 0.26, w + 0.04, h, depth)
}
function inset(p, x, y, w = 1.22, h = 1.72, ledge = true) {
  box(p, frame, x, y, 0.041, w + 0.15, h + 0.14, 0.105)
  box(p, glazing, x, y, 0.106, w, h, 0.045)
  box(p, shadow, x, y + h / 2 + 0.026, 0.113, w + 0.14, 0.068, 0.19)
  if (ledge) box(p, sill, x, y - h / 2 - 0.115, 0.114, w + 0.44, 0.33, 0.31)
}
function medallion(p, x, y, size = 0.46) {
  box(p, 0x89755e, x, y, 0.078, size, size, 0.1)
  for (const a of [-1, 1])
    for (const b of [-1, 1])
      box(p, 0xc5b292, x + a * size * 0.216, y + b * size * 0.216, 0.139, size * 0.31, size * 0.31, 0.052)
}
function crown(p, w, h, n) {
  band(p, w, h, 0.28, coping, 0.24)
  band(p, w, h - 0.84, 0.038, joint)
  for (let i = 0; i < n; i++) medallion(p, ((i + 0.5) / n - 0.5) * w, h - 0.59, 0.39)
}
function archway(p, points, top = 4.05) {
  run(p, points, (b, w, i) => {
    const span = w - 0.53
    mesh(b, arch, ivory, 0, 2.65, -0.27, span, 0.81, 0.54)
    for (const side of [-1, 1]) {
      const x = side * (w / 2 - 0.135)
      box(b, ivory, x, top / 2, 0, 0.295, top, 0.55)
      box(b, 0xf2e9d8, x, 0.19, 0, 0.37, 0.38, 0.66)
    }
    band(b, w, top - 0.047, 0.12, 0xe2ddcb, 0.67)
    for (const side of [-1, 1])
      box(b, 0xc3bbae, side * w * 0.25, 3.71, 0.276, 0.019, 0.66, 0.013).rotation.z = -side * 0.37
    if (i === 0 || i === points.length - 2)
      box(b, ivory, i === 0 ? -w / 2 : w / 2, top / 2, 0, 0.52, top, 0.55)
  })
}

export {
  stucco,
  ivory,
  shadow,
  base,
  sill,
  coping,
  frame,
  joint,
  arch,
  mass,
  wall,
  run,
  band,
  inset,
  medallion,
  crown,
  archway,
}
