import { box, cyl, labelPanel, mesh } from '../../art.js'
import { mass } from '../../core-art.js'
import { curve, inset, loading } from './plan.js'

const concrete = 0xe2d9c7,
  shade = 0xbdb8ac,
  joint = 0xa59b86
const turf = 0x718c46,
  mulch = 0x62533d,
  steel = 0x495256

function patch(p, c, x, z, w, d, y = 0.032) {
  const m = mesh(p, labelPanel, c, x, y, z, w, d)
  m.rotation.x = -Math.PI / 2
  return m
}

function strip(p, c, [x, z], [u, v], w, y = 0.038) {
  const m = patch(p, c, (x + u) / 2, (z + v) / 2, w, Math.hypot(x - u, z - v), y)
  m.rotation.order = 'YXZ'
  m.rotation.y = Math.atan2(u - x, v - z)
}

function lamp(p, x, z) {
  cyl(p, steel, x, 2.01, z, 0.074, 4)
  cyl(p, 0xfff3d7, x, 4, z, 0.19, 0.29)
  cyl(p, steel, x, 4.2, z, 0.48, 0.1)
}

function bench(p, x, z) {
  box(p, 0x918374, x, 0.22, z, 1.57, 0.44, 0.47)
  box(p, concrete, x, 0.47, z, 2.33, 0.11, 0.58)
}

function front(p, plant) {
  patch(p, concrete, 734.65, 600.55, 18.4, 10.1)
  patch(p, shade, 738, 604.65, 13.6, 4.1, 0.042)
  patch(p, shade, 734, 607, 2.8, 4, 0.043)
  patch(p, concrete, 718.6, 599.55, 13.85, 8)
  patch(p, shade, 718.6, 604.99, 13.8, 3.05)
  for (const x of [715, 719, 723, 731.6, 736.4, 741.2]) patch(p, joint, x, 599.65, 0.046, 7.8, 0.054)
  for (const z of [598.25, 601.5]) patch(p, joint, 727.6, z, 32, 0.046, 0.055)
  // A narrow path beneath the recurved upper wall continues to the
  // west side of the red return. Keep the cross-campus walk open.
  strip(p, shade, [711, 589], [711, 604], 3.45)
  strip(p, shade, [711, 603.45], [715.34, 623.01], 3.1, 0.04)
  strip(p, shade, [715.34, 622.45], [705, 627.75], 2.54, 0.042)
  patch(p, mulch, 717.98, 599.35, 6.3, 4.7, 0.057)
  for (const [x, z, h] of [
    [704.35, 598, 9],
    [714.5, 599.4, 8.8],
    [720, 599.5, 8],
    [723, 597.8, 7.8],
    [740.7, 597.23, 8.2],
  ])
    plant(0, x, z, h)
  for (let i = 0; i < 5; i++) plant(2, 715.3 + i * 1.35, 600.85, 1.18)
  for (let i = 0; i < 3; i++) plant(1, 749 + i * 8.7, 600.45, 6.8 - i * 0.36)
  patch(p, mulch, 757.4, 600.75, 26.1, 5.45)
  patch(p, shade, 757.55, 604.1, 27.6, 1.4)
  for (let i = 0; i < 16; i++) plant(2, 745.1 + 1.6 * i, 598.33, 1.18)
  for (const x of [742.25, 724]) bench(p, x, 602)
  lamp(p, 743, 597.7)
}

function southPlaza(p, plant) {
  // Continuous beneath the track, then fan out to the shared west walk.
  mass(p, [...curve, ...inset.slice().reverse()], 0.01, 0.036, shade)
  strip(p, concrete, [711, 655], [725, 650.4], 4.7)
  strip(p, concrete, [724.1, 649.1], [725.4, 654.1], 4.28, 0.039)
  mass(
    p,
    [
      [743, 694],
      [747.85, 686.7],
      [746, 684],
      [748, 681.3],
      [755.4, 679.35],
      [755.5, 694],
      [777, 694],
      [777, 697],
      [753, 697],
      [750.3, 698.5],
      [744, 695],
    ],
    0.01,
    0.04,
    concrete,
  )
  patch(p, shade, 765, 695.48, 20, 3.06, 0.048)
  patch(p, shade, 765, 692.32, 2.8, 3.6, 0.042)
  patch(p, concrete, 775.94, 684.7, 1.91, 19.5, 0.041)
  for (const x of [756, 759, 762, 765, 768, 771, 774]) patch(p, joint, x, 695.49, 0.047, 3.03, 0.054)
  strip(p, joint, [745.5, 695.9], [754.9, 682], 0.065, 0.057)
  strip(p, joint, [749, 697.9], [755, 688], 0.065, 0.057)
  strip(p, shade, [750.4, 698.2], [755, 692.1], 1.9, 0.048)
  // The street planting follows the arc but leaves both radial paths open.
  const garden = [
    [714, 657],
    [722.6, 654.4],
    [728, 666.2],
    [736, 677.4],
    [744.6, 685.6],
    [741.6, 691.5],
    [735.6, 688.2],
    [724.2, 675.3],
  ]
  mass(p, garden, 0, 0.035, turf)
  for (let i = 0; i < curve.length - 1; i++) {
    const [x, z] = curve[i],
      [u, v] = curve[i + 1]
    for (let j = 0; j < 4; j++) {
      const t = j / 4 + 0.12
      plant(2, x + (u - x) * t - 1.89, z + (v - z) * t + 1.28, 0.84 + 0.21 * Math.sin(i + 2 * j))
    }
  }
  for (const [x, z, h] of [
    [719.3, 658.4, 3.45],
    [725.7, 669.9, 3.8],
    [732.9, 680.3, 3.25],
  ])
    plant(1, x, z, h)
  for (const [x, z] of [
    [720.45, 644.4],
    [728.7, 678.25],
  ])
    plant(0, x, z, 7.5)
  for (const [x, z] of [
    [718, 648],
    [733, 684],
    [753.3, 689.7],
  ])
    lamp(p, x, z)
  patch(p, mulch, 753.75, 689.7, 1.98, 5.2, 0.058)
  for (let i = 0; i < 5; i++) plant(2, 753.8, 687.42 + i * 1.12, 1.2)
  bench(p, 750.8, 680.88)
}

export function grounds(p, plant) {
  front(p, plant)
  southPlaza(p, plant)
  strip(p, concrete, [827.1, 646], [827.1, 675.1], 2.22)
  for (const z of [604.1, 610.3, 616.5]) plant(0, 813.6, z, 8.6)
  plant(1, 810.75, 631.1, 6.52)
  plant(1, 823.6, 619.7, 6.65)
  patch(p, concrete, 797.85, 634.61, 19.65, 2.43)
  patch(p, shade, 786.15, 634.92, 3.4, 3.04)
  // Fill the two reveals between the drivable grid and the service walls.
  patch(p, shade, (786.52 + loading) / 2, 640.43, 786.52 - loading, 9.14, 0.047)
  patch(p, shade, 806, 644.94, 40, 0.52, 0.052)
}
