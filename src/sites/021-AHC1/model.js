import { box, group } from '../../art.js'
import { mass, windowGrid, face } from '../../core-art.js'
import { doors, paving } from '../../plazas.js'
import {
  half,
  pale,
  silver,
  pearl,
  alloy,
  columns,
  screen,
  strip,
  identifier,
  palms,
  along,
} from '../../health-art.js'
import { AHC1 } from './plan.js'

export function ahc1(root, plant) {
  const [west, east] = AHC1
  mass(root, west, 0, 4.56, pale)
  mass(root, east, 0, 17.86, 0xd3d5cd)
  box(root, pale, 1410, 11.19, 434.6, 55.2, 13.32, 26.88)
  box(root, 0xd5b475, 1410, 17.77, 434.6, 55.5, 0.61, 27.03)
  box(root, 0xada99f, 1410, 18.1, 434.6, 54, 0.15, 25.72)
  columns(root, 1383.08, 421.83, 1436.88, 8, 4.6)
  for (let i = 1; i <= 4; i++) box(root, pale, 1383.08, 2.3, 421.83 + i * 6.34, 0.7, 4.6, 0.69)
  // The aerial shows a recessed, screened roof plant above the west end.
  box(root, 0xbcbcb6, 1393.2, 19.46, 429.76, 14.8, 2.72, 10.85)
  for (let j = 0; j < 6; j++) box(root, alloy, 1393.2, 18.62 + j * 0.32, 429.76, 15.09, 0.14, 11.23)
  const westSide = face(root, 1382.4, 434.6, -half)
  for (let j = 0; j < 3; j++) strip(westSide, 0, 6.88 + j * 4.25, 24.7, 6, true)
  const south = face(root, 1410, 448.05)
  for (let i = 0; i < 3; i++) strip(south, 0, 6.9 + i * 4.23, 54.36, 8, true)
  for (const x of [-20, -13.14, -6.3, 0.55, 7.41, 14.26, 21.1])
    windowGrid(south, x, 2.08, -0.12, 3.27, 3.96, 2, 1, silver, 0.1)
  const north = face(root, 1410, 421.16, Math.PI)
  box(north, 0xd8b364, 0, 2.27, -3.1, 46, 4.56, 0.5)
  screen(group(north, 9, 4.93, 0.21), 25.4, 11.69, 21, 10, pearl, 0.47)
  for (let j = 0; j < 3; j++) strip(north, -13.88, 6.9 + j * 4.23, 24, 6)
  windowGrid(north, -25.7, 11.28, 0.12, 3.67, 11.86, 2, 6, silver)
  for (const z of [421.14, 448.09])
    for (const y of [4.6, 8.96, 13.21, 17.13]) box(root, silver, 1410, y, z, 55.18, 0.065, 0.095)
  // The eastern wing turns to follow the street, leaving a narrow walk to the bridge.
  const angled = along(root, east[1], east[2])
  for (let j = 0; j < 4; j++) strip(angled, 0, 2.56 + j * 4.24, 31.7, 7)
  for (const [i, w] of [
    [0, 9.04],
    [2, 4.81],
  ]) {
    const end = along(root, east[i], east[i + 1])
    windowGrid(end, 0, 9.41, 0.09, w, 14.37, i === 0 ? 5 : 3, 7, pale, 0.24)
    for (const y of [4.91, 9.12, 13.33]) box(end, pale, 0, y, 0.22, w + 0.34, 1.32, 0.54)
  }
  const entry = face(root, 1442.15, 443.1)
  windowGrid(entry, 0, 2.19, 0, 9.08, 4.32, 5, 1, silver)
  doors(entry, 0, 0.38, 2)
  box(entry, pale, 0, 4.51, 1.22, 9.96, 0.49, 3)
  identifier(entry, 1, 0, 2.74, 4.48)
  box(root, pale, 1444, 7.33, 432.2, 13.26, 5.75, 22)
  windowGrid(face(root, 1444, 443.24), 0, 7.39, 0, 10, 2.51, 6, 1, pale, 0.32)
  paving(root, 1444, 447.46, 12, 8.04)
  paving(root, 1449, 431.74, 3.55, 23.36)
  palms(plant, [
    [1389, 452, 8.8],
    [1394, 452, 9.3],
    [1398, 451.6, 8],
    [1423.7, 452.1, 10],
    [1431.6, 452, 8],
    [1408, 416, 8],
    [1398, 416, 7.5],
  ])
}
