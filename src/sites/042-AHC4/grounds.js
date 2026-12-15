import { box } from '../../art.js'
import { mass, face } from '../../core-art.js'
import { clearForProp } from '../../route.js'

const concrete = 0xddd6c7
const band = 0xa99e91
const lip = 0xeae4d7
const earth = 0x665449

function paving(root) {
  // The PG5 approach flares out under the bar. Leave both shared stripes
  // and the north sidewalk in place. The running line enters on a diagonal.
  box(root, concrete, 1306.35, 0.004, 226.5, 44.9, 0.078, 3.15)
  box(root, concrete, 1387.88, 0.004, 226.1, 2.9, 0.078, 3.4)
  mass(
    root,
    [
      [1315.45, 227.5],
      [1317.7, 231],
      [1312, 236.5],
      [1312, 239],
      [1325.8, 239],
      [1323.7, 231],
      [1327.7, 227.5],
    ],
    -0.04,
    0.048,
    concrete,
  )
  for (const [z, w] of [
    [228.6, 9.84],
    [231, 5.94],
    [233.4, 9.06],
    [235.8, 12.13],
    [238.2, 13.45],
  ])
    box(root, band, 1320.7 - Math.max(0, z - 231) * 0.28, 0.054, z, w, 0.011, 0.083)
  box(root, concrete, 1347.95, 0.003, 252.52, 72, 0.08, 27.04)
  box(root, concrete, 1354.7, 0.002, 237.74, 62.6, 0.073, 2.66)
  box(root, concrete, 1304.3, 0.002, 237.83, 15.45, 0.073, 2.49)
  for (let j = 0; j < 9; j++) {
    const z = 240.1 + j * 3.11
    box(root, band, 1334.25, 0.05, z, 44.41, 0.012, 0.063)
    box(root, 0xc7bcaa, 1319.22, 0.051, z - 0.19, 10.65, 0.012, 0.21)
  }
  for (let i = 0; i < 8; i++) box(root, band, 1313.4 + i * 1.53, 0.056, 252.5, 0.038, 0.01, 26.8)
  // East path skirts the stair return, well inside the AHC5 boundary.
  box(root, concrete, 1387.88, 0.004, 247.44, 2.9, 0.074, 39.55)
  for (const z of [242.12, 260.97]) box(root, concrete, 1385, 0.003, z, 2.96, 0.071, 10.28)
  box(root, concrete, 1385.2, 0.002, 265.62, 2.58, 0.072, 3.08)
  box(root, concrete, 1367.38, 0.004, 266.46, 34.34, 0.075, 0.97)
  box(root, concrete, 1303.85, 0.003, 265.32, 16.3, 0.076, 1.43)
  // The angled path under the AHC3 link already exists south of the slab.
  const cut = face(root, 1372.27, 265.7, Math.atan2(23, 26))
  box(cut, concrete, 0, 0.004, 1.16, 3.42, 0.081, 3.33)
  box(root, concrete, 1340.56, 0.003, 267.08, 3.33, 0.075, 2.33)
}

// Low, stone-filled rectangles with cantilevered white seats, outside
// the existing through path alongside Chemistry's enclosed bridge.
function court(root, plant) {
  for (const z of [273.8, 280.1, 287.4]) {
    const x = 1322.28
    box(root, lip, x, 0.06, z, 1.93, 0.13, 4.55)
    box(root, 0x4a4542, x, 0.13, z, 1.67, 0.04, 4.24)
    for (const s of [-1, 1]) {
      box(root, band, x, 0.27, z + s * 2.04, 1.23, 0.4, 0.26)
      box(root, lip, x, 0.49, z + s * 2.04, 2.23, 0.16, 0.6)
      box(root, 0x897f75, 1318.69, 0.053, z + s * 2.04, 4.74, 0.013, 0.22)
    }
    for (let j = 0; j < 12; j++)
      box(
        root,
        [0x72685d, 0x49433d, 0x615b5b][j % 3],
        x + 0.46 * Math.sin(4 * j),
        0.15,
        z + 0.26 * j - 1.4,
        0.35,
        0.07,
        0.22,
      ).rotation.y = j
    plant(1, 1325.12, z, 5.7)
    for (let j = -2; j <= 2; j++) plant(2, 1323.95, z + j * 1.07, 1.06)
  }
}

function avenue(root, plant) {
  // Low shrubs and a dense line of small palms below the curtain wall.
  // The gap at the stairs also serves the guided sprint from Red Garage.
  for (const [x, w, n] of [
    [1297.5, 23, 6],
    [1355.1, 57.2, 17],
  ]) {
    box(root, earth, x, 0.033, 234.45, w, 0.084, 3.16)
    box(root, band, x, 0.055, 232.84, w + 0.18, 0.128, 0.19)
    for (let i = 0; i < n; i++) {
      const u = x + w * ((i + 0.5) / n - 0.5)
      if (clearForProp(u, 234.64, 2.6)) plant(0, u, 234.64, 4.4 + 0.34 * (i % 3))
      for (let j = -1; j <= 1; j++) plant(2, u + 1.11 * j, 233.66, 0.95 + 0.12 * ((i + j) % 2))
    }
  }
}

export function approaches(root, plant) {
  paving(root)
  court(root, plant)
  avenue(root, plant)
}
