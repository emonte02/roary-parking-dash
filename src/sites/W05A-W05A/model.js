import { BufferGeometry, Float32BufferAttribute } from 'three'
import { box, combine, group, labelPanel, mesh } from '../../art.js'
import { center, yaw, halfLength as x, halfDepth as z, pier, projection, opening, inset } from './plan.js'

const sand = 0xd9d5bc,
  limestone = 0xebe6d1
const soffit = 2.39,
  eave = 2.65
const run = 1.98,
  ridge = 1.11,
  end = ridge + run,
  rise = 0.6

// Independent faces give the two triangular hips their own sun normals.
function hipRoof(g, skin) {
  const positions = []
  for (const side of [-1, 1]) {
    const a = [-side * end, eave, side * run],
      b = [side * end, eave, side * run]
    const left = [-side * ridge, eave + rise, 0],
      right = [side * ridge, eave + rise, 0]
    positions.push(...a, ...b, ...right, ...right, ...left, ...a)
    positions.push(...b, side * end, eave, -side * run, ...right)
  }
  const roof = new BufferGeometry()
  roof.setAttribute('position', new Float32BufferAttribute(positions, 3))
  roof.computeVertexNormals()
  // Match the shared panel attributes so the hips and surface details
  // can share one untextured draw.
  roof.setAttribute('uv', new Float32BufferAttribute(new Array((positions.length / 3) * 2).fill(0), 2))
  mesh(skin, roof, 0xcedad3, 0, 0, 0)
  box(g, 0x82908e, 0, (soffit + eave) / 2, 0, 2 * end, eave - soffit, 2 * run)
  box(g, 0xe0e4dc, 0, eave - 0.04, 0, 2 * end + 0.045, 0.08, 2 * run + 0.045)
  // Lower return facing W06. Keep the underside above walking clearance.
  box(g, 0x697877, 0, 2.33, -run + 0.076, 2 * end, 0.14, 0.15)
  box(g, 0xe0e4dc, 0, eave + rise, 0, 2 * ridge + 0.06, 0.043, 0.13)
  for (const i of [-1, 1]) {
    for (const j of [-1, 1]) {
      const seam = box(
        g,
        0xdce3df,
        i * (ridge + run / 2),
        eave + rise / 2,
        (j * run) / 2,
        0.084,
        0.037,
        Math.hypot(run, run, rise),
      )
      seam.userData.detailDistance = 37
      seam.rotation.order = 'YXZ'
      seam.rotation.y = Math.atan2(i, j)
      seam.rotation.x = Math.atan2(rise, run * Math.SQRT2)
    }
  }
}

// A continuous shadow under the soffit and a darker splash course stop
// at the square returns. Plane details keep the collision faces flush.
function courses(g, u, v, angle, width) {
  const face = group(g, u, 0, v)
  face.rotation.y = angle
  mesh(face, labelPanel, 0x999681, 0, 0.195, 0.006, width, 0.2)
  mesh(face, labelPanel, 0xbdb89e, 0, 2.22, 0.006, width, 0.34)
  mesh(face, labelPanel, 0x817e6f, 0, 2.33, 0.01, width, 0.12)
  mesh(face, labelPanel, 0xaca891, 0, 1.34, 0.005, width, 0.028)
}

function threshold(g, skin) {
  const face = group(g, 0, 0, -z + inset)
  face.rotation.y = Math.PI
  const panel = group(skin, 0, 0, -z + inset)
  panel.rotation.y = Math.PI
  // The opening reads as a recessed, closed panel from the return.
  mesh(panel, labelPanel, 0x414946, 0, 1.14, 0.004, opening, 2.04)
  mesh(panel, labelPanel, 0x828e8a, 0, 1.125, 0.012, opening - 0.1, 1.95)
  mesh(panel, labelPanel, 0x656f6d, 0, 0.242, 0.018, opening - 0.12, 0.16)
  for (const i of [-1, 1]) box(face, 0x938f7d, i * (opening / 2 - 0.014), 1.14, inset / 2, 0.028, 2.04, inset)
  box(face, 0x645f54, 0, 2.145, inset / 2, opening - 0.056, 0.06, inset)
  box(face, 0xc7c2ab, 0, 2.197, inset + 0.022, opening + 0.18, 0.055, 0.112)
  for (const trim of face.children) trim.userData.detailDistance = 40
}

export function westFiveA(root) {
  const g = group(root, center[0], 0, center[1])
  g.rotation.y = yaw
  box(g, sand, 0, soffit / 2, inset / 2, 2 * x, soffit, 2 * z - inset)
  const width = x - opening / 2
  for (const i of [-1, 1]) {
    box(g, sand, i * (x - width / 2), soffit / 2, -z + inset / 2, width, soffit, inset)
    for (const j of [-1, 1]) {
      box(
        g,
        limestone,
        i * (x + projection - pier / 2),
        soffit / 2,
        j * (z + projection - pier / 2),
        pier,
        soffit,
        pier,
      )
    }
  }
  box(g, limestone, 0, (soffit + 2.17) / 2, -z + inset / 2, opening, soffit - 2.17, inset)
  box(g, 0xbebbad, 0, 0, 0, x * 2 + 0.22, 0.19, z * 2 + 0.22)
  box(g, 0xcecabc, 0, 0, -1.99, 1.78, 0.26, 1.7)
  for (const part of g.children)
    if (part.scale.x < 0.4 || part.scale.z < 0.4) part.userData.detailDistance = 57
  const skin = group(g)
  const wallEnd = x + projection - pier
  courses(skin, 0, z, 0, 2 * wallEnd)
  for (const i of [-1, 1]) {
    courses(skin, i * x, 0, (i * Math.PI) / 2, 2 * (z + projection - pier))
    courses(skin, (i * (wallEnd + opening / 2)) / 2, -z, Math.PI, wallEnd - opening / 2)
  }
  threshold(g, skin)
  hipRoof(g, skin)
  return combine(skin)
}
