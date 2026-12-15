import { box, cyl, group, label } from './art.js'
import { glazing } from './materials.js'
import { mass, windowGrid, face } from './core-art.js'
import { doors, paving, planter } from './plazas.js'
import { diagonal, origins, sciencePlans } from './science-plans.js'
import {
  half,
  pale,
  silver,
  pearl,
  sand,
  alloy,
  columns,
  screen,
  strip,
  identifier,
  palms,
  labWindows,
  along,
} from './health-art.js'
import { ahc4 } from './sites/042-AHC4/model.js'
import { ahc5 } from './sites/043-AHC5/model.js'

function diagonalWing(root, code) {
  const [x, z] = origins[code]
  return face(root, x, z, -Math.PI / 4)
}

function ahc1(root, plant) {
  const [west, east] = sciencePlans.AHC1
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

function ahc2(root, plant) {
  const g = diagonalWing(root, 'AHC2')
  const [main, annex] = diagonal.AHC2
  mass(g, main, 0, 21.15, pale)
  mass(g, annex, 0, 5.01, 0xcfcac0)
  box(g, alloy, 40, 5.05, -5.5, 20, 0.2, 11.14)
  box(g, 0xb3b1a9, 26.4, 21.16, 12.96, 49.74, 0.14, 24.62)
  box(g, pale, 37.19, 22.58, 7.61, 11.33, 2.92, 9.41)
  for (let j = 0; j < 5; j++) box(g, silver, 37.19, 21.87 + j * 0.35, 7.61, 11.61, 0.16, 9.66)
  const service = face(g, 40, -11, Math.PI)
  for (let j = -1; j <= 1; j++) windowGrid(service, j * 5.97, 2.37, 0.04, 4.32, 2.61, 3, 1, silver)
  doors(face(g, 49.9, -4.11, half), 0, 0.12, 1)
  for (const [x, z, a, w] of [
    [24.48, 26.6, 0, 48.84],
    [27.25, 0, Math.PI, 54.2],
    [0, 6.59, -half, 12.6],
  ]) {
    const f = face(g, x, z, a)
    for (let j = 0; j < 4; j++) {
      strip(f, 0, 6.93 + j * 4.08, w, Math.round(w / 5.7), true)
      box(f, silver, 0, 4.55 + j * 4.08, 0.05, w, 0.068, 0.13)
    }
    box(f, pearl, 0, 21.24, 0.14, w + 0.24, 0.42, 0.9)
  }
  // Sun shades follow the scalloped outside edge above the southwest walk.
  const walk = face(g, 24.5, 26.6)
  for (let i = -3; i <= 3; i++) {
    const x = i * 6.75
    windowGrid(walk, x, 2.17, 0.05, 5.96, 4.06, 3, 1, silver, 0.11)
    cyl(walk, pale, x, 4.4, 0.56, 3.47, 0.34)
    box(walk, pearl, x, 4.52, 0.47, 6.8, 0.22, 2.34)
  }
  doors(walk, 0, 0.39, 2)
  paving(walk, 0, 3.31, 48, 6.6)
  // Glazed stair slit behind the chamfered end, facing the AHC1 link.
  const end = face(g, 51.7, 23.9, Math.PI / 4)
  windowGrid(end, 0, 11.5, 0.14, 7.63, 22.79, 4, 11, silver, 0.16)
  box(end, pale, 2.48, 12.13, 0.68, 4.42, 24.26, 1.25)
  box(end, silver, -3.61, 10.96, 0.81, 0.61, 21.92, 1.62)
  const side = face(g, 54.4, 17.28, half)
  windowGrid(side, 0, 11.2, 0.04, 7.66, 22.4, 4, 11, pale)
  const blade = face(g, 58.1, 7.48, half)
  box(blade, pearl, 1.46, 12.36, -1.52, 8.8, 24.72, 3.82)
  box(blade, pale, -4.28, 11.87, -1.57, 2.73, 23.74, 3.2)
  box(end, pale, 0, 22.05, -0.93, 7.65, 1.86, 2.05)
  for (let j = 0; j < 6; j++) box(blade, silver, 1.46, 4 + j * 4, 0.4, 8.8, 0.053, 0.07)
  windowGrid(blade, -4.28, 11.87, 0.13, 2.62, 23.74, 2, 10, silver)
  label(blade, 'Herbert Wertheim', 1.46, 23.69, 0.44, 7.72, 0.84, 0, null, '#364651')
  label(blade, 'College of Medicine', 1.46, 22.74, 0.44, 7.72, 0.84, 0, null, '#364651')
  windowGrid(face(g, -5.6, 18.23, -half), 0, 10.11, 0, 6.9, 18.94, 4, 9, pale)
  paving(root, 1444, 412.59, 8, 17.1)
  palms(plant, [
    [1456.6, 406.3, 7.9],
    [1459.83, 403.45, 8.96],
    [1462.83, 400.12, 7.8],
    [1411, 385, 8.5],
    [1416, 391, 9.6],
    [1398, 373, 8.1],
  ])
}

function ahc3(root, plant) {
  const g = diagonalWing(root, 'AHC3'),
    [lecture, east] = diagonal.AHC3
  mass(g, lecture, 0, 9.09, sand)
  mass(g, east, 0, 22.01, sand)
  // Curved lobby at the auditorium, with a deep covered drop-off.
  for (let i = 1; i < 7; i++) {
    const a = lecture[i],
      b = lecture[i + 1]
    windowGrid(along(g, a, b), 0, 2.23, 0.06, Math.hypot(a[0] - b[0], a[1] - b[1]), 4.39, 3, 2, silver, 0.09)
  }
  columns(g, 4.66, 0.47, 39.44, 5, 9.12, sand, 0.76)
  columns(g, 13.23, 27.32, 57.12, 6, 9.12, sand, 0.8)
  paving(g, 22.2, 2.65, 38, 5.91)
  paving(g, 38.9, 24.68, 67.01, 7.41)
  paving(g, 64.29, 15.5, 13.59, 17.86)
  box(g, sand, 28.71, 15.52, 13.83, 57.52, 12.98, 27.66)
  box(g, 0xa49d92, 28.71, 22.11, 13.83, 57.57, 0.24, 27.87)
  for (const x of [8.8, 46.53]) box(g, pale, x, 23.2, 9.74, 13.62, 2.19, 16.34)
  box(g, alloy, 27.72, 22.43, 18.41, 22.18, 0.54, 4.07)
  const returnWall = face(g, 57.51, 11.15, half)
  windowGrid(returnWall, 0, 4.53, 0.04, 21.58, 8.65, 12, 4, alloy)
  doors(returnWall, -4.32, 0.46, 2)
  labWindows(face(g, 57.51, 7.16, half), 13.98, 8, 3, 9.26)
  labWindows(face(g, 48.62, 0, Math.PI), 17.52, 8, 2, 0.25)
  windowGrid(face(g, 0, 10.52, -half), 0, 4.53, 0.04, 8.96, 8.74, 5, 4, alloy)
  const south = face(g, 30.76, 27.67)
  labWindows(face(g, 38.37, 27.67), 37, 20, 3, 9.26)
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 4; i++) {
      const x = 4.19 + i * 4.27
      box(g, glazing, x, 11.71 + j * 4.12, 27.74, 1.94, 1.78, 0.26)
      box(g, sand, x - 1, 11.7 + j * 4.12, 28.41, 0.19, 1.96, 1.51)
    }
  // Open-air second-storey gallery along the green.
  windowGrid(south, 0, 4.51, -5.3, 51.6, 8.95, 26, 4, alloy)
  doors(south, 17, -4.92, 2)
  for (const y of [4.53, 8.98]) box(south, pale, 0, y, -2.06, 53.42, 0.44, 6.72)
  box(south, 0x75a2a8, 0, 5.22, 1.14, 53.41, 0.98, 0.087)
  for (let i = -14; i <= 14; i++) box(south, silver, i * 1.89, 5.3, 1.17, 0.08, 1.1, 0.09)
  box(south, alloy, 0, 5.79, 1.21, 53.56, 0.1, 0.13)
  labWindows(face(g, 28.69, 0, Math.PI), 55.3, 28, 3, 9.27)
  labWindows(face(g, 0, 13.9, -half), 25, 12, 3, 9.27)
  // Upper link between the two wings. The ground passage is 13.7 m wide.
  box(g, sand, 64.37, 15.51, 21.18, 13.78, 12.98, 12.91)
  for (const [z, a] of [
    [14.71, Math.PI],
    [27.65, 0],
  ])
    labWindows(face(g, 64.35, z, a), 13.7, 8, 3, 9.29)
  box(g, pale, 74.44, 12.46, 20.74, 6.78, 24.92, 12.41)
  windowGrid(face(g, 71, 21.26, -half), 0, 12.14, 0.22, 4.63, 23.45, 3, 10, silver)
  for (const [x, z, a, w] of [
    [84.11, 33.1, 0, 25.2],
    [84.24, 14.59, Math.PI, 24.9],
    [71.2, 24, -half, 17.7],
    [97, 24, half, 17.8],
  ])
    labWindows(face(g, x, z, a), w, w > 20 ? 12 : 8, 5, 0.14)
  doors(face(g, 71.2, 28.8, -half), 0, 0.85, 1)
  // Mount the sign directly on the gallery edge.
  identifier(south, 3, 17, 1.34, 4.48)
  for (const x of [16, 29, 54, 71]) planter(g, plant, x, 32.92, 1.55)
}

export function healthCenters(root, plant) {
  ahc1(root, plant)
  ahc2(root, plant)
  ahc3(root, plant)
  ahc4(root, plant)
  ahc5(root, plant)
}
