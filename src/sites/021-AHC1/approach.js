import { drawFiu } from '../../fiu.js'
import { CanvasTexture, MeshBasicMaterial, SRGBColorSpace } from 'three'
import { box, cyl, mesh, labelPanel } from '../../art.js'
import edges from './edges.json' with { type: 'json' }
import { silver } from '../../health-art.js'
import { face, mass } from '../../core-art.js'

const stone = 0xddd7cb
const joint = 0xb1aba1

// Bounds are the ends of the paving, including the three cuts to shared
// work. Small height differences keep the painted crossings visible.
function slab(root, x, z, right, end, top = 0.044, color = stone) {
  box(root, color, (x + right) / 2, top - 0.04, (z + end) / 2, right - x, 0.08, end - z)
}

export function paving(root) {
  // AHC2 lands at z410.5. The east plaza and elevated link are shared.
  const [
    {
      point: [x, , z],
      width,
    },
  ] = edges
  slab(root, x - width / 2, z, x + width / 2, 419.5)
  slab(root, 1436.6, 419.5, 1448, 424.45)
  for (const z of [412.75, 415, 417.25, 419.5, 421.75]) box(root, joint, 1444, 0.046, z, 8, 0.008, 0.033)
  slab(root, 1382.52, 421.15, 1436.6, 424.28)
  slab(root, 1382.54, 424.28, 1386.94, 448.27)
  slab(root, 1383.2, 448.27, 1386, 456)
  mass(
    root,
    [
      [1377, 421.15],
      [1382.52, 421.15],
      [1382.52, 424.28],
      [1377, 426.15],
    ],
    0,
    0.041,
    stone,
  )
  for (let i = 0; i < 18; i++) box(root, joint, 1381.13 + 3.23 * i, 0.046, 422.71, 0.038, 0.008, 3.1)
  for (let i = 0; i < 7; i++) box(root, joint, 1384.72, 0.046, 425.32 + 3.2 * i, 4.36, 0.008, 0.04)

  mass(
    root,
    [
      [1448, 419.5],
      [1452.12, 419.5],
      [1451.23, 433.1],
      [1448.82, 446.6],
      [1452.65, 447.2],
      [1451, 457.9],
      [1445.5, 457.9],
      [1445.5, 449.5],
      [1437.85, 449.5],
      [1437.85, 443.24],
      [1446.86, 443.24],
      [1446.86, 424.4],
      [1448, 424.4],
    ],
    -0.02,
    0.045,
    stone,
  )
  for (let i = 0; i < 9; i++) {
    const w = 4.5 - i * 0.23
    box(root, joint, 1446.92 + w / 2, 0.047, 425 + i * 2.4, w, 0.007, 0.036)
  }
  for (let i = 0; i < 4; i++) box(root, joint, 1448.25, 0.047, 450.3 + i * 2.1, 5.46, 0.007, 0.036)

  // The shared road carries the parking markings and access aisle.
  slab(root, 1398.9, 448.15, 1438, 451.75, 0.039, 0xcac6bc)
  slab(root, 1405, 451.75, 1410.55, 457.45, 0.038, 0xbab8b1)
  slab(root, 1416.85, 451.75, 1439.7, 457.78, 0.038, 0xbab8b1)
}

const bronze = 0x626c73
function light(root, x, z) {
  cyl(root, silver, x, 0.14, z, 0.21, 0.28)
  cyl(root, bronze, x, 1.99, z, 0.058, 3.9)
  cyl(root, 0xdde1d8, x, 4.09, z, 0.175, 0.49)
  cyl(root, bronze, x, 4.38, z, 0.49, 0.075)
}

// North-facing approach from the loop. Keep the monument on the grass
// between the low fan palms and the disc lights, clear of the curb cut.
function sign(root) {
  const g = face(root, 1465, 421.3, 1.94)
  box(g, 0xcda448, 0, 0.86, 0, 2.26, 1.72, 0.32)
  // Print both faces from the same small texture, including the gold cap.
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 192
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#142b4e'
  ctx.fillRect(0, 0, 256, 192)
  ctx.fillStyle = '#dda741'
  ctx.fillRect(0, 0, 256, 32)
  ctx.textAlign = 'center'
  ctx.font = 'bold 29px Georgia'
  ctx.fillStyle = '#132745'
  drawFiu(ctx, 128, 16, 65, 27)
  ctx.fillStyle = '#fffdf6'
  ctx.fillText('Academic Health', 128, 82, 230)
  ctx.fillText('Center 1', 128, 124)
  ctx.font = 'bold 20px Arial'
  ctx.fillText('AHC 1', 128, 169)
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  const print = new MeshBasicMaterial({ map })
  for (const side of [-1, 1])
    mesh(g, labelPanel, print, 0, 0.86, side * 0.169, 2.21, 1.71).rotation.y = side < 0 ? Math.PI : 0
}

export function grounds(root, plant) {
  sign(root)
  for (const [x, z] of [
    [1464.2, 418.08],
    [1464.7, 423.66],
    [1464.24, 430.28],
    [1461.2, 448.35],
  ])
    light(root, x, z)
  mass(
    root,
    [
      [1462.18, 424.72],
      [1464.48, 424.95],
      [1463.7, 436.6],
      [1462.43, 445.84],
      [1459.08, 445.55],
      [1461.3, 433.3],
    ],
    0,
    0.036,
    0x685445,
  )
  for (const [x, z, h] of [
    [1463.8, 426.08, 7.63],
    [1462.9, 433.41, 7.43],
    [1460.99, 443.93, 7.64],
    [1460.04, 449.56, 7.98],
  ])
    plant(0, x, z, h)
  for (const [x, z, h] of [
    [1463.41, 419.46, 2.13],
    [1463.22, 423.08, 2.47],
    [1461.5, 439.15, 3.69],
    [1462.3, 441.12, 3.01],
    [1461.06, 442.87, 3.3],
  ])
    plant(2, x, z, h)
  for (let j = 0; j < 6; j++) plant(2, 1463.46 - 0.29 * j, 437.35 + 1.3 * j, 1.15 + (j % 2) * 0.3)

  // Lower greenery at the service return leaves both door pairs visible
  // and the short walk between the stair and the drop curb unobstructed.
  slab(root, 1440, 449.85, 1443.36, 455.88, 0.041, 0x655548)
  plant(0, 1441.59, 452.61, 6.72)
  for (let i = 0; i < 5; i++) plant(2, 1441.29 + Math.cos(i), 450.51 + i, 1.34)
  plant(1, 1391.3, 452.62, 7.96)
  for (let i = 0; i < 4; i++) plant(0, 1380.07, 428.2 + 6.53 * i, 6.75 + 0.44 * (i % 3))
}
