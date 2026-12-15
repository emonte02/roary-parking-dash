import { BufferGeometry, Color, Float32BufferAttribute, MeshLambertMaterial } from 'three'
import { mesh } from '../../art.js'
import { center, halfLength as end, halfWidth as side, yaw } from './plan.js'

const finish = new MeshLambertMaterial({ vertexColors: true })
const siding = 0xd4d1c7,
  steel = 0xd4dfe3,
  trim = 0xf2f1e9,
  shade = 0x858e90,
  joint = 0x48575c,
  seam = 0xb3b2aa,
  base = 0.1,
  grade = -0.065

// Both sheds have the same low east-west ridge. Keep each one in a
// single opaque mesh, with sharp normals at the eaves and folded returns.
export function shedB(root, plant) {
  const positions = [],
    colors = [],
    indices = []
  const tint = new Color()
  function face(color, ...points) {
    const i = positions.length / 3
    tint.setHex(color)
    for (const point of points) {
      positions.push(...point)
      colors.push(tint.r, tint.g, tint.b)
    }
    indices.push(i, i + 1, i + 2)
    if (points.length === 4) indices.push(i, i + 2, i + 3)
  }
  function gable(color, x, a, b, low, high) {
    face(color, [x, low, a], [x, high, a], [x, high, b], [x, low, b])
  }
  function flank(color, z, a, b, low, high) {
    face(color, [a, low, z], [b, low, z], [b, high, z], [a, high, z])
  }

  const reach = 2.35,
    run = 1.66,
    ridge = 2.96,
    eave = 2.4,
    fold = 0.085
  const pitch = (ridge - eave) / run
  const head = ridge - fold - pitch * side
  const door = 0.575,
    frame = 0.075,
    jamb = door + frame,
    lintel = 2.12,
    top = lintel + frame,
    leaf = end - 0.03,
    front = end + 0.055
  gable(siding, -end, side, -side, base, head)
  gable(siding, end, -side, side, lintel, head)
  for (const sign of [-1, 1]) {
    const x = sign * end,
      z = sign * side
    flank(siding, z, -x, x, base, head)
    flank(shade, z, -x, x, grade, base)
    gable(siding, end, Math.min(z, sign * door), Math.max(z, sign * door), base, lintel)
    gable(shade, x, -z, z, grade, base)
    face(siding, [x, head, -z], [x, ridge - fold, 0], [x, head, z])

    const a = sign * reach,
      b = sign * run
    face(steel, [-a, ridge, 0], [-a, eave, b], [a, eave, b], [a, ridge, 0])
    face(shade, [a, ridge - fold, 0], [a, eave - fold, b], [-a, eave - fold, b], [-a, ridge - fold, 0])
    flank(trim, b, -a, a, eave - fold, eave)
    // A folded ridge, with shallow joints running down the sheets.
    const cap = sign * 0.106,
      hem = ridge - pitch * Math.abs(cap)
    face(trim, [-a, ridge + 0.018, 0], [-a, hem, cap], [a, hem, cap], [a, ridge + 0.018, 0])
    for (let i = -3; i <= 3; i++) {
      const u = 0.59 * i,
        w = sign * 0.009
      face(
        0xc1ccd0,
        [u - w, ridge + 0.004, 0],
        [u - w, eave + 0.004, b],
        [u + w, eave + 0.004, b],
        [u + w, ridge + 0.004, 0],
      )
    }
    for (const t of [-reach, reach]) {
      const edge = [
        [t, ridge - fold, 0],
        [t, ridge, 0],
        [t, eave, b],
        [t, eave - fold, b],
      ]
      face(trim, ...(t * sign > 0 ? edge : edge.reverse()))
    }

    // Fold the corner trim onto each gable. Both long walls stay opaque.
    const outside = z + sign * 0.006,
      band = head - 0.066
    for (const t of [-end, end]) {
      const corner = Math.sign(t) * (end - 0.04)
      flank(trim, outside, corner - sign * 0.04, corner + sign * 0.04, base, head)
    }
    for (let i = -5; i <= 5; i++) {
      const u = i * 0.34
      flank(seam, outside, u - sign * 0.009, u + sign * 0.009, base, band)
    }
    flank(0xa29f95, outside, -x + sign * 0.08, x - sign * 0.08, band, head)
    const g = x + sign * 0.006
    for (const t of [-side, side]) {
      const v = Math.sign(t) * (side - 0.04)
      gable(trim, g, v - sign * 0.04, v + sign * 0.04, base, head)
      for (const offset of [0.16, 0.5, 0.84, 1.18]) {
        const u = Math.sign(t) * offset
        const low = sign > 0 && offset < jamb ? top : base
        gable(seam, g, u - sign * 0.009, u + sign * 0.009, low, ridge - fold - pitch * offset)
      }
    }

    // Jamb returns enclose a single recessed, closed leaf to the east.
    const inner = sign * door,
      outer = sign * jamb
    gable(trim, front, Math.min(inner, outer), Math.max(inner, outer), base, lintel)
    flank(shade, inner, sign > 0 ? front : leaf, sign > 0 ? leaf : front, base, lintel)
    flank(trim, outer, sign > 0 ? end : front, sign > 0 ? front : end, base, top)
  }

  gable(trim, front, -jamb, jamb, lintel, top)
  face(trim, [end, top, -jamb], [end, top, jamb], [front, top, jamb], [front, top, -jamb])
  face(shade, [leaf, lintel, -door], [front, lintel, -door], [front, lintel, door], [leaf, lintel, door])
  gable(joint, leaf, -door, door, base, lintel)
  gable(0xb5bfc0, leaf + 0.005, -door + 0.017, door - 0.017, base + 0.02, lintel - 0.016)
  for (const y of [0.36, 1.12, 1.88])
    gable(joint, end + 0.009, door - 0.09, door + 0.015, y - 0.032, y + 0.032)
  gable(joint, end + 0.007, -0.51, -0.43, 0.96, 1.15)
  gable(trim, end + 0.015, -0.48, -0.33, 1.04, 1.075)

  // Taper only the attached sill, stopping short of the shared apron walk.
  const toe = end + 0.55,
    lip = 0.055
  face(shade, [leaf, base, -door], [leaf, base, door], [end, base, door], [end, base, -door])
  face(0xc9c6bb, [end, base, -jamb], [end, base, jamb], [toe, lip, jamb], [toe, lip, -jamb])
  gable(shade, toe, -jamb, jamb, grade, lip)
  for (const sign of [-1, 1]) {
    const z = sign * jamb
    const edge = [
      [end, grade, z],
      [toe, grade, z],
      [toe, lip, z],
      [end, base, z],
    ]
    face(shade, ...(sign > 0 ? edge : edge.reverse()))
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  mesh(root, geometry, finish, center[0], 0, center[1]).rotation.y = yaw
}
