import { box, cyl } from '../../art.js'
import { glazing } from '../../materials.js'
import { mass, windowGrid, face } from '../../core-art.js'
import { doors, paving, benches } from '../../plazas.js'
import {
  half,
  pale,
  silver,
  pearl,
  alloy,
  columns,
  identifier,
  palms,
  labWindows,
  along,
} from '../../health-art.js'
import { AHC5 } from './plan.js'

export function ahc5(root, plant) {
  const [north, arc] = AHC5
  mass(root, north, 0, 8.21, pearl)
  mass(root, arc, 0, 20.84, pale)
  // Curve the horizontal ribbons around the garden by following the
  // surveyed wall chords. Both sides remain open to the sky in the middle.
  for (const [start, end] of [
    [1, 5],
    [10, 14],
  ])
    for (let i = start; i < end; i++) {
      const a = arc[i],
        b = arc[i + 1],
        w = Math.hypot(b[0] - a[0], b[1] - a[1])
      const wall = along(root, a, b)
      for (let j = 0; j < 5; j++) {
        box(wall, glazing, 0, 2.31 + j * 4.05, 0.07, w - 0.43, 2.38, 0.21)
        box(wall, pearl, 0, 3.82 + j * 4.05, 0.35, w + 0.14, 0.57, 1.17)
      }
      box(wall, pearl, 0, 20.74, 0.3, w + 0.24, 0.54, 1.04)
    }
  paving(root, 1433.87, 239.54, 65.06, 6.75)
  paving(root, 1439.91, 253.63, 51.22, 3.28)
  columns(root, 1413.2, 237.35, 1456.2, 5, 8.46, pearl, 0.65)
  columns(root, 1469.61, 249.56, 1479.18, 1, 8.46, pearl, 0.78)
  for (const x of [1458.64, 1468.63])
    for (const z of [260.24, 270.19]) cyl(root, pearl, x, 4.24, z, 0.41, 8.48)
  windowGrid(face(root, 1439.85, 252), 0, 4.09, 0.11, 49.45, 7.79, 25, 4, alloy)
  doors(face(root, 1434.1, 252), 0, 0.52, 2)
  for (const i of [0, 5, 14]) {
    const a = arc[i],
      b = arc[i + 1]
    windowGrid(
      along(root, a, b),
      0,
      10.55,
      0.06,
      Math.hypot(a[0] - b[0], a[1] - b[1]) - 0.75,
      18.56,
      i ? 3 : 8,
      10,
      silver,
    )
  }
  windowGrid(face(root, 1469, 287.1), 0, 10.63, 0.04, 7.21, 19.11, 4, 10, alloy)
  const entry = face(root, 1430.18, 241.54, Math.PI)
  windowGrid(entry, 0, 4.09, 0.13, 57.21, 7.94, 29, 4, alloy)
  doors(entry, -2.17, 0.48, 3)
  benches(entry, 11.33, 2.21)
  identifier(entry, 5, -2.16, 0.56)
  box(root, pearl, 1428.21, 14.75, 244.05, 54.12, 13.2, 16.45)
  box(root, 0xbcbcb5, 1429.11, 21.49, 244.11, 51.33, 0.34, 14.96)
  box(root, 0xadafa9, 1464.05, 21.28, 266.12, 15.88, 0.34, 27.98)
  const front = face(root, 1429.07, 235.81, Math.PI)
  windowGrid(front, 0, 14.92, 0.08, 51.02, 11.72, 25, 6, alloy, 0.11)
  for (let i = 0; i < 29; i++) {
    const x = -25.11 + i * 1.79
    box(front, pearl, x, 15.02, 0.93, 0.25, 11.83, 1.86).rotation.y = 0.27
  }
  for (const y of [8.55, 21.19]) box(front, pearl, 0, y, 0.69, 52.56, 1.11, 2.27)
  // The stair blade faces the corner. Reflective blue glass separates
  // it from the angled end of the laboratory bar.
  const blade = face(root, 1401.15, 239.8, (-3 * Math.PI) / 4)
  box(blade, pearl, 0, 11.75, -0.25, 8.66, 23.5, 1.54)
  windowGrid(blade, 1.69, 11.42, 0.58, 2.31, 22.82, 2, 11, alloy, 0.086)
  box(blade, pearl, -2.07, 11.82, 0.74, 4.72, 23.64, 1.21)
  box(blade, pearl, 3.71, 11.27, 0.59, 1.86, 22.54, 0.77)
  windowGrid(face(root, 1401.18, 246.26, -half), 0, 13.74, 0.06, 10.83, 13.47, 6, 6, alloy)
  for (const y of [8.44, 12.52, 16.73, 20.81]) box(root, pearl, 1400.66, y, 246.45, 3.67, 0.59, 11.74)
  // A two-storey gap beneath the eastern projection opens into the garden.
  paving(root, 1473.4, 245.84, 16.63, 12.22)
  paving(root, 1464.15, 262.72, 16.7, 21.49)
  box(root, pale, 1464.05, 14.63, 266.12, 16.6, 13.02, 29.72)
  box(root, pearl, 1470.5, 14.88, 245.02, 25.13, 13.64, 13.96)
  for (const [x, z, yaw, w] of [
    [1470.5, 238, Math.PI, 25.13],
    [1470.5, 252, 0, 25.13],
    [1483.09, 245, half, 13.98],
    [1457.93, 245, -half, 13.98],
  ]) {
    const f = face(root, x, z, yaw)
    windowGrid(f, 0, 14.95, 0.06, w - 2.53, 10.86, Math.round(w / 1.9), 6, alloy, 0.113)
    for (const y of [8.74, 21.05]) box(f, pearl, 0, y, 0.59, w + 0.57, 1.49, 1.74)
    for (const s of [-1, 1]) box(f, pearl, s * (w / 2 - 0.45), 14.92, 0.59, 1.46, 11.04, 1.74)
  }
  for (const [x, a] of [
    [1472.36, half],
    [1455.74, -half],
  ])
    labWindows(face(root, x, 265.51, a), 26.42, 12, 3, 8.49, pearl)
  labWindows(face(root, 1428.54, 252.32), 51.4, 24, 3, 8.38, pearl)
  for (let j = 0; j < 21; j++) plant(j % 7 === 0 ? 3 : 2, 1406 + j * 1.09, 233.27, 1.12)
  palms(plant, [
    [1447.32, 233.86, 8.1],
    [1460, 233.8, 8.6],
    [1480.44, 255.66, 8.85],
    [1438, 257.7, 7.4],
    [1447.5, 263.6, 8.43],
    [1440, 285.7, 10.2],
    [1452, 291, 8.37],
  ])
}
