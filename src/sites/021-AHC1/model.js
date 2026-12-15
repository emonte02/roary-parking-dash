import { box, cyl, label, labelPanel, mesh } from '../../art.js'
import { mass, windowGrid, face } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { half, silver, pearl, alloy, along } from '../../health-art.js'
import { AHC1, wing } from './plan.js'
import { facades, landingGlass } from './facades.js'
import { grounds, paving } from './approach.js'

const wall = 0xe2e4e3
const shadow = 0xb4b9ba
const roof = 0x9e9b92
const deck = 4.42
const landing = [1446.6, 420.25]
const returnRoof = [
  [1437.9, 424.42],
  [1446.6, 424.42],
  landing,
  ...wing.slice(1, 7),
  [1449.23, 443.28],
  [1437.9, 443.28],
]

function shell(root) {
  for (const ring of AHC1) mass(root, ring, 0, deck, shadow)
  // A continuous four-storey return over the passage, with a notch
  // north of the lobby. Only the turned end takes the high AHC2 link.
  box(root, wall, 1410.13, 11.26, 434.62, 55.58, 13.68, 27.4)
  mass(root, returnRoof, deck, 18.1, wall)
  // The glass wraps the outside corner above the open grade passage.
  // The shared link seats through its middle and carries an open roof walk.
  const north = along(root, landing, wing[1])
  landingGlass(north, 4.56, 5.91, 4)
  landingGlass(face(root, 1446.6, 422.36, -half), 0, 3.96, 3)
  for (const y of [4.58, 9.02, 13.36, 17.94]) box(north, wall, -3.01, y, 0.036, 9.24, 0.16, 0.12)
  box(root, shadow, 1410.1, 4.4, 434.6, 55.5, 0.13, 27.37)
  for (let i = 0; i < 9; i++) box(root, wall, 1383.1 + i * 6.46, deck / 2, 422.02, 0.68, deck, 0.7)
  for (const z of [425.3, 428.5, 431.7, 438.1, 441.3, 444.5, 447.7])
    box(root, wall, 1383.1, deck / 2, z, 0.7, deck, 0.68)
}

function rooftop(root) {
  box(root, roof, 1410.13, 18.13, 434.62, 54.98, 0.12, 26.84)
  box(root, pearl, 1410.12, 18.35, 421.07, 55.6, 0.52, 0.31)
  box(root, pearl, 1410.12, 18.35, 448.17, 55.6, 0.52, 0.31)
  box(root, pearl, 1382.48, 18.35, 434.62, 0.31, 0.52, 26.8)
  // A darker membrane behind the street parapet. The two open wells
  // and the outlet above the transverse connection break up this roof.
  mass(root, returnRoof, 18.09, 18.17, 0x8c8885)
  for (const [a, b] of [
    [landing, wing[1]],
    [wing[3], wing[4]],
    [wing[4], wing[5]],
  ])
    box(along(root, a, b), pearl, 0, 18.33, -0.09, Math.hypot(b[0] - a[0], b[1] - a[1]), 0.51, 0.21)
  for (const z of [425.98, 441.8]) {
    for (const side of [-1, 1]) {
      box(root, wall, 1445.2, 18.72, z + 1.36 * side, 4.91, 1.18, 0.21)
      box(root, wall, 1445.2 + 2.36 * side, 18.72, z, 0.21, 1.18, 2.52)
    }
    box(root, alloy, 1445.2, 18.19, z, 4.52, 0.06, 2.5)
  }
  box(root, wall, 1446.59, 20.63, 437.24, 4.04, 4.98, 4.42)
  for (const z of [436.25, 438.22]) {
    box(root, silver, 1446.4, 23.47, z, 1.32, 0.73, 1.37)
    box(root, pearl, 1446.4, 23.84, z, 1.53, 0.09, 1.56)
  }
  // The long raised plant steps back on all sides, with a lower
  // transverse connection at each end and a narrow walk on the north.
  box(root, shadow, 1419.3, 20, 434.98, 41.58, 3.78, 16.88)
  box(root, roof, 1419.3, 21.88, 434.98, 41.1, 0.09, 16.4)
  box(root, wall, 1418.7, 19.14, 437.24, 59.9, 2.06, 4.48)
  box(root, roof, 1418.7, 20.18, 437.24, 59.6, 0.12, 4.14)
  for (const x of [1408.5, 1432.6, 1435.6]) {
    cyl(root, silver, x, 22.94, x < 1410 ? 432.4 : 438.15, 0.4, 2.08)
    cyl(root, alloy, x, 23.99, x < 1410 ? 432.4 : 438.15, 0.46, 0.14)
  }
  for (const z of [426.48, 443.48])
    for (let i = 0; i < 5; i++) box(root, silver, 1419.3, 19.18 + 0.41 * i, z, 40.86, 0.19, 0.29)
}

function door(g, x, leaves = 2) {
  const w = 0.99 * leaves
  box(g, alloy, x, 1.47, 0.058, w + 0.16, 2.94, 0.12)
  for (let j = 0; j < leaves; j++) {
    const u = x + 0.99 * (j - (leaves - 1) / 2)
    box(g, glazing, u, 1.32, 0.126, 0.91, 2.3, 0.04)
    box(g, silver, u, 0.98, 0.158, 0.96, 0.085, 0.04)
    box(g, pearl, u + (j ? -0.35 : 0.35), 1.22, 0.196, 0.048, 0.58, 0.06)
  }
  box(g, glazing, x, 2.7, 0.125, w, 0.32, 0.05)
}

function thresholds(root) {
  for (const [z, yaw, x] of [
    [424.42, Math.PI, 1444.65],
    [443.28, 0, 1444],
  ]) {
    const lobby = face(root, x, z, yaw)
    const sign = yaw ? 1 : -1
    windowGrid(lobby, sign * 3.38, 2.02, -0.054, 4.46, 3.99, 4, 2, silver, 0.063)
    door(lobby, 0)
    box(lobby, wall, 0, 3.41, 0.24, 3.81, 0.79, 0.73)
    label(lobby, 'Academic Health Center 1', 0, 3.4, 0.62, 3.49, 0.42, 0, null, '#243849')
  }
  door(face(root, 1394.5, 424.24, Math.PI), 0, 1)
  const west = face(root, 1386.9, 434.9, -half)
  door(west, 0)
  for (const offset of [3.9, 8.55]) door(west, offset, 1)
  door(along(root, wing[7], wing[0]), -1.8)
  door(along(root, wing[6], wing[7]), -1.67, 1)
  for (const z of [427.26, 431.17, 441.17])
    windowGrid(face(root, 1386.9, z, -half), 0, 2.08, -0.03, 1.95, 2.79, 2, 1, silver, 0.08)
}

function loadingDoors(root) {
  const service = face(root, 1418.45, 448.22)
  for (const x of [-3.51, 3.51]) door(service, x)
  for (const x of [-11.3, 0, 7.27, 10.53]) {
    box(service, alloy, x, 1.61, 0.03, 1.79, 2.94, 0.11)
    for (let i = 0; i < 9; i++)
      mesh(service, labelPanel, silver, x, 0.41 + 0.29 * i, 0.13, 1.75, 0.18).rotation.x = -0.38
  }
  box(service, shadow, 14.98, 1.76, 0.09, 5.07, 3.52, 0.2)
  for (let i = 1; i <= 9; i++) mesh(service, labelPanel, alloy, 14.98, i * 0.35, 0.218, 5, 0.035)
  box(service, alloy, 14.98, 3.63, 0.5, 5.33, 0.19, 1.05)
  for (const x of [12.04, 17.96]) cyl(service, 0xe0ad47, x, 0.54, 0.7, 0.12, 1.08)
}

export function ahc1(root, plant) {
  shell(root)
  rooftop(root)
  thresholds(root)
  loadingDoors(root)
  paving(root)
  facades(root)
  grounds(root, plant)
}
