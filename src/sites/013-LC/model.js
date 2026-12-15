import { ConeGeometry, ExtrudeGeometry, Shape } from 'three'
import { box, mesh } from '../../art.js'
import { mass } from '../../core-art.js'
import { approaches } from './approaches.js'
import { elevations } from './elevations.js'
import { arcade, bay, endPier, hall, piers, pierWidth, shaft, tower } from './plan.js'

const ivory = 0xf1efe7,
  stone = 0xc9c7bb,
  recess = 0xb1ada1,
  copper = 0xb46c46,
  frame = 0x293942

function roofs(p) {
  // Miami-Dade 50757. The southwest return rises above the large
  // membrane. The lower, open north hood has its own roof datum.
  box(p, ivory, 846, 8.04, 556.46, 27.44, 8.22, 24.36)
  box(p, 0x9e9b90, 846, 12.28, 556.46, 27.45, 0.26, 24.37)
  // Patched runs of the weathered membrane and low vent curb.
  box(p, 0x929084, 841.28, 12.414, 556.85, 1.1, 0.01, 22.52)
  box(p, 0x969485, 848.21, 12.416, 560.87, 14.98, 0.011, 0.64)
  box(p, 0x807f77, 850.73, 12.49, 560.88, 1.17, 0.15, 1.04)
  box(p, 0xafaea4, 850.73, 12.59, 560.88, 1.22, 0.07, 1.09)
  for (const x of [832.34, 859.66]) box(p, ivory, x, 12.32, 556.46, 0.24, 0.52, 24.48)
  for (const z of [544.34, 568.58]) box(p, ivory, 846, 12.32, z, 27.21, 0.52, 0.24)
  box(p, ivory, 835.4, 8.78, 569.49, 9.6, 9.68, 1.98)
  box(p, stone, 831.47, 8.75, 566.85, 1.74, 9.64, 3.35)
  box(p, 0xd2d0c9, 835.41, 13.61, 569.51, 9.24, 0.025, 1.59)
  box(p, copper, 838.98, 13.76, 569.4, 0.82, 0.32, 0.92)
  box(p, ivory, 840.1, 10.82, 542.82, 24.2, 0.48, 3.62)
  box(p, recess, 840.1, 10.54, 542.82, 24.16, 0.085, 3.55)
}

function stair(p) {
  mass(p, tower, 0, 12.64, ivory)
  mass(p, shaft, 0, 12.72, stone)
  box(p, ivory, 855.24, 8.25, 540.48, 1.68, 8.6, 2.05)
  // The square hip and the short east-west barrel have distinct profiles
  // when seen end-on from the law walk.
  const hip = new ConeGeometry(Math.SQRT2, 1.03, 4, 1, false, Math.PI / 4).toNonIndexed()
  hip.computeVertexNormals()
  mesh(p, hip, copper, 858.35, 13.155, 539.37, 2.14, 1, 2.05)
  const curve = new Shape()
  curve.absellipse(0, 0, 1.18, 0.91, 0, Math.PI)
  curve.closePath()
  const vault = new ExtrudeGeometry(curve, { depth: 2.82, curveSegments: 8, bevelEnabled: false })
  mesh(p, vault, copper, 851.52, 12.72, 540.51).rotation.y = Math.PI / 2
}

function gallery(p) {
  // A shallow segmental soffit leaves the full opening below the
  // springing. Only the five piers occupy the floor of the arcade.
  const span = bay - pierWidth
  const arch = new Shape()
  arch.moveTo(0, 2.51)
  arch.quadraticCurveTo(span / 2, 4.41, span, 2.51)
  arch.lineTo(span, 3.79)
  arch.lineTo(0, 3.79)
  arch.closePath()
  const lintel = new ExtrudeGeometry(arch, { depth: 0.55, bevelEnabled: false, curveSegments: 10 })
  for (const [i, x] of arcade.entries()) {
    mass(p, piers[i], 0, 7.55, ivory)
    box(p, frame, x, 9.27, 541.58, 0.097, 2.58, 0.097)
    if (i) mesh(p, lintel, ivory, arcade[i - 1] + pierWidth / 2, 0, 541.29)
  }
  box(p, ivory, 829.68, 3.86, 544.33, 3.31, 0.4, 0.48)
  mass(p, endPier, 0, 7.64, ivory)
  for (const y of [3.96, 7.89]) {
    box(p, ivory, 842.2, y - 0.23, 542.82, 28.4, 0.46, 3.11)
    box(p, stone, 842.2, y - 0.477, 542.82, 28.32, 0.046, 3.06)
    box(p, ivory, 839.74, y + 0.1, 541.47, 23.47, 0.25, 0.38)
  }
}

export function laborCenter(root, plant, wings, mainFaces) {
  mass(root, hall, 0, 3.94, stone)
  roofs(root)
  stair(root)
  gallery(root)
  elevations(root)
  approaches(root, plant)
}
