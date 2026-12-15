import {
  BufferGeometry,
  Color,
  DataTexture,
  Float32BufferAttribute,
  LinearFilter,
  LinearMipmapLinearFilter,
  MeshLambertMaterial,
  RepeatWrapping,
  Vector2,
} from 'three'
import { mesh } from '../../art.js'

// A single filtered flute. The narrow dark return, flat face and highlight
// blend into one pale band when seen across the lawn.
const flute = [151, 177, 207, 223, 227, 230, 231, 232, 232, 232, 232, 232, 232, 235, 248, 255]
const map = new DataTexture(new Uint8Array(flute.flatMap((v) => [v, v, v, 255])), flute.length, 1)
map.wrapS = RepeatWrapping
map.generateMipmaps = true
map.minFilter = LinearMipmapLinearFilter
map.magFilter = LinearFilter
map.needsUpdate = true
const finish = new MeshLambertMaterial({ map, vertexColors: true })

// Both the roof perimeter and the opening run with the deck on the right.
// Miter the flashing, recessed drip and underside at the splayed DM bay too.
export function fascia(root, bottom, top, rings) {
  const pos = [],
    uv = [],
    colors = [],
    index = []
  const profile = [
    [-0.14, bottom + 0.01],
    [-0.14, bottom - 0.055, 0x928d86],
    [0.009, bottom - 0.055, 0xb8b5ae],
    [0.009, bottom - 0.009, 0x948e85],
    [0.025, bottom, 0xb4b2af],
    [0.025, top - 0.04, 0xe6eaed, true],
    [0.044, top - 0.04, 0xa09d97],
    [0.044, top + 0.018, 0xd1d3d2],
    [-0.07, top + 0.018, 0xf0efe9],
    [-0.07, top - 0.01, 0xd2d0c9],
  ]
  for (const ring of rings) {
    const vertices = ring.map(([x, z]) => new Vector2(x, z))
    const normals = vertices.map((p, i) => {
      const d = vertices[(i + 1) % vertices.length].clone().sub(p).normalize()
      return new Vector2(d.y, -d.x)
    })
    const miters = normals.map((n, i) => {
      const prev = normals.at(i - 1)
      return n
        .clone()
        .add(prev)
        .divideScalar(1 + n.dot(prev))
    })
    for (let i = 0; i < ring.length; i++) {
      const j = (i + 1) % ring.length
      const count = Math.round(vertices[i].distanceTo(vertices[j]) / 0.165)
      for (let k = 1; k < profile.length; k++) {
        const [, , hex, fluted] = profile[k]
        const color = new Color()
        const start = pos.length / 3
        for (const end of [i, j]) {
          color.setHex(fluted ? (ring[end][2] ?? hex) : hex)
          for (const [out, y] of [profile[k - 1], profile[k]]) {
            const p = vertices[end],
              m = miters[end]
            pos.push(p.x + m.x * out, y, p.y + m.y * out)
            colors.push(color.r, color.g, color.b)
            uv.push(fluted && end === j ? count + 0.5 : 0.5, 0.5)
          }
        }
        index.push(start, start + 1, start + 2, start + 2, start + 1, start + 3)
      }
    }
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geo.setIndex(index)
  geo.computeVertexNormals()
  mesh(root, geo, finish, 0, 0, 0)
}
