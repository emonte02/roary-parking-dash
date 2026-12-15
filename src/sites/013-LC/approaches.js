import { PlaneGeometry } from 'three'
import { box, combine, group, mesh } from '../../art.js'
import { courtStone } from '../../materials.js'
import { arcade } from './plan.js'

const sand = 0xdbd3c4,
  shell = 0xe6e2da,
  brick = 0xab765f,
  border = 0xbab1a2,
  soil = 0x74543e

function aprons(p) {
  const tiles = group(p)
  const slab = new PlaneGeometry()
  function pave(x, z, u, v, tone = sand, y = 0.018) {
    mesh(tiles, slab, tone, (x + u) / 2, y, (z + v) / 2, u - x, v - z).rotation.x = -Math.PI / 2
  }

  // Both ends run into the shared walks. The dark red outer strip
  // follows the arch line and wraps the foot of the stair.
  pave(828.5, 541.08, 862.5, 545.72)
  pave(828.5, 540.78, 856.05, 541.34, brick, 0.031)
  pave(854.42, 539.24, 856.05, 541.08, brick)
  pave(860.65, 536.56, 862.5, 541.08, shell)
  pave(855.68, 536.72, 860.65, 537.26, brick)
  pave(828.5, 544.97, 860.04, 545.65, border, 0.032)
  for (const x of arcade) pave(x - 0.11, 541.34, x + 0.11, 545.65, border, 0.035)

  pave(828.5, 545.72, 829.82, 574.05)
  pave(829.82, 556.51, 832.05, 558.99, shell)
  pave(829.82, 557.03, 831.09, 558.47, sand, 0.032)
  pave(859.67, 545.72, 862.5, 569.52, shell)
  for (const z of [554.25, 563.25]) pave(859.7, z - 0.83, 862.5, z + 0.83, sand, 0.033)

  // The narrow west branch passes the square planting bed. The broad
  // east branch meets the shared plaza at z=582, short of the X crossing.
  pave(828.5, 574.05, 848, 575.93)
  pave(829.82, 571.23, 837.71, 574.05)
  pave(839.48, 569.48, 842.35, 574.05)
  pave(845.42, 568.51, 851.17, 571.12)
  pave(845.42, 571.12, 847.8, 574.05)
  pave(847.8, 571.12, 852.6, 574.05, shell)
  pave(848, 574.05, 862.5, 582, shell)
  pave(852.6, 572.29, 862.5, 574.05, shell)
  pave(859.67, 569.52, 862.5, 572.29, shell)
  pave(845.5, 569.56, 851, 569.72, border, 0.034)
  pave(847.8, 573.86, 862.5, 574.05, border, 0.035)
  for (const x of [846.45, 850.3]) pave(x - 0.7, 568.63, x + 0.7, 569.34, 0x545956, 0.046)

  for (const x of [841.53, 846.01]) pave(x - 0.49, 577.28, x + 0.49, 581.01, soil)
  for (const z of [577.31, 581.02]) pave(841.2, z - 0.47, 846.34, z + 0.47, soil, 0.024)
  pave(842.02, 577.78, 845.52, 580.55, sand)
  pave(852.6, 569.52, 859.64, 572.29, 0x82834c)
  pave(842.35, 569.52, 845.42, 573.71, 0x838650)
  pave(860.01, 545.81, 860.91, 552.81, 0x747746, 0.029)
  pave(860.01, 555.25, 860.91, 562.15, 0x747746, 0.029)
  pave(860.01, 564.51, 860.91, 569.42, 0x747746, 0.029)
  combine(tiles, courtStone)
  tiles.children[0].receiveShadow = true
}

export function approaches(root, plant) {
  aprons(root)
  // The mature garden survives north of the arcade. A much thinner
  // strip of planting remains in the east passage after SIPA II.
  for (const [x, z, h] of [
    [832.7, 538.84, 5.5],
    [838.11, 539.1, 6.4],
    [843.91, 538.73, 5.75],
    [849.32, 538.81, 6.2],
    [853.35, 536.7, 5.55],
  ]) {
    plant(0, x, z, h)
    plant(2, x + 0.31, z, 0.87)
  }
  plant(1, 832.46, 530.84, 8.15)
  plant(1, 849.58, 532.78, 7.48)
  for (const z of [548.7, 551.5, 554.84, 560, 562.68]) plant(2, 830.63, z, 1.16)
  for (const z of [549, 551.27, 557.2, 561.45, 566.03]) plant(2, 860.24, z, 0.81)
  for (let i = 0; i < 7; i++) plant(2, 853.15 + i * 0.98, 570.49, 0.97)
  for (const x of [841.53, 846.01]) for (const z of [577.3, 578.57, 579.76, 581]) plant(2, x, z, 0.99)
  for (const x of [842.68, 843.84, 845]) for (const z of [577.32, 581]) plant(2, x, z, 0.95)
  for (const [x, z] of [
    [843.65, 578.18],
    [835.4, 540.01],
  ]) {
    box(root, 0xa59784, x, 0.445, z, 2.07, 0.13, 0.47)
    for (const side of [-1, 1]) box(root, 0x596063, x + side * 0.76, 0.2, z, 0.15, 0.4, 0.38)
  }
  box(root, 0x434e59, 840.86, 2.27, 540.03, 0.127, 4.54, 0.127)
  box(root, 0xe8e0c9, 840.86, 4.58, 540.03, 0.35, 0.25, 0.35)
  box(root, 0x495763, 840.86, 4.77, 540.03, 0.51, 0.134, 0.51)
}
