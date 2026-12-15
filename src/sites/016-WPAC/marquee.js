import * as T from 'three'
import { mesh } from '../../art.js'
import { galleries, radius } from './plan.js'

// One original atlas for the two end signs, script fascia and five drops.
// The long drops wrap the fronts of the two innermost piers. Three short
// panels span the bays with enough headroom for a clear walk underneath.
const map = new T.TextureLoader().load('./sites/016-WPAC/marquee.svg')
map.colorSpace = T.SRGBColorSpace
map.anisotropy = 4
const paint = new T.MeshBasicMaterial({ map, alphaTest: 0.4 })

export function marquee(g) {
  const positions = [],
    uv = [],
    indices = []
  function strip(left, right, top, bottom, y, h, point, segments = 1) {
    const offset = positions.length / 3
    for (let i = 0; i <= segments; i++) {
      const t = i / segments
      const [x, z] = point(t)
      positions.push(x, y, z, x, y + h, z)
      const u = (left + (right - left) * t) / 1024
      uv.push(u, 1 - bottom / 1024, u, 1 - top / 1024)
      if (i) {
        const n = offset + i * 2
        indices.push(n - 2, n, n + 1, n - 2, n + 1, n - 1)
      }
    }
  }
  strip(
    0,
    1024,
    0,
    164,
    8.68,
    1.16,
    (t) => {
      const a = (0.5 - t) * 0.87
      return [(radius + 0.055) * Math.sin(a), -(radius + 0.055) * Math.cos(a)]
    },
    12,
  )
  for (let j = -2; j <= 2; j++) {
    const pier = Math.abs(j) === 1
    const left = pier ? (j < 0 ? 687 : 858) : 229 * (1 + j / 2)
    const angle = (j * Math.PI) / 16
    const c = Math.cos(angle),
      s = Math.sin(angle)
    const d = pier ? radius - 0.012 : radius - 0.25
    const y = pier ? 1.2 : 4.45
    strip(left + 2, left + (pier ? 160 : 218), 178, pier ? 1015 : 608, y, 8.53 - y, (t) => {
      const x = (0.5 - t) * (pier ? 1.26 : 2.25)
      return [c * x - s * d, -s * x - c * d]
    })
  }
  for (const { side, start } of galleries) {
    const a = (side * Math.PI) / 8
    const z = start - 0.04
    const y = side === 1 ? 660 : 814
    strip(2, 671, y, y + 138, 3.27, 1.34, (t) => {
      const x = side * 6.5 + (0.5 - t) * 6.55
      return [Math.cos(a) * x - Math.sin(a) * z, Math.sin(a) * x + Math.cos(a) * z]
    })
  }
  const art = new T.BufferGeometry()
  art.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  art.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  art.setIndex(indices)
  mesh(g, art, paint, 0, 0, 0)
}
