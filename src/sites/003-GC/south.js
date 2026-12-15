import * as T from 'three'
import { box, cyl, group, label, mesh, navy, white } from '../../art.js'
import { mass, face, steps, windowGrid, concrete } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { benches, paving, planter } from '../../plazas.js'
import { south } from './plan.js'
import { bronze, cafe, entry, limestone, pi, pink, reveal, roof } from './detail.js'
import { bookstore } from './store.js'

function dial(g) {
  // All tick marks share the same case and sit proud of the clock face.
  const disc = new T.CylinderGeometry(1, 1, 1, 32)
  for (const [r, z, c] of [
    [0.687, 0, bronze],
    [0.613, 0.062, 0xfff4de],
  ])
    mesh(g, disc, c, 0, 0, z, r, 0.101, r).rotation.x = pi / 2
  for (let j = 0; j < 12; j++) {
    const a = (j * pi) / 6
    box(
      g,
      bronze,
      0.52 * Math.sin(a),
      0.52 * Math.cos(a),
      0.122,
      0.038,
      j % 3 ? 0.097 : 0.157,
      0.027,
    ).rotation.z = -a
  }
  for (const [a, r] of [
    [-0.88, 0.36],
    [1.09, 0.48],
  ])
    box(g, bronze, r * 0.5 * Math.sin(a), r * 0.5 * Math.cos(a), 0.155, 0.044, r, 0.046).rotation.z = -a
}

function hip(g, w, y, h) {
  const pitch = Math.atan2(h, w / 2)
  mesh(g, new T.ConeGeometry(w / Math.SQRT2, h, 4), 0xb75036, 0, y + h / 2, 0).rotation.y = pi / 4
  for (let i = 0; i < 4; i++) {
    const side = face(g, 0, 0, (i * pi) / 2)
    box(side, 0x873b29, 0, y, w / 2, w, 0.135, 0.105)
    // Standing seams follow the slope up to the hip line.
    for (let j = -8; j <= 8; j++) {
      const d = w / 2,
        run = d * (1 - Math.abs(j) / 9)
      box(
        side,
        0xd77851,
        (d * j) / 9,
        y + (run * h) / w + 0.023,
        d - run * 0.5,
        0.036,
        0.049,
        run / Math.cos(pitch),
      ).rotation.x = pitch
    }
  }
}

function arch(g) {
  // Segmental opening with a continuous intrados and a separate curved
  // letter band. The flat rear soffit meets the crown inside the recess.
  const r = 4.35,
    span = 2.88,
    end = Math.asin(span / r),
    center = -0.12
  const shape = new T.Shape()
  shape.absarc(0, center, r, pi / 2 + end, pi / 2 - end, true)
  shape.lineTo(span, 6.73)
  shape.lineTo(-span, 6.73)
  shape.closePath()
  mesh(
    g,
    new T.ExtrudeGeometry(shape, { depth: 2.53, bevelEnabled: false, curveSegments: 12 }),
    0xd0bfa4,
    0,
    0,
    -2.53,
  )
  const stone = [0xceb99f, 0xd6c7b1, 0xbfae94, 0xd0c2af, 0xc3b79f]
  for (const s of [-1, 1]) {
    box(g, 0xc7baa2, s * 3.51, 3.365, -1.265, 1.26, 6.73, 2.53)
    cyl(g, bronze, s * 3.51, 1.83, 0.39, 0.052, 2.17)
    mesh(g, new T.SphereGeometry(0.215, 10, 7), white, s * 3.51, 3.02, 0.39)
  }
  for (let j = 0; j < 11; j++) {
    const n = j % 2 ? 9 : 10
    for (let i = 0; i < n; i++) {
      const x = 8.28 * ((i + 0.5) / n - 0.5),
        y = (j + 0.5) * 0.61
      if (y < 4.85 && Math.abs(x) < 3.31) continue
      box(g, stone[(i * 3 + 2 * j) % 5], x, y, 0.008, 8.28 / n - 0.017, 0.596, 0.046)
    }
  }
  for (let j = -12; j <= 12; j++) {
    const a = j * 0.061
    box(g, limestone, 4.68 * Math.sin(a), center + 4.68 * Math.cos(a), 0.076, 0.313, 0.71, 0.202).rotation.z =
      -a
  }
  const sign = label(g, 'ERNEST R. GRAHAM UNIVERSITY CENTER', 0, 0, 0.192, 6.99, 0.57, 0, null, '#252120')
  const text = new T.PlaneGeometry(1, 1, 36, 1)
  const p = text.attributes.position
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i) * 1.49,
      rad = 4.68 + p.getY(i) * 0.57
    p.setXY(i, rad * Math.sin(a), center + rad * Math.cos(a))
  }
  text.computeBoundingSphere()
  sign.geometry = text
  sign.scale.setScalar(1)
  box(g, pink, 0, 8, -4.43, 7.71, 2.58, 7.8)
  box(g, 0xc79684, 0, 8.1, -0.525, 7.71, 0.038, 0.035)
  hip(face(g, 0, -4.43), 8.56, 9.34, 1.17)
  dial(group(g, 0, 7.95, -0.43))
}

function access(root) {
  // The walking index recognises wide low box treads. Turn the shallow
  // west flight across the slope so every tread spans the whole ramp.
  const g = face(root, 1271.85, 670)
  box(g, 0xd7cfc1, 2.35, 0.4, -2.48, 16.94, 0.8, 14.36)
  steps(group(g, 2.35, 0, 4.7), 16.94, 5, [-5.8, -3.94, -2.12, 1.52, 3.36, 5.35, 8.21])
  const ramp = face(g, -6.12, 1.95, -pi / 2)
  for (let j = 0; j < 23; j++) {
    const h = 0.8 * (1 - j / 23)
    box(ramp, 0xd6cfbe, 0, h / 2, 0.28 + j * 0.55, 5.47, h, 0.57)
  }
  for (const x of [-2.34, 2.34]) {
    for (let j = 0; j <= 10; j++) box(ramp, bronze, x, 1.29 - 0.08 * j, j * 1.265, 0.052, 1.03, 0.052)
    for (const y of [1.15, 1.48, 1.78])
      box(ramp, bronze, x, y - 0.4, 6.325, 0.054, 0.053, 12.74).rotation.x = Math.atan2(0.8, 12.65)
  }
  arch(g)
  box(g, reveal, 0, 4.43, -6.02, 6.15, 0.53, 7.14)
  box(g, pink, 0, 5.71, -5.68, 8.28, 2.15, 6.39)
  box(g, limestone, 7.13, 3.77, -4.89, 6.05, 0.22, 9.19)
  box(g, pink, 7.13, 4.8, -4.92, 6.05, 1.97, 9.05)
  box(g, 0xe2c6b7, 7.13, 6.54, -6.06, 6.33, 1.57, 5.09)
  box(g, concrete, 8.49, 2.21, -1.39, 0.31, 2.92, 0.39)
  windowGrid(g, 3.05, 2.58, -9.54, 14.21, 3.61, 8, 2, bronze, 0.098)
  entry(g, 0, -9.32, 0.8)
  entry(g, 7.12, -9.32, 0.8)
}

function pcElevation(root, plant) {
  // Follow the three steps in plan as seen on the approach from PC.
  // Glass remains behind the projecting shoulder, including at the corner.
  const west = face(root, 1242.6, 650.31, -pi / 2)
  windowGrid(west, 0, 2.28, 0.055, 21.96, 4.28, 13, 2, bronze, 0.095)
  for (let i = -3; i <= 3; i++) {
    const x = i * 3.47
    box(west, limestone, x, 2.4, 0.61, 0.46, 4.8, 1.16)
    box(west, 0xd6c7b6, x, 4.34, 0.86, 0.52, 0.68, 1.64)
  }
  for (const y of [3.64, 3.99, 4.34]) box(west, limestone, 0, y, 1.26, 22.48, 0.135, 2.35).rotation.x = 0.088
  box(west, 0xe2cab9, 0, 5.87, 0.13, 22.46, 2.89, 0.46)
  box(west, glazing, -2.41, 6.09, 0.37, 10.28, 1.04, 0.21)
  box(west, limestone, -2.41, 6.81, 1.11, 10.64, 0.33, 2.04)
  box(west, concrete, -2.41, 5.39, 1.11, 10.64, 0.23, 2.04)
  for (let i = -2; i <= 2; i++) box(west, limestone, -2.41 + i * 2.55, 6.09, 1.11, 0.15, 1.44, 2.04)
  roof(root, 1244.93, 636.59, 5.31, 5.69, 3.7, 3.54, 0xdcc9b8)
  const corner = face(root, 1247.65, 634.9, -pi / 2)
  windowGrid(corner, 0, 1.97, 0.04, 8.69, 3.84, 5, 2, bronze, 0.088)
  box(corner, concrete, -2.35, 3.78, 1.11, 4.31, 0.29, 2.35)
  for (const x of [-4.22, -0.91, 3.81]) box(corner, limestone, x, 1.87, 0.43, 0.37, 3.74, 0.94)
  for (const [x, z, w] of [
    [1247.24, 632.2, 3.71],
    [1250.85, 628.5, 3.84],
  ]) {
    const bay = face(root, x, z, -pi / 2)
    box(bay, 0xe0cab5, 0, 5.4, -0.5, w, 3.52, 1.15)
    box(bay, limestone, 0, 7.23, -0.42, w + 0.31, 0.26, 1.58)
    for (let i = -2; i <= 2; i++) box(bay, 0xb6a694, i * 0.69, 5.51, 0.085, 0.035, 3.13, 0.052)
    box(bay, 0x70675e, 0, 3.8, 0.26, w, 0.11, 0.64)
  }
  const north = face(root, 1259.42, 626.6, pi)
  windowGrid(north, 0, 2.05, 0.05, 16.21, 3.91, 10, 2, bronze, 0.112)
  box(north, limestone, 0, 4.33, 0.74, 16.4, 0.39, 1.69)
  paving(root, 1244.4, 636, 6.44, 6.38)
  // Raised wall south of the canopy, short of the returning mall path.
  box(root, concrete, 1258.2, 0.38, 623.32, 15.83, 0.76, 1.66)
  box(root, 0x775d49, 1258.2, 0.77, 623.32, 15.41, 0.08, 1.35)
  for (let j = 0; j < 10; j++) plant(2, 1251.5 + 1.44 * j, 623.32, 1.58)
  for (const x of [1239.1, 1247.65]) planter(root, plant, x, 625, 1.15)
}

function auditorium(root) {
  mass(root, south, 0, 7.24, pink)
  roof(root, 1288.75, 649.3, 41.67, 39.39, 7.23, 1.86, pink)
  roof(root, 1287.23, 645.13, 17.58, 9.54, 9.17, 1.03, 0xe8ded1)
  const front = face(root, 1295.9, 669)
  for (let i = -2; i <= 2; i++) {
    const x = 5.38 * i
    box(front, glazing, x, 6.36, 0.033, 2.48, 1.19, 0.12)
    box(front, bronze, x, 6.36, 0.119, 0.089, 1.24, 0.13)
    box(front, limestone, x, 5.69, 0.139, 2.66, 0.13, 0.38)
  }
  const left = face(root, 1259.46, 668.95)
  for (let j = 1; j <= 3; j++) box(left, 0xbb9385, 0, 1.8 * j, 0.013, 16.55, 0.041, 0.025)
  for (let i = -2; i <= 2; i++) box(left, 0xbb9385, i * 3.53, 3.61, 0.012, 0.038, 7.23, 0.027)
  for (const x of [-4.91, 3.9]) {
    box(left, reveal, x, 6.34, 0.12, 0.52, 0.73, 0.22)
    box(left, bronze, x, 6.34, 0.24, 0.25, 0.45, 0.07)
  }
  // Shallow limestone arches on the south facade end at a small hip.
  const profile = new T.Shape()
  profile.moveTo(-1.44, 0)
  profile.quadraticCurveTo(0, 1.39, 1.44, 0)
  profile.lineTo(1.44, 1.38)
  profile.lineTo(-1.44, 1.38)
  profile.closePath()
  const hood = new T.ExtrudeGeometry(profile, { depth: 0.76, bevelEnabled: false, curveSegments: 6 })
  for (let i = -3; i <= 3; i++) {
    const x = i * 3.86
    windowGrid(front, x, 1.96, 0.04, 3.36, 3.68, 2, 1, bronze, 0.09)
    for (const s of [-1, 1]) box(front, limestone, x + s * 1.69, 2.33, 0.51, 0.5, 4.66, 0.92)
    mesh(front, hood, limestone, x, 3.17, 0.17)
  }
  box(front, limestone, 0, 4.57, 0.56, 27.32, 0.28, 1.11)
  const turret = face(root, 1314.1, 666.85)
  box(turret, limestone, 0, 4.06, 0, 5.06, 8.12, 5.86)
  hip(turret, 5.94, 8.17, 1.06)
  for (const s of [-1, 1]) box(turret, glazing, 0.98 * s, 4.38, 2.95, 1.49, 5.58, 0.18)
  // The stepped service frontage stops south of the truck lane.
  const rear = face(root, 1300.3, 630.05, pi)
  for (let j = -1; j <= 1; j++) {
    box(rear, reveal, j * 4.52, 1.95, -0.16, 3.34, 3.9, 0.71)
    box(rear, glazing, j * 4.52, 5.73, -0.17, 2.31, 1.18, 0.68)
  }
  box(rear, limestone, 0, 4.27, 0.27, 14.16, 0.24, 1.21)
}

function southCourt(root, plant) {
  paving(root, 1270.5, 680.16, 51.7, 22.3)
  paving(root, 1307.2, 680.61, 21.71, 23.15)
  for (const x of [1268, 1276.1]) {
    box(root, 0xb69f89, x, 0.044, 685.91, 0.18, 0.012, 18.86)
    const side = x < 1272 ? -1 : 1
    for (let i = 0; i < 6; i++) plant(i % 3 ? 2 : 3, x + side * 1.03, 688.5 + i * 1.19, 1.07)
    for (const dx of [3.5, 10]) {
      const u = x + side * dx
      box(root, 0xbab7a8, u, 0.22, 688.2, 4.83, 0.42, 2.61)
      for (let j = -1; j <= 1; j++) plant(2, u + j * 1.48, 688.2, 1.35)
      plant(0, u, 695, 10.1 + dx * 0.19)
    }
  }
  for (const s of [-1, 0, 1]) {
    const x = 1253.42 + s * 2.69
    cyl(root, 0xbbad8a, x, 4.87, 677, 0.062, 9.74)
    cyl(root, 0xcfb16c, x, 9.82, 677, 0.109, 0.17)
    box(root, [navy, 0xaf4841, white][s + 1], x + 0.65, 9.08, 677, 1.28, 1.01, 0.046)
  }
  for (const x of [1252.9, 1257.2]) cafe(root, x, 681.6, 0xeec341)
  for (const x of [1294.7, 1305.3, 1315.8]) {
    planter(root, plant, x, 683.81, 1.56)
    plant(1, x + 1.85, 676, 8.7)
  }
  benches(face(root, 1300, 678), 5.65, 1.85)
  const sign = face(root, 1288.7, 689, -0.17)
  box(sign, navy, 0, 0.91, 0, 2.9, 1.78, 0.21)
  box(sign, 0xe9b447, 0, 1.76, 0, 2.93, 0.18, 0.23)
  label(sign, 'Graham Center', 0, 1.14, 0.13, 2.79, 0.46, 0, null)
  label(sign, 'GC', 0, 0.59, 0.13, 1, 0.49, 0, null, '#ffce5c')
}

export function southWing(root, plant) {
  auditorium(root)
  pcElevation(root, plant)
  southCourt(root, plant)
  access(root)
  bookstore(root, plant)
}
