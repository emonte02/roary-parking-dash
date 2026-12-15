// Ground-level details from the FIU Campus Photos album and the county orthophoto.
import * as T from 'three'
import { box, cyl, group, mesh, white } from './art.js'
import { glazing } from './materials.js'
import { clearForProp } from './route.js'

export function paving(g, x, z, w, d) {
  box(g, 0xddd3c0, x, 0.005, z, w, 0.046, d)
  for (let i = 2; i < w; i += 2) box(g, 0xb5ab9e, x - w * 0.5 + i, 0.03, z, 0.036, 0.009, d)
  for (let i = 2; i < d; i += 2) box(g, 0xb5ab9e, x, 0.03, z - d * 0.5 + i, w, 0.009, 0.036)
}
export function doors(g, x, z, n = 3) {
  for (let i = 0; i < n; i++) {
    const center = x + (i - (n - 1) / 2) * 3.28
    box(g, 0x9faeb0, center, 1.66, z, 3.2, 3.32, 0.26)
    for (const side of [-1, 1]) {
      box(g, glazing, center + 0.77 * side, 1.65, z + 0.17, 1.43, 2.99, 0.15)
      box(g, white, center + 0.19 * side, 1.45, z + 0.36, 0.07, 0.66, 0.075)
    }
  }
}
export function benches(g, x, z) {
  for (const side of [-1, 1]) {
    for (const f of [-1, 1]) box(g, 0x444d53, x * side + f * 1.38, 0.29, z, 0.18, 0.58, 0.73)
    for (let j = -2; j <= 2; j++) box(g, 0x915835, x * side, 0.61, z + j * 0.15, 3.63, 0.11, 0.135)
    box(g, 0x955c35, x * side, 1.07, z - 0.31, 3.63, 0.43, 0.1).rotation.x = -0.2
  }
}
export function planter(g, plant, x, z, r) {
  const world = g.localToWorld(new T.Vector3(x, 0, z))
  if (!clearForProp(world.x, world.z, r + 1)) return
  cyl(g, 0xe8dfd0, x, 0.31, z, r, 0.62)
  cyl(g, 0x564439, x, 0.63, z, r - 0.23, 0.07)
  plant(0, world.x, world.z, 11 + r)
  for (let j = 0; j < 10; j++)
    plant(
      j % 3 ? 2 : 3,
      world.x + (r - 0.45) * Math.sin(j * 0.628),
      world.z + (r - 0.45) * Math.cos(j * 0.628),
      1.61,
    )
}
export function fountain(root, x = 1217, z = 839) {
  const p = group(root, x, 0, z)
  for (const r of [2.2, 4.2, 6.9])
    mesh(p, new T.RingGeometry(r - 0.12, r, 48), 0x97d8de, 0, 0.061, 0).rotation.x = -Math.PI / 2
  const jet = new T.TubeGeometry(
    new T.QuadraticBezierCurve3(
      new T.Vector3(0, 0.4, 0),
      new T.Vector3(0.72, 6.9, 0),
      new T.Vector3(3.85, 0.13, 0),
    ),
    10,
    0.043,
    4,
  )
  for (let j = 0; j < 18; j++) {
    const a = (j * Math.PI) / 9
    const spray = group(p)
    spray.rotation.y = a
    mesh(spray, jet, 0xd9f2f6, 0, 0, 0)
  }
  cyl(p, 0xeaeeee, 0, 2.53, 0, 0.14, 5.06)
}
