import { box, cyl, label } from '../../art.js'
import { mass, face } from '../../core-art.js'
import { pearl, silver, alloy } from '../../health-art.js'
import { court, stair } from './plan.js'

const paving = 0xd7d7cf,
  border = 0x919a9b,
  paver = 0xbfc5c2,
  mulch = 0x594b3c

function stairs(root) {
  const { x, width, north, south, count, tread, pause, height } = stair
  const run = count * tread
  const rise = height / 2
  const span = south - north - 4 * run - 2 * pause
  const mid = (north + south) / 2
  box(root, pearl, x, height - 0.2, mid, width, 0.4, span)
  for (const side of [-1, 1])
    box(root, pearl, x + side * (width / 2 - 0.09), height + 0.53, mid, 0.18, 1.06, span)
  // The landing is supported at the east wall. Keep the passage on
  // the glazed side clear all the way to the garden.
  box(root, pearl, x + width / 2 + 0.4, 4.75, mid, 0.8, 9.5, span - 1.1)
  for (const [z, yaw] of [
    [north, 0],
    [south, Math.PI],
  ]) {
    const g = face(root, x, z, yaw)
    box(g, pearl, 0, rise - 0.17, run + pause / 2, width, 0.34, pause)
    for (const side of [-1, 1]) {
      box(g, pearl, side * (width / 2 - 0.09), rise + 0.52, run + pause / 2, 0.18, 1.04, pause)
      box(g, silver, side * (width / 2 - 0.25), rise + 0.87, run + pause / 2, 0.055, 0.055, pause)
    }
    for (let j = 0; j < 2; j++) {
      const start = j * (run + pause)
      for (let i = 0; i < count; i++) {
        const top = (j + (i + 1) / count) * rise
        box(g, 0xbabbb5, 0, top - 0.15, start + (i + 0.5) * tread, width - 0.28, 0.3, tread)
      }
      const slope = -Math.atan2(rise, run)
      const d = Math.hypot(run, rise)
      box(g, pearl, 0, (j + 0.5) * rise - 0.3, start + run / 2, width, 0.27, d).rotation.x = slope
      for (const side of [-1, 1]) {
        box(
          g,
          pearl,
          side * (width / 2 - 0.09),
          (j + 0.5) * rise + 0.36,
          start + run / 2,
          0.18,
          1.24,
          d,
        ).rotation.x = slope
        box(
          g,
          alloy,
          side * (width / 2 - 0.25),
          (j + 0.5) * rise + 0.87,
          start + run / 2,
          0.055,
          0.055,
          d,
        ).rotation.x = slope
      }
    }
  }
  // The folded return above the north stair reads through the open
  // slot on SW 10th St. It is outside the playable lower landing.
  box(root, pearl, x + 2.87, height + 0.4, 241.95, 2.48, 1.22, 1.6)
  const incline = -Math.atan2(9.45 - height, 7.5)
  box(root, pearl, 1474.6, 6.96, 245.4, 2.42, 0.42, 8.86).rotation.x = incline
  for (const s of [-1, 1])
    box(root, pearl, 1474.6 + s * 1.1, 7.52, 245.4, 0.19, 1.4, 8.9).rotation.x = incline
}

function bed(root, plant, x, z, w, d, positions) {
  box(root, mulch, x, 0.059, z, w, 0.072, d)
  for (const [x, z, h] of positions) plant(0, x, z, h)
  for (let i = 0; i < Math.floor(w); i++)
    for (let j = 0; j < Math.floor(d); j += 1.4)
      plant(2, x - w / 2 + i + 0.52, z - d / 2 + j + 0.58, 0.8 + 0.36 * Math.sin(3 * i + j))
}

function courtGarden(root, plant) {
  // Three slatted blocks on alternating pale pavers and dark gravel,
  // leaving the strip against the curved wall free for through travel.
  mass(root, [[1425.55, 252], [1465, 252], [1465, 277], ...court.slice(0, -1).reverse()], 0, 0.042, paving)
  mass(
    root,
    [
      [1436, 255.95],
      [1464.7, 255.95],
      [1464.7, 273.8],
      [1455, 270.8],
      [1443, 265],
      [1436, 260],
    ],
    0.044,
    0.056,
    0x525e5e,
  )
  for (const [x, length] of [
    [1438, 4.1],
    [1443, 7.5],
    [1448, 10],
    [1453, 12.5],
    [1458, 14.7],
    [1463, 16.5],
  ]) {
    box(root, paver, x, 0.058, 256 + length / 2, 2.63, 0.009, length)
    for (const s of [-1, 1]) box(root, border, x + s * 1.26, 0.064, 256 + length / 2, 0.06, 0.005, length)
  }
  bed(root, plant, 1446, 259.26, 10.8, 4.6, [
    [1442.4, 258.3, 4.25],
    [1445.6, 260.2, 5.2],
    [1449, 258, 5.6],
  ])
  bed(root, plant, 1455, 263.3, 6.4, 6.4, [
    [1453, 261.37, 4.65],
    [1456.25, 264.93, 5.8],
  ])
  for (const [x, z] of [
    [1448.3, 263.42],
    [1455.7, 268.71],
    [1462.54, 266.91],
  ]) {
    box(root, 0x373d3c, x, 0.24, z, 3.24, 0.36, 0.72)
    for (let i = 0; i < 5; i++)
      box(root, i % 2 ? 0xa97348 : 0xb58052, x, 0.5, z + (i - 2) * 0.17, 3.35, 0.18, 0.154)
    for (const s of [-1, 1]) box(root, 0xaf774b, x + s * 1.62, 0.31, z, 0.12, 0.46, 0.82)
  }
  for (const [x, z] of [
    [1439.7, 257],
    [1451.6, 263.6],
    [1459.1, 267.1],
    [1464.35, 257.6],
    [1470.73, 267.45],
    [1476.4, 267.45],
  ]) {
    box(root, border, x, 0.48, z, 0.18, 0.92, 0.18)
    box(root, pearl, x, 0.9, z, 0.19, 0.09, 0.19)
  }
  cyl(root, 0x15375c, 1469.25, 3.3, 270, 0.405, 2.32)
  for (const [s, y, w] of [
    ['FIU', 3.94, 0.64],
    ['AHC 5', 2.99, 0.56],
  ])
    label(root, s, 1469.25, y, 270.41, w, 0.29, 0, null, '#ffffff')
}

function approaches(root, plant) {
  // End at the existing walk outside AHC4 and at the diagonal walk
  // behind AHC3. The street, drop curbs and crossings are shared.
  box(root, paving, 1424.7, 0.019, 228.42, 64.2, 0.038, 2.75)
  // The western strip follows the taper in the existing south verge.
  mass(
    root,
    [
      [1393, 225.2],
      [1409.5, 225.2],
      [1427, 226.83],
      [1427, 227.26],
      [1393, 227.26],
    ],
    0,
    0.032,
    paving,
  )
  mass(
    root,
    [
      [1393, 229.55],
      [1399.3, 229.55],
      [1399.3, 235.3],
      [1455, 235.3],
      [1455, 229.7],
      [1481.63, 229.7],
      [1481.63, 251.55],
      [1477, 251.55],
      [1477, 277.55],
      [1470.55, 277.55],
      [1465, 276.6],
      [1465, 252],
      [1393, 252],
    ],
    0,
    0.033,
    paving,
  )
  mass(
    root,
    [
      [1393, 251.9],
      [1425.8, 251.9],
      [1425.8, 255.6],
      [1409, 255.3],
      [1409, 261.2],
      [1406, 263.1],
      [1393, 258],
    ],
    0,
    0.04,
    paving,
  )
  mass(
    root,
    [
      [1470.5, 277.4],
      [1477.1, 277.4],
      [1478.9, 282.6],
      [1474, 289.2],
      [1465, 288.6],
      [1465, 287.05],
      [1470.5, 284],
    ],
    0,
    0.04,
    paving,
  )
  mass(
    root,
    [
      [1457, 290.55],
      [1468.7, 290.55],
      [1474, 287.2],
      [1473, 290.5],
      [1469, 292.78],
      [1457, 292.35],
    ],
    0,
    0.034,
    paving,
  )
  mass(
    root,
    [
      [1405.7, 262.8],
      [1409, 260],
      [1414.6, 266],
      [1412.4, 268.1],
    ],
    0,
    0.035,
    paving,
  )
  for (const [x, z] of [
    [1440.8, 289.6],
    [1453.7, 289.65],
    [1463.8, 290.12],
  ]) {
    box(root, silver, x, 0.45, z, 0.2, 0.9, 0.2)
    box(root, pearl, x, 0.76, z, 0.22, 0.12, 0.22)
  }
  // Thin strips align the doors across the narrow west passage.
  for (let i = 0; i < 10; i++) box(root, border, 1415.5 + i * 2.23, 0.046, 253.71, 0.052, 0.006, 3.56)
  for (const z of [252.47, 254.89]) box(root, paver, 1425.7, 0.045, z, 25.65, 0.005, 0.36)
  // Separate the plaza strips from the road surface and the shared walk.
  for (const x of [1456.1, 1465.7, 1475.4, 1480.5]) box(root, border, x, 0.042, 240.71, 0.22, 0.012, 21.6)
  for (const z of [237, 240.6, 244, 247.8, 251, 254.9, 260.21, 264.24, 272, 275.9])
    box(root, paver, 1471.04, 0.039, z, 11.81, 0.01, 0.77)
  for (let i = 0; i < 19; i++) box(root, border, 1398.5 + 3 * i, 0.036, 238.45, 0.031, 0.006, 6.23)
  box(root, paver, 1429.5, 0.037, 236.53, 51, 0.007, 0.37)
  for (let i = 0; i < 11; i++) {
    const x = 1402.65 + i * 4.85
    plant(0, x, 232.92, 4.5 + 0.48 * Math.sin(i))
    for (let j = -2; j <= 2; j++) plant(2, x + j * 0.97, 233.36, 0.93 + 0.12 * Math.cos(i + j))
  }
  bed(root, plant, 1474.63, 261.75, 2.27, 4.45, [
    [1474.04, 263.54, 4.34],
    [1474.8, 260.35, 4.92],
  ])
  bed(root, plant, 1472.9, 274.8, 4.2, 4.31, [[1473.2, 274.43, 4.3]])
  bed(root, plant, 1471.64, 280.98, 2.08, 5.43, [])
  for (let i = 0; i < 7; i++) plant(2, 1465.47 + i, 287.63, 0.54)
  // A thin, flared cap on the path lamps beside the terminal blade.
  for (const [x, z] of [
    [1474.65, 277.5],
    [1465.25, 289.37],
  ]) {
    cyl(root, alloy, x, 2.1, z, 0.07, 4.2)
    cyl(root, pearl, x, 4.18, z, 0.21, 0.26)
    cyl(root, silver, x, 4.33, z, 0.43, 0.068)
  }
  for (const [x, z] of [
    [1484, 268],
    [1485.3, 263.2],
    [1486.2, 257.6],
    [1486.6, 251.8],
  ])
    plant(0, x, z, 7.3)
}

export function plaza(root, plant) {
  approaches(root, plant)
  stairs(root)
  courtGarden(root, plant)
}
