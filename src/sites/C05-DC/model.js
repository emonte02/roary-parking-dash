import { MeshLambertMaterial } from 'three'
import { box, combinePanels, group, labelPanel, mesh } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { glazing } from '../../materials.js'
import {
  bow,
  centerZ,
  drum,
  elbow,
  entry,
  front,
  offices,
  origin,
  oval,
  point,
  service,
  threshold,
  yaw,
} from './plan.js'

const stucco = 0xffe29f,
  base = 0xeabe62,
  ochre = 0xdc903b,
  alloy = 0xe0e2d9,
  rim = 0xf3eee2,
  steel = 0x839189,
  shadow = 0x514839,
  concrete = 0xe4ddcb
const half = Math.PI / 2

function shell(p, solids) {
  // Miami-Dade 53462 has one broad 4.39 m datum. Retain the lighter
  // service roof, separate office membrane and higher entry coping.
  mass(solids, service, 0, 4.32, 0xeac886)
  box(p, shadow, -5.975, 4.29, -21.9, 14.55, 0.14, 24.9)
  box(p, 0xbaa883, -5.975, 4.37, -21.9, 14.56, 0.04, 24.92)
  for (const x of [-13.2, 1.25]) box(p, rim, x, 4.46, -21.9, 0.16, 0.3, 25)
  for (const z of [-34.35, elbow]) box(p, rim, -5.975, 4.46, z, 14.62, 0.3, 0.16)

  mass(solids, offices, 0, 0.68, base)
  mass(solids, offices, 0.68, 4.31, stucco)
  const deck = [...front, [13.4, elbow], [-13.4, elbow]]
  mass(solids, deck, 4.31, 4.39, 0x908d83)
  for (const side of [-1, 1]) box(p, alloy, side * 13.4, 4.38, -5, 0.13, 0.16, 8.99)
  box(p, alloy, 7.37, 4.38, elbow, 12.1, 0.16, 0.15)
  // Isolated light repair patches across the older grey membrane.
  for (const [x, z, w] of [
    [-11, -6.5, 1.7],
    [-8.7, -7.6, 2.5],
    [-6, -5.4, 1.5],
    [4.1, -7.3, 2.4],
    [7, -6.1, 2.1],
    [11.5, -3.5, 2.2],
    [10.6, -7.8, 2],
  ]) {
    panel(p, 0xb4b1a7, x, 4.402, z, w, 0.96).rotation.x = -half
  }
  for (const [x, z] of [
    [-10.8, -21.25],
    [-3.22, -22.4],
    [-3.22, -27.3],
  ]) {
    box(p, steel, x, 4.57, z, 0.51, 0.36, 0.58)
    box(p, alloy, x, 4.77, z, 0.68, 0.09, 0.75)
  }
}

function chord(p, [x, z], [u, v]) {
  return face(p, (x + u) / 2, (z + v) / 2, Math.atan2(z - v, u - x))
}

function rotunda(p, solids) {
  mass(solids, entry, 0, 3.32, ochre)
  mass(solids, drum, 3.32, 5.08, ochre)
  mass(solids, drum, 5.08, 5.16, alloy)
  mass(
    solids,
    drum.map(([x, z]) => [x * 0.94, (z - centerZ) * 0.94 + centerZ]),
    5.16,
    5.17,
    0x807767,
  )
  // Overhead half-ring with radial outriggers. There is no post at the fork.
  const fan = Array.from({ length: 13 }, (_, i) => oval(((i - 6) * Math.PI) / 12, 1.46))
  mass(solids, fan, 4.91, 4.98, 0xc2cfc9)
  for (let i = 0; i < fan.length; i++) {
    const a = oval(((i - 6) * Math.PI) / 12, -0.05)
    const b = fan[i]
    box(chord(p, a, b), steel, 0, 4.9, 0, 1.58, 0.16, 0.064)
    if (i)
      box(
        chord(p, fan[i - 1], b),
        alloy,
        0,
        4.98,
        0,
        Math.hypot(fan[i - 1][0] - b[0], fan[i - 1][1] - b[1]) + 0.04,
        0.095,
        0.08,
      )
  }
  const door = face(p, 0, threshold)
  box(door, shadow, 0, 1.65, 0.012, 3, 3.3, 0.035)
  box(door, alloy, 0, 1.17, 0.04, 1.85, 2.34, 0.07)
  for (const side of [-1, 1]) {
    panel(door, glazing, side * 0.445, 1.21, 0.109, 0.795, 2.07)
    box(door, steel, side * 0.099, 1.04, 0.158, 0.033, 0.33, 0.105)
    box(door, rim, side * 1.2, 1.45, 0.039, 0.43, 1.71, 0.075)
    panel(door, glazing, side * 1.2, 1.45, 0.102, 0.357, 1.61)
    box(door, 0x70553d, side * 1.48, 1.66, 0.4, 0.05, 3.32, 0.8)
  }
  box(door, shadow, 0, 3.303, 0.49, 3, 0.045, 0.99)
  box(p, concrete, 0, 0.023, 2.12, 2.98, 0.046, 3.12)
}

function ends(p) {
  const east = face(p, 12.22, -4.735, half)
  box(east, shadow, 0, 1.15, 0.025, 1.32, 2.3, 0.08)
  box(east, alloy, 0, 1.11, 0.075, 1.07, 2.22, 0.055)
  panel(east, glazing, 0, 1.25, 0.131, 0.91, 1.78)
  box(east, steel, -0.38, 1.03, 0.187, 0.047, 0.35, 0.09)
  box(east, concrete, 0, 0.024, 1.26, 1.67, 0.048, 2.65)
  const west = face(p, -12.56, -6.59, -half)
  for (const x of [-1.15, 1.15]) {
    box(west, shadow, x, 1.19, 0.024, 1.97, 2.38, 0.065)
    for (const side of [-1, 1]) {
      box(west, steel, x + side * 0.475, 1.16, 0.06, 0.92, 2.32, 0.06)
      box(west, alloy, x + side * 0.09, 1.03, 0.13, 0.042, 0.29, 0.08)
    }
  }
  box(west, concrete, 0, 0.032, 1.11, 4.77, 0.064, 2.27)
  const dock = face(p, -12.4, -18.8, -half)
  box(dock, shadow, 0, 1.59, 0.03, 2.44, 3.18, 0.08)
  box(dock, steel, 0, 1.53, 0.086, 2.26, 3.06, 0.052)
  box(dock, concrete, 0, 0.03, 1.28, 2.82, 0.06, 2.67)
  const staff = face(p, -13.2, -23.5, -half)
  box(staff, shadow, 0, 1.13, 0.015, 1.12, 2.26, 0.05)
  box(staff, alloy, 0, 1.09, 0.065, 1, 2.18, 0.065)
  box(staff, concrete, 0, 0.03, 0.77, 1.55, 0.06, 1.62)
}

export function duplicatingCenter(root, plant, rings, mainFaces) {
  const p = group(root, origin[0], 0, origin[1])
  p.rotation.y = yaw
  const solids = group(p)
  shell(p, solids)
  rotunda(p, solids)
  combinePanels(solids)
  ends(p)
  windows(p)
  utilities(p, plant)
}

// Match the bright cream between the south sashes in FIU’s photo
// even though this face is in shade under the game's northwest light.
const plaster = new MeshLambertMaterial({ color: 0xffe8ae })
plaster.color.multiplyScalar(1.62)
const panel = (p, color, ...args) => mesh(p, labelPanel, color, ...args)

function sash(g, span, south = false) {
  // The backing remains solid. The cheek, head and sill sit outside
  // the dark paired lights so the reveal survives the oblique view.
  panel(g, rim, 0, 1.55, 0.016, 1.18, 1.86)
  panel(g, glazing, 0, 1.55, 0.033, 1.07, 1.72)
  box(g, alloy, 0, 1.55, 0.06, 0.049, 1.76, 0.066)
  box(g, rim, 0, 0.646, 0.113, 1.25, 0.077, 0.245)
  const paint = south ? plaster : stucco
  box(g, paint, 0, 3.4, 0.046, span, 1.87, 0.11)
  for (const side of [-1, 1]) {
    box(g, paint, (side * (span + 1.18)) / 4, 1.57, 0.046, (span - 1.18) / 2, 1.79, 0.11)
    const x = side * 1.19
    // A long diagonal rises from just above grade to the outer rail.
    box(g, alloy, x, 1.953, 0.539, 0.056, 3.2, 0.066).rotation.x = 0.3
    box(g, alloy, x, 3.48, 0.545, 0.06, 0.065, 0.973)
    box(g, steel, x, 3.24, 0.133, 0.071, 0.54, 0.11)
    box(g, steel, x, 0.429, 0.091, 0.083, 0.146, 0.19)
  }
  box(g, steel, 0, 2.96, 0.54, 2.41, 0.07, 0.91)
  box(g, alloy, 0, 3, 0.986, 2.48, 0.099, 0.073)
  for (const side of [-1, 1]) box(g, alloy, side * 0.65, 2.9, 0.56, 0.047, 0.092, 0.88)
}

function windows(p) {
  for (const i of [0, 1, 2, 4, 5, 6]) {
    const g = chord(p, front[i], front[i + 1])
    const span = Math.hypot(3.6, front[i][1] - front[i + 1][1])
    sash(g, span + 0.007, true)
    box(g, alloy, 0, 4.39, 0.053, span + 0.028, 0.14, 0.27)
    box(g, base, 0, 0.34, 0.068, span, 0.68, 0.092)
    box(g, steel, 0, 0.362, 0.175, 0.22, 0.19, 0.19)
    box(g, alloy, 0, 0.413, 0.228, 0.252, 0.128, 0.227).rotation.x = 0.31
    for (const y of [3.12, 3.27]) panel(g, 0xc2b390, 0, y, 0.109, 2.35, 0.013)
  }
  for (const x of [-9.8, -6.2, 6.2, 9.8]) {
    const g = face(p, x, bow(x), Math.atan(0.012 * x))
    box(g, steel, 0, 2.05, 0.163, 0.115, 3.85, 0.145)
    box(g, alloy, 0, 4.02, 0.195, 0.29, 0.235, 0.29)
    box(g, steel, 0, 4.13, 0.252, 0.37, 0.062, 0.337)
  }
  for (const z of [-2.09, -7.7]) sash(face(p, 13.4, z, half), 3.35)
  sash(face(p, -13.4, -2.09, -half), 3.35)
  for (const x of [4.35, 7.35, 10.35]) {
    const g = face(p, x, elbow, Math.PI)
    panel(g, alloy, 0, 1.55, 0.018, 1.18, 1.86)
    panel(g, glazing, 0, 1.55, 0.036, 1.07, 1.72)
    box(g, rim, 0, 1.55, 0.08, 0.055, 1.77, 0.094)
    box(g, rim, 0, 0.64, 0.07, 1.26, 0.087, 0.17)
  }

  // Slim lights on the curved cheeks and paired square vents high
  // on either side of the recessed portal.
  for (const side of [-1, 1]) {
    const a = side * 0.81
    const g = chord(p, oval(a - 0.13), oval(a + 0.13))
    box(g, rim, 0, 1.45, 0.039, 0.52, 1.75, 0.093)
    panel(g, glazing, 0, 1.45, 0.091, 0.426, 1.625)
    for (const t of [0.67, 0.91]) {
      const h = chord(p, oval(side * t - 0.125), oval(side * t + 0.125))
      box(h, rim, 0, 3.21, 0.035, 0.25, 0.245, 0.075)
      panel(h, shadow, 0, 3.21, 0.084, 0.173, 0.173)
    }
  }
}

function utilities(p, plant) {
  // Keep the loading strip distinct from the lighter office addition.
  const west = face(p, -13.2, 0, -half)
  box(west, steel, -23.13, 1, 0.127, 0.058, 0.32, 0.094)
  for (let i = 1; i < 13; i++) panel(west, 0x64706e, -18.8, i * 0.24, -0.664, 2.23, 0.024)
  for (const z of [-29.3, -21.3, -11.18]) {
    box(west, alloy, z, 2, 0.055, 0.13, 4, 0.13)
    box(west, steel, z, 4.01, 0.109, 0.33, 0.22, 0.28)
  }
  const east = face(p, 0.61, -17.575, half)
  for (const x of [-2, 0, 2]) {
    box(east, shadow, x, 2.74, 0.026, 1.22, 0.83, 0.08)
    for (let j = -2; j <= 2; j++) panel(east, steel, x, 2.74 + j * 0.132, 0.079, 1.13, 0.078)
  }
  for (const [x, z] of [
    [3.76, -30.9],
    [3.96, -28.7],
  ]) {
    box(p, concrete, x, 0.059, z, 1.84, 0.118, 2.03)
    box(p, 0x70867a, x, 0.72, z, 1.43, 1.35, 1.69)
    box(p, 0x97aa94, x, 1.41, z, 1.52, 0.12, 1.8)
  }
  for (const [x, z] of [
    [2.03, -26.1],
    [2.45, -25.8],
    [2.17, -24.8],
    [2.49, -23.85],
    [2.28, -12.45],
    [2.47, -11.51],
    [3.19, -11.63],
  ]) {
    plant(2, ...point(x, z), 0.51)
  }
}
