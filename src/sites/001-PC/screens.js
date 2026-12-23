import { BufferGeometry, Float32BufferAttribute } from 'three'
import { box, mesh } from '../../art.js'
import { bronze, concrete } from '../../core-art.js'

import { parapet } from './plan.js'

// Orthogonal steps in the cast relief catch light along their sides.
// Use the same panel on three courses with staggered recesses.
function casting() {
  const vertices = []
  function quad(a, b, c, d) {
    vertices.push(...a, ...b, ...c, ...a, ...c, ...d)
  }
  for (let i = 0; i < 7; i++) {
    const l = i / 7 - 0.5,
      r = (i + 1) / 7 - 0.5
    const depth = 0.065 + ((i * 7) % 5) * 0.027
    const split = 0.18 + ((i * 17) % 13) / 20
    const step = i % 2 ? 0.095 : -0.048
    const bevel = i % 2 ? 0.042 : -0.036
    for (const [a, b, z] of [
      [0, split, depth],
      [split, 1, depth + step],
    ]) {
      quad([l, a, z], [r, a, z + bevel], [r, b, z + bevel], [l, b, z])
      if (i % 2) quad([l, a, 0], [l, a, z], [l, b, z], [l, b, 0])
      else quad([r, a, z + bevel], [r, a, 0], [r, b, 0], [r, b, z + bevel])
    }
    quad(
      [l, split, depth],
      [r, split, depth + bevel],
      [r, split, depth + step + bevel],
      [l, split, depth + step],
    )
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  geo.computeVertexNormals()
  return geo
}
const panel = casting()

// Local z=0 is the outside line of the structural frame. Leave a shadow
// reveal between each cast screen and the projecting blades on either side.
export function screens(g, n, pitch = 9.1, slot = -1) {
  const width = pitch * n
  box(g, concrete, 0, 5.46, -0.56, width, 1.75, 1.12)
  box(g, concrete, 0, (20.84 + parapet) / 2, -0.57, width, parapet - 20.84, 1.14)
  box(g, 0xcec8bb, 0, 20.82, -0.19, width, 0.19, 0.56)
  for (let i = 0; i <= n; i++) {
    const x = i * pitch - width / 2
    box(g, concrete, x, 13.45, -0.16, 0.66, 18.05, 1.79)
    box(g, concrete, x, 18.83, 0.62, 0.71, 4.18, 0.87)
    for (const s of [-1, 1]) box(g, bronze, x + s * 0.46, 6.18, 0.67, 0.25, 0.15, 0.49).rotation.x = 0.42
    if (i === n) break
    const mid = x + pitch / 2
    const open = i === slot
    const w = (pitch - (open ? 2.64 : 0.9)) / 2
    if (open) {
      box(g, 0x3d3b37, mid, 13.48, -0.76, 2.15, 14.7, 0.2)
      for (let j = 0; j < 36; j++) box(g, 0x68655e, mid, 6.46 + j * 0.402, -0.6, 2.12, 0.069, 0.12)
      for (const y of [11.1, 15.94]) box(g, bronze, mid, y, -0.54, 2.17, 0.46, 0.2)
      box(g, bronze, mid, 13.48, -0.535, 0.065, 14.7, 0.22)
    }
    for (const s of [-1, 1]) {
      const u = mid + s * ((open ? 0.9 : 0.03) + w / 2)
      box(g, 0x878077, u, 13.54, -0.59, w + 0.04, 14.68, 0.25)
      for (let j = 0; j < 3; j++) {
        const color = [0xc8c3b7, 0xc2bcaf, 0xccc6bc][(i + j + 1 + s) % 3]
        const p = mesh(g, panel, color, u, 6.29 + j * 4.84, -0.45, w - 0.023, 4.78)
        if ((j + i + s) % 2 === 0) {
          p.rotation.z = Math.PI
          p.position.y += 4.78
        }
      }
    }
  }
}
