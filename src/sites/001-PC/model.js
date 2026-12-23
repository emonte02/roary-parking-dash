import { lobby, service } from './portals.js'
import { approaches } from './grounds.js'
import { entrance } from './entrance.js'
import { box, cyl } from '../../art.js'
import { glazing } from '../../materials.js'
import { PC, casaColumns, levels, parapet } from './plan.js'
import { mass, face, windowGrid, concrete, bronze, shade } from '../../core-art.js'
import { screens } from './screens.js'
import { doors } from '../../plazas.js'

const pi = Math.PI
const center = 1183.4
const soffit = 4.58

function floors(root) {
  // Waffle slabs project beyond the smaller occupied upper-floor envelope.
  // The outer return steps in at the rear, then steps out again at the roof.
  for (const [i, y] of levels.entries()) {
    if (i === 0) continue
    const top = i === levels.length - 1
    // Keep the thin intermediate edges behind the creased screens.
    const lip = top ? 0.62 : i === 1 ? 0 : -0.85
    const thick = top ? 0.36 : 0.6
    box(root, concrete, center, y - thick / 2, 661.4, 81.9 + lip * 2, thick, 36.4 + Math.min(0, lip) * 2)
    box(root, concrete, top ? center : 1184.55, y - thick / 2, 684.65, top ? 69.4 : 59.4, thick, 10.1)
    box(
      root,
      concrete,
      center,
      y - thick / 2,
      690.75 + Math.min(0, lip) / 2,
      46,
      thick,
      2.1 + Math.min(0, lip),
    )
    if (top) break
    // Stop inside the next slab. Otherwise the top faces of the glass
    // boxes and the roof occupy the same plane in the Lakeview flyover.
    const h = levels[i + 1] - y - 0.18
    // The second-floor doors open behind the gallery columns.
    const setback = i === 1 ? 1.35 : 0
    box(root, glazing, center, y + h / 2, 661.4 + setback / 2, 75.6, h, 30.2 - setback)
    box(root, concrete, center, y + h / 2, 682.35, 46, h, 12.25)
    for (const s of [-1, 1]) {
      // Short links to the southern stairs. A recessed slot separates
      // each link from the outside face of the central wing.
      box(root, concrete, s < 0 ? 1157.7 : 1210.08, y + h / 2, 682.5, s < 0 ? 5.8 : 7.46, h, 6)
      box(root, glazing, center + s * 25.4, y + h / 2, 687.52, 4.9, h, 0.23)
    }
  }
  for (const s of [-1, 1]) {
    screens(face(root, center + s * 40.95, 661.4, (s * pi) / 2), 4)
    screens(face(root, center + s * 31.85, 643.2, pi), 2)
    box(root, concrete, center + s * 31.85, 14, 679.35, 18.2, 18.84, 0.5)
    box(root, concrete, center + s * 32.6, 23.6, 682.36, 4.8, 3.4, 6.15)
    box(root, concrete, center + s * 37.7, 23.66, 679.3, 6.5, 3.28, 0.6)
    // Narrow, raised end coping and the north return behind each stair.
    box(root, concrete, center + s * 40.95, 23.7, 661.4, 1.14, 3.2, 36.4)
    box(root, concrete, center + s * 19.35, 23.7, 643.72, 7, 3.2, 1)
  }
  screens(face(root, center, 691.8), 5, 9.22, 3)
  // Roof layout from the aerial. The main equipment bank sits immediately
  // north of the lower service roof, off center toward the west.
  for (const x of [1169.75, 1197.05]) box(root, 0xb7b3a8, x, 22.39, 661.4, 0.26, 0.29, 36.4)
  for (const x of [1178.9, 1188]) box(root, concrete, x, 22.71, 645.9, 0.66, 0.94, 13.65)
  for (const [x, z, n] of [
    [1179.1, 676.4, 4],
    [1162.3, 670.6, 1],
    [1205.8, 652.6, 2],
  ]) {
    box(root, shade, x, 22.45, z, 2.35 * n, 0.4, 4.45)
    for (let i = 0; i < n; i++) {
      const u = x + 2.35 * (i - (n - 1) / 2)
      box(root, 0xcac8be, u, 23.14, z, 2.19, 1.02, 4.18)
      for (const dz of [-0.97, 0.97]) box(root, 0x514c47, u, 23.68, z + dz, 1.36, 0.08, 1.42)
    }
  }
  for (const x of [1175.8, 1179, 1182.4]) box(root, 0xbab5a7, x, 22.46, 681.48, 0.25, 0.37, 5.96)
  box(root, bronze, 1186.6, 22.46, 683.85, 12.35, 0.35, 1.21)
  box(root, concrete, 1186.6, 22.71, 683.85, 12.48, 0.18, 1.32)
}

function tower(root, ring, north) {
  const [[x, z], , [u, v]] = ring
  const width = u - x,
    depth = v - z
  const g = face(root, (u + x) / 2, north ? z : v, north ? pi : 0)
  mass(root, ring, 0, parapet, concrete)
  for (const y of levels.slice(1)) box(g, 0xb5aea1, 0, y, 0.015, width, 0.067, 0.06)
  // Sloping stair head and the narrow stack of half-landing lights.
  box(g, 0xefece2, 0, 25.41, -depth * 0.7, width + 0.12, 0.26, depth * 0.6)
  box(g, 0xd5d2c9, 0, 25.24, -depth * 0.2, width + 0.08, 0.96, depth * 0.412).rotation.x = 0.18
  const side = x > center ? 1 : -1
  windowGrid(g, side * (north ? -2.58 : 2.25), 12.5, 0.07, 0.72, 18.95, 1, 9, bronze, 0.073)
  if (!north) return
  const edge = face(root, side > 0 ? u : x, (v + z) / 2, (side * pi) / 2)
  box(edge, glazing, side * (north ? 2.65 : -2.65), 12.3, 0.06, 0.92, 19.13, 0.18)
  for (const y of levels.slice(1)) box(edge, 0xb7b1a5, 0, y, 0.015, depth, 0.062, 0.06)
  doors(edge, 0, 0, 1)
}

function southeast(root) {
  mass(root, PC[6], 0, soffit, concrete)
  // The upper return steps down behind the glass tower. The low arcade
  // runs along its east face and turns past the doors at the inside corner.
  box(root, concrete, 1207.925, 15.35, 699.25, 9.05, 21.54, 15.5)
  box(root, concrete, 1206.2, 26.5, 701.6, 4.34, 0.78, 10.78)
  box(root, concrete, 1215.6, 12.76, 697.75, 6.3, 16.36, 4.1)
  const frame = 0x302b2a
  // Set the lower mullions back from the two service spaces.
  windowGrid(root, 1209.43, 13.22, 707.04, 6.04, 17.4, 5, 8, frame, 0.085)
  windowGrid(root, 1209.43, 2.29, 706.24, 6.04, 4.36, 5, 2, frame, 0.085)
  const east = face(root, 1212.45, 702, pi / 2)
  windowGrid(east, -1.38, 13.22, 0.035, 7.15, 17.4, 6, 8, frame, 0.08)
  windowGrid(east, -2.98, 2.29, 0.035, 2.36, 4.36, 3, 2, frame, 0.075)
  // Dark paired entry leaves directly behind the end arch.
  windowGrid(east, 0, 1.22, 0.02, 1.81, 2.34, 2, 1, frame, 0.097)
  for (const sign of [-1, 1]) {
    box(east, bronze, sign * 0.13, 1.16, 0.4, 0.045, 0.46, 0.06)
    box(east, frame, sign * 0.46, 0.16, 0.135, 0.83, 0.17, 0.04)
  }
  box(east, 0x273655, -0.46, 1.44, 0.14, 0.31, 0.19, 0.028)
  for (let i = 0; i < 3; i++)
    box(east, 0xdedbc6, -0.46, 1.47 - i * 0.034, 0.157, 0.21 - i * 0.02, 0.012, 0.008)
  for (const y of levels.slice(1)) box(root, 0xbdb7ab, 1205.85, y, 707.015, 4.87, 0.06, 0.045)
  const end = face(root, 1214.8, 699.8, 0)
  for (let i = -6; i <= 10; i++) box(end, 0xb2a899, i * 0.36, 2.25, 0.007, 0.014, 4.5, 0.016)
  box(end, 0x756e62, -0.72, 0.94, 0.038, 0.36, 0.19, 0.07)
  cyl(end, 0x8f3025, 0.16, 1.34, 0.12, 0.11, 0.26).rotation.x = pi / 2
  cyl(end, 0x9a3525, 0.16, 1.34, 0.24, 0.065, 0.54).rotation.z = pi / 2
  for (const x of [-0.1, 0.42]) cyl(end, 0x70271e, x, 1.34, 0.28, 0.083, 0.14).rotation.x = pi / 2
}

function shelteredWalks(root) {
  mass(root, PC[0], 0, soffit, concrete)
  mass(root, PC[3], 0, soffit, concrete)
  for (const x of casaColumns)
    for (const z of [643.5, 679.3]) box(root, concrete, x, soffit / 2, z, 0.66, soffit, 1.44)
  for (const z of [643.5, 679.3]) box(root, 0xd5cfc2, center, 4.43, z, 81.9, 0.31, 0.8)
  for (const x of [1174.3, 1183.4, 1192.5]) {
    box(root, bronze, x, 4.47, 646, 1.25, 0.21, 0.66)
    box(root, 0xffebbd, x, 4.35, 646, 1.04, 0.055, 0.47)
  }
  for (const side of [-1, 1]) {
    const x = center + side * 39.05
    const wall = face(root, x, 662.6, (side * pi) / 2)
    for (let i = -1; i <= 1; i++) {
      box(wall, concrete, i * 9.1, 2.3, 1.66, 0.66, 4.6, 1.06)
      windowGrid(wall, i * 9.1, 2.27, 0.1, 9.06, 4.48, 6, 2, bronze, 0.09)
    }
    lobby(root, side)
    windowGrid(face(root, center + side * 26.75, 648.65, pi), 0, 2.27, 0.1, 22, 3.6, 12, 2, bronze, 0.09)

    for (const z of [679.65, 682.8]) {
      windowGrid(
        face(root, center + side * 11.6, z, z > 681 ? pi : 0),
        0,
        2.3,
        0.105,
        22.4,
        2.84,
        12,
        1,
        bronze,
        0.1,
      )
    }
  }
  windowGrid(face(root, center, 648.65, pi), 0, 2.26, 0.1, 31.45, 4.35, 18, 2, bronze, 0.09)
  for (const x of [1174.3, 1183.4, 1192.5]) doors(face(root, x, 648.4, pi), 0, 0, 1)
  service(root)
  doors(root, center, 691.84, 2)
  for (const i of [1, 2, 4, 5]) tower(root, PC[i], i < 3)
  southeast(root)
}

export function primeraCasa(root, plant, surveyed = plant) {
  floors(root)
  shelteredWalks(root)
  approaches(root, plant, surveyed)
  entrance(root)
}
