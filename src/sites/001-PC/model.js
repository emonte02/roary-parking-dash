import { box, cyl, group, label, white } from '../../art.js'
import { glazing } from '../../materials.js'
import { PC, casaColumns } from './plan.js'
import { mass, face, steps, coffers, windowGrid, concrete, bronze, shade } from '../../core-art.js'
import { doors, paving, planter } from '../../plazas.js'
const pi = Math.PI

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
  const slabs = PC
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
