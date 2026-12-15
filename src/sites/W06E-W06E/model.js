import {
  BufferGeometry,
  Color,
  DataTexture,
  Float32BufferAttribute,
  LinearFilter,
  LinearMipmapLinearFilter,
  MeshLambertMaterial,
  RepeatWrapping,
} from 'three'
import { mesh } from '../../art.js'
import { center, halfLength, halfWidth, jamb, recess } from './plan.js'

// Repeat a single filtered lap profile across the siding and the standing
// seams. From the parking aisle it blends down to a solid colour.
const lap = [112, 187, 211, 223, 231, 235, 239, 242, 244, 246, 248, 250, 251, 252, 254, 255]
const map = new DataTexture(new Uint8Array(lap.flatMap((v) => [v, v, v, 255])), 1, lap.length)
map.wrapT = RepeatWrapping
map.generateMipmaps = true
map.minFilter = LinearMipmapLinearFilter
map.magFilter = LinearFilter
map.needsUpdate = true
const finish = new MeshLambertMaterial({ vertexColors: true, map })
const siding = 0xe2e7e9,
  door = 0xc6ced3,
  roof = 0xd4dcdd,
  trim = 0x536e89,
  shade = 0x485361

export function softballStoreOne(root, plant) {
  const points = [],
    colors = [],
    uv = [],
    indices = []
  const tint = new Color()
  function face(color, a, b, c, d) {
    const i = points.length / 3
    tint.setHex(color)
    for (const [x, y, z] of d ? [a, b, c, d] : [a, b, c]) {
      points.push(x, y, z)
      const course = color === siding || color === door
      uv.push(0.5, course ? y / 0.12 : color === roof ? x / 0.34 : 0.8)
      colors.push(tint.r, tint.g, tint.b)
    }
    indices.push(i, i + 1, i + 2)
    if (d) indices.push(i, i + 2, i + 3)
  }

  const x = halfLength,
    z = halfWidth
  const end = x + 0.16,
    run = z + 0.1
  const ridge = 2.98,
    eave = 2.43,
    fold = 0.085
  const top = ridge - fold - ((ridge - eave) * z) / run
  const head = 2.12,
    leaf = -x + recess
  function front(color, depth, a, b, lo, hi) {
    face(color, [depth, lo, a], [depth, lo, b], [depth, hi, b], [depth, hi, a])
  }

  front(siding, x, z, -z, -0.07, top)
  front(siding, -x, -z, -jamb, -0.07, top)
  front(siding, -x, jamb, z, -0.07, top)
  front(siding, -x, -jamb, jamb, head, top)
  for (const s of [-1, 1]) {
    const a = -s * x,
      b = s * x,
      v = s * z
    face(siding, [a, -0.07, v], [b, -0.07, v], [b, top, v], [a, top, v])
    face(siding, [b, top, v], [b, top, -v], [b, ridge - fold, 0])

    // The folded sheet projects beyond both gables and shades the long walls.
    const l = -s * end,
      r = s * end,
      u = s * run
    face(roof, [l, ridge, 0], [l, eave, u], [r, eave, u], [r, ridge, 0])
    face(shade, [l, ridge - fold, 0], [r, ridge - fold, 0], [r, eave - fold, u], [l, eave - fold, u])
    face(trim, [l, eave - fold, u], [r, eave - fold, u], [r, eave, u], [l, eave, u])
    for (const t of [l, r]) {
      const high = [t, ridge, 0],
        low = [t, eave, u]
      const [p, q] = t === l ? [high, low] : [low, high]
      face(trim, [t, p[1] - fold, p[2]], [t, q[1] - fold, q[2]], q, p)
    }

    const j = s * jamb
    const inner = [leaf, 0, j],
      outer = [-x, 0, j]
    const [start, stop] = s > 0 ? [inner, outer] : [outer, inner]
    face(shade, start, stop, [stop[0], head, j], [start[0], head, j])
    front(door, leaf, s < 0 ? -jamb : 0.013, s < 0 ? -0.013 : jamb, 0.07, head)
    front(trim, -x - 0.012, j + Math.min(s, 0) * 0.065, j + Math.max(s, 0) * 0.065, 0, head)
  }
  front(trim, -x - 0.012, -jamb - 0.065, jamb + 0.065, head, head + 0.065)
  front(shade, leaf + 0.004, -0.013, 0.013, 0.07, head)
  front(shade, leaf - 0.015, -0.12, 0.085, 1, 1.055)
  face(shade, [-x, head, -jamb], [leaf, head, -jamb], [leaf, head, jamb], [-x, head, jamb])
  const toe = -x - 0.6
  face(0xbcb8ae, [toe, -0.055, -jamb], [toe, -0.055, jamb], [leaf, 0.07, jamb], [leaf, 0.07, -jamb])
  face(shade, [toe, -0.055, jamb], [leaf, -0.055, jamb], [leaf, 0.07, jamb])
  face(shade, [toe, -0.055, -jamb], [leaf, 0.07, -jamb], [leaf, -0.055, -jamb])

  const geometry = new BufferGeometry()
  geometry.setIndex(indices)
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geometry.computeVertexNormals()
  const shed = mesh(root, geometry, finish, center[0], 0, center[1])
  shed.castShadow = shed.receiveShadow = true
}
