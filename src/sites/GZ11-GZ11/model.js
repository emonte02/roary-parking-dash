import { box, group } from '../../art.js'
import { picnicMaterial } from '../../picnic-material.js'
import { surfaces } from '../../picnic-surfaces.js'

// Southern shelter beside Panther Garage. Campus +Z points south.
const east = 507.18,
  south = 355.15,
  turn = 0.0071
const halfWidth = 2.59,
  halfLength = 3.81,
  ridge = halfLength - halfWidth,
  peak = 3.5,
  pitch = 0.31,
  eave = peak - pitch * halfWidth,
  fold = 0.095
const frame = 0x28435b,
  trim = 0x435f73,
  panel = 0x809eb6,
  lining = 0xd2dce0

// The camera index accepts thin horizontal barriers in world coordinates.
// Follow the four hips up in nested rectangles so the camera can rise
// above the eave when walking directly below the ridge.
function roofBarriers() {
  const strips = []
  const c = Math.cos(turn),
    s = Math.sin(turn)
  function edge(x, z, length, angle, y) {
    strips.push([east + x * c - z * s, south + x * s + z * c, length, angle - turn, y - fold, y])
  }
  for (let i = 0; i < 8; i++) {
    const x = (halfWidth * (i + 0.5)) / 8
    const z = ridge + x
    const y = peak - pitch * x
    for (const side of [-1, 1]) {
      edge(side * x, 0, 2 * z, Math.PI / 2, y)
      edge(0, side * z, 2 * x, 0, y)
    }
  }
  return strips
}

function canopy(face) {
  function slope(...top) {
    const bottom = top.map(([x, y, z]) => [x, y - fold, z])
    face(panel, top)
    face(trim, [bottom[0], bottom[1], top[1], top[0]])
    face(lining, bottom.reverse())
  }
  for (const side of [-1, 1]) {
    const x = halfWidth * side,
      z = halfLength * side,
      r = ridge * side
    slope([-x, eave, z], [x, eave, z], [0, peak, r])
    slope([x, eave, z], [x, eave, -z], [0, peak, -r], [0, peak, r])
  }
  // Keep the slab top just above the shared walk and below step height.
  const corners = [
    [-halfWidth, 0.015, -halfLength],
    [-halfWidth, 0.015, halfLength],
    [halfWidth, 0.015, halfLength],
    [halfWidth, 0.015, -halfLength],
  ]
  face(0xd3cabb, corners)
  for (const [i, a] of corners.entries()) {
    const b = corners[(i + 1) % corners.length]
    face(0x988e80, [[a[0], -0.07, a[2]], [b[0], -0.07, b[2]], b, a])
  }
}

// Crosswise picnic sets leave a central passage from the shop and a
// longitudinal aisle on each side. Keep seats in the same index as posts.
function picnic(pad, z) {
  const top = 0x426983,
    leg = 0x536067
  box(pad, top, 0, 0.745, z, 1.76, 0.07, 0.76)
  for (const side of [-1, 1]) {
    box(pad, top, 0, 0.45, z + 0.725 * side, 1.76, 0.07, 0.38)
    const x = 0.63 * side
    box(pad, leg, x, 0.375, z, 0.095, 0.08, 1.65).userData.detailDistance = 14
    for (const foot of [-1, 1]) {
      const bar = box(pad, leg, x, 0.365, z + foot * 0.395, 0.085, 0.79, 0.085)
      bar.rotation.x = -foot * 0.47
      bar.userData.detailDistance = 14
    }
  }
}

export function gazeboEleven(root, { join = false } = {}) {
  const pad = group(root, east, 0, south)
  pad.rotation.y = -turn
  if (!join) {
    const { panel, finish } = surfaces()
    canopy(panel)
    const lip = eave - fold
    const roof = finish(
      picnicMaterial(halfWidth, halfLength, eave, peak, lip, ridge),
      halfWidth,
      halfLength,
      lip,
      peak,
    )
    roof.userData.barriers = roofBarriers()
    pad.add(roof)
  }
  const postX = 2.09,
    postZ = 3.31
  box(pad, frame, 0, peak - fold - 0.08, 0, 0.16, 0.17, 2 * ridge).userData.detailDistance = 14
  for (const end of [-1, 1]) {
    const z = postZ * end
    picnic(pad, 1.83 * end)
    for (const side of [-1, 1]) {
      box(pad, frame, side * postX, 1.29, z, 0.18, 2.58, 0.18)
      box(pad, trim, side * postX, 0.095, z, 0.42, 0.16, 0.42).userData.detailDistance = 16
      const run = Math.SQRT2 * postX
      const rise = pitch * postX
      const hip = box(
        pad,
        trim,
        (side * postX) / 2,
        peak - fold - 0.08 - rise / 2,
        end * (ridge + postX / 2),
        Math.hypot(run, rise),
        0.17,
        0.14,
      )
      hip.userData.detailDistance = 10
      hip.rotation.set(0, -Math.atan2(end, side), -Math.atan2(rise, run), 'YXZ')
    }
    box(pad, frame, 0, 2.62, z, 2 * postX - 0.18, 0.22, 0.18)
    box(pad, frame, postX * end, 2.62, 0, 0.18, 0.22, 2 * postZ + 0.18)
  }
  if (join) return { east, south, turn, canopy, barriers: roofBarriers() }
}
