import * as T from 'three'
import { box, cyl, group, label, mesh, navy, white } from '../../art.js'
import { mass, face, steps, windowGrid, concrete } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { benches, paving, planter } from '../../plazas.js'
import { shellStone } from './stone.js'
import { south } from './plan.js'
import { bronze, entry, limestone, pi, pink, reveal, roof } from './detail.js'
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
  shape.lineTo(span, 0)
  shape.lineTo(4.14, 0)
  shape.lineTo(4.14, 6.73)
  shape.lineTo(-4.14, 6.73)
  shape.lineTo(-4.14, 0)
  shape.lineTo(-span, 0)
  shape.closePath()
  const stone = new T.ExtrudeGeometry(shape, { depth: 2.53, bevelEnabled: false, curveSegments: 20 })
  mesh(g, stone, shellStone(stone), 0, 0, -2.53)
  for (const s of [-1, 1]) {
    // Keep box contacts just inside the cut-stone jambs for the walker.
    box(g, reveal, s * 3.51, 3.35, -1.265, 1.24, 6.7, 2.5)
    cyl(g, bronze, s * 3.51, 1.83, 0.39, 0.052, 2.17)
    mesh(g, new T.SphereGeometry(0.215, 10, 7), white, s * 3.51, 3.02, 0.39)
  }
  const band = new T.Shape()
  band.absarc(0, center, 4.35, pi / 2 + 0.765, pi / 2 - 0.765, true)
  band.absarc(0, center, 5.01, pi / 2 - 0.765, pi / 2 + 0.765, false)
  band.closePath()
  mesh(
    g,
    new T.ExtrudeGeometry(band, { depth: 0.18, bevelEnabled: false, curveSegments: 20 }),
    limestone,
    0,
    0,
    -0.01,
  )
  const sign = label(g, 'ERNEST R. GRAHAM UNIVERSITY CENTER', 0, 0, 0.192, 6.99, 0.43, 0, null, '#252120')
  const text = new T.PlaneGeometry(1, 1, 36, 1)
  const p = text.attributes.position
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i) * 1.49,
      rad = 4.68 + p.getY(i) * 0.43
    p.setXY(i, rad * Math.sin(a), center + rad * Math.cos(a))
  }
  text.computeBoundingSphere()
  sign.geometry = text
  sign.scale.setScalar(1)
  box(g, pink, 0, 8, -4.43, 7.71, 2.58, 7.8)
  box(g, 0xc79684, 0, 8.1, -0.525, 7.71, 0.038, 0.035)
  for (const x of [-2.56, -1.28, 1.28, 2.56]) box(g, 0xc79684, x, 8, -0.52, 0.021, 2.58, 0.035)
  hip(face(g, 0, -4.43), 8.56, 9.34, 1.17)
  dial(group(g, 0, 7.95, -0.43))
}

function access(root) {
  // The walking index recognises wide low box treads. Turn the shallow
  // west flight across the slope so every tread spans the whole ramp.
  const g = face(root, 1271.85, 670)
  box(g, 0xd7cfc1, 2.35, 0.4, -2.48, 16.94, 0.8, 14.36)
  steps(group(g, 2.35, 0, 4.7), 16.94, 5, [-4.74, -2.35, 0.04, 2.43])
  for (let j = 0; j < 5; j++) box(g, 0xc2a798, 2.35, 0.78 - j * 0.16, 5.1 + j * 0.39, 16.94, 0.041, 0.024)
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
  for (const side of [-1, 1])
    box(ramp, concrete, side * 2.58, 0.49, 6.325, 0.24, 0.94, 12.72).rotation.x = Math.atan2(0.8, 12.65)
  label(ramp, '♿', 2.58, 0.69, 12.7, 0.23, 0.23)
  arch(g)
  box(g, reveal, 0, 4.43, -6.02, 6.15, 0.53, 7.14)
  box(g, pink, 0, 5.71, -5.68, 8.28, 2.15, 6.39)
  box(g, limestone, 7.13, 3.77, -4.89, 6.05, 0.22, 9.19)
  box(g, pink, 7.13, 4.8, -4.92, 6.05, 1.97, 9.05)
  box(g, 0xe2c6b7, 7.13, 6.54, -6.06, 6.33, 1.57, 5.09)
  // Deep shaded jambs extend to the back wall of the two door bays.
  for (const s of [-1, 1]) {
    box(g, 0x998778, s * 3.51, 2.49, -6.05, 1.26, 3.38, 7.04)
    box(g, bronze, s * 2.83, 2.32, -6.48, 0.1, 3.04, 5.83)
    box(g, glazing, s * 2.77, 2.3, -6.51, 0.03, 2.78, 5.62)
    for (let j = 0; j < 4; j++) box(g, bronze, s * 2.74, 2.3, -4.42 - j * 1.39, 0.06, 2.84, 0.065)
  }
  for (const z of [-3.1, -5.3, -7.5]) {
    box(g, bronze, 0, 4.13, z, 0.45, 0.087, 0.45)
    box(g, 0xffefd5, 0, 4.07, z, 0.36, 0.044, 0.36)
  }
  box(g, 0x605249, 0, 0.81, -7.87, 5.42, 0.025, 2.91)
  box(g, 0x605249, 7.12, 0.81, -7.87, 4.86, 0.025, 2.91)
  windowGrid(g, 3.05, 2.58, -9.54, 14.21, 3.61, 8, 2, bronze, 0.098)
  entry(g, -0.58, -9.23, 0.8, 1, 0.88)
  box(g, 0x55473a, -0.58, 3.86, -9.2, 4.21, 0.39, 0.16)
  label(g, 'GRAHAM CENTER', -0.58, 3.86, -9.1, 2.34, 0.23, 0, null, '#ede1c7')
  entry(g, 8.92, -9.32, 0.8, 1, 0.88)
}

function auditorium(root) {
  // Lower west and side-entry shoulders leave the clock tower in relief.
  mass(root, south, 0, 5.4, pink)
  box(root, pink, 1299.83, 6.32, 656.45, 35.54, 1.84, 25.1)
  box(root, pink, 1259.45, 5.56, 666.9, 16.6, 0.44, 4.1)
  roof(root, 1295.79, 649.3, 27.59, 39.39, 5.39, 3.7, pink)
  roof(root, 1287.23, 645.13, 17.58, 9.54, 9.17, 1.03, 0xe8ded1)
  const front = face(root, 1295.9, 669)
  for (let i = -2; i <= 2; i++) {
    const x = 5.38 * i
    box(front, glazing, x, 6.36, 0.033, 2.48, 1.19, 0.12)
    box(front, bronze, x, 6.36, 0.119, 0.089, 1.24, 0.13)
    box(front, limestone, x, 5.69, 0.139, 2.66, 0.13, 0.38)
  }
  const left = face(root, 1259.46, 668.95)
  for (let j = 1; j <= 3; j++) box(left, 0xbb9385, 0, 1.43 * j, 0.013, 16.55, 0.018, 0.025)
  for (let i = -6; i <= 6; i++) box(left, 0xbb9385, i * 1.26, 2.89, 0.012, 0.019, 5.77, 0.027)
  for (const y of [1.43, 2.86, 4.29]) box(front, 0xbb9385, 0, y + 4.14, 0.012, 27.08, 0.018, 0.027)
  for (let i = -10; i <= 10; i++) box(front, 0xbb9385, i * 1.26, 6.89, 0.012, 0.019, 4.38, 0.027)
  for (const x of [-4.91, 3.9]) {
    box(left, reveal, x, 5.46, 0.12, 0.23, 0.31, 0.22)
    box(left, bronze, x, 5.46, 0.24, 0.16, 0.23, 0.07)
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
    cyl(root, 0xaaa9a4, x, 4.87, 677, 0.062, 9.74)
    cyl(root, 0xcfb16c, x, 9.82, 677, 0.109, 0.17)
    box(root, s === -1 ? navy : white, x + 0.78, 9.08, 677, 1.56, 0.94, 0.036)
    if (s === 1) {
      for (let i = -3; i <= 3; i++) box(root, 0xb12b36, x + 0.78, 9.08 + i * 0.144, 677, 1.56, 0.072, 0.043)
      box(root, navy, x + 0.32, 9.29, 677, 0.64, 0.51, 0.05)
    } else if (!s) {
      for (const dir of [-1, 1])
        box(root, 0xae2737, x + 0.78, 9.08, 677, 1.72, 0.091, 0.044).rotation.z = dir * 0.49
      cyl(root, 0xd4a537, x + 0.78, 9.08, 677, 0.19, 0.06).rotation.x = pi / 2
    } else label(root, 'FIU', x + 0.78, 9.08, 677.026, 0.75, 0.38, 0, null)
  }
  // Flush against the outside of the ramp retaining wall, clear of the stairs.
  const hoop = new T.TorusGeometry(0.34, 0.024, 5, 10, pi)
  for (let i = 0; i < 7; i++) {
    const x = 1254.1 + i * 0.63
    mesh(root, hoop, bronze, x, 0.5, 675.43).rotation.y = pi / 2
    for (const z of [675.09, 675.77]) box(root, bronze, x, 0.25, z, 0.05, 0.5, 0.05)
  }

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

  southCourt(root, plant)
  access(root)
  bookstore(root, plant)
}
