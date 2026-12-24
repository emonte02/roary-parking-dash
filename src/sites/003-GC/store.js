import * as T from 'three'
import { box, cyl, group, label, mesh, navy, white } from '../../art.js'
import { glazing } from '../../materials.js'
import { concrete, face, mass, steps, windowGrid } from '../../core-art.js'
import { paving, planter } from '../../plazas.js'
import { lantern, shop } from './plan.js'
import { bronze, cafe, entry, limestone, pi, roof } from './detail.js'

const awning = 0x22477d,
  steel = 0x859aab

function tower(root) {
  const [x, z, r] = lantern
  const g = face(root, x, z)
  const octagon = new T.CylinderGeometry(1, 1, 1, 8)
  for (const [finish, y, h, radius] of [
    [limestone, 5.48, 10.96, r],
    [concrete, 8.42, 0.29, r + 0.14],
    [white, 11.02, 0.32, r + 0.34],
    [0xbdb7a9, 11.25, 0.19, r + 0.48],
  ])
    mesh(g, octagon, finish, 0, y, 0, radius, h, radius).rotation.y = pi / 8
  for (let j = 0; j < 8; j++) {
    const side = face(g, 0, 0, (j * pi) / 4)
    windowGrid(side, 0, 6.85, 3.34, 2.39, 3, 2, 1, bronze, 0.066)
    windowGrid(side, 0, 9.68, 3.34, 2.06, 1.73, 2, 2, bronze, 0.081)
    box(side, limestone, 0, 5.26, 3.35, 2.91, 0.17, 0.27)
    box(side, navy, 0, 4.86, 3.36, 2.83, 0.72, 0.21)
    if (j < 4 || j === 7) {
      box(side, limestone, 1.39, 2.1, 3.36, 0.69, 4.2, 0.45)
      box(side, glazing, 0, 2.43, 3.36, 2.32, 3.42, 0.14)
    }
  }
  cyl(g, navy, 0, 4.14, 0, 4.55, 0.27)
  cyl(g, awning, 0, 4.34, 0, 4.68, 0.15)
  const door = face(g, 0, 0, pi / 4)
  entry(door, 0, 3.49, 0.8, 1)
  // Follow the projecting eyebrow around the corner in plan.
  const name = label(door, 'BARNES & NOBLE AT FIU', 0, 4.98, 0, 7.91, 0.59, 0, null, '#fffefe', 'Georgia')
  const sign = new T.PlaneGeometry(1, 1, 32, 1)
  const pos = sign.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const a = pos.getX(i) * 2.06
    pos.setXYZ(i, 3.81 * Math.sin(a), pos.getY(i) * 0.59, 3.81 * Math.cos(a))
  }
  sign.computeBoundingSphere()
  name.geometry = sign
  name.scale.setScalar(1)
  // Three wide flights fan around the octagon. Their landings overlap
  // underneath the base so the physical step surfaces meet at the corners.
  for (const s of [-1, 0, 1]) {
    const side = face(door, 0, 0, (s * pi) / 4)
    box(side, concrete, 0, 0.4, 2.91, 5.25, 0.8, 5.54)
    steps(group(side, 0, 0, 5.68), 5.25, 5, s === 0 ? [-2.21, 2.21] : [s * 2.35], steel)
  }
}

function storefront(root) {
  mass(root, shop, 0, 8.74, limestone)
  roof(root, 1332.35, 656.16, 29.48, 24.86, 8.65, 0.63)
  roof(root, 1333.96, 656.45, 17.77, 10.18, 9.27, 2.07, 0xe0ded7)
  const g = face(root, 1331.17, 668.7)
  windowGrid(g, 0, 4.27, 0.045, 24.93, 7.83, 14, 2, bronze, 0.104)
  box(g, concrete, 0, 4.32, 0.31, 24.93, 0.41, 0.78)
  box(g, awning, 0, 4.16, 0.94, 25.1, 0.17, 1.9)
  for (const x of [-8, -4, 0, 4, 8]) {
    box(g, 0x764737, x, 4.72, 0.21, 3.14, 0.32, 0.2)
    box(g, 0x764737, x, 7.89, 0.21, 3.14, 0.27, 0.2)
  }
  // Blue rake with exposed purlins and a forked bracket at each pier.
  const rake = group(g, 0, 9.65, 2.44)
  box(rake, 0x7b9fb3, 0, -0.048, 0, 24.22, 0.044, 5.05)
  rake.rotation.x = 0.19
  for (let j = 0; j < 7; j++) box(rake, awning, 0, 0, j * 0.83 - 2.5, 24.31, 0.084, 0.085)
  for (let i = 0; i < 6; i++) {
    const u = (i - 2.5) * 3.98
    box(g, limestone, u, 4.07, 1.04, 1.06, 8.14, 2.06)
    box(g, concrete, u, 8.08, 1.02, 1.25, 0.22, 2.26)
    box(rake, awning, u, 0, 0, 0.108, 0.16, 5.21)
    box(g, steel, u, 8.83, 2.02, 0.125, 1.86, 0.12)
    box(g, steel, u, 8.69, 3.36, 0.12, 0.12, 3.38).rotation.x = -0.31
    for (const s of [-1, 1]) box(g, steel, u + 0.69 * s, 8.84, 2.01, 0.09, 1.91, 0.09).rotation.z = -s * 0.81
    for (const y of [4.12, 7.43]) box(g, bronze, u, y, 2.35, 0.087, 0.077, 1.26)
    box(g, navy, u, 5.77, 2.87, 1.04, 3.36, 0.09)
    label(g, 'BARNES & NOBLE', u, 5.78, 2.94, 3.24, 0.54, 0, null, '#ffffff', 'Georgia').rotation.z = -pi / 2
    label(g, 'FIU', u, 4.41, 2.95, 0.91, 0.28, 0, null, '#ffce70')
  }
  for (const x of [-8, -4, 0, 4, 8]) box(rake, steel, x, 0, 0, 0.075, 0.09, 5.17)
  const east = face(root, 1347.3, 654.2, pi / 2)
  windowGrid(east, 0, 4.23, 0.04, 20.14, 7.41, 12, 2, bronze, 0.084)
  for (const y of [0.41, 4.17, 8.43]) box(east, limestone, 0, y, 0.58, 20.49, y === 8.43 ? 1.88 : 0.88, 1.22)
  for (let j = -3; j <= 3; j++) box(east, concrete, 3.32 * j, 4.23, 0.37, 0.74, 8.46, 0.82)
  label(east, 'BARNES & NOBLE AT FIU', 0, 8.54, 1.23, 15.4, 1.21, 0, null, '#132b50', 'Georgia')
  for (const u of [-8.4, -1.66, 4.93]) box(east, awning, u, 3.39, 1.22, 2.68, 0.13, 1.65).rotation.x = 0.25
  const back = face(root, 1331.6, 644, pi)
  for (let j = -2; j <= 2; j++) {
    box(back, glazing, j * 4.71, 6.28, 0.034, 3.42, 1.57, 0.19)
    box(back, concrete, j * 4.71, 7.21, 0.43, 3.68, 0.23, 1.04)
  }
}

export function bookstore(root, plant) {
  storefront(root)
  tower(root)
  paving(root, 1334.43, 680.67, 32.67, 23.4)
  paving(root, 1354.83, 664.82, 8.08, 34.9)
  for (const x of [1322, 1328.1, 1334.2]) cafe(root, x, 681.03, 0xe3b749)
  for (const x of [1324.5, 1340.9]) planter(root, plant, x, 687, 1.65)
  // Stagger the palms around both paths to Student Academic Success.
  const west = [650.8, 657.1, 661.05, 666.64]
  const east = [651.75, 657.83, 660.95, 668.39]
  for (const [i, z] of west.entries()) {
    plant(0, 1354.41, z, 10.27 + 0.31 * i)
    plant(0, 1358.28, east[i], 10.89)
    for (let j = -1; j <= 1; j++) plant(2, 1350.05, z + j * 1.54, 1.27)
  }
}
