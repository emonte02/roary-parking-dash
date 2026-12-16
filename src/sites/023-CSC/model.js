import * as T from 'three'
import { box, cyl, group, label, mesh } from '../../art.js'
import { glazing } from '../../materials.js'
import { site } from '../../csc-site.js'
import { floor } from './plan.js'
import {
  stucco,
  ivory,
  frame,
  joint,
  arch,
  mass,
  wall,
  run,
  band,
  inset,
  medallion,
  archway,
} from '../../csc-fabric.js'

// Match the shaded gray-green ledges and tower glass in the Navigate view.
// Keep the shared office shader's shade variation on the smaller panes.
const base = 0xdacaba,
  sill = 0xc5d1cb,
  coping = 0x657d79
const officeGlass = glazing.clone()
officeGlass.onBeforeCompile = glazing.onBeforeCompile
officeGlass.color.setHex(0xa7cabb)
officeGlass.reflectivity = 0.09
const lights = new T.MeshPhongMaterial({
  color: 0x90b8a0,
  envMap: glazing.envMap,
  reflectivity: 0.086,
  combine: T.MixOperation,
})

function entrance(p) {
  const b = group(p, 33.26, 0, 20.24)
  b.rotation.y = -0.068
  box(b, stucco, 0, 10.84, -1.47, 7.1, 13.6, 2.82)
  for (const side of [-1, 1]) {
    const x = side * 3.08
    box(b, 0xfbead0, x, 9.05, -0.91, 1.01, 18.1, 2.27)
    for (let j = 1; j < 13; j++) {
      const y = 1.38 * j
      box(b, joint, x, y, 0.235, 1.02, 0.025, 0.025)
      box(b, joint, side * 3.59, y, -0.91, 0.025, 0.025, 2.27)
    }
  }
  box(b, coping, 0, 18.08, -0.94, 7.29, 0.27, 2.48)
  box(b, stucco, 0, 17.43, -0.89, 5.26, 1.18, 1.94)
  band(b, 7.16, 16.84, 0.32, sill, 0.46)
  band(b, 7.16, 16.64, 0.065, joint, 0.46)
  for (let j = 0; j < 6; j++) {
    const x = (j - 2.5) * 0.825
    for (const h of [3.68, 8.06, 12.31, 17.51]) medallion(b, x, h, 0.45)
  }

  // Use one continuous pane behind each grid. Stop the raised arch below
  // the six top squares and carry the inner shadow across the upper lights.
  for (const y of [4.45, 8.67, 12.92]) {
    const h = y > 12 ? 3.49 : 3.15
    box(b, frame, 0, y + h / 2, 0.006, 5.16, h + 0.13, 0.115)
    box(b, lights, 0, y + h / 2, 0.071, 5, h, 0.04)
    for (let j = -2; j <= 2; j++) box(b, frame, j * 0.835, y + h / 2, 0.111, 0.064, h, 0.072)
    for (const dy of [1.04, 2.08]) box(b, frame, 0, y + dy, 0.109, 5.03, 0.075, 0.071)
    box(b, 0xe0c59e, 0, y - 0.062, 0.07, 5.19, 0.125, 0.23)
  }
  mesh(b, arch, stucco, 0, 15.06, 0.154, 5.18, 1.26, 0.19)
  mesh(b, arch, 0x917b60, 0, 14.91, 0.15, 5.18, 1.26, 0.045)

  // Twin pairs of closed doors and transoms, recessed behind deep jambs.
  const doors = group(b, 0, 0, -1.44)
  box(doors, 0x725e4b, 0, 1.59, -0.33, 5.15, 3.18, 0.36)
  for (const side of [-1, 1]) {
    const x = side * 1.11
    box(b, 0xd7bda3, side * 2.41, 1.55, -0.83, 0.37, 3.1, 1.67)
    box(doors, frame, x, 1.54, -0.12, 2.2, 3.08, 0.18)
    for (const leaf of [-1, 1]) {
      const center = x + leaf * 0.515
      box(doors, lights, center, 1.27, 0.012, 0.95, 2.16, 0.08)
      box(doors, lights, center, 2.73, 0.012, 0.95, 0.51, 0.08)
      box(doors, frame, center, 0.87, 0.085, 0.96, 0.065, 0.045)
      box(doors, 0xc9c2ab, x + leaf * 0.14, 1.25, 0.118, 0.04, 0.59, 0.1)
    }
  }
  box(b, stucco, 0, 3.59, -0.96, 5.25, 1.08, 2.09)
  box(b, 0xbba990, 0, 3.12, -0.82, 5.15, 0.135, 2.1)
  box(b, 0xb4a18b, 0, 3.18, -0.47, 5.15, 0.09, 1.12)
  box(doors, sill, 0, 0.077, 0.14, 4.48, 0.045, 0.38)

  // Keep the tiled landing centered on the two approach arches.
  const apron = group(p, 32.44, 0, 19.72)
  apron.rotation.y = b.rotation.y
  box(apron, 0xd8caba, 0, 0.018, 3.33, 7.15, 0.088, 9.86)
  for (let j = 0; j < 13; j++) box(apron, 0xb8a58e, 0, 0.066, -1 + j * 0.736, 7.17, 0.006, 0.018)
  for (let j = -4; j <= 4; j++) box(apron, 0xb8a58e, j * 0.747, 0.066, 3.31, 0.016, 0.008, 9.84)
}

// Make the reveals part of the wall. The broad courses pass behind the gray
// ledges, with an individual shorter sill only on the middle row.
function offices(b, w, count, n = 2, blank = 0) {
  const plaster = 0xfff7df
  band(b, w, 17.53, 0.28, coping, 0.47)
  band(b, w, 16.64, 0.045, joint, 0.14)
  for (let i = 0; i < count; i++) medallion(b, ((i + 0.5) / count - 0.5) * w, 17, 0.39)
  for (const y of [4.4, 12.52]) {
    band(b, w, y, 0.38, sill, 0.41)
    band(b, w, y - 0.2, 0.05, 0x8a9188, 0.4)
  }
  if (!n) return
  const pitch = (w - blank) / n
  const pane = 1.15
  for (const [lo, hi] of [
    [4.07, 4.73],
    [6.43, 8.72],
    [10.42, 12.71],
    [14.41, 16.58],
  ]) {
    box(b, plaster, 0, (lo + hi) / 2, 0.084, w + 0.035, hi - lo, 0.21)
  }
  let start = -w / 2
  for (let j = 0; j <= n; j++) {
    const x = (j + 0.5) * pitch - w / 2
    const end = j === n ? w / 2 : x - pane / 2
    // Continuous jambs and dark backs sit behind the cross-courses.
    // Only the glass needs a separate instance at each floor.
    box(b, plaster, (start + end) / 2, 9.57, 0.073, end - start + 0.025, 9.68, 0.21)
    if (j === n) break
    box(b, frame, x, 9.57, 0.015, pane, 9.68, 0.056)
    for (const y of [5.58, 9.57, 13.56]) box(b, officeGlass, x, y, 0.046, pane - 0.15, 1.56, 0.038)
    box(b, sill, x, 8.56, 0.145, 1.58, 0.36, 0.34)
    box(b, 0xd3bea6, x + pitch / 2, 10.58, 0.191, 0.024, 11.98, 0.017)
    start = x + pane / 2
  }
}

// The walking camera indexes boxes but can't see the arched extrusions.
// Give the back of each opening a continuous lintel just over the crown.
function arcade(p, points) {
  archway(p, points)
  run(p, points, (b, w) => {
    box(b, ivory, 0, 3.7, -0.04, w - 0.52, 0.52, 0.52)
  })
}

export function administration(p) {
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
  const sign = group(p, 43.28, 3.98, 25.94)
  sign.rotation.y = 0.023
  label(sign, 'CAMPUS SUPPORT COMPLEX', 0, -0.035, 0.01, 10.8, 0.75, 0, null, '#806f5b')
  label(sign, 'CAMPUS SUPPORT COMPLEX', 0, 0, 0.048, 10.8, 0.75, 0, null, '#515950')
  lower(group(side, -1.53), 19.74)
  for (const x of [-9.55, -5.58, -2.29, 1.08, 5.14]) pairs(side, x)
  arcade(p, [
    [60.75, 3.26],
    [60.75, -0.05],
  ])
  box(side, stucco, 9.8, 4.41, 0, 3.44, 0.78, 0.58)
  box(p, ivory, 58.16, 3.89, 1.59, 5.11, 0.44, 3.31)
  box(p, 0xe7dacc, 58, 0.033, 1.28, 6.45, 0.087, 4.15)
  inset(group(p, 58.07, 0, 3.15).rotateY(Math.PI), 0, 1.67, 1.36, 2.26)
  mass(p, [...east, [36, 0]], 0xdddaca, 4.08, 4.5)
  // Two closed exterior thresholds terminate the parallel covered walks.
  // The shops supply their roofs and posts right up to the north face.
  for (const x of [32.7, 45.05]) {
    const bay = group(p, x, 0, 0).rotateY(Math.PI)
    box(bay, ivory, 0, 1.56, 0.04, 2.72, 3.12, 0.21)
    box(bay, frame, 0, 1.44, 0.14, 2.34, 2.88, 0.11)
    for (const side of [-1, 1]) {
      box(bay, glazing, side * 0.56, 1.23, 0.2, 1.02, 2.1, 0.045)
      box(bay, sill, side * 0.14, 1.2, 0.25, 0.045, 0.59, 0.1)
    }
    box(bay, glazing, 0, 2.59, 0.2, 2.15, 0.36, 0.045)
    box(bay, sill, 0, 0.055, 0.26, 2.52, 0.09, 0.58)
  }

  // Control points on the two shallow curves seen from Lot 26. The upper
  // west corner projects beyond the recessed ground floor and covered walk.
  const front = [
    [3.48, 20.93],
    [9.97, 19.73],
    [16.43, 18.91],
    [23.03, 18.46],
    [29.75, 18.37],
    [36.82, 18.63],
    [43.1, 19.13],
    [49.41, 19.94],
    [55.7, 21.04],
  ]
  const rear = [[55.7, 0], site.admin[0], site.admin.at(-1), [0, 2.75], [3.48, 2.75]]
  const upper = [...front, ...rear]
  // The county's principal roof is below the cap, above the three office floors.
  mass(p, upper, stucco, 4.06, 17.36)
  mass(p, upper, 0xe7e3d6, 17.35, 17.43)
  run(p, front, (b, w, i) => {
    if (i !== 4) offices(b, w, 3)
  })
  run(p, [rear.at(-1), front[0]], (b, w) => offices(b, w, 11, 5))
  run(p, [front.at(-1), ...rear], (b, w, i) => {
    if (i === 0) offices(b, w, 13, 4, 7.93)
    else if (i === 1) offices(b, w, 30, 17)
    else offices(b, w, Math.round(w / 1.7), 0)
  })
  run(p, site.admin.slice(8, 15).reverse(), (b, w) => {
    for (const y of [0.89, 1.8, 2.85, 3.72]) band(b, w, y, 0.032, joint)
    const windows = w > 5.5 ? [-w / 4, w / 4] : [0]
    for (const x of windows) {
      box(b, frame, x, 1.83, 0.025, 1.49, 2.03, 0.08)
      box(b, officeGlass, x, 1.83, 0.069, 1.35, 1.87, 0.036)
      box(b, sill, x, 0.76, 0.095, 1.68, 0.23, 0.24)
      box(b, 0x766b58, x, 2.8, 0.086, 1.48, 0.07, 0.155)
    }
  })
  // Continue the plinth and the horizontal stucco joints under the return
  // and along the court. Keep the covered walk outside the solid footprint.
  run(p, [[55.7, 3.15], [55.7, 0], site.admin[0], ...site.admin.slice(14).reverse()], (b, w) => {
    band(b, w, 0.18, 0.29, 0xb8aca0, 0.15)
    for (const y of [0.89, 1.8, 2.85, 3.72]) band(b, w, y, 0.029, 0xb3a295)
  })
  // The low windows opposite the fountain line up with the upper bays.
  const court = wall(p, rear[0], rear[1])
  for (let i = 0; i < 6; i++) inset(court.bay, court.w / 2 - ((i + 0.5) * court.w) / 17, 1.86, 1.04, 1.56)
  const [cornerX, cornerZ] = front[0]
  box(p, base, cornerX, 3.91, cornerZ - 4, 0.55, 0.37, 8)
  box(p, stucco, cornerX, 2.15, cornerZ, 0.73, 4.3, 0.76)
  for (const h of [0.9, 1.8, 2.7, 3.6]) box(p, joint, cornerX, h, cornerZ, 0.75, 0.037, 0.79)
  arcade(p, site.arcade.slice(0, -1).concat([[37.2, 25.78]]))
  box(p, ivory, 36.7, 2, 25.6, 1.41, 4.05, 0.76)
  label(p, 'CSC', 35.94, 3.05, 26.02, 0.89, 0.42, 0, '#244982')
  box(p, 0x40403e, 36.16, 1.39, 26.015, 0.46, 0.64, 0.08)
  entrance(p)
  // Paired fan caps and the lower, offset bank on the aerial.
  box(p, 0xc5beb2, 31.35, 17.96, 9.71, 2.65, 1.12, 5.42)
  for (const z of [8.43, 10.96]) cyl(p, 0x6e7573, 31.35, 18.55, z, 0.71, 0.15)
  box(p, 0xaba99e, 34.34, 17.78, 11.52, 2.21, 0.78, 2.84)
  for (const z of [10.91, 12.07]) box(p, frame, 34.34, 18.19, z, 1.92, 0.08, 0.77)
}
