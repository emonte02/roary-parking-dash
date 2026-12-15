import { box, cyl } from '../../art.js'
import { mass } from '../../core-art.js'
import { rect } from '../../plan-ring.js'
import { ribbon } from '../../north-site.js'
import { eastWalk } from './plan.js'

const limestone = 0xded8c9
export const paved = [
  rect(831.62, 474, 896.33, 480.48),
  rect(890.87, 445.36, 896.41, 479),
  ribbon(4, eastWalk),
  rect(829.92, 453.05, 833.02, 481.1),
  rect(833.41, 441.12, 892.35, 445.51),
  ribbon(3.32, [
    [836.47, 502.96],
    [860.61, 480.09],
  ]),
  ribbon(3.25, [
    [860.75, 480.1],
    [884.87, 498.6],
  ]),
]
export function lawn(root, plant) {
  for (const ring of paved) mass(root, ring, -0.04, 0.046, limestone)
  for (let i = 0; i < 22; i++) box(root, 0xbab5a8, 833.31 + i * 2.96, 0.053, 477.58, 0.029, 0.011, 5.76)
  for (const [x, z, h] of [
    [841.9, 487.55, 10.68],
    [849.52, 485, 9.67],
    [862.12, 491.9, 11.14],
    [870.26, 484.12, 10.6],
    [877.99, 485.74, 10.87],
    [881.13, 489.62, 10.8],
    [900.9, 469.86, 8.12],
    [898.87, 461.22, 9.19],
    [902.88, 455.45, 9.18],
  ])
    plant(0, x, z, h)
  for (const [x, z, h] of [
    [892, 493, 10.3],
    [900.34, 488.93, 11.92],
    [903.54, 448.93, 9.69],
  ])
    plant(1, x, z, h)
  for (const [a, b] of [
    [834, 847],
    [864.88, 885.8],
  ]) {
    box(root, 0xb29c83, (a + b) / 2, 0.055, 482.65, b - a, 0.13, 2.02)
    for (let x = a + 0.92; x < b; x += 1.29) plant(2, x, 482.6, 0.93 + 0.21 * Math.sin(x))
  }
  for (const [x, z] of [
    [840.55, 481.89],
    [853.55, 483.34],
    [868.74, 482.08],
    [883.44, 481.91],
  ]) {
    cyl(root, 0x6a7174, x, 1.81, z, 0.057, 3.62)
    cyl(root, 0xd3d0bf, x, 3.73, z, 0.21, 0.28)
    cyl(root, 0x879194, x, 3.91, z, 0.45, 0.087)
  }
}
