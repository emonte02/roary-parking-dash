import { approaches } from './grounds.js'
import { entrance } from './entrance.js'
import { box } from '../../art.js'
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
    box(root, concrete, center, y - thick / 2, 684.65, 69.4, thick, 10.1)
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
      box(root, concrete, center + s * 28.8, y + h / 2, 682.5, 11.6, h, 6)
      box(root, glazing, center + s * 25.4, y + h / 2, 687.52, 4.9, h, 0.23)
    }
  }
  for (const s of [-1, 1]) {
    screens(face(root, center + s * 40.95, 661.4, (s * pi) / 2), 4)
    screens(face(root, center + s * 31.85, 643.2, pi), 2)
    box(root, concrete, center + s * 31.85, 14, 679.35, 18.2, 18.84, 0.5)
    box(root, concrete, center + s * 37.7, 23.66, 679.3, 6.5, 3.28, 0.6)
    // Narrow, raised end coping and the north return behind each stair.
    box(root, concrete, center + s * 40.95, 23.7, 661.4, 1.14, 3.2, 36.4)
    box(root, concrete, center + s * 19.35, 23.7, 643.72, 7, 3.2, 1)
  }
  screens(face(root, center, 691.8), 5, 9.22, 3)
  // The low roof has expansion ribs, small grouped vents and stepped curbs.
  for (const x of [1169.75, 1197.05]) box(root, 0xc1bcae, x, 22.39, 661.4, 0.26, 0.29, 36.4)
  for (const x of [1151, 1215.8, 1183.4]) {
    const z = x === center ? 675.5 : 672.6
    box(root, shade, x, 22.51, z, 5.1, 0.52, 2.8)
    for (const dx of [-1.56, 0, 1.56]) {
      box(root, 0xcac8be, x + dx, 23.05, z, 1.32, 0.87, 2.25)
      box(root, bronze, x + dx, 23.51, z, 1, 0.08, 1.68)
    }
  }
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
  const edge = face(root, side > 0 ? u : x, (v + z) / 2, (side * pi) / 2)
  box(edge, glazing, side * (north ? 2.65 : -2.65), 12.3, 0.06, 0.92, 19.13, 0.18)
  for (const y of levels.slice(1)) box(edge, 0xb7b1a5, 0, y, 0.015, depth, 0.062, 0.06)
  doors(edge, 0, 0, 1)
}

function southeast(root) {
  mass(root, PC[6], 0, soffit, concrete)
  // Later elevator addition with a tall wraparound glass corner, distinct
  // from the smaller slit windows in the four existing stair towers.
  box(root, concrete, 1206.3, 15.35, 697.05, 5.8, 21.54, 10.6)
  box(root, concrete, 1204.5, 26.5, 696.45, 2.2, 0.78, 9.4)
  windowGrid(root, 1207.05, 13.26, 702.42, 4.3, 17.3, 4, 8, bronze, 0.105)
  windowGrid(face(root, 1209.27, 701.14, pi / 2), 0, 13.26, 0, 2.42, 17.3, 2, 8, bronze, 0.105)
  box(root, concrete, 1208.3, 13.37, 693.94, 6.7, 17.58, 4.2)
  windowGrid(face(root, 1209.22, 694.65, pi / 2), 0, 2.22, 0, 4.5, 4.22, 3, 2, bronze, 0.09)
  doors(face(root, 1206.45, 700, pi / 2), 0, 0, 1)
  for (const y of levels.slice(1)) box(root, 0xbdb7ab, 1204.12, y, 702.365, 1.45, 0.06, 0.05)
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
      windowGrid(wall, i * 9.1, 2.37, 0.1, 8.42, 3.36, 5, 2, bronze, 0.09)
    }
    doors(wall, -side * 4.55, 0.2, 1)
    windowGrid(face(root, center + side * 26.75, 648.65, pi), 0, 2.27, 0.1, 22, 3.6, 12, 2, bronze, 0.09)
    windowGrid(root, center + side * 13, 2.2, 691.6, 14.25, 2.7, 8, 2, bronze, 0.1)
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
  windowGrid(root, center, 2.3, 691.6, 9, 4.45, 6, 2, bronze, 0.09)
  doors(root, center, 691.84, 2)
  for (const i of [1, 2, 4, 5]) tower(root, PC[i], i < 3)
  southeast(root)
}

export function primeraCasa(root, plant) {
  floors(root)
  shelteredWalks(root)
  approaches(root, plant)
  entrance(root)
}
