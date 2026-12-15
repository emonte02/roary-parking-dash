import { box, cyl, group } from '../../art.js'
import { mass } from '../../core-art.js'

const concrete = 0xe3dfd4,
  joint = 0xbab7ac

// The survey and the newer curb differ here. Run square to the doors
// first, then splay south to the ends of the two existing curb ramps.
export const approaches = [
  { door: 914.78, curb: 918.8, z: 616.9, width: 1.6 },
  { door: 926.45, curb: 930, z: 616.5, width: 2.7 },
]

function paving(p) {
  function slab(x, z, u, v, y) {
    box(p, concrete, (x + u) / 2, y - 0.031, (z + v) / 2, u - x, 0.062, v - z)
  }
  slab(907.48, 611.33, 927.8, 612.87, 0.037)
  slab(907.48, 593, 909.63, 611.34, 0.033)
  slab(907.48, 592.31, 927.98, 596.99, 0.026)
  slab(927.28, 593.41, 928.94, 601.21, 0.029)
  slab(928.93, 598.34, 935.63, 601.2, 0.031)
  slab(934.7, 599.4, 938, 608.52, 0.03)
  for (let j = 0; j < 10; j++) {
    box(p, joint, 908.56, 0.036, 594.22 + j * 1.72, 2.13, 0.009, 0.017)
    box(p, joint, 908.6 + j * 1.9, 0.039, 612.1, 0.022, 0.009, 1.53)
  }
  for (const { door, curb, z, width } of approaches) {
    const r = width / 2
    slab(door - r, 607.83, door + r, 612.87, 0.042)
    // Miter both turns so the diagonal has the same perpendicular width.
    const offset = r * Math.tan(Math.atan2(curb - door, 3.7) / 2)
    mass(
      p,
      [
        [door - r, 612.1 + offset],
        [curb - r, 615.8 + offset],
        [curb + r, 615.8 - offset],
        [door + r, 612.1 - offset],
      ],
      -0.03,
      0.04,
      concrete,
    )
    slab(curb - r, 615.8 - offset, curb + r, z, 0.038)
    for (const v of [609.56, 611.28]) box(p, joint, door, 0.043, v, width, 0.008, 0.02)
    box(p, 0xf7b93d, curb, 0.05, z - 0.33, width - 0.16, 0.025, 0.53)
    for (let x = curb - r + 0.16; x < curb + r - 0.13; x += 0.19)
      box(p, 0xd59421, x, 0.065, z - 0.33, 0.03, 0.01, 0.48)
  }
}

function flags(p) {
  for (const [i, x] of [920.57, 923.54, 926.38].entries()) {
    const g = group(p, x, 0, 615.32)
    const top = i === 0 ? 8.12 : 7.25
    cyl(g, 0xc2c6c5, 0, top / 2, 0, 0.067, top)
    cyl(g, 0x969fa0, 0, 0.1, 0, 0.21, 0.2)
    cyl(g, 0xe6b246, 0, top + 0.045, 0, 0.093, 0.11)
    const cloth = group(g, 0, top - 0.14, 0)
    cloth.rotation.y = 0.44
    // Keep the hoist vertical and attached to the pole as the fly droops.
    cloth.updateMatrix()
    cloth.matrix.elements[1] = -0.27
    cloth.matrixAutoUpdate = false
    box(cloth, [0xf7f5e9, 0xfff8ea, 0x57305c][i], 0.94, -0.56, 0, 1.88, 1.12, 0.035)
    if (i === 0) {
      for (let j = 0; j < 7; j++)
        box(cloth, 0xb22c3f, 0.94, (-(0.5 + j * 2) * 1.12) / 13, 0, 1.88, 0.087, 0.042)
      box(cloth, 0x2b406d, 0.41, -0.3, 0, 0.83, 0.61, 0.055)
      box(cloth, 0x282937, 0.74, -1.73, 0, 1.48, 0.87, 0.035)
    }
    if (i === 1) {
      for (const sign of [-1, 1])
        box(cloth, 0xba4147, 0.94, -0.56, 0, 2.03, 0.117, 0.055).rotation.z = sign * 0.51
      box(cloth, 0xe7af3e, 0.94, -0.56, 0, 0.35, 0.35, 0.07).rotation.z = 0.785
    }
  }
}

function beds(p, plant) {
  for (const [a, b] of [
    [909.75, 913.9],
    [915.72, 925.03],
    [927.9, 934.48],
  ]) {
    const front = a > 927 ? 608.92 : 608.29
    box(p, 0x815638, (a + b) / 2, 0.012, (front + 611.3) / 2, b - a, 0.064, 611.3 - front)
    for (let x = a + 0.42; x < b - 0.16; x += 0.81) {
      plant(2, x, front + 0.55, 0.94 + 0.12 * Math.sin(7 * x))
      plant(3, x, 610.52, 0.69 + 0.13 * Math.sin(x))
    }
  }
  for (let x = 910; x < 915.9; x += 0.64) plant(2, x, 615.71, 0.55 + 0.07 * Math.sin(x))
  for (let x = 931.94; x < 934.25; x += 0.57) plant(3, x, 614.63, 0.64)
}

export function approach(root, plant) {
  paving(root)
  flags(root)
  beds(root, plant)
}
