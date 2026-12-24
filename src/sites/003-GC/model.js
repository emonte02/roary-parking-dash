import { westCourt } from './west.js'
import { box, label } from '../../art.js'
import { glazing } from '../../materials.js'
import { mass, face, windowGrid, concrete } from '../../core-art.js'
import { paving, planter } from '../../plazas.js'
import { ballroomX, bow, dining, diningUpper, dockWing, shore } from './plan.js'
import { bronze, entry, frontage, limestone, pi, reveal, roof } from './detail.js'
import { southWing } from './south.js'
import { foodCourt } from './north.js'

function centralTerraces(root) {
  // A broad low shoulder, a taller cross with short arms, then two small
  // towers. The north shoulder extends considerably farther to the west.
  roof(root, 1261.4, 559, 62.8, 8.7, 6, 2.53)
  roof(root, 1240.25, 572.1, 15.5, 17, 6.21, 1.86, 0xe7e4db)
  roof(root, 1270, 584.4, 44.6, 41.8, 6, 2.55)
  roof(root, 1269.9, 579, 44.4, 31.6, 8.49, 4.17, 0xe3ded2)
  roof(root, 1275.5, 575.9, 52.5, 9.4, 6, 6.62, 0xdcd7ca)
  for (const [x, w] of [
    [1242.2, 13.3],
    [1296.5, 10],
  ]) {
    if (x < 1250) roof(root, x, 573.2, w, 5.7, 6, 6.62)
    const center = x < 1250 ? 573.2 : 575.9,
      depth = x < 1250 ? 5.7 : 10.1
    roof(root, x, center, w, depth, 12.61, 2.48, 0xeeeae0)
    for (const dir of [-1, 1]) {
      const side = face(root, x, center + (dir * depth) / 2, dir === 1 ? 0 : pi)
      for (let j = -2; j <= 2; j++) {
        box(side, reveal, j * 1.66, 13.92, 0.04, 1.29, 1.62, 0.11)
        for (let h = 0; h < 4; h++) box(side, 0xb0aaa0, j * 1.66, 13.37 + h * 0.36, 0.15, 1.35, 0.095, 0.19)
      }
    }
  }
  for (let j = 0; j < 4; j++) {
    if (j === 3) continue // Separate west window groups facing the garden
    const eastWest = j % 2 === 1
    const g = face(root, 1269.9, 579, (j * pi) / 2)
    const d = eastWest ? 22.2 : 15.8
    for (const [x, w] of eastWest
      ? [
          [-11, 7.5],
          [11, 7.5],
        ]
      : [[0, 41.6]]) {
      box(g, glazing, x, 10.87, d + 0.03, w, 1.56, 0.14)
      box(g, limestone, x, 9.98, d + 0.31, w + 0.32, 0.27, 0.88)
      box(g, limestone, x, 11.88, d + 0.44, w + 0.37, 0.22, 1.13)
      const n = Math.round(w / 3.52)
      for (let i = 0; i <= n; i++) box(g, concrete, x + w * (i / n - 0.5), 10.92, d + 0.18, 0.24, 1.98, 0.52)
    }
  }
}

function palmWalk(root, plant) {
  const g = face(root, 1267.8, 615, -pi / 2)
  windowGrid(g, 0, 2.89, 0.04, 10.64, 5.68, 6, 2, bronze, 0.11)
  entry(g, -1.94, 0.22, 0, 1, 0.88)
  box(g, 0x374961, -1.94, 3.1, 0.29, 3.79, 0.39, 0.58)
  label(g, 'GRAHAM CENTER', -1.94, 3.1, 0.595, 3.61, 0.36, 0, null)
  // The palms flank an open walk. The light strip on the aerial is paving.
  for (const s of [-1, 1]) {
    for (let j = 0; j < 8; j++) {
      const x = 1240 + j * 3.33,
        z = 615 + s * 4.7
      plant(0, x, z, 7.6 + 0.42 * (j % 3))
      plant(2, x, z, 1.13)
    }
  }

  paving(root, 1264, 615, 7.5, 9.6)
}

function ballroom(root) {
  roof(root, 1344.2, 537, 43.5, 30.46, 6, 1.43)
  roof(root, 1344.1, 532.75, 42.8, 24.5, 7.45, 0.83, 0xe3d3bd)
  const fore = face(root, ballroomX, 513.2, pi)
  const sand = 0xdac6b8
  // Five recessed window bays per side, with a continuous stone sill
  // and a pale cornice stepping down towards the ends of the bow.
  for (const sign of [-1, 1]) {
    for (let i = 0; i < bow.length - 1; i++) {
      const [x, z] = bow[i],
        [u, v] = bow[i + 1]
      const w = Math.hypot(u - x, v - z)
      const bay = face(fore, (sign * (x + u)) / 2, 513.2 - (z + v) / 2, sign * Math.atan2(v - z, u - x))
      box(bay, limestone, 0, 2.12, 0.02, w + 0.05, 4.24, 0.18)
      if (i === 4) {
        // End doors beside the glass-block towers.
        entry(bay, 0, 0.28, 0, 1, 0.89)
        box(bay, glazing, 0, 3.09, 0.25, 1.95, 0.34, 0.11)
      } else {
        box(bay, 0xa79c8e, 0, 0.46, 0.13, w - 1.05, 0.92, 0.19)
        box(bay, limestone, 0, 0.93, 0.18, w - 0.96, 0.09, 0.28)
        box(bay, bronze, 0, 2.12, 0.12, w - 1.12, 2.29, 0.076)
        box(bay, glazing, 0, 2.12, 0.16, w - 1.23, 2.16, 0.06)
        box(bay, bronze, 0, 2.12, 0.21, 0.05, 2.19, 0.07)
        box(bay, bronze, 0, 2.64, 0.21, w - 1.14, 0.052, 0.07)
      }
      for (const side of [-1, 1]) box(bay, limestone, (side * (w - 0.54)) / 2, 2.12, 0.2, 0.59, 4.24, 0.54)
      const height = 1.52 - i * 0.095
      box(bay, limestone, 0, 4.24 + height / 2, 0.17, w + 0.08, height, 0.67)
      box(bay, sand, 0, 5.98, -0.12, w + 0.08, 1.11, 0.5)
      box(bay, limestone, 0, 6.55, -0.13, w + 0.1, 0.075, 0.58)
    }
    const tower = face(fore, sign * 19.64, -4.02)
    box(tower, sand, 0, 3.84, -1.73, 3.89, 7.68, 3.55)
    for (let j = 1; j < 7; j++) box(tower, 0xb39d90, 0, j * 1.095, 0.055, 3.87, 0.023, 0.027)
    for (const x of [-0.68, 0.68]) box(tower, 0xb39d90, x, 3.83, 0.055, 0.024, 7.65, 0.026)
    const flank = face(tower, sign * 1.95, -1.73, (sign * pi) / 2)
    windowGrid(flank, 0, 6.03, 0.056, 1.26, 1.04, 4, 4, 0x807d75, 0.03)
    windowGrid(tower, 0, 6.03, 0.056, 1.26, 1.04, 4, 4, 0x807d75, 0.03)
    box(fore, bronze, sign * 1.65, 1.47, 0.31, 0.61, 0.82, 0.07)
    box(fore, bronze, sign * 1.56, 2.92, 0.39, 0.26, 0.39, 0.3)
    box(fore, 0xffefc8, sign * 1.56, 2.67, 0.4, 0.17, 0.14, 0.19)
  }
  box(fore, limestone, 0, 3.29, 0.09, 4.42, 6.58, 0.36)
  entry(fore, 0, 0.35, 0, 1, 0.89)
  box(fore, glazing, 0, 3.12, 0.335, 1.94, 0.42, 0.12)
  for (const [name, y, width, height] of [
    ['ERNEST R. GRAHAM', 4.89, 3.03, 0.34],
    ['UNIVERSITY CENTER', 4.57, 3.15, 0.34],
    ['BALLROOM', 3.73, 1.24, 0.19],
  ])
    label(fore, name, 0, y, 0.29, width, height, 0, null, '#44382e')
  for (let j = -1; j <= 1; j++)
    for (let i = -1; i <= 1; i++) box(fore, 0x9e988c, i * 0.22, 5.47 + j * 0.22, 0.29, 0.2, 0.2, 0.07)
  paving(fore, 0, -1, 35.5, 8.6)
  // The pedestrian return is inset from the east face and opens to the path.
  const eastReturn = face(root, 1364.5, 544.5, pi / 2)
  entry(eastReturn, 0, 0.07, 0, 1, 0.89)
  paving(eastReturn, 0, 2.05, 4.45, 4.1)
  const side = face(root, 1365.8, 531, pi / 2)
  for (let i = -2; i <= 2; i++) {
    box(side, limestone, i * 4.3, 4.14, -0.17, 0.68, 8.28, 0.89)
    box(side, glazing, i * 4.3 + 1, 3.46, -0.02, 1.02, 6.1, 0.19)
  }
}

function serviceAndLake(root, plant) {
  // Two separate cul-de-sacs. The loading return ends short of the live
  // driving surface and the south curb is left free for the parked vans.
  mass(root, dockWing, 0, 4.98, 0xd6d3c9)
  const dock = face(root, 1333.6, 561.85, pi / 2)
  for (const x of [-5.25, 0, 5.25]) {
    box(dock, reveal, x, 2.18, 0.045, 4.39, 4.35, 0.13)
    for (let j = 0; j < 8; j++) box(dock, 0xb4b2ab, x, 1.02 + j * 0.407, 0.14, 3.8, 0.38, 0.08)
    for (const s of [-1, 1]) box(dock, bronze, x + 1.69 * s, 0.47, 0.42, 0.23, 0.91, 0.53)
  }
  box(dock, limestone, 0, 4.74, 1.38, 18.9, 0.33, 3.21)
  paving(root, 1335.36, 562.1, 3.43, 18.92)
  // Sectional shutters on the opposite loading return face the service lane.
  const loading = face(root, 1350, 552.4)
  entry(loading, 1.8, 0.075, 0, 1, 0.88)
  paving(loading, 0, 0.69, 31.9, 1.4)
  for (const x of [-9, -3, 9]) {
    box(loading, 0x635e56, x, 1.87, 0.05, 4.56, 3.74, 0.16)
    for (let j = 0; j < 8; j++) box(loading, 0xb2b0a8, x, 0.28 + j * 0.45, 0.14, 4.16, 0.43, 0.06)
    box(loading, limestone, x, 3.86, 0.37, 5.07, 0.24, 0.89)
  }
  const lane = face(root, 1291.9, 620.55, pi / 2)
  box(lane, limestone, 0, 4.65, 0.61, 13.59, 0.34, 1.98)
  entry(lane, 0, 0.11, 1)
  for (const x of [-4.1, 4.1]) box(lane, reveal, x, 1.95, 0.04, 3.34, 3.9, 0.18)
  for (const [i, a] of shore.slice(0, -1).entries()) {
    const [g, w] = frontage(root, a, shore[i + 1])
    windowGrid(g, 0, 2.91, 0.025, w, 4.73, Math.ceil(w / 1.73), 2, bronze, 0.094)
    box(g, limestone, 0, 0.39, 0.13, w + 0.1, 0.79, 0.37)
    box(g, 0x34536a, 0, 4.56, 0.52, w + 0.42, 0.16, 1.28)
    box(g, concrete, 0, 6.22, 0.27, w + 0.35, 0.43, 0.83)
  }
  const corner = face(root, 1312.65, 617.8, pi / 4)
  windowGrid(corner, 0, 3.03, 0.22, 7.97, 5.68, 4, 2, bronze)
  entry(corner, 0, 0.47)
  const lantern = face(root, 1303, 609, pi / 4)
  roof(lantern, 0, 0, 9.18, 8.94, 6, 3.38)
  windowGrid(lantern, 0, 8, 4.51, 8.69, 1.98, 5, 1, bronze)
  box(corner, limestone, 0, 6.21, -3.43, 8.7, 0.32, 8.97)
  paving(root, 1326.1, 614.1, 17.54, 4.15)
  for (const x of [1321, 1331.7]) planter(root, plant, x, 617.8, 1.23)
}

export function grahamCenter(root, plant) {
  mass(root, dining, 0, 4.5, 0xe6daca)
  mass(root, diningUpper, 4.5, 6.27, 0xe6daca)
  centralTerraces(root)
  foodCourt(root)
  ballroom(root)
  serviceAndLake(root, plant)
  palmWalk(root, plant)
  westCourt(root, plant)
  southWing(root, plant)
}
