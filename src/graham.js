import * as T from 'three'
import { box, cyl, group, label, mesh, navy, white } from './art.js'
import { glazing } from './materials.js'
import { groundPlans, rotunda } from './core-plans.js'
import { mass, face, steps, windowGrid, concrete, bronze } from './core-art.js'
import { benches, doors, paving, planter } from './plazas.js'
import { photo } from './facades.js'
import { arcade } from './architecture.js'

const pi = Math.PI,
  stucco = 0xe8c8b0,
  shell = 0xe3d8c2,
  frame = 0x28435c
function glassEnd(root, plant) {
  const [x, z, r] = rotunda
  const g = face(root, x, z, pi * 0.75)
  // The round end of the diagonal wing looks onto the library mall.
  // Limit the photo to the glazing so the canopy and mullions cast shadows.
  const pane = photo(g, 'GC', 0, 7.35, 0, pi * r, 13.95)
  const vertices = pane.geometry.attributes.position
  for (let i = 0; i < vertices.count; i++) {
    const a = vertices.getX(i) / r
    vertices.setXYZ(i, r * Math.sin(a), vertices.getY(i), r * Math.cos(a))
  }
  pane.geometry.computeBoundingSphere()
  pane.material.color.set(0xb2cce3)
  const core = new T.CylinderGeometry(r - 0.23, r - 0.23, 14.42, 36)
  mesh(g, core, 0x21677d, 0, 7.25, 0)
  for (let j = 0; j < 30; j++) {
    const post = face(g, 0, 0, (pi * j) / 15)
    box(post, frame, 0, 7.28, r + 0.03, 0.136, 14.56, 0.26)
  }
  for (let j = 0; j < 6; j++)
    mesh(g, new T.CylinderGeometry(r + 0.13, r + 0.13, 0.18, 36), frame, 0, 0.28 + j * 2.81, 0)
  mesh(g, new T.CylinderGeometry(r + 0.23, r + 0.23, 0.34, 36), concrete, 0, 14.53, 0)
  box(g, stucco, 0, 5.31, -7.18, 14.7, 10.62, 5.8)
  box(g, 0x9ea7a6, 0, 10.72, -7.18, 15, 0.29, 5.86)
  const canopy = face(root, 1284.75, 526.61, pi)
  windowGrid(canopy, 0, 3.76, 0.16, 17.73, 7.26, 9, 3, frame, 0.12)
  box(canopy, concrete, 0, 6.79, 1.61, 18, 0.36, 3.55)
  for (const u of [-8.18, 0, 8.18]) box(canopy, frame, u, 3.34, 3.07, 0.21, 6.68, 0.22)
  label(canopy, 'GRAHAM CENTER', 0, 5.57, 0.53, 9.23, 1.1, 0, null, '#fff3cf')
  const inset = face(root, 1275.1, 530.83, -pi / 2)
  windowGrid(inset, 0, 3.7, 0.05, 7.38, 7.14, 4, 3, frame)
  const wall = face(root, 1270.67, 535.01, pi)
  windowGrid(wall, 0, 4.22, 0.24, 8.08, 7.92, 4, 3, frame)
  label(wall, 'Graham Center', 0, 6.49, 0.57, 7.61, 1.23)
  for (const u of [-1, 1]) plant(0, 1270.53 + u * 3.4, 531.4, 10.7)
  // Paved cafe terrace along the north wall, below the glass drum.
  paving(root, 1256, 512.4, 28, 10.2)
  for (let j = -2; j <= 2; j++) {
    const u = group(root, 1259.5 + j * 3.64, 0, 512.14)
    cyl(u, frame, 0, 1.24, 0, 0.055, 2.48)
    cyl(u, concrete, 0, 0.78, 0, 0.83, 0.11)
    mesh(u, new T.ConeGeometry(1.67, 0.61, 8), 0xe0c294, 0, 2.74, 0)
    for (const s of [-1, 1]) {
      box(u, frame, s * 1.05, 0.29, 0, 0.44, 0.57, 0.61)
      box(u, frame, s * 1.26, 0.73, 0, 0.1, 0.51, 0.61)
    }
  }
  for (const dx of [-11.1, 11.1]) planter(root, plant, x + dx, 513.7, 1.35)
}

function clock(g) {
  for (const [r, z, c] of [
    [1.16, 0, bronze],
    [1.05, 0.094, white],
  ])
    cyl(g, c, 0, 0, z, r, 0.19).rotation.x = pi / 2
  for (let j = 0; j < 12; j++) {
    const a = (j * pi) / 6
    box(g, bronze, 0.924 * Math.sin(a), 0.924 * Math.cos(a), 0.21, 0.065, 0.156, 0.057).rotation.z = -a
  }
  for (const [a, length] of [
    [-0.91, 0.59],
    [1.02, 0.84],
  ])
    box(
      g,
      bronze,
      0.5 * length * Math.sin(a),
      0.5 * length * Math.cos(a),
      0.245,
      0.078,
      length,
      0.08,
    ).rotation.z = -a
}

function southEntrance(root, plant) {
  const g = face(root, 1272.66, 669.62)
  // Cut coral blocks around the arch, with narrow recessed joints.
  const block = [0xd2bfa1, 0xc8b79e, 0xd8c9b1, 0xccb99e, 0xd9c7a9]
  for (let j = 0; j < 9; j++) {
    const n = j % 2 === 0 ? 7 : 8
    for (let i = 0; i < n; i++) {
      const x = 12.98 * ((i + 0.5) / n - 0.5)
      if (j < 5 && Math.abs(x) - 6.49 / n < 4.4) continue
      box(g, block[(j * 3 + 7 * i) % 5], x, (j + 0.5) * 1.226, 1.249, 12.98 / n - 0.038, 1.2, 0.06)
    }
  }
  // Panel lines and recessed vents on the west approach.
  for (let j = 0; j <= 4; j++) box(g, 0xc5ab96, -13.82, 0.893 + j * 1.62, -0.974, 14.44, 0.054, 0.071)
  for (let j = 0; j <= 4; j++) box(g, 0xc5ab96, -20 + j * 3.35, 4.26, -0.98, 0.04, 7.92, 0.071)
  for (const x of [-17.3, -10.79]) {
    box(g, 0xa88870, x, 6.81, -0.89, 0.76, 1, 0.21)
    box(g, frame, x, 6.81, -0.73, 0.38, 0.64, 0.15)
  }
  paving(g, 0, 13.1, 46, 28)
  box(g, 0xd8d1c5, 0, 0.48, -2.3, 19, 0.96, 14)
  steps(group(g, 0, 0, 4.7), 19, 6, [-8.9, -3.42, 3.42, 8.9])
  // Deep shade between the arch and the lobby glazing.
  windowGrid(g, 0, 3.47, -9.06, 8.86, 5.01, 6, 2, bronze)
  doors(group(g, 0, 0.96, -8.88), 0, 0, 2)
  box(g, 0x988c7f, 0, 5.69, -4.4, 9.6, 0.62, 9.28)
  for (const s of [-1, 1]) {
    box(g, shell, 5.52 * s, 5.54, -0.87, 2.26, 11.08, 4.16)
    for (const h of [1.5, 4.34, 8.28]) box(g, 0xb1a38b, 5.52 * s, h, 1.236, 2.34, 0.065, 0.1)
    cyl(g, bronze, 5.46 * s, 2.34, 1.65, 0.091, 2.69)
    mesh(g, new T.SphereGeometry(0.34, 10, 8), white, 5.46 * s, 3.68, 1.65)
    for (let j = 0; j < 3; j++) plant(3, 1272.66 + 5.5 * s + j - 0.9, 672.1, 1.08)
    planter(g, plant, s * 12.74, 6.99, 1.96)
    planter(g, plant, s * 14.76, 19.66, 1.99)
    box(g, 0xb39376, s * 5.42, 0.042, 16.94, 0.22, 0.019, 19.5)
  }
  const arch = new T.Shape()
  arch.moveTo(-4.43, 4.12)
  arch.bezierCurveTo(-2, 6.07, 2, 6.07, 4.43, 4.12)
  arch.lineTo(4.43, 11.08)
  arch.lineTo(-4.43, 11.08)
  arch.closePath()
  mesh(g, new T.ExtrudeGeometry(arch, { depth: 4.2, bevelEnabled: false }), shell, 0, 0, -2.97)
  for (let j = -16; j <= 16; j++) {
    const a = j * 0.041
    box(g, white, 7.76 * Math.sin(a), 7.76 * Math.cos(a) - 1.54, 1.29, 0.34, 1.06, 0.24).rotation.z = -a
  }
  // Bend a single text panel to the span of the arch.
  const sign = label(g, 'ERNEST R. GRAHAM UNIVERSITY CENTER', 0, 0, 1.44, 9.92, 0.72, 0, null, '#302921')
  const text = new T.PlaneGeometry(1, 1, 40, 1)
  const points = text.attributes.position
  for (let i = 0; i < points.count; i++) {
    const a = points.getX(i) * 1.29,
      r = 7.76 + points.getY(i) * 0.72
    points.setXY(i, r * Math.sin(a), r * Math.cos(a) - 1.54)
  }
  sign.geometry = text
  sign.scale.setScalar(1)
  box(g, stucco, 0, 10.66, -4.8, 11.49, 8.34, 11)
  box(g, shell, 0, 14.8, -4.8, 12, 0.34, 11.72)
  mesh(g, new T.ConeGeometry(8.83, 1.69, 4), 0xa95036, 0, 15.81, -4.8).rotation.y = pi / 4
  clock(group(g, 0, 12.94, 0.83))
  benches(g, 10.46, 13.97)
  box(g, 0xc7b59d, -12, 0.15, 2.07, 14.23, 0.38, 2.1).rotation.z = 0.061
  // Horizontal accessibility rail beside the plaza steps.
  for (let i = 0; i <= 10; i++)
    box(g, bronze, -19 + i * 1.4, 0.69 + i * 0.045, 3.05, 0.061, 1.21 + i * 0.09, 0.08)
  for (const h of [0.49, 0.89, 1.29])
    box(g, bronze, -12, h + 0.45, 3.05, 14.17, 0.061, 0.08).rotation.z = 0.064
}

function bookstore(root, plant) {
  const g = face(root, 1344.7, 666.8)
  paving(g, -9.4, 5.96, 33.6, 14.38)
  // Recessed windows, colonnade, projecting shade and banners on the south walk.
  windowGrid(g, -13.39, 4.82, 1.31, 26.4, 8.51, 10, 2, bronze, 0.17)
  for (let j = 1; j <= 7; j++) {
    const x = -j * 3.64
    box(g, concrete, x, 5.34, 2.73, 0.86, 10.67, 3.42)
    box(g, 0x194172, x, 6.02, 4.69, 1.2, 3.68, 0.23)
    label(g, 'FIU', x, 6.72, 4.85, 1.14, 0.72)
    box(g, 0xf7c347, x, 4.54, 4.84, 1.03, 0.11, 0.16)
    box(g, frame, x, 10.61, 3.9, 0.14, 0.22, 4.24).rotation.x = 0.26
  }
  for (let j = 0; j < 3; j++) box(g, frame, -13.5, 11.11 - j * 0.37, 1.15 + j * 2.4, 27.4, 0.11, 0.16)
  const drum = face(g, 0, 0, pi / 8)
  for (const [r, y, h, c] of [
    [3.24, 6.65, 13.3, concrete],
    [3.85, 4.36, 0.41, navy],
    [3.5, 13.44, 0.39, white],
  ])
    mesh(drum, new T.CylinderGeometry(r, r, h, 8), c, 0, y, 0)
  for (let j = 0; j < 8; j++) {
    const panel = face(g, 0, 0, (j * pi) / 4)
    windowGrid(panel, 0, 9.2, 3.02, 2.02, 6.28, 2, 2, bronze, 0.12)
    box(panel, navy, 0, 5.02, 3.15, 2.72, 0.95, 0.32)
    if (j === 2) label(panel, 'FIU', 0, 5, 3.37, 1.49, 0.81)
  }
  const door = face(g, 0, 0, pi / 4)
  box(door, concrete, 0, 0.4, 2.81, 6, 0.8, 4.72)
  steps(group(door, 0, 0, 5.15), 6, 5, [-2.8, 2.8])
  doors(group(door, 0, 0.8, 3.15), 0, 0, 1)
  // The upper shade follows the two arms of the storefront.
  box(g, 0x6b95a7, -13.55, 10.73, 3.61, 26.85, 0.094, 5.44).rotation.x = 0.155
  label(g, 'BARNES & NOBLE AT FIU', 0, 5.02, 3.76, 6.55, 0.7, 0, null, '#ffffff')
  // Two-storey east elevation beside the palm court.
  const east = face(root, 1346.76, 654.25, pi / 2)
  windowGrid(east, 0, 5.08, 0.11, 19.98, 8.09, 6, 2, concrete, 0.47)
  label(east, 'BARNES & NOBLE AT FIU', 0, 9.98, 0.28, 15, 1.2, 0, null, '#152d50')
  for (let j = 0; j < 3; j++) plant(0, 1355.68, 649.8 + j * 6.05, 11.85)
}

export function grahamCenter(root, plant) {
  const [north, south, store] = groundPlans.GC
  mass(root, north, 0, 8.35, stucco)
  mass(root, south, 0, 8.32, stucco)
  mass(root, store, 0, 10.76, concrete)
  // Wrap the dining terrace, service court, and auditorium ends. Place
  // mullions on each segment so the glazing follows the indented shore.
  for (const ring of [north, south]) {
    for (const [i, [x, z]] of ring.entries()) {
      const [u, v] = ring[(i + 1) % ring.length]
      const length = Math.hypot(u - x, v - z)
      const a = (x + u) / 2,
        b = (z + v) / 2
      if (length < 3.3) continue
      const edge = face(root, a, b, Math.atan2(z - v, u - x))
      box(edge, shell, 0, 8.31, 0.02, length, 0.35, 0.47)
      const dining = ring === north && a > 1317 && b >= 577
      const mall = ring === north && b > 567 && b < 615 && a < 1300
      const service = ring === north && ((b <= 565 && a > 1290) || (a > 1291 && b >= 605))
      const annex = ring === south && b < 644
      if (dining) {
        windowGrid(edge, 0, 4.47, 0.071, length - 0.13, 6.82, Math.ceil(length / 1.69), 3, frame, 0.108)
        box(edge, navy, 0, 5.81, 0.49, length, 0.27, 1.31)
        box(edge, shell, 0, 0.57, 0.16, length, 1.14, 0.42)
      } else if (mall || service || annex) {
        const n = Math.max(1, Math.round(length / 4.35))
        for (let j = 0; j < n; j++) {
          const t = length * ((j + 0.5) / n - 0.5)
          box(edge, glazing, t, 6.23, 0.055, (length / n) * 0.54, 1.84, 0.13)
          box(edge, concrete, t, 5.26, 0.18, (length / n) * 0.59, 0.14, 0.39)
        }
        if (mall || annex) windowGrid(edge, 0, 2.47, 0.081, length - 0.6, 3.7, n * 2, 1, concrete, 0.19)
        else if (length > 10) box(edge, 0x786d61, 0, 1.88, 0.075, 4.3, 3.76, 0.18)
      }
    }
  }
  // The original atrium, the ballroom and the two lower wings have
  // independent roof lines. Keep the service drive between them clear.
  box(root, concrete, 1281, 11.86, 570, 45.74, 7.06, 43.7)
  box(root, 0xd2d0c8, 1281, 15.51, 570, 46.06, 0.39, 44.19)
  box(root, concrete, 1281, 16.26, 570, 28, 1.12, 27.35)
  for (let j = -4; j <= 4; j++) box(root, 0x8ca3ae, 1281 + j * 2.6, 16.84, 570, 1.4, 0.15, 16)
  box(root, 0xe6e1d7, 1331.2, 9.28, 537.21, 69.49, 1.9, 30.36)
  box(root, stucco, 1344.43, 5.82, 520.29, 41.04, 11.64, 4.34)
  box(root, shell, 1344.43, 11.79, 520.29, 41.46, 0.34, 4.73)
  const ballroom = face(root, 1344.43, 518.1, pi)
  for (let i = -4; i <= 4; i++) windowGrid(ballroom, i * 4.34, 7.34, 0.06, 1.71, 3.72, 1, 2, concrete)
  arcade(ballroom, 40.48, shell, 3.28, 2.03)
  const diagonal = face(root, 1224.56, 541.94, -pi * 0.75)
  box(diagonal, concrete, 0, 7.64, 0, 59.48, 3.64, 1.88)
  windowGrid(diagonal, 0, 3.34, 0.34, 57.78, 5.85, 22, 2, frame, 0.14)
  for (let j = -5; j <= 5; j++) box(diagonal, shell, j * 5.45, 3.13, 0.75, 0.53, 6.26, 1.16)
  box(diagonal, navy, 0, 5.94, 1.02, 59.4, 0.24, 0.51)
  label(diagonal, 'Graham Center', 17, 7.46, 1.02, 13.31, 1.36, 0, null, '#14294c')
  for (let j = 0; j < 4; j++) {
    const wall = face(root, 1281, 570, (j * pi) / 2)
    const d = j % 2 === 0 ? 21.9 : 22.9
    windowGrid(wall, 0, 12.01, d, 36.96, 3.47, 16, 1, concrete, 0.31)
    box(wall, concrete, 0, 10.11, d + 0.26, 39, 0.43, 1.1)
  }
  // Central terrace at the south end of the curved glass.
  paving(root, 1325.27, 615.9, 15.5, 6.81)
  for (const x of [1320, 1326, 1331]) planter(root, plant, x, 618, 1.29)
  const upperSouth = face(root, 1288.17, 660.29)
  box(upperSouth, stucco, 0, 10.41, -10.87, 42.54, 4.38, 33.29)
  box(upperSouth, concrete, 0, 12.67, -10.87, 43, 0.34, 33.61)
  windowGrid(upperSouth, 3, 10.31, 5.94, 26.57, 2, 13, 1, concrete)
  const west = face(root, 1242.56, 650.42, -pi / 2)
  windowGrid(west, 0, 3.19, 0, 21, 5.54, 7, 2, concrete, 0.32)
  arcade(face(root, 1297.66, 668.45), 37.53, concrete, 3.66, 1.21)
  for (let i = 0; i < 8; i++) box(root, glazing, 1281.1 + i * 4.72, 6.73, 668.74, 1.46, 1.84, 0.36)
  glassEnd(root, plant)
  southEntrance(root, plant)
  bookstore(root, plant)
}
