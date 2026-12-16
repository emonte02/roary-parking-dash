import * as T from 'three'
import { box, combinePanels, group, mesh } from './art.js'
import { cscPoint, site } from './csc-site.js'
import { glazing, masonry } from './materials.js'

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
// A common spring line and rise carry the Lot 26 profile through the court.
// Only the freestanding street run has a coping. The other arches meet
// the underside of the covered walks, leaving their flat roofs intact.
// The top and two end faces disappear into the coping and square posts.
const limestone = masonry(true)
function archPanel(segments) {
  const geometry = new T.ExtrudeGeometry(archShape, {
    depth: 1,
    bevelEnabled: false,
    curveSegments: segments,
  })
  const indices = []
  const normals = geometry.attributes.normal
  for (let i = 0; i < normals.count; i += 3)
    if (normals.getY(i) < 0 || normals.getZ(i) !== 0) indices.push(i, i + 1, i + 2)
  geometry.setIndex(indices)
  return geometry
}
const courtPanel = archPanel(10),
  streetPanel = archPanel(16)
// Both buildings share a single indexed draw in the campus assembly.
export function arcadeBatch(p) {
  const stone = group(p)
  const barriers = []
  function finish() {
    const arches = combinePanels(stone)
    arches.material = limestone
    arches.userData.slopedPanels = true
    arches.userData.barriers = barriers
  }
  return { stone, barriers, finish }
}
function archway(p, runs, covered, batch) {
  const parts = batch ?? arcadeBatch(p)
  const { stone, barriers } = parts
  const piers = new Set()
  for (const points of runs) {
    run(stone, points, (b, w, i) => {
      const span = w - (covered ? 0.54 : 0.47)
      mesh(b, covered ? courtPanel : streetPanel, ivory, 0, 2.65, -0.27, span, 0.81, 0.54)
      const [x, z] = points[i],
        [u, v] = points[i + 1]
      const angle = b.rotation.y
      const pierHeight = covered ? 3.72 : 4.02
      for (const [a, c] of [points[i], points[i + 1]]) {
        const key = a + ',' + c
        if (piers.has(key)) continue
        piers.add(key)
        const post = group(p, a, 0, c)
        post.rotation.y = angle
        box(post, ivory, 0, pierHeight / 2, 0, 0.56, pierHeight, 0.56)
        if (!covered)
          for (const h of [0.81, 2.65])
            box(post, 0xbdb5a8, 0, h, 0, 0.568, 0.02, 0.568).userData.detailDistance = 22
      }
      if (!covered) {
        const cap = group(p, b.position.x, 0, b.position.z)
        cap.rotation.y = angle
        box(cap, ivory, 0, 4.1, 0, w + 0.05, 0.21, 0.56)
        box(cap, 0xebe8dc, 0, 4.24, 0, w + 0.07, 0.105, 0.64)
        for (const side of [-1, 1]) {
          box(cap, 0xc3bbae, side * w * 0.23, 3.79, 0.275, 0.014, 0.8, 0.012).rotation.z = -side * 0.36
        }
      }
      // Camera rays need the low haunches as well as the taller centre.
      // The individual masonry piers above provide the ground collisions.
      for (const j of [-1, 0, 1]) {
        const t = 0.5 + (j * span) / (3 * w)
        barriers.push([
          ...cscPoint(x + (u - x) * t, z + (v - z) * t),
          span / 3,
          angle + site.angle,
          j ? 2.65 : 3.34,
          4.03,
          0.54,
        ])
      }
    })
  }
  if (!batch) parts.finish()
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
