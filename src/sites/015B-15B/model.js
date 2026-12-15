import { BufferGeometry, Color, Float32BufferAttribute, MeshLambertMaterial } from 'three'
import { mesh } from '../../art.js'
import { center, halfDepth as depth, halfWidth as width } from './plan.js'

const finish = new MeshLambertMaterial({ vertexColors: true })
const siding = 0xc6c8c1,
  roof = 0x4b6079,
  cap = 0x98aaba,
  edge = 0xe3e5df,
  shadow = 0x525e6a,
  joint = 0x243543

// One opaque draw for the whole shed. Separate faces keep the folded edges sharp.
export function baseballStorage(root, plant) {
  const positions = [],
    colors = [],
    indices = []
  const tint = new Color()
  function face(color, a, b, c, d) {
    const i = positions.length / 3
    tint.setHex(color)
    for (const point of d ? [a, b, c, d] : [a, b, c]) {
      positions.push(...point)
      colors.push(tint.r, tint.g, tint.b)
    }
    indices.push(i, i + 1, i + 2)
    if (d) indices.push(i, i + 2, i + 3)
  }

  const reach = 1.72,
    end = 2.02,
    ridge = 3.1,
    pitch = 0.34,
    fold = 0.078
  const eave = ridge - reach * pitch,
    head = ridge - width * pitch - fold
  const floor = -0.065,
    base = 0.105
  const door = 0.915,
    lintel = 2.1,
    trim = 0.075
  function panel(color, z, l, r, low, high) {
    face(color, [l, low, z], [l, high, z], [r, high, z], [r, low, z])
  }
  function front(color, l, r, low, high, out = 0) {
    panel(color, -depth - out, l, r, low, high)
  }
  function side(color, x, a, b, low, high) {
    face(color, [x, low, a], [x, high, a], [x, high, b], [x, low, b])
  }

  for (const sign of [-1, 1]) {
    const x = sign * width,
      z = sign * depth
    side(siding, x, -z, z, base, head)
    side(shadow, x, -z, z, floor, base)
    face(siding, [-x, head, z], [x, head, z], [0, ridge - fold, z])

    // Narrow reveals break up the long metal sides. Fold the light end
    // strips around the corners without projecting into the approach.
    const outside = x + sign * 0.008
    for (const seam of [-depth / 2, 0, depth / 2])
      side(0x89908e, outside, seam - sign * 0.011, seam + sign * 0.011, base, head)
    for (const corner of [-depth + 0.04, depth - 0.04])
      side(edge, outside, corner - sign * 0.04, corner + sign * 0.04, base, head)
    const strip = sign * (width - 0.032)
    front(edge, strip - 0.04, strip + 0.04, base, head, 0.008)
    panel(edge, depth + 0.008, strip + 0.04, strip - 0.04, base, head)

    // The north-south ridge continues past both gables. Close the
    // soffits and the rake so they read from ground level as well.
    const run = sign * reach,
      a = -sign * end,
      b = sign * end
    function sheet(color, start, stop, lift) {
      const l = sign * start,
        r = sign * stop
      const top = ridge - start * pitch + lift,
        bottom = ridge - stop * pitch + lift
      face(color, [l, top, a], [l, top, b], [r, bottom, b], [r, bottom, a])
    }
    sheet(roof, 0, reach, 0)
    sheet(cap, 0, 0.085, 0.015)
    for (const seam of [0.56, 1.12]) sheet(0x73889d, seam, seam + 0.022, 0.009)
    face(shadow, [0, ridge - fold, b], [0, ridge - fold, a], [run, eave - fold, a], [run, eave - fold, b])
    side(cap, run, a, b, eave - fold, eave)
    face(edge, [0, ridge - fold, a], [0, ridge, a], [run, eave, a], [run, eave - fold, a])
    face(edge, [0, ridge - fold, b], [run, eave - fold, b], [run, eave, b], [0, ridge, b])
  }
  panel(siding, depth, width, -width, base, head)
  panel(shadow, depth, width, -width, floor, base)

  // Closed paired leaves facing the field. Recess the face behind a
  // projecting frame, keeping the ground solid flush with the doorway.
  const jamb = door + trim,
    lip = 0.07
  front(siding, -width, width, lintel, head)
  front(joint, -door, door, floor, lintel, -0.012)
  for (const s of [-1, 1]) {
    const l = s < 0 ? -width : door,
      r = s < 0 ? -door : width
    front(siding, l, r, base, lintel)
    front(shadow, l, r, floor, base)
    const u = s * door,
      v = s * jamb
    front(edge, Math.min(u, v), Math.max(u, v), base, lintel, lip)
    const a = -depth + (s < 0 ? -lip : 0),
      b = -depth + (s < 0 ? 0 : -lip)
    side(shadow, u, a, b, base, lintel)
    side(edge, v, b, a, base, lintel + trim)
    front(0x8e9faa, s < 0 ? -door + 0.02 : 0.012, s < 0 ? -0.012 : door - 0.02, base, lintel - 0.02)
    for (const h of [0.35, 1.74])
      front(shadow, u - s * 0.108 - 0.085, u - s * 0.108 + 0.085, h, h + 0.05, 0.014)
  }
  front(edge, -jamb, jamb, lintel, lintel + trim, lip)
  face(
    shadow,
    [-door, lintel, -depth],
    [-door, lintel, -depth - lip],
    [door, lintel, -depth - lip],
    [door, lintel, -depth],
  )
  face(
    edge,
    [-jamb, lintel + trim, -depth],
    [jamb, lintel + trim, -depth],
    [jamb, lintel + trim, -depth - lip],
    [-jamb, lintel + trim, -depth - lip],
  )
  front(joint, -0.12, 0.12, 0.98, 1.05, 0.015)
  front(edge, -0.07, -0.025, 0.93, 1.11, 0.028)

  // Short bevel only. The gate opens onto grass, with no paved spur to the door.
  const toe = -depth - 0.51
  face(0xbcbab0, [-jamb, base, -depth], [jamb, base, -depth], [jamb, 0.012, toe], [-jamb, 0.012, toe])
  front(shadow, -jamb, jamb, floor, 0.012, 0.51)
  for (const s of [-1, 1]) {
    const x = s * jamb,
      a = s > 0 ? toe : -depth,
      b = s > 0 ? -depth : toe
    face(
      shadow,
      [x, floor, a],
      [x, a === toe ? 0.012 : base, a],
      [x, b === toe ? 0.012 : base, b],
      [x, floor, b],
    )
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  mesh(root, geometry, finish, center[0], 0, center[1])
}
