import { box, cyl, label } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { rect } from '../../plan-ring.js'
import { glazing } from '../../materials.js'
import { lamp } from '../../grounds.js'
import { walks } from '../../passages.js'
import { OE } from './plan.js'

const shell = 0xc5bfb3,
  trim = 0xe3dfd6,
  rib = 0xb2aa9c,
  deck = 0xd8cebd
const rise = 4.05

function structure(root) {
  const [west, east, head, south, northStair, southStair] = OE
  mass(root, west, 0, 8.3, shell)
  mass(root, east, 0, 8.3, shell)
  mass(root, rect(1266.3, 362, 1286.15, 431.55), 8.3, 12.45, shell)
  mass(root, head, 0, rise, rib)
  mass(root, south, 0, rise, rib)
  for (const stair of [northStair, southStair]) mass(root, stair, 0, 12.85, rib)

  // The low northwest block stops short of the service apron.
  mass(
    root,
    [
      [1246.9, 326],
      [1246.9, 348],
      [1266.3, 348],
      [1266.3, 345.6],
      [1286.8, 345.6],
      [1286.8, 334.4],
      [1262, 334.4],
      [1262, 326],
    ],
    rise,
    8.55,
    shell,
  )

  // High eastern block with deep returns over both open cross walks.
  mass(root, rect(1266.3, 345.6, 1286.15, 362), rise, 12.45, shell)
  mass(root, rect(1266.3, 431.55, 1286.15, 441.75), rise, 12.45, shell)
  for (const z of [353.4, 434.25]) box(root, trim, 1287.3, 8.23, z, 2.4, 8.36, 4.75)

  // West wing above the two passages, and a sheltered gallery facing the court.
  for (const [a, b] of [
    [348, 356.1],
    [431.55, 439.5],
  ])
    mass(root, rect(1242.15, a, 1251.5, b), rise, 8.3, shell)
  mass(root, rect(1262.2, 346, 1266.3, 362), rise, 8.3, shell)
  mass(root, rect(1262.2, 431.55, 1266.3, 439.55), rise, 8.3, shell)
  for (const [x, z, u, v, top] of [
    [1240.7, 348, 1251.5, 439.5, 8.75],
    [1251.5, 348, 1253.9, 435.2, 8.75],
    [1253.9, 348, 1261, 363.2, 8.75],
    [1253.9, 427.2, 1261, 435.2, 8.75],
    [1261, 345.6, 1266.3, 439.6, 8.75],
    [1266.3, 345.6, 1288.3, 441.8, 12.95],
  ]) {
    mass(root, rect(x, z, u, v), rise - 0.36, rise, trim)
    mass(root, rect(x, z, u, v), top - 0.55, top, trim)
  }
  for (const z of [355.5, 367.5, 379.5, 391.5, 403.5, 415.5, 426.1]) {
    for (const x of [1252.65, 1261.25]) box(root, trim, x, 4.1, z, 0.5, 8.2, 0.65)
  }
}

function thresholds(root) {
  const [[joinX, joinZ]] = walks[4]
  // Meet the west overhang of the shared span at the edge of its roof.
  const canopyEnd = joinX - 0.275
  mass(root, rect(1288.3, joinZ - 2.18, canopyEnd, joinZ + 2.18), 3.71, 4.09, trim)
  mass(root, rect(1288.3, joinZ - 1.985, joinX - 0.13, joinZ + 1.985), 4.09, 4.18, 0xafa89c)
  // Join the cut ends of the shared paving. The east span already has
  // its own floor, soffit and posts in passages() (walks[4]).
  for (const [x, z, u, v] of [
    [1262.9, 333.7, 1274.1, 334.4],
    [1240.6, 351.8, 1288.5, 356.1],
    [1286.8, 350.9, 1288.5, 351.8],
    [1249.8, 356.1, 1288.5, 362],
    [1288.5, joinZ - 2.06, joinX - 0.225, joinZ + 2.06],
    [1249.8, 362, 1253, 427],
    [1259.3, 362, 1262.2, 427],
    [1253, 362, 1259.3, 364],
    [1253, 398, 1259.3, 401.6],
    [1249.8, 427, 1262.2, 431.55],
    [1241.1, 431.55, 1288.5, 435.65],
    [1286.15, 427.8, 1292.1, 431.55],
    [1251.5, 435.65, 1258.9, 441.8],
    [1258.9, 439.55, 1260.2, 441.8],
  ])
    mass(root, rect(x, z, u, v), -0.038, 0.027, deck)
  // Contraction joints interrupt the long stretches of covered concrete.
  for (let z = 364; z < 427; z += 2.4) {
    for (const x of [1251.4, 1260.75]) box(root, 0xb2a995, x, 0.029, z, 2.86, 0.008, 0.034)
  }
  mass(
    root,
    [
      [1239.7, 431.55],
      [1239.7, 432.61],
      [1241.1, 433.85],
      [1241.1, 431.55],
    ],
    -0.038,
    0.027,
    deck,
  )
}

const half = Math.PI / 2
const metal = 0x4c4642,
  soffit = 0x92897a
function windowBand(g, x, y, w, h = 0.83) {
  box(g, metal, x, y, 0.062, w + 0.15, h + 0.19, 0.17)
  box(g, glazing, x, y, 0.16, w, h, 0.09)
}

function portal(g, x) {
  // Inset pair below a transom, with the jambs tight to the closed wall.
  box(g, metal, x, 1.47, 0.04, 2.68, 2.94, 0.16)
  for (const side of [-1, 1]) {
    box(g, glazing, x + side * 0.604, 1.21, 0.14, 1.14, 2.24, 0.1)
    box(g, trim, x + side * 0.15, 1.11, 0.235, 0.046, 0.58, 0.075)
    box(g, rib, x + side * 1.45, 1.5, 0.17, 0.24, 3, 0.38)
  }
  box(g, glazing, x, 2.63, 0.14, 2.36, 0.42, 0.1)
  box(g, trim, x, 3.09, 0.26, 3.25, 0.21, 0.68)
}

// Narrow ribbon windows recessed in broad pale concrete frames. The
// service end and garden side have different setbacks from the east wall.
function elevations(root) {
  const east = face(root, 1286.15, 394, half)
  for (const x of [-30, -18, -6, 6, 18, 30]) {
    for (let floor = 0; floor < 3; floor++) {
      const y = rise * floor
      if (x === 30 && !floor) continue
      windowBand(east, x, 2.73 + y, 9, 0.79)
      box(east, soffit, x, 3.35 + y, 0.88, 9.15, 0.16, 1.68)
    }
  }
  for (let j = -3; j <= 3; j++) {
    const x = j * 12
    const base = Math.abs(j) === 3 ? rise : 0
    box(east, rib, x, (12.3 + base) / 2, 0.84, 2.82, 12.3 - base, 1.72)
    for (const s of [-1, 1]) box(east, trim, x + s * 1.43, (12.3 + base) / 2, 0.98, 0.18, 12.3 - base, 1.99)
  }
  box(east, trim, 0, 8.1, 1, 74.5, 0.41, 2.4)
  box(east, trim, 0, 12.02, 1, 74.5, 1.2, 2.24)
  box(east, trim, -5.9, 3.93, 0.76, 62.6, 0.25, 1.7)

  // Projecting slab edges and fine shades facing the lake.
  const lake = face(root, 1242.15, 393.8, -half)
  for (let j = -3; j <= 3; j++) {
    const x = j * 12
    box(lake, rib, x, 4.11, 0.61, 0.9, 8.22, 1.43)
    box(lake, trim, x, 4.11, 1.38, 0.81, 8.22, 0.16)
    if (j === 3) break
    for (const y of [2.52, 6.56]) {
      windowBand(lake, x + 6, y, 10.9, 1.61)
      for (let k = 0; k < 5; k++)
        box(lake, 0x777870, x + 6, y - 0.45 + k * 0.266, 0.85, 11, 0.095, 0.39).rotation.x = 0.24
    }
  }
  for (const y of [0.36, 4.18, 8.15]) box(lake, trim, 0, y, 0.69, 74.8, 0.34, 1.6)

  // The room fronts sit behind the gallery columns. Keep both long
  // pedestrian routes open, including beside the middle stair.
  for (const [x, dir] of [
    [1249.8, 1],
    [1262.2, -1],
  ]) {
    const court = face(root, x, 395, dir * half)
    for (const z of [365, 377, 389, 401, 413, 425]) {
      const u = (395 - z) * dir
      windowBand(court, u, 6.38, 8.92, 1.3)
      if (z === 365 || z === 425) portal(court, u)
      else windowBand(court, u, 2.23, 6.8, 1.04)
      box(court, trim, u + 5.56 * dir, 6.13, 0.49, 0.54, 3.94, 1.1)
      box(court, 0xffdfa1, u, 3.663, 0.83, 1.36, 0.06, 0.52)
    }
    box(court, soffit, 0, 4.34, 0.46, 72, 0.2, 1.1)
  }
  const back = face(root, 1266.3, 394, -half)
  for (let j = -3; j <= 3; j++) {
    box(back, trim, j * 12, 10.69, 0.61, 0.56, 3.93, 1.22)
    if (j < 3) windowBand(back, j * 12 + 6, 10.87, 9.72, 0.91)
  }
  const end = face(root, 1267, 351.8)
  for (const x of [-14.9, -3]) portal(end, x)
  portal(face(root, 1281, 362, Math.PI), 0)
  portal(face(root, 1246.2, 431.55), 0)
  portal(face(root, 1274, 431.55), 0)
  for (const side of [-1, 1]) {
    const front = face(root, 1277.3, side > 0 ? 441.75 : 345.6, side > 0 ? 0 : Math.PI)
    for (const x of [-5, 4.6]) {
      windowBand(front, x, 10.71, 7.5)
      windowBand(front, x, 6.64, 7.5)
      box(front, trim, x, 7.78, 0.38, 8.8, 0.32, 0.9)
    }
    for (const x of [-9.6, 0, 9.6]) box(front, rib, x, 8.21, 0.25, 0.65, 8.12, 0.62)
  }
  windowBand(face(root, 1246.8, 439.5), 0, 6.53, 6.9, 1.19)
  const dock = face(root, 1268.7, 334.4, Math.PI)
  for (const x of [-2.64, 2.64]) {
    box(dock, metal, x, 1.7, 0.05, 4.34, 3.4, 0.12)
    for (let j = 0; j < 9; j++) box(dock, 0x8c908f, x, 0.21 + j * 0.36, 0.12, 4.12, 0.31, 0.09)
    windowBand(dock, x, 6.54, 3.95, 0.78)
  }
  const north = face(root, 1254.45, 326, Math.PI)
  for (const x of [-3.4, 3.4]) for (const y of [2.64, 6.64]) windowBand(north, x, y, 5.91)
  const west = face(root, 1246.9, 337, -half)
  for (const x of [-5.4, 5.4]) for (const y of [2.64, 6.64]) windowBand(west, x, y, 8.1)
}

function courtStair(root) {
  // The garden stair rises to a transverse landing. The two level paths
  // beside it are the accessible through routes in the game.
  const x = 1255.9,
    z = 401.45,
    run = 6.84
  box(root, trim, 1257.45, rise - 0.2, 400, 7.1, 0.4, 2.9)
  box(root, trim, 1257.45, rise + 0.48, 398.64, 7.1, 0.96, 0.18)
  box(root, trim, 1258.98, rise + 0.48, 401.36, 4.04, 0.96, 0.18)
  box(root, trim, 1253.97, rise + 0.48, 400, 0.14, 0.96, 2.58)
  for (const side of [-1, 1]) {
    const u = x + side * 1.12
    const pitch = Math.atan2(rise, run)
    box(root, trim, u, rise / 2 + 0.26, z + run / 2, 0.2, 1.36, Math.hypot(rise, run)).rotation.x = pitch
    box(root, metal, u, rise / 2 + 1.09, z + run / 2, 0.09, 0.08, Math.hypot(rise, run)).rotation.x = pitch
  }
  for (let j = 0; j < 24; j++) {
    const h = (rise * (24 - j)) / 24
    box(root, 0xb1a999, x, h / 2, z + (run * (j + 0.5)) / 24, 2.12, h, run / 24 + 0.006)
  }
  box(root, rib, x, 1.8, z + 0.05, 2.47, 3.6, 0.3)
}

// Use one cached canvas at both sizes.
function lettering(root, x, y, z, h, angle = 0) {
  label(root, 'OWA EHAN', x, y, z, 8 * h, h, angle, null, '#35332f')
}

function details(root) {
  // Ribbed concrete stair ends. The short south flight sits beside the
  // level path that turns back through the colonnade.
  for (const z of [353.375, 434.25]) {
    const tower = face(root, 1293.4, z, half)
    for (let i = -10; i <= 10; i++) box(tower, shell, i * 0.227, 6.44, 0.058, 0.102, 11.89, 0.14)
    for (const s of [-1, 1]) box(tower, trim, s * 2.36, 6.4, 0.06, 0.21, 12.8, 0.22)
    box(tower, trim, 0, 0.31, 0.1, 4.93, 0.62, 0.28)
    box(tower, trim, 0, 12.68, 0.16, 5.04, 0.46, 0.42)
    lettering(tower, 0, 4.24, 0.21, 0.38)
  }
  const entry = face(root, 1290.95, 431.85, Math.PI)
  const landing = face(entry, 0, 0)
  landing.position.y = 0.64
  portal(landing, 0)
  for (let k = 0; k < 4; k++) {
    const height = 0.16 * (k + 1)
    box(entry, 0x999995, 0, height / 2, 1.77 - 0.325 * k, 5.14, height, 0.33)
  }
  box(entry, trim, 0, 0.32, 0.33, 5.14, 0.64, 0.66)
  for (const s of [-1, 1]) {
    for (const v of [0.23, 1.44]) cyl(entry, metal, s * 2.31, 1.18 - v * 0.35, v, 0.046, 1.01)
    box(entry, metal, s * 2.31, 1.38, 0.84, 0.07, 0.07, 1.42).rotation.x = 0.35
  }
  for (const [x, z, a, w] of [
    [1240.7, 354, -half, 10.9],
    [1256.2, 435.2, 0, 9.4],
    [1257.45, 363.2, 0, 7.1],
    [1257.45, 427.2, Math.PI, 7.1],
    [1288.3, 359, half, 5.75],
  ]) {
    const edge = face(root, x, z, a)
    box(edge, trim, 0, 4.57, -0.14, w, 1.1, 0.28)
    box(edge, metal, 0, 5.16, -0.14, w, 0.085, 0.17)
  }
  lettering(root, 1256.17, 4.59, 435.23, 0.68)
  lettering(root, 1240.64, 4.59, 354, 0.68, -half)
  for (const z of [349.1, 438.4]) {
    box(root, trim, 1241.3, 4.1, z, 0.58, 8.2, 0.68)
    box(root, trim, 1249.8, 4.1, z, 0.58, 8.2, 0.68)
  }
  for (const z of [353, 434.5]) box(root, trim, 1276, 4, z, 19.52, 0.33, 5)
  for (const z of [365, 377, 389, 401, 413, 425]) {
    // Shallow flutes on the opaque spandrels, below each clerestory.
    for (let j = -4; j <= 4; j++) box(root, 0xa8a092, 1262.16, 5.06, z + j * 0.28, 0.1, 1.35, 0.103)
  }
}

function rooftop(root) {
  // Two offset groups of low ductwork on the high roof. Keep the height
  // break from the lower gallery readable in the Free Drive descent.
  const duct = 0xa6aaa6
  for (const z of [373, 410]) {
    for (const s of [-1, 1]) {
      const x = 1277 + s * 5.3
      box(root, 0x757a76, x, 13.32, z, 2.04, 0.88, 5.41)
      for (const t of [-1, 1]) {
        cyl(root, duct, x, 13.91, z + t * 1.5, 0.83, 0.45)
        cyl(root, metal, x, 14.15, z + t * 1.5, 0.61, 0.06)
        box(root, duct, 1277 + s * 3.5, 13.48, z + t * 5, 1, 0.91, 8.2).rotation.y = -s * t * 0.52
      }
    }
    box(root, duct, 1277, 13.4, z, 1.34, 0.94, 21.4)
    for (const side of [-1, 1]) box(root, duct, 1273.9, 13.44, z + side * 9.66, 6, 0.77, 0.94)
  }
  for (const x of [1266.53, 1288.08]) box(root, trim, x, 13.03, 393.7, 0.41, 0.22, 96)
}

function gardenCourt(root, plant) {
  // Leave the existing short transverse pavers and both shaded routes
  // between the beds and the doors. The lake verge belongs to GL.
  for (const [x, z, u, v] of [
    [1253, 374.3, 1259.3, 376.6],
    [1253, 386.3, 1259.3, 386.8],
    [1254.15, 388.95, 1259.3, 389.55],
    [1253, 411.2, 1259.3, 411.56],
    [1253, 414.9, 1259.3, 415.35],
    [1253, 424.1, 1259.3, 427],
  ])
    mass(root, rect(x, z, u, v), -0.038, 0.027, deck)

  for (const [a, b, left] of [
    [364, 374.3, 1253],
    [376.6, 386.3, 1253],
    [389.55, 398, 1254.15],
    [415.35, 424.1, 1253],
  ]) {
    const length = b - a
    const middle = (a + b) / 2
    const width = 1259.3 - left
    box(root, 0x766951, left + width / 2, 0.005, middle, width, 0.058, length)
    for (const s of [-1, 1]) {
      box(root, rib, left + width / 2, 0.06, middle + s * (length / 2 - 0.08), width, 0.14, 0.16)
      box(root, rib, left + width / 2 + s * (width / 2 - 0.08), 0.06, middle, 0.16, 0.14, length)
      for (let j = 0; j < 6; j++) {
        const x = left + width / 2 + s * (width / 2 - 0.78) + 0.21 * Math.sin(j)
        plant(j % 3 === 1 ? 3 : 2, x, a + 1 + ((length - 2) * j) / 5, 1.1 + 0.17 * Math.cos(a + j))
      }
    }
    // Stagger the palms beside the north sightline to the doors.
    plant(0, 1258.05, middle - 0.64, 6.8)
    plant(1, 1255.6, middle + 1.86, 3.04)
  }
  for (const x of [1253.6, 1258.35]) for (const z of [403, 405, 407, 409, 410.5]) plant(2, x, z, 1.18)
  for (const z of [331, 342, 366, 379, 392, 405, 418]) {
    const x = z < 350 ? 1245.7 : 1241.35
    for (let j = -2; j <= 2; j++) plant(2, x, z + j * 1.6, 1.08 + 0.18 * Math.sin(j))
  }
  for (const z of [367, 379, 391, 403, 415, 424]) {
    for (let j = -2; j <= 2; j++) plant(j % 3 ? 2 : 3, 1289.2, z + j * 1.27, 1.36 + 0.27 * Math.cos(j))
  }
  for (const x of [1287.6, 1292.3]) plant(0, x, 438.2, 5.8)
  lamp(root, 1294.55, 435.86)
  lamp(root, 1249, 441.5)
}

export function owaEhan(root, plant) {
  structure(root)
  thresholds(root)
  elevations(root)
  courtStair(root)
  details(root)
  rooftop(root)
  gardenCourt(root, plant)
}
