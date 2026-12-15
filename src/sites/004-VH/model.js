import { ExtrudeGeometry, Path, Shape } from 'three'
import { box, label, mesh } from '../../art.js'
import { mass, face, concrete, coffers } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { rect } from '../../plan-ring.js'
import { bays, blade, labs, lecture, west } from './plan.js'
import { stairs, door, joints, screen, roofPlant } from './details.js'
import { approaches } from './approaches.js'

const chalk = 0xd9d6cf
const canopy = 4.15
const half = Math.PI / 2

function block(root, ring, low, high) {
  mass(root, ring, low, high - 0.22, chalk)
  mass(root, ring, high - 0.22, high, concrete)
}

// A real aperture through the skew wall. Its lower edge remains a solid
// sill in the ground plan, so it admits light but is not a passage.
function lectureFront(root) {
  const w = Math.hypot(6.2, 6.1)
  const g = face(root, 1098.8, 353.8, -Math.atan2(6.1, 6.2))
  const cheek = new Shape()
  cheek.moveTo(0, 0)
  cheek.lineTo(w, 0)
  cheek.lineTo(w, 7.4)
  cheek.lineTo(0, 7.4)
  cheek.closePath()
  const eye = new Path()
  eye.absarc(2.8, 1.88, 1.04, 0, 2 * Math.PI, true)
  cheek.holes.push(eye)
  mesh(
    g,
    new ExtrudeGeometry(cheek, { depth: 0.31, bevelEnabled: false, curveSegments: 16 }),
    concrete,
    0,
    0,
    0,
  )
  mass(root, lecture, 0, 7.4, chalk)
  block(
    root,
    [
      [1098.8, 353.8],
      [1105, 359.9],
      [1105, 378.2],
      [1122, 378.2],
      [1122, 353.8],
    ],
    7.4,
    8.6,
  )
  // Tall recessed entry under the free edge of the roof.
  mass(root, rect(1110.2, 353.8, 1118.5, 359.9), 4.15, 7.4, chalk)
  mass(root, blade, 0, 4.15, concrete)
  box(root, glazing, 1107.6, 3.05, 359.86, 4.72, 5.95, 0.12)
  door(root, 1113, 359.9, Math.PI)
  joints(root, 1114.35, 353.8, Math.PI, 8.3, 8.6, canopy)
  joints(root, 1120.25, 353.8, Math.PI, 3.5, 8.6)
  joints(root, 1113.5, 378.2, 0, 17, 8.6)
  joints(root, 1122, 366, half, 24.4, 8.6)
  // A short link and the much taller stair stand behind the forecourt.
  box(root, concrete, 1097.6, 3.92, 369, 6.4, 0.46, 6.2)
  box(root, 0x827e75, 1097.6, 4.17, 369, 6.3, 0.08, 6.1)
  stairs(root, 1102.3, 372.1, Math.PI)
}

function lowWing(root) {
  block(root, west, 0, 5.6)
  block(root, rect(1068.4, 378.2, 1077.5, 384.3), 3.85, 5.6)
  for (const z of [378.2, 384.3]) box(root, concrete, 1071.5, 1.95, z, 0.46, 3.9, 0.46)
  door(root, 1077.5, 381.5, -half)
  door(root, 1094.4, 383.55, half)
  // Facing the turn, before the recessed doors come into sight.
  joints(root, 1097.9, 377.1, half, 10, 4)
  label(root, 'VH', 1097.946, 1.84, 380.62, 1.04, 0.66, half)
  box(root, 0xe4b957, 1097.95, 1.47, 380.62, 0.058, 0.071, 1.04)
  joints(root, 1077.5, 381.25, -half, 6.1, 3.8)
  door(root, 1068.4, 389, -half)
  joints(root, 1085.95, 353.8, Math.PI, 16.9, 5.6)
  joints(root, 1085.85, 445.4, 0, 17.1, 5.6)
  joints(root, 1094.4, 362.95, half, 18.3, 5.6)
  joints(root, 1068.4, 402.6, -half, 36.6, 5.6)
  joints(root, 1063.7, 430.32, -half, 17.15, 5.6)
  joints(root, 1071.5, 369.05, -half, 18.3, 5.6)
  label(root, 'VIERTES HAUS', 1091.7, 2.94, 353.74, 3.34, 0.44, Math.PI, null, '#39383a')
  label(root, '11110', 1091.7, 2.33, 353.74, 0.98, 0.36, Math.PI)
  for (const z of [366, 395.7, 409, 417.3])
    screen(root, z === 366 ? 1071.5 : 1068.4, z, -half, 3.1, 1.18, 3.23)
  for (let i = 0; i < 5; i++) {
    const z = 362.5 + i * 18.3
    box(root, 0xaaa99f, 1083.2, 6.31, z, 1.74, 1.42, 1.97)
    box(root, concrete, 1083.2, 7.08, z, 1.9, 0.15, 2.12)
    box(root, 0x535b60, 1083.2, 6.3, z - 1.02, 1.52, 0.9, 0.06)
  }
}

function eastFront(root, x, z, length) {
  const wall = face(root, x, z, half)
  // Set the glass back between projecting sill and head beams.
  for (const y of [5.98, 10.36]) {
    box(wall, glazing, 0, y, 0, length, 2.94, 0.14)
    for (let j = 0; j <= Math.round(length / 1.525); j++)
      box(wall, 0x47494b, j * 1.525 - length / 2, y, 0.1, 0.059, 2.96, 0.1)
    box(wall, 0x47494b, 0, y - 0.68, 0.09, length, 0.066, 0.11)
    box(wall, concrete, 0, y - 1.63, 0.06, length, 0.32, 0.44)
    box(wall, chalk, 0, y + 2.17, 0.08, length, 1.42, 0.51)
  }
}

function bar(root) {
  mass(root, labs, 0, canopy, chalk)
  block(root, rect(1094.4, 372.1, 1105, 378.2), canopy, 13.55)
  block(root, rect(1094.4, 378.2, 1111, 402.6), canopy, 13.55)
  block(root, rect(1094.4, 402.6, 1112.7, 439.3), canopy, 13.55)
  eastFront(root, 1111, 390.4, 24.4)
  eastFront(root, 1112.7, 420.95, 36.7)
  for (const z of bays) {
    box(root, concrete, 1109.6, canopy / 2, z, 0.38, canopy, 0.44)
    // The inclined knees flare toward the edge of the coffered slab.
    box(root, concrete, 1110.12, 3.61, z, 1.49, 0.26, 0.42).rotation.z = 0.78
    box(root, chalk, 1110.04, 3.99, z, 1.18, 0.4, 0.43)
  }
  for (const z of [372.1, ...bays.slice(0, 5), ...bays.slice(-3, -1)])
    box(root, concrete, 1102, canopy / 2, z, 0.42, canopy, 0.44)
  coffers(root, 1104.5, 390.4, 13, 24.4, canopy)
  coffers(root, 1111.15, 420.95, 3.1, 36.7, canopy)
  door(root, 1101, 402.6, Math.PI)
  joints(root, 1098.55, 427.1, 0, 8.3, 3.9)
  door(root, 1095.7, 427.1, 0)
  door(root, 1101, 427.1, 0)
  box(root, glazing, 1106, 1.93, 402.56, 5.52, 2.43, 0.14)
  box(root, concrete, 1106, 0.69, 402.41, 5.77, 0.24, 0.52)
  for (const z of bays.slice(5, -1)) {
    box(root, glazing, 1109.65, 1.98, z + 3.05, 0.14, 2.32, 5.41)
    box(root, concrete, 1109.75, 0.76, z + 3.05, 0.46, 0.17, 5.58)
  }
  joints(root, 1103.55, 439.3, 0, 18.3, 13.55, canopy)
  joints(root, 1099.7, 372.1, Math.PI, 10.6, 13.55, canopy)
  stairs(root, 1100, 439.3, 0)
  roofPlant(root)
}

export function viertesHaus(root, plant) {
  lowWing(root)
  lectureFront(root)
  bar(root)
  approaches(root, plant)
}
