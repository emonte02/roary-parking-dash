import { BufferGeometry, Color, Float32BufferAttribute, MeshLambertMaterial } from 'three'
import { mesh } from '../../art.js'
import { center, end, jamb, leaf, side, yaw } from './plan.js'

const finish = new MeshLambertMaterial({ vertexColors: true })
const siding = 0xd5d3c6,
  steel = 0xe5efef,
  flashing = 0xf6f6ec,
  shade = 0x666e6e,
  joint = 0x434f52

// One opaque draw. Split normals at folds, including below the overhang.
export function westShedD(root, plant) {
  const positions = [],
    colors = [],
    indices = []
  const tint = new Color()
  function face(color, ...points) {
    const first = positions.length / 3
    tint.setHex(color)
    for (const p of points) {
      positions.push(...p)
      const light = p[1] < 0.1 ? 0.68 : 1
      colors.push(tint.r * light, tint.g * light, tint.b * light)
    }
    indices.push(first, first + 1, first + 2)
    if (points.length === 4) indices.push(first, first + 2, first + 3)
  }
  function wall(color, x, z, u, v, low, high) {
    face(color, [x, low, z], [u, low, v], [u, high, v], [x, high, z])
  }
  function front(color, left, right, low, high, z = end) {
    wall(color, left, z, right, z, low, high)
  }

  // Both lidar strips resolve a low, nearly symmetrical gable.
  const ridge = 2.79,
    pitch = 0.315,
    fold = 0.075,
    run = 1.5,
    reach = 2,
    eave = ridge - pitch * run,
    plate = ridge - pitch * side - fold
  const base = 0.09,
    head = 2.08,
    trim = 0.078,
    frame = jamb + trim,
    lip = end + 0.035

  front(siding, side, -side, base, plate, -end)
  front(shade, side, -side, -0.06, base, -end)
  front(siding, -side, -jamb, base, plate)
  front(siding, jamb, side, base, plate)
  front(siding, -jamb, jamb, head, plate)
  front(shade, -side, -jamb, -0.06, base)
  front(shade, jamb, side, -0.06, base)

  for (const sign of [-1, 1]) {
    const x = sign * side,
      z = sign * end
    wall(shade, x, z, x, -z, -0.06, base)
    wall(siding, x, z, x, -z, base, plate)
    face(siding, [-x, plate, z], [x, plate, z], [0, ridge - fold, z])

    // The sheet joints and corner returns sit in the shade of the two long eaves.
    const edge = x + sign * 0.007
    wall(0xaaa99e, edge, z, edge, -z, plate - 0.08, plate)
    for (const t of [-1, 0, 1]) {
      const seam = (t * end) / 2
      wall(0xb3b3a8, edge, seam + sign * 0.009, edge, seam - sign * 0.009, base, plate - 0.08)
    }
    for (const corner of [-1, 1]) {
      const a = corner * (end - trim / 2),
        b = corner * (side - trim / 2)
      wall(flashing, edge, a + (sign * trim) / 2, edge, a - (sign * trim) / 2, base, plate - 0.08)
      front(flashing, b - (sign * trim) / 2, b + (sign * trim) / 2, base, plate, z + sign * 0.007)
    }

    const u = sign * run,
      v = sign * reach
    face(steel, [0, ridge, -v], [0, ridge, v], [u, eave, v], [u, eave, -v])
    face(shade, [0, ridge - fold, v], [0, ridge - fold, -v], [u, eave - fold, -v], [u, eave - fold, v])
    wall(flashing, u, v, u, -v, eave - fold, eave)
    face(flashing, [0, ridge - fold, v], [u, eave - fold, v], [u, eave, v], [0, ridge, v])
    face(flashing, [u, eave - fold, -v], [0, ridge - fold, -v], [0, ridge, -v], [u, eave, -v])
    const cap = sign * 0.11,
      hem = ridge - pitch * Math.abs(cap)
    face(flashing, [0, ridge + 0.016, -v], [0, ridge + 0.016, v], [cap, hem, v], [cap, hem, -v])

    // A single narrow leaf facing the yard. Fold the jamb back into the
    // recess so neither oblique approach sees through to the other side.
    const inner = sign * jamb,
      outer = sign * frame
    front(flashing, Math.min(inner, outer), Math.max(inner, outer), base, head, lip)
    wall(shade, inner, sign < 0 ? lip : leaf, inner, sign < 0 ? leaf : lip, base, head)
    wall(siding, outer, sign < 0 ? end : lip, outer, sign < 0 ? lip : end, base, head + trim)
  }
  front(0xb2c1c4, -jamb, jamb, base, head, leaf)
  front(joint, -jamb, jamb, base, base + 0.054, leaf + 0.006)
  front(joint, -jamb, jamb, head - 0.032, head, leaf + 0.006)
  front(joint, 0.31, 0.47, 1.01, 1.06, leaf + 0.025)
  front(flashing, -frame, frame, head, head + trim, lip)
  face(shade, [-jamb, head, leaf], [jamb, head, leaf], [jamb, head, lip], [-jamb, head, lip])
  const top = head + trim
  face(flashing, [-frame, top, lip], [frame, top, lip], [frame, top, end], [-frame, top, end])

  // A low bevel meets both the yard pavement and the pre-wave grass.
  const toe = end + 0.25
  face(0xc6c4b9, [-frame, -0.06, toe], [frame, -0.06, toe], [frame, base, leaf], [-frame, base, leaf])
  face(shade, [frame, -0.06, toe], [frame, -0.06, leaf], [frame, base, leaf])
  face(shade, [-frame, -0.06, toe], [-frame, base, leaf], [-frame, -0.06, leaf])

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const shed = mesh(root, geometry, finish, center[0], 0, center[1])
  shed.rotation.y = yaw
  shed.userData.staticPanels = true
}
