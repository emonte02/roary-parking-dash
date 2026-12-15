import { box, label } from '../../art.js'
import { glazing } from '../../materials.js'
import { mass, face, windowGrid, concrete } from '../../core-art.js'
import { paving, planter } from '../../plazas.js'
import { dining, shore } from './plan.js'
import { bronze, cafe, entry, frontage, limestone, pi, reveal, roof } from './detail.js'
import { southWing } from './south.js'
import { foodCourt } from './north.js'

function centralTerraces(root) {
  // A broad low shoulder, a taller cross with short arms, then two small
  // towers. The north shoulder extends considerably farther to the west.
  roof(root, 1261.4, 559, 62.8, 8.7, 6, 3.25)
  roof(root, 1270, 584.4, 44.6, 41.8, 6, 3.15)
  roof(root, 1269.9, 579, 44.4, 31.6, 9.1, 4.72, 0xe3ded2)
  roof(root, 1265.9, 575.9, 71.7, 9.4, 6, 7.5, 0xdcd7ca)
  for (const [x, w] of [
    [1242.2, 13.3],
    [1296.5, 10],
  ]) {
    roof(root, x, 575.9, w, 10.1, 13.47, 3.12, 0xeeeae0)
    for (const dir of [-1, 1]) {
      const side = face(root, x, 575.9 + dir * 5.05, dir === 1 ? 0 : pi)
      for (let j = -2; j <= 2; j++) {
        box(side, reveal, j * 1.66, 15.07, 0.04, 1.29, 1.62, 0.11)
        for (let h = 0; h < 4; h++) box(side, 0xb0aaa0, j * 1.66, 14.52 + h * 0.36, 0.15, 1.35, 0.095, 0.19)
      }
    }
  }
  for (let j = 0; j < 4; j++) {
    const eastWest = j % 2 === 1
    const g = face(root, 1269.9, 579, (j * pi) / 2)
    const d = eastWest ? 22.2 : 15.8
    for (const [x, w] of eastWest
      ? [
          [-11, 7.5],
          [11, 7.5],
        ]
      : [[0, 41.6]]) {
      box(g, glazing, x, 11.86, d + 0.03, w, 1.56, 0.14)
      box(g, limestone, x, 10.97, d + 0.31, w + 0.32, 0.27, 0.88)
      box(g, limestone, x, 12.87, d + 0.44, w + 0.37, 0.22, 1.13)
      const n = Math.round(w / 3.52)
      for (let i = 0; i <= n; i++) box(g, concrete, x + w * (i / n - 0.5), 11.91, d + 0.18, 0.24, 1.98, 0.52)
    }
  }
  // Deep returns along the palm court. Thin blades shade each bank.
  const west = face(root, 1248.2, 595.45, -pi / 2)
  windowGrid(west, 0, 3, 0.05, 18.7, 5.49, 10, 2, bronze, 0.1)
  for (let i = -3; i <= 3; i++) box(west, limestone, i * 3.08, 2.9, 0.74, 0.42, 5.8, 1.61)
  for (const y of [3.31, 5.69, 6.08]) box(west, concrete, 0, y, 0.9, 19.2, 0.21, 2.05)
  box(west, glazing, 0, 7.65, 0.56, 17.6, 1.45, 0.16)
  box(west, concrete, 0, 7.8, 0.45, 19, 3, 0.19)
  box(west, limestone, 0, 8.45, 1.05, 19.44, 0.18, 1.2)
  const terrace = face(root, 1235.5, 580.6)
  windowGrid(terrace, 0, 2.66, 0.05, 25.4, 4.97, 14, 2, bronze, 0.1)
  box(terrace, limestone, 0, 5.53, 1.45, 26, 0.47, 3.23)
  for (let j = -3; j <= 3; j++) box(terrace, concrete, j * 4.1, 2.71, 2.61, 0.45, 5.42, 0.46)
  paving(root, 1238, 584.3, 18.8, 7.3)
}

function shadedWalk(root, plant) {
  const g = face(root, 1267.8, 615, -pi / 2)
  windowGrid(g, 0, 2.89, 0.04, 10.64, 5.68, 6, 2, bronze, 0.11)
  entry(g, 0, 0.22)
  box(g, 0x374961, 0, 3.1, 0.29, 3.79, 0.39, 0.58)
  label(g, 'GRAHAM CENTER', 0, 3.1, 0.595, 3.61, 0.36, 0, null)
  // The covered branch ends at the mall walk. Leave the PC seam and
  // through paving to the campus, including the junction at the fountain.
  const walk = face(root, 1251.8, 615)
  for (const s of [-1, 1]) {
    box(walk, 0xede6d3, 0, 3.57, 1.18 * s, 32.3, 0.14, 2.56).rotation.x = s * 0.24
    box(walk, bronze, 0, 3.25, 2.33 * s, 32, 0.16, 0.14)
    for (let j = 0; j <= 8; j++) {
      const x = -15.6 + 3.9 * j
      box(walk, 0xb4aea2, x, 3.66, 1.18 * s, 0.105, 0.19, 2.6).rotation.x = s * 0.24
      if (j % 2 === 0) box(walk, concrete, x, 1.65, 2.03 * s, 0.27, 3.3, 0.27)
    }
    for (let j = 0; j < 8; j++) {
      const x = 1240 + j * 3.33,
        z = 615 + s * 4.7
      plant(0, x, z, 7.6 + 0.42 * (j % 3))
      plant(2, x, z, 1.13)
    }
  }
  box(walk, 0xd1c098, 0, 3.89, 0, 32.4, 0.14, 0.19)
  paving(root, 1264, 615, 7.5, 9.6)
  for (const x of [1231.2, 1235]) cafe(root, x, 586.35, 0xe6c078)
}

function ballroom(root) {
  roof(root, 1331.4, 537, 69.1, 30.46, 6, 1.43)
  roof(root, 1310.9, 528.6, 22.7, 13.08, 7.45, 1.84)
  roof(root, 1344.1, 532.75, 42.8, 24.5, 7.45, 3.39, 0xe3d3bd)
  const fore = face(root, 1344.1, 520.8, pi)
  // Close the crescent between the projecting sunshade and the hall.
  const crescent = Array.from({ length: 15 }, (_, i) => {
    const x = (i - 7) * 2.68
    return [x, 7.16 - 0.0138 * x * x]
  })
  mass(fore, [...crescent, [18.76, -0.5], [-18.76, -0.5]], 7.68, 10.61, limestone)
  const bow = (x) => 7.25 - 0.0138 * x * x
  for (let i = -5; i <= 5; i++) {
    const x = i * 3.3
    const bay = face(fore, x, bow(x), Math.atan(0.0276 * x))
    box(bay, limestone, 0, 9.13, -0.89, 3.59, 2.77, 2.01)
    box(bay, concrete, 0, 10.57, -0.85, 3.62, 0.19, 2.27)
    box(bay, glazing, 0, 8.16, 0.12, 3.38, 0.68, 0.12)
    box(bay, concrete, 0, 7.74, -0.91, 3.54, 0.25, 2.55)
    if (i % 2 === 0) box(bay, limestone, 0, 3.83, -0.38, 0.58, 7.66, 0.72)
  }
  for (const x of [-19.76, 19.76]) {
    box(fore, 0xd8c7ac, x, 5.52, 1.75, 3.88, 11.04, 3.78)
    box(fore, limestone, x, 11.21, 1.75, 4.02, 0.32, 4.02)
  }
  windowGrid(fore, 0, 3.66, 0.03, 35.52, 7, 19, 3, bronze, 0.11)
  for (const x of [-8.18, 8.18]) entry(fore, x, 0.24)
  paving(fore, 0, 4.5, 35.5, 9.1)
  const side = face(root, 1365.8, 531, pi / 2)
  for (let i = -2; i <= 2; i++) {
    box(side, limestone, i * 4.3, 5.22, -0.17, 0.68, 10.45, 0.89)
    box(side, glazing, i * 4.3 + 1, 3.46, -0.02, 1.02, 6.1, 0.19)
  }
}

function serviceAndLake(root, plant) {
  // Two separate cul-de-sacs. The loading return ends short of the live
  // driving surface and the south curb is left free for the parked vans.
  const dock = face(root, 1333.6, 561.85, pi / 2)
  for (const x of [-5.25, 0, 5.25]) {
    box(dock, reveal, x, 2.18, 0.045, 4.39, 4.35, 0.13)
    for (let j = 0; j < 8; j++) box(dock, 0xb4b2ab, x, 1.02 + j * 0.407, 0.14, 3.8, 0.38, 0.08)
    for (const s of [-1, 1]) box(dock, bronze, x + 1.69 * s, 0.47, 0.42, 0.23, 0.91, 0.53)
  }
  box(dock, limestone, 0, 4.74, 1.38, 18.9, 0.33, 3.21)
  paving(root, 1335.36, 562.1, 3.43, 18.92)
  const loading = face(root, 1350, 552.4)
  for (const x of [-9, -3, 3, 9]) {
    box(loading, 0x998e80, x, 1.87, 0.05, 4.56, 3.74, 0.16)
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
  mass(root, dining, 0, 6.27, 0xe6daca)
  centralTerraces(root)
  foodCourt(root, plant)
  ballroom(root)
  serviceAndLake(root, plant)
  shadedWalk(root, plant)
  southWing(root, plant)
}
