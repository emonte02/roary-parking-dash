import { BufferGeometry, Color, Float32BufferAttribute, MeshLambertMaterial } from 'three'
import { mesh } from '../../art.js'
import { center, halfLength as x, halfWidth as z, yaw } from './plan.js'

const finish = new MeshLambertMaterial({ vertexColors: true })
const siding = 0xd4d1c7,
  roof = 0xd4dfe3,
  trim = 0xf2f1e9,
  reveal = 0x727b7a,
  joint = 0x465052

export function shedA(root, plant) {
  const points = [],
    colors = [],
    indices = []
  const tint = new Color()
  function face(color, a, b, c, d) {
    const first = points.length / 3
    tint.setHex(color)
    for (const p of d ? [a, b, c, d] : [a, b, c]) {
      points.push(...p)
      colors.push(tint.r, tint.g, tint.b)
    }
    indices.push(first, first + 1, first + 2)
    if (d) indices.push(first, first + 2, first + 3)
  }
  function wall(color, a, b, u, v, low, high) {
    face(color, [a, low, b], [u, low, v], [u, high, v], [a, high, b])
  }
  function front(color, depth, north, south, low, high) {
    wall(color, depth, south, depth, north, low, high)
  }

  // The county laser survey resolves both pitches and the unequal
  // projection at the rakes and eaves. Keep the soffits off the ground plan.
  const ridge = 2.96,
    pitch = 0.34,
    end = 2.35,
    run = 1.66,
    fold = 0.075
  const eave = ridge - pitch * run,
    plate = ridge - pitch * z - fold
  const sill = 0.1,
    door = 0.575,
    head = 2.12,
    frame = door + 0.075,
    lintel = head + 0.075,
    lip = x + 0.055,
    leaf = x - 0.025

  wall(siding, -x, -z, -x, z, sill, plate)
  wall(reveal, -x, -z, -x, z, -0.06, sill)
  front(siding, x, -z, -frame, sill, plate)
  front(siding, x, frame, z, sill, plate)
  front(siding, x, -frame, frame, lintel, plate)
  front(reveal, x, -z, z, -0.06, sill)

  for (const s of [-1, 1]) {
    const u = s * x,
      v = s * z
    wall(siding, -u, v, u, v, sill, plate)
    wall(reveal, -u, v, u, v, -0.06, sill)
    face(siding, [u, plate, v], [u, plate, -v], [u, ridge - fold, 0])

    // Turn the corner flashing onto both gables. Keep the shallow
    // seams on the cladding out of the walking collision index.
    const side = v + s * 0.008
    for (const corner of [-1, 1]) {
      const cx = corner * (x - 0.04),
        cz = corner * (z - 0.04),
        endX = u + s * 0.008
      wall(trim, cx - s * 0.04, side, cx + s * 0.04, side, sill, plate)
      wall(trim, endX, cz + s * 0.04, endX, cz - s * 0.04, sill, plate)
    }
    for (const seam of [-1, 0, 1]) wall(0xa49f96, seam - s * 0.009, side, seam + s * 0.009, side, sill, plate)
    wall(0x99988f, -u, v + s * 0.004, u, v + s * 0.004, plate - 0.085, plate)

    const a = -s * end,
      b = s * end,
      edge = s * run
    face(roof, [a, ridge, 0], [a, eave, edge], [b, eave, edge], [b, ridge, 0])
    face(reveal, [a, ridge - fold, 0], [b, ridge - fold, 0], [b, eave - fold, edge], [a, eave - fold, edge])
    wall(trim, a, edge, b, edge, eave - fold, eave)
    face(trim, [a, ridge - fold, 0], [a, eave - fold, edge], [a, eave, edge], [a, ridge, 0])
    face(trim, [b, eave - fold, edge], [b, ridge - fold, 0], [b, ridge, 0], [b, eave, edge])

    // Shallow folded cap, with a narrow shadow at the bottom of each rake.
    const cap = ridge + 0.012,
      skirt = cap - 0.105 * pitch
    face(trim, [a, cap, 0], [a, skirt, s * 0.105], [b, skirt, s * 0.105], [b, cap, 0])
    wall(joint, a, edge, b, edge, eave - fold - 0.018, eave - fold)

    const jamb = s * door,
      outer = s * frame
    front(trim, lip, Math.min(jamb, outer), Math.max(jamb, outer), sill, head)
    wall(reveal, s < 0 ? leaf : lip, jamb, s < 0 ? lip : leaf, jamb, sill, head)
    wall(trim, s < 0 ? lip : x, outer, s < 0 ? x : lip, outer, sill, lintel)
  }

  // One closed leaf on the east end. The dark returns go all the way
  // back to the leaf so a grazing view through the gap cannot see inside.
  front(trim, lip, -frame, frame, head, lintel)
  face(trim, [x, lintel, -frame], [x, lintel, frame], [lip, lintel, frame], [lip, lintel, -frame])
  face(reveal, [leaf, head, -door], [lip, head, -door], [lip, head, door], [leaf, head, door])
  front(joint, leaf, -door, door, sill, head)
  front(0xb5bfc0, leaf + 0.007, -door + 0.018, door - 0.018, sill + 0.018, head - 0.025)
  front(0x899595, leaf + 0.012, -door + 0.02, door - 0.02, sill + 0.02, sill + 0.14)
  for (const y of [0.39, 1.81]) front(reveal, x, door - 0.145, door, y, y + 0.048)
  front(joint, x, -door + 0.045, -door + 0.123, 0.96, 1.17)
  front(trim, x + 0.026, -door + 0.07, -door + 0.224, 1.04, 1.083)

  // Stop the beveled sill inside the common apron, clear of the gap.
  const toe = x + 0.55,
    rise = 0.055
  face(0xc6c2b6, [leaf, sill, -frame], [leaf, sill, frame], [toe, rise, frame], [toe, rise, -frame])
  front(reveal, toe, -frame, frame, -0.06, rise)
  for (const s of [-1, 1]) {
    const a = s > 0 ? x : toe,
      b = s > 0 ? toe : x,
      edge = s * frame
    face(
      reveal,
      [a, -0.06, edge],
      [b, -0.06, edge],
      [b, s > 0 ? rise : sill, edge],
      [a, s > 0 ? sill : rise, edge],
    )
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  mesh(root, geometry, finish, center[0], 0, center[1]).rotation.y = yaw
}
