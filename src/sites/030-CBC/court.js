import { box, cyl, group, label, navy, mesh, labelPanel } from '../../art.js'
import { mass } from '../../core-art.js'
import { balcony, stairs } from './plan.js'
import edges from './edges.json' with { type: 'json' }

const ivory = 0xede1cd,
  limestone = 0xd6c6ae,
  joint = 0xb9a993,
  iron = 0x62686a
const stucco = 0xb33726

function strip(root, [x, z], [u, v], width, top = 0.054, color = ivory) {
  const l = Math.hypot(u - x, v - z)
  const tile = box(root, color, (x + u) / 2, top - 0.05, (z + v) / 2, l, 0.1, width)
  tile.rotation.y = Math.atan2(z - v, u - x)
}

function paving(root) {
  // Use the agreed cross sections right up to the ownership cuts.
  for (const {
    id,
    point: [x, , z],
    width,
  } of edges) {
    const end = id === 'zeb-cbc' ? [917.5, 351] : [x, 419]
    strip(root, [x, z], end, width, id === 'zeb-cbc' ? 0.052 : 0.053)
  }
  strip(root, [917.5, 350.8], [918.5, 421], 3.2, 0.05)
  strip(root, [818, 345.08], [815.4, 375], 1.72, 0.042)
  strip(root, [815.3, 374], [810.1, 433], 2.35, 0.043)
  strip(root, [819.7, 432], [819.7, 435], 4, 0.048)
  strip(root, [810.1, 433], [830.9, 433], 2.7, 0.052)
  // Follow the north curb of the service drive, below the shared curb paint.
  // A separate doorway meets the existing walk from the MANGO side.
  strip(root, [830.6, 431.4], [870.25, 430.57], 1.13, 0.033, limestone)
  strip(root, [883.76, 430.06], [883.76, 431.42], 2.48, 0.038, limestone)
  strip(root, [885.5, 402], [890.2, 404.6], 3.12, 0.054)
  strip(root, [901, 428.2], [910, 428.2], 5.08, 0.057)
  strip(root, [904, 427.4], [894.8, 421.4], 3.6, 0.061)
  mass(
    root,
    [
      [810.9, 375],
      [827, 380.7],
      [837, 384],
      [838, 368],
      [827, 365.8],
      [811.8, 365.8],
    ],
    -0.02,
    0.048,
    limestone,
  )
  strip(root, [830, 370.1], [887.35, 369.14], 4.65, 0.055, limestone)
  strip(root, [885, 367.9], [885.4, 401.4], 4.4, 0.053, limestone)
  strip(root, [831.6, 380], [837, 413], 5.6, 0.047, limestone)
  strip(root, [835.6, 410.2], [887.3, 413.8], 6.1, 0.049, limestone)
  mass(
    root,
    [
      [886.4, 415.7],
      [904.5, 427.6],
      [903.9, 432.1],
      [916.8, 432.1],
      [920.9, 419.1],
      [900.1, 403.9],
      [886.6, 400],
    ],
    -0.025,
    0.046,
    ivory,
  )
  // Preserve a level, paved connection from either end of the arcade
  // to the crossing between the stair and the head of the basin.
  strip(root, [830, 374], [882.8, 395.8], 4.95, 0.06)
  strip(root, [838, 412.7], [885.3, 369], 3.8, 0.064)
  strip(root, [852.6, 395.6], [916.4, 422.6], 5.1, 0.058)
  strip(root, [862.8, 394.5], [887.8, 404.1], 6, 0.063)
  strip(root, [839, 391], [851.8, 399.2], 17, 0.051)
  strip(root, [861.2, 400], [860.5, 409], 2.6, 0.059)
  strip(root, [855.6, 367.9], [855.7, 373.6], 6.5, 0.061)
  // Shade directly below the cantilever and the recessed arcade walls.
  strip(root, [902, 426.2], [886.8, 416.1], 1.12, 0.069, 0xb8aa99)
  strip(root, [830, 368.2], [886.6, 367.28], 0.62, 0.067, 0xb4a998)
  strip(root, [886.7, 367.5], [887.24, 401], 0.61, 0.067, 0xb4a998)
  for (let i = 0; i < 14; i++) {
    const x = 834.5 + i * 3.65
    strip(root, [x, 408 + (x - 835) * 0.066], [x, 412.75 + (x - 835) * 0.066], 0.028, 0.062, joint)
  }
}

// The walk crosses BETWEEN the two basins. Let the box index see the
// short dimension as width so it treats the water as solid, not a tread.
function basin(root, x, z, length, width) {
  const g = group(root, x, 0, z)
  g.rotation.y = 1.202
  box(g, limestone, 0, 0.15, length / 2, width, 0.3, length)
  box(g, 0x355852, 0, 0.32, length / 2, width - 0.34, 0.06, length - 0.33)
  box(g, 0x416e71, 0, 0.353, length / 2, width - 0.53, 0.04, length - 0.55)
  for (const s of [-1, 1]) {
    box(g, ivory, s * (width / 2 - 0.095), 0.34, length / 2, 0.19, 0.17, length)
    box(g, ivory, 0, 0.34, s < 0 ? 0.09 : length - 0.09, width, 0.17, 0.18)
  }
  for (let k = 1; k < length - 1; k += 1.8) {
    box(g, 0x65908a, 0.6 * Math.sin(2 * k), 0.376, k, 0.92, 0.005, 0.045).rotation.y = 0.36
  }
}

function staircase(root, s) {
  const f = group(root, s.x, 0, s.z)
  f.rotation.y = s.yaw
  const { half, run, count, landing } = s,
    tread = run / count
  for (let i = 0; i < count; i++) {
    const h = balcony * (1 - i / count)
    box(f, i % 2 ? limestone : 0xdfd1bb, 0, h / 2, (i + 0.5) * tread, half * 2, h, tread + 0.005)
  }
  box(f, limestone, 0, balcony / 2, -landing / 2, half * 2, balcony, landing)
  box(f, ivory, 0, balcony + 0.5, -landing, half * 2, 1.07, 0.15)
  // Closed red cheek and recessed footlights on the basin side.
  const cheek = group(f, half, 0, 0)
  cheek.rotation.z = -Math.PI / 2
  mass(
    cheek,
    [
      [0, 0],
      [0, run],
      [-0.91, run],
      [-balcony - 0.91, 0],
    ],
    -0.09,
    0.09,
    stucco,
  )
  for (let i = 1; i < 12; i += 2) {
    const h = balcony * (1 - i / 12) + 0.86,
      z = (run * (i + 0.5)) / 12
    box(f, 0xf8de9d, half - 0.1, h - 0.58, z, 0.034, 0.14, 0.46)
  }
  box(f, stucco, half, (balcony + 1) / 2, -landing / 2, 0.2, balcony + 1, landing)
  for (const x of s.centerRail ? [-half + 0.08, 0, half - 0.16] : [-half + 0.08, half - 0.16]) {
    for (const t of [0, 0.33, 0.66, 1]) box(f, iron, x, (1 - t) * balcony + 0.49, run * t, 0.055, 1.03, 0.055)
    box(f, iron, x, balcony / 2 + 0.99, run / 2, 0.067, 0.072, Math.hypot(run, balcony) + 0.16).rotation.x =
      Math.atan2(balcony, run)
  }
  box(f, iron, -half + 0.08, balcony + 0.99, -landing / 2, 0.065, 0.07, landing)
  if (!s.centerRail) return
  // Stepped seating beside the double stair, tapering at the west gallery.
  for (let i = 0; i < 11; i++) {
    const w = 7.75 + i * 0.31,
      h = 4.4 - i * 0.39
    box(f, limestone, -half - w / 2, h / 2, (i + 0.5) * 0.825, w, h, 0.83)
    box(f, ivory, -half - w / 2, h, (i + 1) * 0.825 - 0.04, w, 0.075, 0.13)
  }
  box(f, 0xe7b962, -5.86, 3.77, -0.15, 7.85, 7.54, 0.38)
  box(f, ivory, -5.86, 4.98, 0.09, 7.85, 0.09, 0.2)
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 40; i++)
      mesh(
        f,
        labelPanel,
        [navy, 0xffbe0a, 0x193667, ivory, navy][(i * 7 + j + Math.floor(i / 3)) % 5],
        -9.72 + i * 0.198,
        4.58 + 0.2 * j,
        0.07,
        0.194,
        0.195,
      )
  label(f, 'FIU | Business', -5.86, 6.45, 0.12, 7.44, 1.78, 0, null, '#0b396c')
  label(f, 'FLORIDA INTERNATIONAL UNIVERSITY', -5.86, 5.57, 0.12, 7.38, 0.53, 0, null, '#102c57', 'Georgia')
}

function gardens(root, plant) {
  // Royal palms in three ranks. Shorten the rows at the diagonal walk.
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 7; i++) {
      const x = 836 + i * 6.2,
        z = 375.4 + j * 3.65 - i * 0.1
      if (z > 374 + (x - 830) * 0.413 - 2.6 || z > 411 - (x - 840) * 0.92 - 2.8) continue
      plant(0, x, z, 10.6 + ((i + 2 * j) % 4) * 0.58)
    }
  for (let i = 0; i < 8; i++) plant(0, 907.5 + (i % 2) * 4.7, 351.3 + 7 * i, 11.2 + (i % 3))
  for (const [x, z, h] of [
    [843, 348.2, 6.3],
    [863, 349, 5.7],
    [895, 347.6, 6],
    [845, 405, 5.6],
    [848, 403, 5.8],
    [869, 408, 6.2],
    [878, 411, 5.4],
    [904, 404, 6.4],
  ])
    plant(1, x, z, h)
  for (const [x, z] of [
    [852.6, 402.4],
    [867.4, 407.8],
    [879, 409],
    [904, 408],
    [823, 364],
  ]) {
    for (let i = -2; i <= 2; i++) plant(i % 3 === 0 ? 3 : 2, x + i * 0.8, z + 0.32 * i, 0.84)
  }
  // Low ledges face the lawn outside the Student Hall doors.
  for (const [x, z] of [
    [845, 406.5],
    [867.6, 409.4],
    [877.1, 410.7],
  ]) {
    box(root, ivory, x, 0.49, z, 2.5, 0.14, 0.56).rotation.y = -0.065
    for (const side of [-1, 1]) box(root, joint, x + 0.87 * side, 0.24, z, 0.23, 0.48, 0.44)
  }
  for (const [x, z] of [
    [840, 378.8],
    [851.2, 383],
    [866.6, 389.5],
    [873.5, 407.7],
    [891.7, 413.7],
  ]) {
    cyl(root, iron, x, 2.18, z, 0.064, 4.36)
    box(root, ivory, x, 4.38, z, 0.32, 0.21, 0.32)
    cyl(root, iron, x, 4.59, z, 0.52, 0.14)
  }
}

export function court(root, plant) {
  paving(root)
  basin(root, 861.8, 395.1, 27.55, 3.53)
  basin(root, 891.85, 406.75, 8.85, 3.5)
  for (const s of stairs) staircase(root, s)
  gardens(root, plant)
}
