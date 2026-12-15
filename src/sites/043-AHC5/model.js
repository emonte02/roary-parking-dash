import { InstancedMesh, Matrix4 } from 'three'
import { box, cyl, label, labelPanel } from '../../art.js'
import { glazing } from '../../materials.js'
import { mass, windowGrid, face } from '../../core-art.js'
import { half, along, pearl, silver, alloy } from '../../health-art.js'
import { AHC5, court, crescent, outside } from './plan.js'
import { plaza } from './approach.js'

const chalk = 0xf4f4ef,
  reveal = 0xc4c6c3,
  mullion = 0x344c55,
  roof = 0xc7c8c4

function nameplate(g, x, y, z) {
  label(g, 'Academic Health Center 5', x, y, z, 4.35, 0.39, 0, null, '#414e58')
  label(g, 'AHC5', x - 1.67, y - 0.46, z, 1, 0.38, 0, null, '#414e58')
}

function pair(g, x) {
  box(g, silver, x, 1.32, 0.17, 2.15, 2.64, 0.12)
  for (const s of [-1, 1]) {
    box(g, glazing, x + s * 0.51, 1.36, 0.24, 0.94, 2.36, 0.05)
    box(g, pearl, x + s * 0.14, 1.28, 0.31, 0.046, 0.72, 0.06)
    box(g, alloy, x + s * 0.51, 1.1, 0.28, 1, 0.06, 0.04)
  }
}

// Raised north bar. A deep, solid apron hangs in front of the walk at
// level two. The continuous upper curtain wall steps back behind it.
function street(root) {
  const [ground] = AHC5
  mass(root, ground, 0, 4.45, reveal)
  mass(
    root,
    [
      [1397, 241.3],
      [1401.65, 235.9],
      [1454.45, 235.9],
      [1454.45, 241.55],
      [1458.5, 241.55],
      [1458.5, 252],
      [1403.8, 252],
    ],
    4.45,
    9.85,
    chalk,
  )
  for (const x of [1402.1, 1411.3, 1420.5, 1429.7, 1438.9, 1448.1, 1454.1])
    cyl(root, pearl, x, 2.25, 236.55, 0.36, 4.5)
  for (let i = 0; i < 35; i++) {
    const x = 1402.25 + i * 1.5
    box(root, reveal, x, 7.22, 235.88, 0.035, 5.22, 0.06)
  }
  box(root, 0xb4b8b8, 1428, 4.55, 235.98, 52.6, 0.15, 0.25)
  box(root, alloy, 1428.15, 9.93, 236.98, 52.55, 0.23, 2.13)
  // Narrow reveals at the street soffit and a dark plinth behind the palms.
  box(root, 0x949897, 1429.8, 0.21, 241.52, 56.81, 0.42, 0.12)
  for (let i = 0; i < 12; i++) {
    const x = 1403.45 + i * 4.72
    box(root, 0xaeb1b0, x, 2.25, 241.53, 0.037, 4.4, 0.08)
    box(root, silver, x, 4.41, 238.68, 0.46, 0.07, 0.46)
    box(root, pearl, x, 4.37, 238.68, 0.31, 0.04, 0.31)
  }
  const lobby = face(root, 1465, 244.75, half)
  box(root, chalk, 1461.75, 14.86, 244.75, 6.5, 20.9, 14.5)
  windowGrid(lobby, 0, 11.86, 0.02, 14.48, 23.72, 10, 13, mullion, 0.068)
  for (const x of [-5.55, 3.1, 5.3]) pair(lobby, x)
  box(root, chalk, 1461.75, 12.94, 237.52, 6.68, 25.88, 0.35)
  nameplate(face(root, 1461.8, 237.3, Math.PI), 0, 4.17, 0)
  const upper = [
    [1397, 241.3],
    [1401.65, 235.9],
    [1403.5, 235.9],
    [1403.5, 238.1],
    [1458.6, 238.1],
    [1458.6, 252],
    [1403.8, 252],
  ]
  mass(root, upper, 9.85, 24.7, chalk)
  const front = face(root, 1430.95, 238.1, Math.PI)
  windowGrid(front, 0, 16.85, 0, 54.83, 13.65, 36, 9, mullion, 0.075)
  for (const y of [14.6, 19.05]) box(front, mullion, 0, y, 0.135, 54.87, 0.44, 0.12)
  box(front, pearl, 2.05, 24.18, 1.02, 51.1, 1.12, 2.34)
  box(front, reveal, 2.05, 23.57, 1.08, 51.1, 0.13, 2.2)
  const west = along(root, upper.at(-1), upper[0])
  windowGrid(west, 0, 16.85, 0, 11.9, 12.95, 8, 9, mullion, 0.075)
  for (const y of [10.3, 14.65, 19.1, 23.55]) box(west, pearl, 0, y, 0.36, 12.48, 0.59, 0.87)
  box(root, roof, 1429.8, 24.76, 244.97, 50.45, 0.16, 12.45)
  // The high connection is above the west throat, not a ground wall.
  mass(
    root,
    [
      [1403.4, 251.9],
      [1425.55, 251.9],
      [1425.55, 255.45],
      [1405.6, 255.45],
    ],
    4.46,
    24.7,
    chalk,
  )
  const inner = face(root, 1439.85, 252)
  windowGrid(inner, 0, 2.1, 0, 50, 4.2, 33, 2, mullion, 0.062)
  pair(inner, -23.84)
  for (let j = 0; j < 4; j++) {
    const y = 7.15 + j * 4.58
    box(inner, glazing, 1.05, y, 0.04, 30.55, 3.65, 0.15)
    box(inner, chalk, 1.05, y + 2.27, 0.13, 30.56, 0.95, 0.4)
  }
  windowGrid(inner, 20.6, 14, 0.03, 9.38, 19.3, 6, 11, mullion, 0.075)
}

// Each advancing tier has its own radius, soffit and end return. The
// narrow outer lights and broad inner ribbons face different directions.
function south(root) {
  mass(root, AHC5[1], 0, 3.15, chalk)
  const tiers = [
    [3.15, 9.8, 84.98],
    [9.8, 14.42, 85.36],
    [14.42, 19.08, 85.67],
    [19.08, 25.2, 86.03],
  ]
  // Keep all four tiers together even though the arc crosses a tile edge.
  const count = 38
  const panes = new InstancedMesh(labelPanel, glazing, tiers.length * count)
  root.add(panes)
  const transform = new Matrix4(),
    scale = new Matrix4()
  let index = 0
  for (const [bottom, top, r] of tiers) {
    mass(root, crescent(r, true), bottom, top, chalk)
    // Slim returns leave a line of shadow below each projecting row.
    for (let i = 0; i < 19; i++) {
      const a = 0.839 - ((0.839 - 0.158) * (i + 0.5)) / 19
      const [x, z] = outside(a, r - 0.025)
      const ledge = face(root, x, z, -a)
      box(ledge, 0xb1b3b1, 0, bottom - 0.045, -0.105, r * 0.036, 0.09, 0.37)
    }
    for (let i = 0; i < count; i++) {
      const a = 0.839 - ((0.839 - 0.158) * (i + 0.5)) / count
      // Only the exterior glass is exposed. The arc behind it is solid.
      const [x, z] = outside(a, r + 0.042)
      scale.makeScale(0.765, top - bottom - 0.07, 1)
      transform.makeRotationY(-a).multiply(scale)
      panes.setMatrixAt(index++, transform.setPosition(x, (bottom + top) / 2, z))
    }
  }
  for (let j = 0; j < 5; j++) {
    const a = 0.18 + j * 0.035
    const [x, z] = outside(a, 84.35)
    box(face(root, x, z, -a), glazing, 0, 1.58, 0, 0.81, 3.1, 0.09)
  }
  for (let j = 0; j < 6; j++) {
    const [x, z] = outside(0.245 + j * 0.108, 84.56)
    cyl(root, pearl, x, 1.58, z, 0.34, 3.16)
  }
  for (let i = 0; i < court.length - 1; i++) {
    const a = court[i],
      b = court[i + 1],
      w = Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.018
    const wall = along(root, a, b)
    box(wall, glazing, 0, 2.62, 0.02, w, 0.81, 0.11)
    box(wall, pearl, 0, 2.16, 0.14, w, 0.12, 0.32)
    for (const [bottom, top] of tiers) {
      box(wall, glazing, 0, (bottom + top) / 2 + 0.1, 0.045, w, top - bottom - 1.14, 0.13)
      box(wall, pearl, 0, bottom + 0.08, 0.14, w + 0.04, 1.02, 0.39)
    }
  }
  const slot = along(root, AHC5[1][0], court[0])
  windowGrid(slot, 0, 2.14, 0, 16.35, 4.16, 11, 2, mullion, 0.064)
  pair(slot, -7.05)
  const southDoor = along(root, court.at(-2), court.at(-1))
  pair(southDoor, 0.33)
  // The narrow blue slot and the low service doors are on the SE blade.
  box(root, chalk, 1468.96, 13.09, 285.58, 8.52, 26.18, 3.12)
  const blade = face(root, 1473.22, 285.58, half)
  windowGrid(blade, 0.28, 14.5, 0, 1.42, 23.12, 1, 12, mullion, 0.055)
  box(blade, silver, 0.28, 1.47, 0.02, 1.46, 2.94, 0.095)
  box(blade, alloy, 0.28, 1.49, 0.08, 0.035, 2.95, 0.04)
  nameplate(root, 1468.78, 4.8, 287.18)
  const corner = face(root, 1470.55, 280.94, half)
  windowGrid(corner, 0, 4.73, 0.02, 6.12, 9.44, 4, 6, mullion, 0.067)
  box(corner, chalk, 0, 9.54, 0.56, 6.12, 0.68, 1.45)
  for (const [bottom, top, r] of tiers) {
    const [x, z] = outside(0.158, r)
    const end = along(root, [1464.72, 287.1], [x, z])
    const w = Math.hypot(z - 287.1, x - 1464.72)
    box(end, glazing, w / 2 - 0.44, (top + bottom) / 2, 0.05, 0.79, top - bottom - 0.09, 0.14)
    box(end, reveal, 0, bottom + 0.07, 0.07, w, 0.12, 0.19)
  }
  const end = along(root, [1409, 261.65], [1403.4, 255.15])
  windowGrid(end, 0, 13.85, 0, 7.86, 19.66, 5, 11, mullion, 0.07)
  box(root, roof, 1417.35, 25.35, 258.3, 14.3, 0.32, 5.14)
  box(root, alloy, 1419.7, 25.57, 258.34, 7.6, 0.19, 3.55)
}

// The opaque east cheek belongs to the projecting room, not to the
// glass wall behind the blades. The centre of the stair shaft stays open.
function east(root) {
  box(root, chalk, 1463.37, 17.04, 265, 15.22, 15.22, 26.4)
  box(root, chalk, 1463.36, 10.03, 264.9, 17.01, 1.26, 27.45)
  // Divide the whole opening into bays with equal half bays at the ends.
  const start = 252.21,
    finish = court.at(-1)[1]
  const fins = face(root, 1471, (start + finish) / 2, half)
  box(fins, glazing, 0, 17.69, 0, 25.95, 14.25, 0.15)
  for (let i = 0; i < 17; i++) {
    const x = ((i - 8) * (finish - start)) / 17
    box(fins, chalk, x, 17.66, 0.73, 0.23, 14.35, 1.44).rotation.y = 0.1
    box(fins, 0xd9dcd7, x + 0.072, 17.66, 1.45, 0.238, 14.35, 0.03)
  }
  box(fins, pearl, 0, 24.77, 0.12, 26.34, 0.37, 3.01)
  box(fins, pearl, 0, 10.05, 0.85, 26.34, 1.26, 1.52)
  const garden = face(root, 1455.76, 263, -half)
  for (let j = 0; j < 3; j++) {
    box(garden, glazing, 0, 12.24 + 4.62 * j, 0.02, 22, 3.78, 0.16)
    box(garden, pearl, 0, 14.52 + 4.62 * j, 0.13, 22, 0.95, 0.42)
  }
  windowGrid(garden, -9.46, 17.14, 0.09, 2.94, 15.4, 2, 9, mullion, 0.068)
  for (const x of [1459, 1469.25])
    for (const z of [251.55, 260.8, 270]) cyl(root, pearl, x, 4.74, z, 0.399, 9.48)
  box(root, roof, 1463.6, 24.7, 264.65, 14.1, 0.18, 24.05)
  for (const x of [1458.2, 1463.6, 1469]) {
    for (const z of [256.2, 265.46, 274.4]) {
      box(root, silver, x, 9.38, z, 0.38, 0.05, 0.38)
      box(root, pearl, x, 9.35, z, 0.28, 0.04, 0.28)
    }
  }

  box(root, chalk, 1477.62, 17.28, 245.32, 10.86, 15.72, 13.78)
  for (const [z, dir] of [
    [238.43, Math.PI],
    [252.21, 0],
  ]) {
    const f = face(root, 1477.62, z, dir)
    windowGrid(f, 0, 17.04, 0, 8.29, 11.79, 6, 8, mullion, 0.076)
    for (const side of [-1, 1]) box(f, pearl, side * 4.8, 17.3, 0.37, 1.32, 15.7, 0.83)
    for (const y of [10.24, 24.04]) box(f, pearl, 0, y, 0.37, 8.45, y < 11 ? 1.67 : 2.21, 0.83)
    for (const y of [14.63, 19.07]) box(f, mullion, 0, y, 0.14, 8.36, 0.42, 0.06)
  }
  box(root, roof, 1477.66, 25.2, 245.34, 9.64, 0.15, 13.19)
  box(root, reveal, 1477.66, 25.32, 245.34, 5.78, 0.14, 6.78)
  for (const x of [1476.55, 1478.63]) box(root, silver, x, 25.59, 245.34, 1.48, 0.46, 4.58)
  box(root, alloy, 1464.65, 24.89, 275.85, 8.47, 0.31, 3.54)
  for (const x of [1462.1, 1464.65, 1467.2]) box(root, reveal, x, 25.3, 275.85, 1.91, 0.63, 2.15)
  for (const y of [9.45, 14.44, 19.04, 23.68]) {
    box(root, chalk, 1468.62, y, 240.84, 7.28, 1.15, 3.6)
    box(root, chalk, 1468.62, y, 250.52, 7.28, 1.15, 3.6)
  }
  box(root, chalk, 1468.7, 16.59, 245.71, 7.6, 14.29, 6.56)
  windowGrid(face(root, 1468.7, 242.43, Math.PI), 0, 16.85, 0.04, 7.46, 14.12, 5, 9, mullion, 0.074)
  windowGrid(face(root, 1468.67, 248.99), 0, 17.03, 0, 7.53, 13.49, 5, 8, mullion, 0.08)
}

export function ahc5(root, plant) {
  street(root)
  south(root)
  east(root)
  plaza(root, plant)
}
