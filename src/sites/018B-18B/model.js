import { BufferGeometry, Color, Float32BufferAttribute, MeshLambertMaterial } from 'three'
import { mesh } from '../../art.js'
import { center, halfLength, halfWidth } from './plan.js'

const finish = new MeshLambertMaterial({ vertexColors: true })
const siding = 0xd1cec9,
  sheet = 0xced9da,
  edge = 0xe9ebe6,
  shade = 0x717a7a,
  joint = 0x465254

// A single opaque mesh for the shed, including the undersides visible
// from the path. The grass continues to the sill on the field side.
export function soccerStorage(root, plant) {
  const points = [],
    colors = [],
    indices = []
  const tint = new Color()
  function face(color, a, b, c, d) {
    const i = points.length / 3
    tint.setHex(color)
    for (const p of d ? [a, b, c, d] : [a, b, c]) {
      points.push(...p)
      colors.push(tint.r, tint.g, tint.b)
    }
    indices.push(i, i + 1, i + 2)
    if (d) indices.push(i, i + 2, i + 3)
  }
  function wall(color, x, z, u, v, low, high) {
    face(color, [x, low, z], [u, low, v], [u, high, v], [x, high, z])
  }
  function front(color, depth, south, north, low, high) {
    wall(color, depth, south, depth, north, low, high)
  }

  const x = halfLength,
    z = halfWidth,
    door = 0.835,
    frame = x + 0.054
  const run = 1.72,
    end = 2.03,
    ridge = 2.78,
    pitch = 0.28,
    fold = 0.08
  const eave = ridge - pitch * run
  const top = ridge - pitch * z - fold
  const head = 2.1

  wall(siding, -x, -z, -x, z, -0.06, top)
  wall(shade, -x - 0.005, -z, -x - 0.005, z, -0.06, 0.11)
  front(siding, x, door, -door, head, top)
  front(siding, x, z, door, -0.06, top)
  front(siding, x, -door, -z, -0.06, top)
  for (const s of [-1, 1]) {
    wall(siding, -s * x, s * z, s * x, s * z, -0.06, top)
    face(siding, [s * x, top, s * z], [s * x, top, -s * z], [s * x, ridge - fold, 0])

    // Turn the corner strips onto the gables, clear of the door returns.
    const cornerZ = s * (z - 0.04)
    wall(edge, -x - 0.006, cornerZ - 0.04, -x - 0.006, cornerZ + 0.04, 0.11, top)
    front(edge, x + 0.006, cornerZ + 0.04, cornerZ - 0.04, 0.11, top)
    const sideZ = s * (z + 0.006)
    wall(shade, -s * x, sideZ, s * x, sideZ, -0.06, 0.11)
    wall(0xa9aaa6, -s * 0.012, sideZ, s * 0.012, sideZ, 0.11, top)
    for (const corner of [-x + 0.04, x - 0.04])
      wall(edge, corner - s * 0.04, sideZ, corner + s * 0.04, sideZ, 0.11, top)

    // Fold the pale metal roof along its east-west ridge. Each slope
    // has a thin return on the gables and a shaded underside.
    const z0 = s * run,
      a = -s * end,
      b = s * end
    face(sheet, [a, ridge, 0], [a, eave, z0], [b, eave, z0], [b, ridge, 0])
    const lip = ridge + 0.014 - pitch * 0.09
    face(edge, [a, ridge + 0.014, 0], [a, lip, s * 0.09], [b, lip, s * 0.09], [b, ridge + 0.014, 0])
    for (const seam of [-1, 0, 1]) {
      const l = seam - s * 0.013,
        r = seam + s * 0.013
      face(
        0xb0bbbc,
        [l, ridge + 0.008, 0],
        [l, eave + 0.008, z0],
        [r, eave + 0.008, z0],
        [r, ridge + 0.008, 0],
      )
    }
    face(shade, [a, ridge - fold, 0], [b, ridge - fold, 0], [b, eave - fold, z0], [a, eave - fold, z0])
    wall(edge, a, z0, b, z0, eave - fold, eave)
    for (const side of [-1, 1]) {
      const u = side * end
      const outer = [u, eave, z0],
        inner = [u, ridge, 0]
      const [l, r] = side === s ? [outer, inner] : [inner, outer]
      face(edge, [u, l[1] - fold, l[2]], [u, r[1] - fold, r[2]], r, l)
    }
  }

  // The frame stands proud of the closed leaves. Its returns and head
  // cast the narrow shadow without cutting a pocket in the ground solid.
  front(joint, x - 0.008, door, -door, -0.06, head)
  const trim = 0.072
  for (const s of [-1, 1]) {
    const jamb = s * door
    wall(shade, s > 0 ? frame : x, jamb, s > 0 ? x : frame, jamb, 0, head)
    const outer = jamb + s * trim
    front(edge, frame, Math.max(outer, jamb), Math.min(outer, jamb), 0, head)
    wall(edge, s > 0 ? x : frame, outer, s > 0 ? frame : x, outer, 0, head + trim)
    front(0xb8c2c3, x, s > 0 ? door - 0.02 : -0.012, s > 0 ? 0.012 : -door + 0.02, 0.09, head - 0.03)
    for (const y of [0.39, 1.72])
      front(shade, x + 0.01, jamb - s * 0.09 + 0.07, jamb - s * 0.09 - 0.07, y, y + 0.052)
  }
  front(edge, frame, door + trim, -door - trim, head, head + trim)
  face(shade, [x, head, -door], [frame, head, -door], [frame, head, door], [x, head, door])
  const cap = head + trim,
    span = door + trim
  face(edge, [x, cap, -span], [x, cap, span], [frame, cap, span], [frame, cap, -span])
  front(joint, x + 0.011, 0.14, -0.09, 0.98, 1.05)
  front(edge, x + 0.017, 0.09, 0.035, 0.93, 1.1)

  // Low wedge at the threshold. No hard path across the grass to the walk.
  const toe = x + 0.54
  face(0xbab8ae, [x - 0.008, 0.068, -door], [x - 0.008, 0.068, door], [toe, 0.01, door], [toe, 0.01, -door])
  front(shade, toe, door, -door, -0.06, 0.01)
  for (const s of [-1, 1]) {
    const a = [x - 0.008, 0.068, s * door],
      b = [toe, 0.01, s * door]
    const [l, r] = s > 0 ? [a, b] : [b, a]
    face(shade, [l[0], -0.06, l[2]], [r[0], -0.06, r[2]], r, l)
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  mesh(root, geometry, finish, center[0], 0, center[1])
}
