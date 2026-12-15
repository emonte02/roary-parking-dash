import { box, group } from '../../art.js'
import { mass, windowGrid, face } from '../../core-art.js'
import { doors, paving } from '../../plazas.js'
import {
  half,
  pale,
  silver,
  pearl,
  alloy,
  slate,
  columns,
  screen,
  identifier,
  palms,
  labWindows,
  along,
} from '../../health-art.js'
import { AHC4 } from './plan.js'

export function ahc4(root, plant) {
  const [west, hall, east] = AHC4
  mass(root, west, 0, 25.26, pale)
  mass(root, hall, 0, 5.26, 0xd8c7ad)
  mass(root, east, 0, 5.26, pale)
  paving(root, 1334.14, 250.4, 44.7, 29.68)
  paving(root, 1318.15, 232.7, 13.1, 5.91)
  columns(root, 1324.36, 239.55, 1383.08, 9, 5.47, pale, 0.77)
  columns(root, 1331, 264.19, 1383.08, 8, 5.47, pale, 0.77)
  const front = face(root, 1335.5, 238.74, Math.PI)
  // The broad white frame surrounds a curtain wall, open stair galleries
  // and a deep grid of individual square sun shades, from east to west.
  box(root, pale, 1358.35, 12.94, 251.99, 56.06, 15.58, 26.37)
  box(root, 0xd7d6d2, 1335.52, 23.97, 251.99, 101.95, 6.54, 26.7)
  box(root, 0x989894, 1335.52, 27.26, 252, 100.82, 0.19, 25.84)
  box(root, 0xcac9c6, 1335.51, 28.18, 247.93, 100.65, 1.73, 15.21)
  for (const x of [1302.2, 1347.2, 1368.7]) box(root, alloy, x, 27.63, 256.93, 9.33, 0.61, 2.91)
  box(front, pearl, -17.26, 21.59, 0.42, 67.47, 2.26, 1.47)
  box(front, pearl, 0, 26.42, 0.17, 102.43, 1.9, 1.14)
  box(front, pearl, 49, 13.63, 0.23, 4.06, 27.42, 1.43)
  windowGrid(front, 0, 24.06, 0.45, 94.07, 1.94, 46, 1, silver, 0.117)
  screen(group(front, 34.9, 5.31, 0.14), 23.26, 14.59, 17, 11, pearl, 0.52)
  box(front, pearl, 35.13, 4.51, 0.4, 24.1, 1.19, 1.55)
  for (const [z, a] of [
    [238.74, Math.PI],
    [265.23, 0],
  ]) {
    const wall = face(root, 1358.57, z, a)
    labWindows(wall, 54.86, 28, 4, 4.39, alloy)
    for (let i = 0; i < 4; i++) box(wall, slate, 0, 5.33 + i * 4.13, 0.36, 55.03, 0.18, 1.17)
    box(wall, pale, 0, 4.66, 0.29, 56.58, 0.87, 1.42)
    windowGrid(face(root, 1370.23, a ? 241.28 : 263.31, a), 0, 2.43, 0.03, 25.41, 4.64, 13, 2, silver)
  }
  // The Chemistry bridge meets the landing beside the stair, with a
  // covered path below. Its edge sits above the west end of the hall.
  box(root, pale, 1314.67, 5.41, 255.37, 5.49, 0.49, 19.43)
  box(root, pale, 1314.67, 9.16, 255.37, 5.49, 0.44, 19.43)
  windowGrid(face(root, 1317.43, 255.37, half), 0, 7.33, 0.01, 19.42, 3.41, 10, 2, silver)
  windowGrid(face(root, 1386.46, 251.44, half), 0, 14.27, 0.03, 5.97, 18.7, 3, 10, alloy)
  const lecture = along(root, hall[4], hall[5])
  windowGrid(lecture, 0, 2.56, 0.09, 20.05, 4.8, 10, 2, silver)
  doors(lecture, 3, 0.45, 2)
  const entry = face(root, 1312, 250.15, half)
  windowGrid(entry, 0, 2.42, 0, 21.65, 4.42, 11, 2, silver)
  doors(entry, 0, 0.44, 2)
  // Two opposing flights per floor above the shaded plaza. Keep the
  // north-south walk unobstructed under the first landing.
  for (let i = 0; i < 4; i++) {
    const y = 4.12 + i * 4.13
    box(front, pale, 14.35, y, -4.44, 18.42, 0.42, 8.44)
    box(front, 0xd9cfc1, 14.35, y + 0.44, -0.47, 18.42, 0.99, 0.41)
    box(front, alloy, 14.35, y + 1.16, -0.47, 18.45, 0.089, 0.14)
    for (let j = 0; j < 2; j++) {
      const dir = j ? -1 : 1
      for (const h of [0, 0.99]) {
        const m = box(
          front,
          h ? silver : pearl,
          14.35,
          y + 1.19 + 2.06 * j + h,
          -1.28 - 2 * j,
          13.71,
          h ? 0.11 : 0.41,
          h ? 0.11 : 2.01,
        )
        m.rotation.z = dir * 0.151
      }
    }
  }
  windowGrid(face(root, 1298.39, 264.68), 0, 13.91, 0.12, 22.99, 18.95, 13, 9, silver)
  screen(group(face(root, 1284.46, 251.55, -half), 0, 4.86, 0.1), 16.63, 15, 12, 11, pearl, 0.56)
  identifier(front, 4, 16.9, 0, 4.49)
  for (let i = 0; i < 13; i++) for (let j = 0; j < 3; j++) plant(2, 1330 + i * 4.13 + j * 1.3, 234.36, 1.14)
  palms(plant, [
    [1287, 234, 6.3],
    [1295, 234, 6.9],
    [1304, 234, 6.8],
    [1333.4, 234.5, 6.4],
    [1343.1, 234.5, 6.9],
    [1353.5, 234.6, 7.8],
    [1364.1, 234.4, 6.98],
    [1375.4, 234.6, 7.7],
  ])
}
