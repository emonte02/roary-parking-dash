import { BufferGeometry, Color, Float32BufferAttribute, MeshLambertMaterial } from 'three'
import { mesh } from '../../art.js'
import { baseX, baseZ, center, yaw } from './plan.js'

const finish = new MeshLambertMaterial({ vertexColors: true })
const roof = 0xecf4f8,
  siding = 0xd5d6cb,
  trim = 0xf1f3ed,
  shadow = 0x626f71,
  joint = 0x465252,
  concrete = 0xaaa99e

export function westShedC(root, plant) {
  const vertices = [],
    colors = [],
    indices = []
  const tint = new Color()
  function face(color, a, b, c, d) {
    const i = vertices.length / 3
    tint.setHex(color)
    for (const point of d ? [a, b, c, d] : [a, b, c]) {
      vertices.push(...point)
      const light = point[1] < 0.12 ? 0.65 : 1
      colors.push(tint.r * light, tint.g * light, tint.b * light)
    }
    indices.push(i, i + 1, i + 2)
    if (d) indices.push(i, i + 2, i + 3)
  }
  function wall(color, x, z, u, v, bottom, top) {
    face(color, [x, bottom, z], [u, bottom, v], [u, top, v], [x, top, z])
  }

  const side = 1.36,
    end = 1.535,
    sill = 0.135,
    ridge = 2.67,
    pitch = 0.285,
    fold = 0.068,
    run = 1.515,
    rake = 1.765
  const plate = ridge - pitch * side - fold,
    eave = ridge - pitch * run
  const jamb = 0.56,
    frame = jamb + 0.072,
    head = 2.07,
    lip = -end - 0.045,
    leaf = -end + 0.054

  // Looking south into the yard, positive X is on the left. Cut the
  // north face around the recessed panel so it reads from either side.
  function north(color, z, left, right, low, high) {
    wall(color, left, z, right, z, low, high)
  }
  north(siding, -end, jamb, -jamb, head, plate)
  north(joint, leaf, jamb, -jamb, sill, head)
  north(0xaabcc1, leaf - 0.009, jamb - 0.018, -jamb + 0.018, sill + 0.014, head - 0.024)
  north(0x869596, leaf - 0.014, jamb - 0.02, -jamb + 0.02, sill + 0.016, sill + 0.136)
  north(trim, lip, frame, -frame, head, head + 0.072)
  face(shadow, [jamb, head, lip], [jamb, head, leaf], [-jamb, head, leaf], [-jamb, head, lip])
  face(
    trim,
    [frame, head + 0.072, lip],
    [-frame, head + 0.072, lip],
    [-frame, head + 0.072, -end],
    [frame, head + 0.072, -end],
  )

  // A short sloping nose joins the common paving without changing grade
  // on the walking route. Stop it well before the turn across the front.
  const toe = -baseZ - 0.52
  face(0xc9c7bb, [frame, 0.044, toe], [-frame, 0.044, toe], [-frame, sill, -baseZ], [frame, sill, -baseZ])
  north(shadow, toe, frame, -frame, -0.05, 0.044)

  for (const s of [-1, 1]) {
    const x = s * side,
      z = s * end,
      u = s * baseX,
      v = s * baseZ
    wall(shadow, -u, v, u, v, -0.07, sill)
    wall(shadow, u, v, u, -v, -0.07, sill)
    face(concrete, [-u, sill, v], [u, sill, v], [u, sill, 0], [-u, sill, 0])
    wall(siding, x, z, x, -z, sill, plate)
    if (s > 0) wall(siding, -x, z, x, z, sill, plate)
    face(siding, [-x, plate, z], [x, plate, z], [0, ridge - fold, z])

    const j = s * jamb,
      f = s * frame
    north(siding, -end, Math.max(x, j), Math.min(x, j), sill, plate)
    north(trim, lip, Math.max(f, j), Math.min(f, j), sill, head)
    wall(shadow, j, s > 0 ? lip : leaf, j, s > 0 ? leaf : lip, sill, head)
    wall(trim, f, s > 0 ? -end : lip, f, s > 0 ? lip : -end, sill, head + 0.072)
    const front = [f, 0.044, toe],
      back = [f, sill, -baseZ]
    if (s > 0) face(shadow, [f, -0.05, -baseZ], [f, -0.05, toe], front, back)
    else face(shadow, [f, -0.05, toe], [f, -0.05, -baseZ], back, front)

    // Vertical corner folds and thin lap lines under a deeper eave shadow.
    const dz = z + s * 0.009,
      dx = x + s * 0.009
    for (const corner of [-1, 1]) {
      const a = corner * (side - 0.04),
        b = corner * (end - 0.04)
      wall(trim, a - s * 0.04, dz, a + s * 0.04, dz, sill, plate)
      wall(trim, dx, b + s * 0.04, dx, b - s * 0.04, sill, plate)
    }
    for (const seam of [-0.91, -0.3, 0.3, 0.91])
      wall(0xa6aaa1, dx, seam + s * 0.009, dx, seam - s * 0.009, sill, plate - 0.089)
    wall(0x8a9390, dx, z - s * 0.08, dx, -z + s * 0.08, plate - 0.089, plate)

    // The break between the two pitches runs nearly north-south.
    const edge = s * run,
      a = -s * rake,
      b = s * rake
    face(roof, [0, ridge, a], [0, ridge, b], [edge, eave, b], [edge, eave, a])
    face(shadow, [0, ridge - fold, a], [edge, eave - fold, a], [edge, eave - fold, b], [0, ridge - fold, b])
    wall(trim, edge, b, edge, a, eave - fold, eave)
    face(trim, [0, ridge - fold, b], [edge, eave - fold, b], [edge, eave, b], [0, ridge, b])
    face(trim, [edge, eave - fold, a], [0, ridge - fold, a], [0, ridge, a], [edge, eave, a])
    const cap = ridge + 0.018,
      skirt = cap - 0.105 * pitch
    face(trim, [0, cap, a], [0, cap, b], [s * 0.105, skirt, b], [s * 0.105, skirt, a])
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const shed = mesh(root, geometry, finish, center[0], 0, center[1])
  shed.rotation.y = yaw
  shed.userData.staticPanels = true

  // Dense cover along the west return only. Keep the trunks between the
  // sidewalk and the eave, and out of the north and south approaches.
  plant(1, 245.42, 614.94, 4.72)
  plant(1, 245.86, 613.78, 1.54)
  plant(1, 245.97, 616.14, 1.67)
}
