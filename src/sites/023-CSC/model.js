import * as T from 'three'
import { box, cyl, group, label, mesh } from '../../art.js'
import { glazing } from '../../materials.js'
import { site } from '../../csc-site.js'
import {
  stucco,
  ivory,
  base,
  sill,
  coping,
  frame,
  joint,
  arch,
  mass,
  wall,
  run,
  band,
  inset,
  medallion,
  crown,
  archway,
} from '../../csc-fabric.js'

function entrance(p) {
  const b = group(p, 32.44, 0, 19.72)
  b.rotation.y = -0.068
  // Recessed doors, three stacked six-light window grids and a curved head.
  box(b, stucco, 0, 10.84, -1.47, 8.16, 13.6, 2.82)
  for (const side of [-1, 1]) {
    box(b, 0xf3e0c8, side * 3.54, 9.05, -0.67, 1.16, 18.1, 1.79)
    for (let j = 1; j < 13; j++) box(b, joint, side * 3.54, 1.38 * j, 0.235, 1.17, 0.025, 0.025)
  }
  box(b, coping, 0, 18.08, -0.66, 8.37, 0.27, 1.91)
  box(b, stucco, 0, 17.43, -0.61, 6.04, 1.18, 1.46)
  for (let j = 0; j < 6; j++) {
    const x = j * 0.94 - 2.35
    for (const h of [3.68, 8.06, 12.31, 17.51]) medallion(b, x, h, 0.47)
  }
  const glass = new T.MeshPhongMaterial({
    color: 0x43655f,
    envMap: glazing.envMap,
    reflectivity: 0.124,
    combine: T.MixOperation,
  })
  for (const y of [4.45, 8.67, 12.92]) {
    box(b, frame, 0, y + 1.55, 0.002, 5.92, 3.22, 0.13)
    for (let j = 0; j < 6; j++)
      for (let k = 0; k < 3; k++) {
        box(b, glass, (j - 2.5) * 0.965, y + 0.52 + k * 1.02, 0.081, 0.9, 0.942, 0.065)
      }
    box(b, 0xe0c59e, 0, y - 0.062, 0.07, 5.93, 0.125, 0.23)
  }
  mesh(b, arch, stucco, 0, 15.04, 0.122, 5.94, 1.28, 0.21)
  mesh(b, arch, 0xb59874, 0, 14.89, 0.119, 5.94, 1.27, 0.039)
  box(b, 0x725e4b, 0, 1.59, -1.25, 5.91, 3.18, 0.36)
  for (const side of [-1, 1]) {
    box(b, frame, side * 1.27, 1.54, -1.04, 2.51, 3.08, 0.18)
    for (const dx of [-0.58, 0.58]) {
      box(b, glass, side * 1.27 + dx, 1.25, -0.9, 1.09, 2.22, 0.08)
      box(b, glass, side * 1.27 + dx, 2.73, -0.9, 1.09, 0.51, 0.08)
    }
    box(b, 0xc9c2ab, side * 0.16, 1.25, -0.8, 0.041, 0.59, 0.1)
  }
  box(b, stucco, 0, 3.59, -0.96, 6.03, 1.08, 2.09)
  box(b, 0xbba990, 0, 3.12, -0.82, 5.9, 0.135, 2.1)
  box(b, 0xd8caba, 0, 0.018, 3.33, 7.15, 0.088, 9.86)
  // Joints, paired jambs and a deeper vestibule under the tower.
  for (let j = 0; j < 13; j++) box(b, 0xb8a58e, 0, 0.066, -1 + j * 0.736, 7.17, 0.006, 0.018)
  for (let j = -4; j <= 4; j++) box(b, 0xb8a58e, j * 0.747, 0.066, 3.31, 0.016, 0.008, 9.84)
  for (const side of [-1, 1]) {
    box(b, 0xd7bda3, side * 2.77, 1.55, -0.57, 0.42, 3.1, 1.15)
    for (const dx of [-0.58, 0.58]) box(b, frame, side * 1.27 + dx, 0.87, -0.826, 1.11, 0.065, 0.031)
  }
  box(b, 0xb4a18b, 0, 3.18, -0.47, 5.9, 0.09, 1.12)
}

export function administration(p) {
  const floor = [site.admin[0], [55.7, 0], [55.7, 3.15], [60.75, 3.15], ...site.admin.slice(2)]
  mass(p, floor, base, 0, 4.09)
  // The low wraparound wing projects beyond the three upper office floors.
  const east = site.admin.slice(1, 7).reverse()
  const side = wall(p, [60.75, 22.8], [60.75, 0]).bay
  const pairs = (b, x) => {
    for (const a of [-0.59, 0.59]) inset(b, x + a, 1.63, 0.84, 2.32, false)
    box(b, sill, x, 3.07, 0.067, 1.46, 0.48, 0.16)
    medallion(b, x, 2.58, 0.255)
  }
  function lower(b, w) {
    box(b, 0xffecd6, 0, 2.39, -0.12, w + 0.03, 4.78, 0.31)
    for (const h of [1.33, 2.86, 3.55, 4.45]) band(b, w, h, 0.034, 0x898e82)
    band(b, w, 4.82, 0.16, coping, 0.21)
    for (const x of [-w / 2, 0]) box(b, 0x9a998b, x, 2.33, 0.061, 0.025, 4.62, 0.034)
  }
  run(p, east, (b, w, i) => {
    if (i >= 4) return
    lower(b, w)
    pairs(b, i === 0 ? 1.35 : 0.16)
  })
  // The raised letters start to the right of the flowering pier.
  const sign = group(p, 43.28, 3.98, 26.01)
  sign.rotation.y = 0.023
  label(sign, 'CAMPUS SUPPORT COMPLEX', 0, -0.035, 0.01, 10.8, 0.75, 0, null, '#806f5b')
  label(sign, 'CAMPUS SUPPORT COMPLEX', 0, 0, 0.048, 10.8, 0.75, 0, null, '#515950')
  lower(group(side, -1.53), 19.74)
  for (const x of [-9.55, -5.58, -2.29, 1.08, 5.14]) pairs(side, x)
  archway(p, [
    [60.75, 3.26],
    [60.75, -0.05],
  ])
  box(side, stucco, 9.8, 4.41, 0, 3.44, 0.78, 0.58)
  box(p, ivory, 58.16, 3.89, 1.59, 5.11, 0.44, 3.31)
  box(p, 0xe7dacc, 58, 0.033, 1.28, 6.45, 0.087, 4.15)
  inset(group(p, 58.07, 0, 3.15).rotateY(Math.PI), 0, 1.67, 1.36, 2.26)
  mass(
    p,
    [
      [36, 25.72],
      [42, 25.86],
      [48, 25.47],
      [54, 24.5],
      [60.75, 22.8],
      [60.75, 0],
      [36, 0],
    ],
    0xdddaca,
    4.1,
    4.66,
  )

  // Control points on the two shallow curves seen from Lot 26. The upper
  // west corner projects beyond the recessed ground floor and covered walk.
  const front = [
    [3.48, 20.11],
    [9.53, 19.16],
    [15.91, 18.59],
    [22.57, 18.07],
    [28.45, 17.93],
    [36.42, 18.42],
    [42.88, 18.98],
    [49.18, 19.77],
    [55.7, 21.04],
  ]
  const upper = [...front, [55.7, 0], [3.48, 0]]
  mass(p, upper, stucco, 4.06, 17)
  mass(p, upper, 0xe7e3d6, 17, 17.07)
  function offices(b, w, count, n = 2, left = 0) {
    band(b, w, 4.4, 0.39, sill, 0.21)
    band(b, w, 12.52, 0.42, sill, 0.21)
    crown(b, w, 17.19, count)
    for (let j = 1; j <= n; j++) box(b, 0xd3bea6, -w / 2 + (j * w) / n, 10.63, 0.012, 0.026, 12.39, 0.026)
    for (let j = 0; j < n; j++) {
      const u = (j + 0.5) / n
      for (let k = 0; k < 3; k++)
        inset(b, (u - 0.5) * (w - left) - left / 2, 5.58 + k * 3.99, 1.2, 1.7, k === 1)
    }
  }
  run(p, front, (b, w, i) => {
    if (i !== 4) offices(b, w, 3)
  })
  offices(wall(p, [3.48, 0], front[0]).bay, 20.11, 12, 5)
  offices(wall(p, front.at(-1), [55.7, 0]).bay, 21.04, 13, 4, 7.93)
  offices(wall(p, [55.7, 0], [3.48, 0]).bay, 52.22, 28, 16)
  run(p, site.admin.slice(8, 15).reverse(), (b, w, i) => {
    for (const y of [0.89, 1.8, 2.85, 3.72]) band(b, w, y, 0.032, joint)
    for (let j = 0; j < (w > 5.5 ? 2 : 1); j++) inset(b, w > 5.5 ? ((j - 0.5) * w) / 2 : 0, 1.83, 1.35, 1.87)
  })
  box(p, base, 3.62, 3.91, 13.34, 0.55, 0.37, 13.5)
  box(p, coping, 3.61, 4.23, 13.34, 0.67, 0.13, 13.57)
  box(p, stucco, 3.49, 2.15, 20.11, 0.73, 4.3, 0.76)
  for (const h of [0.9, 1.8, 2.7, 3.6]) box(p, joint, 3.49, h, 20.11, 0.75, 0.037, 0.79)
  archway(p, site.arcade.slice(0, -1).concat([[37.2, 25.78]]))
  box(p, ivory, 36.7, 2, 25.6, 1.41, 4.05, 0.76)
  label(p, 'CSC', 35.94, 3.05, 26.02, 0.89, 0.42, 0, '#244982')
  box(p, 0x40403e, 36.16, 1.39, 26.015, 0.46, 0.64, 0.08)
  entrance(p)
  box(p, 0xc5beb2, 31.83, 17.72, 9.52, 2.65, 1.33, 4.64)
  for (const z of [8.34, 10.6]) cyl(p, 0x6e7573, 31.84, 18.42, z, 0.84, 0.15)
}
