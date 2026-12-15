import { BufferGeometry, Float32BufferAttribute } from 'three'
import { box, mesh } from '../../art.js'
import { bronze, concrete } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { levels, parapet } from './plan.js'

// An original folded surface for the rough, board-formed precast panels.
// Creases change depth partway up the casting. A whole panel instances as
// one shape, with no texture or separate mesh for each narrow ridge.
function casting() {
  const vertices = []
  const folds = 16
  function vertex(i, j) {
    const edge = i === 0 || i === folds
    const noise = Math.sin(i * 47 + j * 8.7)
    const x = i / folds - 0.5 + (edge ? 0 : Math.sin(i * 7.3) * 0.006)
    const y = j === 1 ? 0.51 + noise * 0.24 : j / 2
    const depth = edge ? 0 : (i % 2 ? 0.055 : 0.155) + noise * 0.052
    return [x, y, depth]
  }
  for (let i = 0; i < folds; i++) {
    for (let j = 0; j < 2; j++) {
      const a = vertex(i, j),
        b = vertex(i + 1, j),
        c = vertex(i + 1, j + 1),
        d = vertex(i, j + 1)
      vertices.push(...a, ...b, ...c, ...a, ...c, ...d)
    }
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
    if (i === n) break
    const mid = x + pitch / 2
    const open = i === slot
    const w = (pitch - (open ? 2.64 : 0.9)) / 2
    if (open) {
      box(g, glazing, mid, 13.48, -0.76, 2.15, 14.7, 0.2)
      for (const y of levels.slice(2, 5)) box(g, bronze, mid, y, -0.61, 1.95, 0.13, 0.24)
    }
    for (const s of [-1, 1]) {
      const u = mid + s * ((open ? 0.9 : 0.03) + w / 2)
      box(g, 0x878077, u, 13.54, -0.59, w + 0.04, 14.68, 0.25)
      for (let j = 0; j < 4; j++) {
        const color = [0xc8c3b7, 0xc2bcaf, 0xccc6bc][(i + j + 1 + s) % 3]
        const p = mesh(g, panel, color, u, 6.29 + j * 3.63, -0.45, w - 0.023, 3.56)
        if ((j + i + s) % 2 === 0) {
          p.rotation.z = Math.PI
          p.position.y += 3.56
        }
      }
    }
  }
}
