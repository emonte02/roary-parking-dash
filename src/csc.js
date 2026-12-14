// The two plans share an east-up sheet orientation. Work in the registered
// north-up site frame, with +Z facing Lot 26 and the front of each bay.
import * as T from 'three'
import { box, cyl, group, label, mesh } from './art.js'
import { glazing } from './materials.js'
import { site } from './csc-site.js'
import { complexGrounds } from './csc-grounds.js'

const stucco = 0xffedce,
  ivory = 0xfff8ec,
  shadow = 0x655e55,
  base = 0xe8c5ae
const sill = 0x9eaba7,
  coping = 0x50716d,
  frame = 0x354744,
  joint = 0x918e80
const archShape = new T.Shape()
archShape.moveTo(-0.5, 0)
archShape.quadraticCurveTo(0, 1.95, 0.5, 0)
archShape.lineTo(0.5, 1.7)
archShape.lineTo(-0.5, 1.7)
archShape.closePath()
const arch = new T.ExtrudeGeometry(archShape, { depth: 1, bevelEnabled: false, curveSegments: 16 })

function mass(p, ring, color, bottom, top) {
  const shape = new T.Shape(ring.map(([x, z]) => new T.Vector2(x, -z)))
  const geo = new T.ExtrudeGeometry(shape, { depth: top - bottom, bevelEnabled: false })
  mesh(p, geo.rotateX(-Math.PI / 2), color, 0, bottom, 0)
}

// A segment's local x runs along the wall. Its local z points out.
function wall(p, [x, z], [u, v]) {
  const bay = group(p, (x + u) / 2, 0, (z + v) / 2)
  bay.rotation.y = Math.atan2(z - v, u - x)
  return { bay, w: Math.hypot(u - x, v - z) }
}
function run(p, points, fn) {
  for (let i = 1; i < points.length; i++) {
    const { bay, w } = wall(p, points[i - 1], points[i])
    fn(bay, w, i - 1)
  }
}
function band(p, w, y, h, color, depth = 0.1) {
  box(p, color, 0, y, depth * 0.26, w + 0.04, h, depth)
}
function inset(p, x, y, w = 1.22, h = 1.72, ledge = true) {
  box(p, frame, x, y, 0.041, w + 0.15, h + 0.14, 0.105)
  box(p, glazing, x, y, 0.106, w, h, 0.045)
  box(p, shadow, x, y + h / 2 + 0.026, 0.113, w + 0.14, 0.068, 0.19)
  if (ledge) box(p, sill, x, y - h / 2 - 0.115, 0.114, w + 0.44, 0.33, 0.31)
}
function medallion(p, x, y, size = 0.46) {
  box(p, 0x89755e, x, y, 0.078, size, size, 0.1)
  for (const a of [-1, 1])
    for (const b of [-1, 1])
      box(p, 0xc5b292, x + a * size * 0.216, y + b * size * 0.216, 0.139, size * 0.31, size * 0.31, 0.052)
}
function crown(p, w, h, n) {
  band(p, w, h, 0.28, coping, 0.24)
  band(p, w, h - 0.84, 0.038, joint)
  for (let i = 0; i < n; i++) medallion(p, ((i + 0.5) / n - 0.5) * w, h - 0.59, 0.39)
}
function archway(p, points, top = 4.05) {
  run(p, points, (b, w, i) => {
    const span = w - 0.53
    mesh(b, arch, ivory, 0, 2.65, -0.27, span, 0.81, 0.54)
    for (const side of [-1, 1]) {
      const x = side * (w / 2 - 0.135)
      box(b, ivory, x, top / 2, 0, 0.295, top, 0.55)
      box(b, 0xf2e9d8, x, 0.19, 0, 0.37, 0.38, 0.66)
    }
    band(b, w, top - 0.047, 0.12, 0xe2ddcb, 0.67)
    for (const side of [-1, 1])
      box(b, 0xc3bbae, side * w * 0.25, 3.71, 0.276, 0.019, 0.66, 0.013).rotation.z = -side * 0.37
    if (i === 0 || i === points.length - 2)
      box(b, ivory, i === 0 ? -w / 2 : w / 2, top / 2, 0, 0.52, top, 0.55)
  })
}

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

function administration(p) {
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
function shops(p) {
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
  box(p, 0xd9cfba, 70.75, 1.96, -62.31, 6.9, 3.92, 9.6)
  box(p, sill, 70.75, 3.99, -62.31, 7.16, 0.19, 9.95)
}

export function complex(p, plant) {
  const local = group(p, site.origin[0], 0, site.origin[1])
  local.rotation.y = site.angle
  administration(local)
  shops(local)
  complexGrounds(local, plant)
}
