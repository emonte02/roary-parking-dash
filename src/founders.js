// Primera Casa and Deuxième Maison. Their deep floor slabs shelter
// outdoor circulation on all four sides of the first-floor enclosures.
import * as T from 'three'
import { box, cyl, group, label, mesh, white } from './art.js'
import { glazing } from './materials.js'
import { groundPlans, casaColumns, maisonColumns } from './core-plans.js'
import { mass, face, steps, windowGrid, concrete, bronze, shade } from './core-art.js'
import { doors, paving, planter } from './plazas.js'
const pi = Math.PI

function coffers(g, x, z, w, d, y) {
  box(g, 0xbcb6a9, x, y + 0.098, z, w, 0.2, d)
  for (let i = 0; i <= w; i += 1.45) box(g, concrete, x - w / 2 + i, y - 0.08, z, 0.14, 0.37, d)
  for (let j = 0; j <= d; j += 1.45) box(g, concrete, x, y - 0.08, z - d / 2 + j, w, 0.37, 0.14)
}

// The deep vertical reveals carry a rough precast screen across each bay.
function casaWall(g, width, n) {
  const pitch = width / n
  box(g, glazing, 0, 12.24, 0.09, width, 14.6, 0.23)
  for (let i = 0; i <= n; i++) {
    const x = width * (i / n - 0.5)
    box(g, concrete, x, 12.4, 1, 0.6, 14.9, 1.88)
    if (i === n) break
    const middle = x + pitch / 2
    box(g, 0xbcbab1, middle, 12, 0.36, pitch - 0.6, 11.6, 0.49)
    for (let j = -4; j <= 4; j++) {
      const tone = [0xaca89e, 0xd9d5c9, 0xc6c3b6, 0xd6d3c8][(i * 5 + 13 + j) % 4]
      box(g, tone, middle + j * pitch * 0.096, 11.88, 0.64, pitch * 0.061, 11.1, 0.25)
    }
    box(g, shade, middle, 12.3, 0.76, pitch - 0.6, 0.08, 0.08)
  }
  for (const y of [5, 19.95]) box(g, concrete, 0, y, 0.55, width + 1, 1.38, 1.6)
}

function northPlaza(root, plant) {
  const p = face(root, 1183.5, 639, pi)
  paving(p, 0, 17, 42, 33)
  const landing = group(p, 0, 1.12, 0)
  box(p, 0xd0c8b9, 0, 0.56, 1, 31.9, 1.12, 10)
  steps(group(p, 0, 0, 6), 30.5, 7, [-14, -6, 0, 6, 14], 0x74382a)
  // The bronze relief spans three bays, above a deep open entrance.
  box(p, concrete, 0, 11.06, -0.15, 32, 10.64, 1.6)
  box(p, glazing, 0, 17.44, -0.47, 32, 2.11, 1)
  box(p, concrete, 0, 19.64, 0.73, 32, 2.32, 3.6)
  box(p, bronze, 0, 17.49, 0.51, 30.1, 1.31, 0.42)
  coffers(p, 0, 2.1, 32, 4, 16.24)
  for (const x of [-14, -4.65, 4.65, 14]) {
    box(p, concrete, x, 8.68, 0.5, 0.82, 15.56, 3.04)
    box(p, concrete, x, 15.17, 2.55, 0.82, 2.8, 2.9).rotation.x = 0.6
  }
  windowGrid(p, 0, 2.9, -3.64, 30, 5.67, 15, 2, bronze)
  for (const x of [-9.3, 0, 9.3]) doors(landing, x, -3.4, 2)
  // Irregular relief and inset bronze faces are an interpretation of the art.
  for (let i = -14; i <= 14; i++) {
    const x = i * 0.89,
      y = 10 + 1.04 * Math.sin(i * 0.65),
      h = 4.6 + 1.48 * Math.sin(i * 2.5)
    const plate = group(p, x, y, 2.22 + 0.15 * Math.cos(i))
    plate.rotation.z = 0.46 * Math.sin(i * 1.5)
    box(plate, i % 2 ? 0x50403c : 0x392e2e, 0, 0, 0, 1.19, h, 0.35)
    box(plate, 0x746053, -0.3, 0, 0.22, 0.094, h * 0.86, 0.11)
    box(plate, 0x51403b, 0.07, 0, 0.31, 0.63, 1.78, 0.57).rotation.z = 0.92
  }
  label(p, 'CHARLES E. PERRY', 19, 4.21, 6.38, 5.91, 0.56, 0, null, '#302d29')
  label(p, 'PRIMERA CASA', 19, 3.62, 6.38, 5.63, 0.57, 0, null, '#302d29')
  for (const side of [-1, 1]) {
    planter(p, plant, side * 15, 11.7, 1.8)
    plant(0, 1183.5 + side * 19, 617, 12.3)
  }
  const art = group(p, 6.6, 1.96, 19)
  cyl(art, shade, 0, -1.76, 0, 2.62, 0.41)
  for (let i = 0; i < 3; i++) {
    const blade = box(art, 0xc63a22, 0, 0, 0, 4.51, 2.82, 0.66)
    blade.rotation.set(0.25, (pi * i) / 3, 0.34)
  }
}
export function primeraCasa(root, plant) {
  const slabs = groundPlans.PC
  for (const [i, ring] of slabs.entries())
    mass(root, ring, 0, [4.6, 21.2, 21.2, 4.6, 19.7, 19.7, 6.5][i], concrete)
  paving(root, 1183.4, 662.5, 82, 40)
  paving(root, 1183.4, 687, 70, 14)
  for (const x of casaColumns)
    for (const z of [643.8, 679.5]) box(root, concrete, x, 2.39, z, 0.68, 4.78, 1.52)
  for (const side of [-1, 1]) {
    box(root, concrete, 1183.4 + 40.45 * side, 2.36, 662, 0.74, 4.72, 1.5)
    casaWall(face(root, 1183.4 + 39.38 * side, 661.8, (side * pi) / 2), 36.46, 4)
    casaWall(face(root, 1183.4 + side * 31.55, 644.28, pi), 18.3, 2)
    windowGrid(face(root, 1183.4, 649, pi), side * 21.6, 2.44, 0.12, 30, 3.69, 10, 1, bronze)
  }
  for (const x of [1164.45, 1202.7]) {
    const tower = face(root, x, 632.68, pi)
    for (let j = 1; j <= 4; j++) box(tower, 0xaca99f, 0, j * 4.18, 0, 6.2, 0.063, 1.01)
    box(tower, white, 0, 21.24, -5.14, 6.58, 0.28, 10.99)
  }
  box(root, concrete, 1183.4, 12.45, 661.98, 78.83, 15.95, 35.3)
  box(root, 0xbcb9b1, 1183.4, 20.58, 661.98, 79.28, 0.34, 35.84)
  box(root, concrete, 1183.4, 12.46, 641.45, 33, 15.94, 5.3)
  box(root, concrete, 1183.4, 11.59, 684.52, 57.6, 14.44, 11.12)
  casaWall(face(root, 1183, 690.08), 48, 5)
  for (const x of [1151.5, 1214.4]) {
    box(root, glazing, x, 12, 695.59, 2.3, 14.9, 0.2)
    box(root, concrete, x, 19.8, 695.14, 6.73, 0.45, 1.2)
  }
  for (const side of [-1, 1]) {
    windowGrid(root, 1183.2 + side * 12.71, 2.42, 691.4, 15, 2, 6, 1, bronze)
    box(root, concrete, 1183.4 + side * 5.72, 2.28, 692.1, 0.57, 4.56, 0.83)
  }
  doors(root, 1183.4, 691.5, 2)
  northPlaza(root, plant)
}

function maisonWing(root, side) {
  // Mirrored setback strips leave the square pilotis visible under the slab.
  const end = face(root, 1093, 598.85 + side * 31.05, side < 0 ? pi : 0)
  for (let f = 0; f < 3; f++) {
    const y = 5.52 + f * 4.51
    box(end, concrete, 0, y, -9.95, 48.1, 2.18, 33.82)
    for (const sign of [-1, 1]) {
      box(end, concrete, sign * 15.24, y, 8.1, 17.62, 2.18, 4.8)
      if (f < 2) box(end, glazing, sign * 15.24, y + 2.26, 7.52, 14.68, 2.43, 3.12)
      box(end, bronze, sign * 15.24, y + 1.09, 8.79, 14.92, 0.2, 0.61)
    }
    if (f < 2) box(end, glazing, 0, y + 2.28, -9.98, 45.8, 2.49, 31.24)
    else box(end, 0xada99e, 0, y + 1.13, -9.95, 46.9, 0.14, 32.3)
  }
  coffers(end, 0, 0.6, 44, 13, 4.41)
  const entrance = group(end, 0, 0, 1.56)
  doors(entrance, 0, 0, 1)
  label(end, 'DEUXIÈME MAISON', -15.24, 5.55, 10.6, 11.65, 0.92, 0, null, '#373836')
  for (const sign of [-1, 1]) {
    const wall = face(end, 19 * sign, -6.2, (sign * pi) / 2)
    windowGrid(wall, 0, 2.54, 0.07, 8.8, 2.16, 4, 1, bronze)
    box(end, 0xd1a567, sign * 15.15, 2.22, 1.66, 5.86, 4.44, 0.14)
    box(end, concrete, sign * 15.24, 15.64, 7.81, 17.62, 0.18, 5.36)
  }
  // The rounded stair enclosure stands out from the end of each block.
  box(end, 0xd3b078, 0, 4.81, 7.74, 4.27, 9.62, 5.82)
  cyl(end, 0xd3b078, 0, 4.81, 10.64, 2.14, 9.62)
  for (let i = -6; i <= 6; i++) {
    const pier = face(end, 0, 10.64, (i * pi) / 12)
    box(pier, 0x976c45, 0, 4.8, 2.16, 0.072, 9.38, 0.06)
  }
  for (const y of [4.75, 9.68]) cyl(end, concrete, 0, y, 10.64, 2.21, 0.24)
  for (const x of [-12.3, 12.3]) windowGrid(end, x, 2.53, 1.67, 5.12, 2.3, 3, 1, bronze)
}
export function deuxiemeMaison(root, plant) {
  for (const [i, ring] of groundPlans.DM.entries()) {
    mass(root, ring, 0, i < 2 ? 4.47 : 7.72, 0xd1a567)
    if (i >= 2) mass(root, ring, 7.72, 8.28, concrete)
  }
  paving(root, 1093, 598.85, 48, 83.4)
  for (const [x, z] of [
    [1070.7, 567.1],
    [1115.3, 567.1],
    [1070.7, 630.6],
    [1115.3, 630.6],
  ]) {
    box(root, concrete, x, 4.32, z, 4.46, 0.32, 12.96)
  }
  for (const [x, z] of maisonColumns) box(root, concrete, x, 2.25, z, 0.73, 4.5, 0.73)
  for (const s of [-1, 1]) {
    maisonWing(root, s)
    planter(root, plant, 1093 + s * 8.8, 645.8, 1.68)
    // Faceted ends of the lecture wings and the approach from the mall.
    const east = face(root, 1093 + s * 33.46, 598.85, (pi * s) / 2)
    for (const z of [-3.6, 3.6]) box(east, concrete, z, 3.94, 0.03, 0.71, 7.88, 0.34)
    box(east, shade, 0, 7.48, 0.05, 7.4, 0.23, 0.25)
    const court = face(root, 1093, 598.85 + s * 6.87, s < 0 ? 0 : pi)
    doors(court, 0, 0, 2)
    for (const x of [-5.48, 5.48]) box(court, concrete, x, 4.57, 1.1, 0.56, 9.14, 0.56)
    const bench = group(court, 3.87, 0, 5.5)
    for (let i = 0; i < 4; i++) {
      const piece = new T.CylinderGeometry(
        2.54 - i * 0.41,
        2.54 - i * 0.41,
        0.3 + i * 0.23,
        16,
        1,
        false,
        pi * 0.5,
        pi * 1.5,
      )
      mesh(bench, piece, 0xc8b099, 0, 0.15 + i * 0.115, 0)
    }
  }
  for (const ring of groundPlans.DM.slice(2)) {
    for (const [j, [x, z]] of ring.entries()) {
      const [u, v] = ring[(j + 1) % ring.length],
        len = Math.hypot(x - u, z - v)
      if (len < 4) continue
      const wall = face(root, (x + u) / 2, (z + v) / 2, Math.atan2(z - v, u - x))
      box(wall, concrete, 0, 6.42, 0.07, len, 0.23, 0.27)
      box(wall, bronze, 0, 6.91, 0.05, len - 0.63, 0.65, 0.14)
      if (j > 0)
        for (const side of [-1, 1])
          box(wall, 0xc49460, side * (len / 2 - 0.54), 3.12, 0.057, 0.26, 6.24, 0.16)
    }
  }
  // Short glazed span shelters the central court between independent roofs.
  box(root, glazing, 1093, 9.02, 598.85, 24, 0.21, 10)
  for (let i = -7; i <= 7; i++) box(root, concrete, 1093 + i * 1.68, 9.09, 598.85, 0.12, 0.44, 10.4)
  for (let i = -3; i <= 3; i++) box(root, concrete, 1093, 9.09, 598.85 + i * 1.65, 24.32, 0.44, 0.16)
}
