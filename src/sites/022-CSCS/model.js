import * as T from 'three'
import { box, cyl, group, mesh } from '../../art.js'
import { site } from '../../csc-site.js'
import {
  stucco,
  ivory,
  shadow,
  sill,
  coping,
  frame,
  joint,
  mass,
  wall,
  run,
  band,
  inset,
  crown,
} from '../../csc-fabric.js'

function shopFace(b, w) {
  band(b, w, 0.56, 1.1, 0xd9c7b8)
  for (let j = 1; j < 7; j++) band(b, w, 1.12 * j, 0.039, 0x768888)
  band(b, w, 6.35, 0.59, sill, 0.19)
  crown(b, w, 8.95, Math.round(w / 3.19))
}
function louver(p, x, w) {
  box(p, shadow, x, 2.18, 0.09, w, 1.5, 0.23)
  for (let i = 0; i < 8; i++) box(p, 0xb5af96, x, 1.54 + i * 0.18, 0.24, w, 0.065, 0.14)
}
export function shops(p) {
  const outline = site.shops.slice(0, 10).concat(site.shops.slice(13))
  mass(p, outline, 0xf3dfbf, 0, 8.81)
  mass(p, outline, 0xe2ded3, 8.81, 8.93)
  // West end faces SW 116th. Reverse winding so the finish sits outside.
  const { bay: end, w } = wall(p, site.shops[1], site.shops[0])
  shopFace(end, w)
  for (const x of [-16.8, -11.9, -6.8]) inset(end, x, 2.35, 1.35, 1.93)
  for (const x of [6.18, 7.51, 12.65, 14.02]) louver(end, x, 0.64)
  for (const x of [10.13, 17.22]) {
    box(end, 0x666d63, x, 1.48, 0.109, 1.97, 2.87, 0.24)
    box(end, 0x9a9587, x, 2.99, 0.34, 2.42, 0.18, 0.93)
  }
  const south = wall(p, site.shops[0], site.shops.at(-1))
  shopFace(south.bay, south.w)
  for (const x of [-15.32, 15.27]) {
    const b = group(south.bay, x, 0, 0)
    box(b, coping, 0, 1.31, 0.14, 1.34, 2.65, 0.28)
    box(b, 0xa99873, 0.48, 1.09, 0.29, 0.07, 0.24, 0.06)
    const hood = new T.Shape()
    hood.moveTo(-1.39, 0)
    hood.lineTo(0, 1.16)
    hood.lineTo(1.39, 0)
    hood.closePath()
    mesh(b, new T.ExtrudeGeometry(hood, { depth: 1.22, bevelEnabled: false }), coping, 0, 2.69, 0)
  }
  louver(south.bay, -20.5, 1.95)
  louver(south.bay, -16.9, 0.61)
  inset(south.bay, 19.4, 1.83, 1.45, 1.65)
  run(
    p,
    [
      [-3.2, -9.35],
      [-3.2, -20.13],
      [75.6, -20.13],
      [75.6, -49.05],
    ],
    shopFace,
  )
  run(p, site.shops.slice(1, 9).reverse(), (b, w) => {
    if (w > 4) shopFace(b, w)
  })
  // Long green ribbed metal loading canopy on the north elevation.
  for (const [x, z, w] of [
    [-18.1, -53.9, 31.4],
    [11.35, -53.9, 28.1],
    [33.6, -52.15, 19.1],
    [59.4, -49.05, 32.4],
  ]) {
    box(p, coping, x, 6.61, z - 1.84, w, 4.54, 3.76)
    box(p, frame, x, 4.42, z - 1.9, w, 0.16, 3.89)
    for (let j = 0; j < w; j += 0.52) box(p, 0x77918a, x + j - w / 2, 6.7, z - 3.751, 0.043, 4.15, 0.105)
    const n = Math.round(w / 7)
    for (let j = 0; j < n; j++) {
      const u = x + w * ((j + 0.5) / n - 0.5)
      box(p, frame, u, 2.08, z - 0.1, 4.76, 4.18, 0.23)
      box(p, 0x9faea5, u, 2, z - 0.24, 4.42, 3.98, 0.17)
      for (let k = 0; k < 10; k++) box(p, 0x6c7973, u, 0.39 * k + 0.35, z - 0.35, 4.46, 0.041, 0.04)
    }
  }
  for (const [x, z, w, d] of [
    [-15.4, -31, 0.25, 42],
    [31, -35, 89, 0.24],
    [42.9, -36, 0.24, 31],
    [-26.6, -19.6, 19, 0.22],
  ])
    box(p, 0xc0b8a5, x, 9.1, z, w, 0.37, d)
  for (const [x, z] of [
    [-25, -29],
    [-44, -39],
    [23, -32],
    [55, -37],
    [72, -27],
  ]) {
    box(p, 0xb6b6a9, x, 9.42, z, 1.66, 0.94, 2.38)
    cyl(p, shadow, x, 9.91, z, 0.53, 0.09)
  }
  // Small roof vents form two staggered rows on the western shops.
  for (const [x, z] of [
    [-42, -42],
    [-29, -42],
    [-22, -42],
    [-6, -42],
    [-42, -27],
    [-29, -27],
    [-14, -27],
    [-6, -27],
    [4, -40],
    [18, -41],
    [46, -41],
    [70, -41],
  ]) {
    cyl(p, joint, x, 9.24, z, 0.31, 0.72)
    cyl(p, frame, x, 9.63, z, 0.48, 0.13)
  }
  // Breezeways around both sides of the planted court and the east return.
  for (const x of [32.7, 45.05]) {
    box(p, ivory, x, 3.69, -10.2, 3.73, 0.5, 20.46)
    for (const dx of [-1.57, 1.57])
      for (let j = 0; j < 7; j++) box(p, ivory, x + dx, 1.75, -0.3 - j * 3.23, 0.41, 3.5, 0.41)
  }
  box(p, ivory, 38.8, 3.67, -2.83, 12.46, 0.55, 3.4)
  box(p, ivory, 14.25, 3.62, -18.47, 34.8, 0.46, 3.45)
  for (let i = 0; i < 11; i++) box(p, ivory, -2.7 + i * 3.35, 1.74, -16.99, 0.38, 3.46, 0.38)
  // Colonnaded approach and recessed garden fence at the east end.
  for (let j = 0; j <= 5; j++) box(p, stucco, 58.12 + j * 3.51, 1.41, -15.66, 0.48, 2.82, 0.5)
  for (let j = 0; j <= 85; j++) box(p, frame, 58.12 + j * 0.205, 1.37, -15.66, 0.038, 2.69, 0.041)
  for (const y of [0.22, 2.55]) box(p, frame, 66.86, y, -15.66, 17.47, 0.079, 0.09)
  box(p, ivory, 66.86, 2.91, -15.66, 17.95, 0.22, 0.54)
  for (const z of [-6.87, -10.6, -15.6])
    for (let j = 0; j < 5; j++) box(p, joint, 58.46 + j * 2.24, 0.037, z, 0.035, 0.023, 1.08)
  box(p, ivory, 52.01, 2.16, -12.93, 11.17, 4.32, 14.51)
  for (let j = 0; j < 4; j++) box(p, joint, 57.63, 1 + j, -12.93, 0.07, 0.032, 14.51)
  for (const x of [-54.61, -53.57, -52.53]) cyl(p, 0xe0a73b, x, 0.61, -17.21, 0.087, 1.22)
  box(p, 0xc9af57, -53.6, 0.76, -21.21, 1.45, 1.46, 2.33)
  for (let k = 0; k < 4; k++) box(p, frame, -54.36, 1.02 - k * 0.123, -21.4, 0.053, 0.04, 1.1)
}
