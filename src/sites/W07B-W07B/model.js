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
import { center, halfDepth as z, halfWidth as x, jamb, recess, yaw } from './plan.js'

// One repeating fold across the vertical panels and the shorter roof runs.
// Mipmaps let it disappear into the base finish from the parking aisle.
const rib = [156, 186, 223, 248, 255, 251, 251, 250, 250, 250, 250, 250, 250, 249, 246, 232]
const map = new DataTexture(new Uint8Array(rib.flatMap((v) => [v, v, v, 255])), rib.length, 1)
map.wrapS = RepeatWrapping
map.generateMipmaps = true
map.minFilter = LinearMipmapLinearFilter
map.magFilter = LinearFilter
map.needsUpdate = true
const finish = new MeshLambertMaterial({ vertexColors: true, map })
const siding = 0xd9dcd6,
  roof = 0xb2bcc0,
  metal = 0xe5e9e5,
  shade = 0x596467,
  skirt = 0x848e8d

export function westShedB(root, plant) {
  const points = [],
    colors = [],
    uv = [],
    indices = []
  const tint = new Color()
  function face(color, a, b, c, d) {
    const first = points.length / 3
    tint.setHex(color)
    const along = a[0] === b[0] ? 2 : 0
    for (const point of d ? [a, b, c, d] : [a, b, c]) {
      points.push(...point)
      const u = color === siding ? point[along] / 0.18 : color === roof ? point[2] / 0.37 : 0.5
      uv.push(u, 0.5)
      colors.push(tint.r, tint.g, tint.b)
    }
    indices.push(first, first + 1, first + 2)
    if (d) indices.push(first, first + 2, first + 3)
  }
  function front(color, depth, left, right, lo, hi) {
    face(color, [right, lo, depth], [left, lo, depth], [left, hi, depth], [right, hi, depth])
  }

  // Low north-south ridge and two equal runs from the airborne survey.
  const ridge = 2.74,
    pitch = 0.32,
    run = 1.5,
    end = 1.84,
    fold = 0.075
  const eave = ridge - run * pitch,
    plate = ridge - x * pitch - fold,
    sill = 0.105,
    head = 2.08,
    frame = jamb + 0.066,
    lip = -z - 0.03,
    leaf = -z + recess

  front(siding, z, x, -x, sill, plate)
  front(skirt, z, x, -x, -0.04, sill)
  front(siding, -z, -x, -jamb, sill, plate)
  front(siding, -z, jamb, x, sill, plate)
  front(siding, -z, -jamb, jamb, head, plate)
  front(skirt, -z, -x, x, -0.04, sill)
  for (const s of [-1, 1]) {
    const u = s * x,
      v = s * z
    face(siding, [u, sill, v], [u, sill, -v], [u, plate, -v], [u, plate, v])
    face(skirt, [u, -0.04, v], [u, -0.04, -v], [u, sill, -v], [u, sill, v])
    face(siding, [-u, plate, v], [u, plate, v], [0, ridge - fold, v])

    // The edge flashing wraps around the wall corners, just under the soffit.
    const side = u + s * 0.009
    for (const corner of [-1, 1]) {
      const start = corner * (x - 0.04)
      front(metal, v + s * 0.009, start + s * 0.04, start - s * 0.04, sill, plate)
      const mid = corner * (z - 0.04),
        p = mid + s * 0.04,
        q = mid - s * 0.04
      face(metal, [side, sill, p], [side, sill, q], [side, plate, q], [side, plate, p])
    }

    const a = -s * end,
      b = s * end,
      edge = s * run
    face(roof, [0, ridge, a], [0, ridge, b], [edge, eave, b], [edge, eave, a])
    face(shade, [0, ridge - fold, b], [0, ridge - fold, a], [edge, eave - fold, a], [edge, eave - fold, b])
    face(metal, [edge, eave, a], [edge, eave, b], [edge, eave - fold, b], [edge, eave - fold, a])
    face(metal, [0, ridge, a], [edge, eave, a], [edge, eave - fold, a], [0, ridge - fold, a])
    face(metal, [edge, eave, b], [0, ridge, b], [0, ridge - fold, b], [edge, eave - fold, b])
    const cap = ridge + 0.014,
      low = cap - 0.11 * pitch
    face(metal, [0, cap, a], [0, cap, b], [s * 0.11, low, b], [s * 0.11, low, a])

    // Return both sides of the frame to the recessed, closed leaf.
    const j = s * jamb,
      outer = s * frame,
      near = s > 0 ? lip : leaf,
      far = s > 0 ? leaf : lip
    face(shade, [j, sill, near], [j, sill, far], [j, head, far], [j, head, near])
    front(metal, lip, Math.min(j, outer), Math.max(j, outer), sill, head)
    const l = s > 0 ? -z : lip,
      r = s > 0 ? lip : -z
    face(skirt, [outer, sill, l], [outer, sill, r], [outer, head + 0.065, r], [outer, head + 0.065, l])
  }
  front(metal, lip, -frame, frame, head, head + 0.065)
  face(
    metal,
    [-frame, head + 0.065, lip],
    [-frame, head + 0.065, -z],
    [frame, head + 0.065, -z],
    [frame, head + 0.065, lip],
  )
  face(shade, [-jamb, head, lip], [jamb, head, lip], [jamb, head, leaf], [-jamb, head, leaf])
  front(shade, leaf, -jamb, jamb, sill, head)
  front(0xacb9ba, leaf - 0.006, -jamb + 0.016, jamb - 0.016, sill + 0.012, head - 0.018)
  front(skirt, leaf - 0.012, -jamb + 0.02, jamb - 0.02, sill + 0.02, sill + 0.15)
  front(shade, leaf - 0.015, -0.48, -0.41, 0.95, 1.135)
  front(metal, leaf - 0.037, -0.465, -0.32, 1.045, 1.08)

  // Short beveled sill meets the shared apron. No second layer of pavement.
  const toe = -z - 0.52
  face(0xbcbcb1, [-frame, 0.04, toe], [-frame, sill, leaf], [frame, sill, leaf], [frame, 0.04, toe])
  front(skirt, toe, -frame, frame, -0.04, 0.04)
  for (const s of [-1, 1]) {
    const j = s * frame
    const a = [j, 0.04, toe],
      b = [j, sill, leaf]
    const [p, q] = s > 0 ? [a, b] : [b, a]
    face(skirt, p, q, [j, -0.04, q[2]], [j, -0.04, p[2]])
  }

  const geometry = new BufferGeometry()
  geometry.setIndex(indices)
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geometry.computeVertexNormals()
  const shed = mesh(root, geometry, finish, center[0], 0, center[1])
  shed.rotation.y = yaw
  shed.userData.staticPanels = true
  shed.castShadow = shed.receiveShadow = true
  plant(1, 270.05, 614.98, 3.65)
}
