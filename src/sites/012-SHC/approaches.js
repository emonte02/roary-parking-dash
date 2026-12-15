import { box, combine, group } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { rect } from '../../plan-ring.js'
import { bearing, diagonal, origin } from './plan.js'

const concrete = 0xe0dbd0
const joint = 0xaaa99f
const mulch = 0x815d4c

function paving(parent) {
  // Keep flat concrete out of the wall shader. These slabs are all
  // flush at walking scale and can share one static mesh.
  const root = group(parent)
  // Join the west sidewalk and end at the tower handoff. The two
  // short cross paths terminate under the link, not on top of it.
  const slab = (x, z, u, v, top = 0.045) => mass(root, rect(x, z, u, v), -0.02, top, concrete)
  slab(859.5, 612.8, 906, 615.2)
  slab(884.32, 607.8, 887.36, 618.42, 0.051)
  slab(896.66, 607.65, 898.95, 612.88, 0.04)
  slab(903.74, 615.12, 905.61, 644.28, 0.049)
  slab(859.55, 599.94, 864.24, 605.23)
  slab(904.05, 598.65, 906, 603.78)
  slab(886.48, 593, 890.2, 595.88)
  slab(886.33, 642.25, 899.89, 646.76)
  for (const x of [861.8, 866.6, 871.4, 876.2, 881, 883.4, 888.2, 893, 895.4, 900.2, 902.6, 905])
    box(root, joint, x, 0.047, 614, 0.029, 0.009, 2.4)
  for (const z of [594.05, 595.36]) box(root, joint, 888.34, 0.048, z, 3.71, 0.01, 0.025)
  // Follow the changing setback to the circular drive. The concrete
  // fans out to the angled access aisle before turning past service.
  mass(
    root,
    [
      [857.08, 627.68],
      [862.76, 622.73],
      [883.53, 646.01],
      [886.54, 643.1],
      [888.2, 646.75],
      [884.04, 650.91],
      [881.27, 650.91],
      [880.61, 650.18],
      [880.16, 649.65],
      [877.6, 646.77],
      [875.17, 644.74],
      [870.46, 639.06],
      [869.34, 636.51],
      [868.66, 635.4],
      [867.46, 634.03],
      [866.12, 632.78],
      [863.91, 631.5],
      [861.25, 630.67],
      [857.08, 630.19],
    ],
    -0.02,
    0.056,
    concrete,
  )
  const walk = face(root, ...origin, bearing - diagonal)
  for (const [d, w] of [
    [1.85, 7.16],
    [5.55, 5.49],
    [9.25, 4.32],
    [12.02, 3.97],
    [14.75, 4.22],
    [18.2, 5.02],
    [21.9, 5.43],
    [25.6, 5.39],
    [29.3, 4.78],
  ])
    box(walk, joint, d, 0.058, w / 2, 0.029, 0.009, w)
  // Drainage strip just inside the passenger drop-off.
  for (const d of [9.8, 10.03, 10.26]) box(walk, 0x767a76, d, 0.059, 3.82, 0.145, 0.014, 0.38)
  combine(root)
}

function planting(root, plant) {
  function bed(x, z, u, v, count) {
    mass(root, rect(x, z, u, v), 0, 0.066, mulch)
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count
      const stagger = 0.15 * Math.cos(i * 4.1)
      const wide = u - x > v - z
      plant(
        i % 5 === 3 ? 3 : 2,
        wide ? x + (u - x) * t : (x + u) / 2 + stagger,
        wide ? (z + v) / 2 + stagger : z + (v - z) * t,
        1.03 + stagger,
        0.06,
      )
    }
  }
  bed(876.27, 593.45, 886.38, 595.57, 10)
  bed(890.43, 593.31, 893.3, 594.23, 3)
  bed(893.4, 593.41, 903.47, 595.46, 10)
  bed(865.02, 609.05, 882.64, 611.25, 16)
  bed(874.07, 616.61, 883.42, 618, 8)
  bed(900.53, 619.19, 902.86, 644.96, 21)
  for (const [x, z, h] of [
    [878.11, 594.36, 5.1],
    [892.94, 593.93, 6.87],
    [894.4, 594.97, 4.2],
    [897.58, 594.34, 6.53],
    [900.15, 594.93, 5.65],
    [867.06, 610.38, 5.04],
    [869.74, 610.17, 4.33],
    [874.55, 610.02, 5.87],
    [880.14, 610.36, 4.94],
    [902.12, 608.59, 6.1],
    [902.13, 642.19, 6.95],
  ])
    plant(0, x, z, h)
  plant(1, 884.29, 594.32, 3.93)
  plant(1, 861.04, 620.2, 5.45)
  // The north automatic door post stands to one side of the pair.
  box(root, 0x86949d, 889.55, 0.58, 594.65, 0.17, 1.16, 0.18)
  box(root, 0xd2d4ce, 889.55, 1, 594.54, 0.125, 0.14, 0.045)
}

export function approaches(root, plant) {
  paving(root)
  planting(root, plant)
}
