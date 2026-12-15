import { box, cyl } from '../../art.js'
import { face } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { doors } from './plan.js'

const half = Math.PI / 2
const reveal = 0x736963,
  stone = 0xdcd2bc,
  cream = 0xfff7e3,
  metal = 0x4a4644
const upper = [7.03, 11.75]

// Punched openings have a deep upper lip and a sill washed by daylight.
// Local X follows the face, with the surface looking along positive Z.
function light(g, x, y, w = 1.04, h = 1.52) {
  box(g, reveal, x, y, 0.045, w + 0.21, h + 0.23, 0.14)
  box(g, glazing, x, y - 0.04, 0.127, w, h, 0.052)
  box(g, cream, x, y - h / 2 - 0.11, 0.143, w + 0.3, 0.14, 0.38)
  box(g, stone, x, y + h / 2 + 0.13, 0.1, w + 0.36, 0.09, 0.31)
}

function south(root) {
  for (const side of [-1, 1]) {
    const z = side < 0 ? 371.35 : 371.55
    const g = face(root, side < 0 ? 1312.6 : 1363.9, z)
    // Three outer windows, inset stair shaft and the longer inner range.
    for (const y of upper) {
      for (const d of [-8.8, -5.75, -2.7, 3.12, 6.17, 9.22, 12.27, 15.32, 18.37]) {
        light(g, -side * d, y, 0.91, 1.42)
      }
      box(g, stone, -side * 4.65, y - 1.35, 0.06, 29.9, 0.23, 0.2)
    }
    const tower = face(root, g.position.x, 372.66)
    for (const y of [6.88, 11.6, 16.32]) {
      box(tower, reveal, 0, y, 0.035, 0.59, 0.59, 0.16)
      box(tower, glazing, 0, y, 0.13, 0.43, 0.43, 0.05)
      box(tower, stone, 0, y - 0.37, 0.085, 0.76, 0.12, 0.27)
    }
    for (const s of [-1, 1]) {
      box(g, 0xb6aa98, s * 1.85, 9.54, 0.27, 0.28, 9.62, 0.61)
      box(tower, cream, s * 1.61, 11.3, 0.02, 0.21, 13.12, 0.13)
    }
    for (const x of [-7.6, -4.5, -1.4])
      light(face(root, g.position.x, side < 0 ? 371.6 : 371.85), -side * x, 2.1, 0.89, 1.42)
    const lower = face(root, g.position.x, side < 0 ? 368.35 : 368.5)
    for (const d of [2.85, 5.94, 9.03, 12.12, 15.21, 18.3]) light(lower, -side * d, 2.1, 0.93, 1.47)
    for (const d of [4.55, 10.7, 16.85]) box(g, stone, -side * d, 2.34, -0.65, 0.78, 4.68, 0.85)
    // Exposed gallery ends project beyond the two flank walls.
    const end = face(root, side < 0 ? 1298.95 : 1377.55, 359, side * half)
    for (const y of upper) {
      box(end, metal, 0, y, 0.075, 4.4, 2.67, 0.16)
      box(end, glazing, 0, y, 0.16, 4.15, 2.43, 0.1)
      for (const u of [-0.72, 0.72]) box(end, cream, u, y, 0.235, 0.1, 2.52, 0.1)
    }
    box(end, cream, 0, 9.4, 0.13, 6.14, 0.37, 0.44)
  }
}

function laboratories(root) {
  const north = face(root, 1317.3, 297.45, Math.PI)
  const west = face(root, 1302.2, 297.45, -half)
  const palms = face(root, 1332.4, 325, half)
  const east = face(root, 1374.45, 356, half)
  const returnWall = face(root, 1359.3, 325, Math.PI)
  for (const y of upper) {
    for (const s of [-1, 1]) {
      for (const x of [5.88, 9.03, 12.18]) {
        light(north, s * x, y)
        light(returnWall, s * x, y)
      }
    }
    for (const z of [4.8, 7.9, 11, 14.1, 17.2, 20.3, 23.4]) light(palms, z, y, 1.63)
    for (const z of [2.8, 5.9, 9, 12.1, 15.2, 18.3, 21.4, 24.5, 27.6]) light(east, z, y, 1.4)
    for (const z of [4.85, 7.95, 11.05, 17.25, 20.35, 23.45, 30.4, 33.5, 36.6, 39.7, 42.8, 49, 52.1, 55.2])
      light(west, z, y)
    for (const [g, mid, w] of [
      [palms, 13.8, 27.6],
      [north, 0, 30.3],
      [west, 29.23, 58.46],
      [east, 15.5, 31],
      [returnWall, 0, 30.3],
    ]) {
      box(g, stone, mid, y - 1.32, 0.06, w, 0.3, 0.25)
      box(g, 0xb2a698, mid, y + 1.12, 0.026, w, 0.055, 0.12)
    }
  }
  // Windows suspended over the court entrance, alternating with deep piers.
  const link = face(root, 1338.25, 325.65, Math.PI)
  for (const y of upper) {
    box(link, glazing, 0, y, 0.07, 10.64, 2.41, 0.19)
    box(link, cream, 0, y - 1.3, 0.12, 11.8, 0.28, 0.56)
    for (let i = -2; i <= 2; i++) box(link, stone, i * 2.62, y, 0.28, 0.32, 2.52, 0.71)
  }
  for (const sign of [-1, 1]) {
    const court = face(root, sign < 0 ? 1344.1 : 1332.4, 335.55, sign * half)
    const back = face(root, sign < 0 ? 1374.35 : 1302.2, 366.75, -sign * half)
    for (const y of upper) {
      for (let j = -2; j <= 2; j++) light(court, j * 3.05, y, 1.34)
      for (let j = -1; j <= 1; j++) light(back, j * 2.9, y, 1.04)
    }
  }
  const head = face(root, 1338.25, 343.15, Math.PI)
  for (const y of upper) for (const x of [-4.32, -1.44, 1.44, 4.32]) light(head, x, y, 1.64)
  // Service shutters are behind the pavement edge, below the lab overhang.
  const dock = face(root, 1305.3, 317, -half)
  for (const x of [-4.8, 0.2, 5.2]) {
    box(dock, metal, x, 1.92, 0.06, 3.98, 3.84, 0.22)
    box(dock, 0x9b9b97, x, 1.81, 0.19, 3.51, 3.46, 0.07)
    for (let j = 0; j < 8; j++) box(dock, 0x726f6c, x, 0.28 + 0.42 * j, 0.235, 3.48, 0.036, 0.025)
    for (const s of [-1, 1]) box(dock, stone, x + 2.21 * s, 2.34, 0.13, 0.44, 4.68, 0.6)
  }
  const underBridge = face(root, 1317.3, 300.55, Math.PI)
  for (const x of [-12, -9, -6, 5.9, 8.95, 12]) light(underBridge, x, 2.1, 1.08)
  doubleDoor(face(root, 1317.3, 300.55, Math.PI))
  const garden = face(root, 1332.25, 325, half)
  for (const z of [2.5, 5.6, 8.7, 11.8, 14.9, 18, 21.1]) light(garden, z, 2.1, 1.52)
  doubleDoor(face(root, 1349.25, 327.85, Math.PI))
  const walk = face(root, 1371.85, 349.8, half)
  for (const z of [1.8, 4.9, 8, 11.1, 14.2, 17.3, 20.4]) light(walk, z, 2.12, 1.12)
  const westBase = face(root, 1302.5, 325.4, -half)
  for (const z of [3.4, 6.5, 9.6, 12.7, 15.8, 18.9, 22, 25.1, 28.2]) light(westBase, z, 2.12)
}

function doubleDoor(g) {
  box(g, metal, 0, 1.55, 0.05, 2.68, 3.1, 0.13)
  box(g, glazing, 0, 2.71, 0.14, 2.51, 0.56, 0.08)
  for (const s of [-1, 1]) {
    box(g, glazing, s * 0.637, 1.24, 0.14, 1.16, 2.19, 0.08)
    box(g, cream, s * 0.136, 1.1, 0.245, 0.055, 0.47, 0.066)
    box(g, stone, s * 1.16, 0.23, 0.181, 0.16, 0.35, 0.073)
  }
}

function arcade(root) {
  for (const [i, x] of doors.entries()) {
    const z = i < 2 ? 362 : 362.15
    doubleDoor(face(root, x, z + 2.3, Math.PI))
    box(root, 0x74665a, x, 3.8, z + 1.06, 2.73, 1.7, 2.49)
    box(root, 0x958470, x, 3.29, z - 0.29, 3.21, 0.44, 0.18)
    for (const s of [-1, 1]) box(root, stone, x + 1.64 * s, 2.32, z - 0.1, 0.56, 4.64, 0.64)
  }
  for (const x of [1306.36, 1317.2, 1326.8, 1349.7, 1359.25]) {
    const z = x < 1338 ? 355.95 : 356.1
    doubleDoor(face(root, x, z))
    for (const s of [-1, 1]) box(root, 0xc5b297, x + s * 1.59, 2.33, z + 0.23, 0.46, 4.66, 0.57)
    box(root, 0x7c6c5b, x, 3.23, z + 0.18, 3.12, 0.28, 0.77)
  }
  for (const [x, a] of [
    [1332.25, half],
    [1344.25, -half],
  ]) {
    for (const z of [331, 340.45, 348.75, 364.6]) doubleDoor(face(root, x, z, a))
  }
  // Coffers frame the alternating door recesses. Leave the shared
  // walkway and all of its own posts west of the first beam.
  for (let i = 0; i < 12; i++) {
    const x = 1304.15 + i * 6.2
    if (Math.abs(x - 1338.25) < 6) continue
    box(root, stone, x, 4.51, 359, 0.44, 0.32, 6.24)
    box(root, 0x74695d, x, 4.33, 359, 0.61, 0.06, 6.24)
    box(root, cream, x, 4.27, 359, 0.27, 0.065, 1.28)
  }
  for (const z of [356.28, 361.74]) {
    for (const x of [1317.3, 1359.45]) box(root, 0x9e8f7a, x, 4.45, z, 30.2, 0.47, 0.59)
  }
  for (const z of [345.1, 350.9, 364.6, 368.4]) box(root, stone, 1338.25, 4.47, z, 12.15, 0.42, 0.62)
}

function roofPlant(root) {
  // Paired north-south runs and smaller banks to the east of the opening.
  for (const [x, z, length] of [
    [1308.1, 310.3, 19],
    [1326.4, 313.1, 24.5],
    [1350.6, 339.5, 19],
    [1366.1, 340.4, 21],
  ]) {
    box(root, 0x918880, x, 16.06, z, 0.82, 0.86, length)
    box(root, 0xc8c8c0, x, 16.52, z, 1, 0.11, length)
    for (const s of [-1, 1]) {
      const end = z + s * (length / 2 - 1.38)
      box(root, 0x78736d, x, 16.35, end, 4.42, 1.5, 2.85)
      box(root, 0xbcbcb5, x, 17.1, end, 4.58, 0.16, 3.01)
      for (const dx of [-1.12, 1.12]) {
        cyl(root, metal, x + dx, 17.24, end, 0.78, 0.17)
        cyl(root, 0xb5b5b2, x + dx, 17.72, end, 0.32, 0.98)
      }
    }
  }
}

export function elevations(root) {
  south(root)
  laboratories(root)
  arcade(root)
  roofPlant(root)
}
