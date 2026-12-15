import { box, cyl, group, label } from './art.js'
import { glazing } from './materials.js'
import { mass, windowGrid, face } from './core-art.js'
import { doors, paving, benches, planter } from './plazas.js'
import { diagonal, origins, sciencePlans } from './science-plans.js'

const half = Math.PI / 2,
  pale = 0xeeeae2,
  silver = 0xa6b1b1,
  pearl = 0xf6f6ef,
  sand = 0xe7d5b9,
  alloy = 0x53636d,
  slate = 0x253748
function diagonalWing(root, code) {
  const [x, z] = origins[code]
  return face(root, x, z, -Math.PI / 4)
}
function columns(g, x, z, end, count, h, finish = pale, width = 0.62) {
  for (let i = 0; i <= count; i++) box(g, finish, x + ((end - x) * i) / count, h / 2, z, width, h, width)
}
function screen(g, w, h, n, m, color, bar) {
  box(g, slate, 0, h / 2, 0, w, h, 0.17)
  for (let i = 0; i <= m; i++) box(g, color, 0, (i * h) / m, 0.41, w + bar, bar, 0.99)
  for (let i = 0; i <= n; i++) box(g, color, w * (i / n - 0.5), h / 2, 0.39, bar, h, 0.99)
}
// Repeated recessed openings in the panels at AHC1 and the upper labs.
function strip(g, x, y, w, n, paired = false) {
  const spacing = w / n,
    aperture = spacing * (paired ? 0.64 : 0.46)
  for (let i = 0; i < n; i++) {
    const u = x + (i + 0.5) * spacing - w / 2
    box(g, 0x748080, u, y, 0.045, aperture + 0.15, 2.1, 0.18)
    box(g, glazing, u, y, 0.14, aperture, 1.96, 0.086)
    if (paired) box(g, pale, u, y, 0.22, 0.3, 2.1, 0.34)
    box(g, pale, u, y - 1.09, 0.2, aperture + 0.31, 0.15, 0.52)
  }
}
function identifier(g, n, x, z, y = 3.95) {
  label(g, 'Academic Health Center ' + n, x, y, z, 6.92, 0.79)
}
function palms(plant, positions) {
  for (const [x, z, h = 9] of positions) {
    plant(0, x, z, h)
    for (let j = -1; j <= 1; j++) plant(2, x + j * 0.95, z + 0.5 * Math.cos(j), 1.29)
  }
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

function labWindows(g, w, n, floors, base, finish = sand) {
  for (let j = 0; j < floors; j++) {
    const y = base + 4.13 * j
    windowGrid(g, 0, y + 1.97, 0.07, w, 3.46, n, 2, alloy, 0.092)
    box(g, finish, 0, y + 3.99, 0.35, w + 0.28, 0.82, 0.94)
    box(g, silver, 0, y + 2.98, 0.4, w, 0.13, 0.64)
  }
  for (let j = 0; j <= n; j += 4)
    box(g, finish, w * (j / n - 0.5), base + floors * 2.065, 0.37, 0.46, floors * 4.13, 0.89)
}
// Attach a frontage to a straight segment on either side of a curved plan.
function along(g, [x, z], [u, v]) {
  return face(g, (x + u) / 2, (z + v) / 2, Math.atan2(v - z, x - u))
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

function ahc4(root, plant) {
  const [west, hall, east] = sciencePlans.AHC4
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
function ahc5(root, plant) {
  const [north, arc] = sciencePlans.AHC5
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

export function healthCenters(root, plant) {
  ahc1(root, plant)
  ahc2(root, plant)
  ahc3(root, plant)
  ahc4(root, plant)
  ahc5(root, plant)
}
