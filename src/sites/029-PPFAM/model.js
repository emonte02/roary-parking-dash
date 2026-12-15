import { approaches, planting } from './approaches.js'
import { box, combine, cyl, group, label } from '../../art.js'
import { mass, face } from '../../core-art.js'
import { granite, glass } from './finish.js'
import { artwork, banners } from './artwork.js'
import { arc, bend, ground, service } from './plan.js'

const pearl = 0xe8e5df,
  shell = 0xebe9e4,
  edge = 0xb2afa8,
  aluminium = 0xd9dbd7
const coping = 0xb6b6b0,
  membrane = 0x999789,
  shadow = 0x595c59
const soffit = 3.76,
  parapet = 18.29,
  right = Math.PI / 2
// A local frame along a wall, with +Z towards the viewer.
function panel(root, [x, z], [u, v]) {
  const g = face(root, (x + u) / 2, (z + v) / 2, Math.atan2(z - v, u - x))
  return [g, Math.hypot(u - x, v - z)]
}

// Deeply recessed on both sides of the gallery, almost flush on the atrium.
function curtain(root, a, b, low, high, bays, rows) {
  const [g, w] = panel(root, a, b)
  const h = high - low,
    y = (high + low) / 2
  box(g, glass, 0, y, 0.019, w, h, 0.036)
  for (let i = 0; i <= bays; i++)
    box(g, aluminium, w * (i / bays - 0.5), y, 0.067, h > 10 ? 0.124 : 0.063, h, h > 10 ? 0.16 : 0.086)
  for (let i = 0; i <= rows; i++)
    box(g, aluminium, 0, low + (h * i) / rows, 0.066, w, i === 0 ? 0.12 : 0.057, 0.079)
}

function portal(root, x, z, yaw) {
  const g = face(root, x, z, yaw)
  box(g, shadow, 0, 1.39, 0.058, 2.88, 2.78, 0.075)
  for (const sign of [-1, 1]) {
    box(g, aluminium, sign * 1.027, 1.2, 0.124, 0.145, 2.4, 0.17)
    box(g, glass, sign * 0.498, 1.18, 0.125, 0.91, 2.13, 0.06)
    box(g, aluminium, sign * 0.04, 1.19, 0.168, 0.075, 2.15, 0.1)
    box(g, aluminium, sign * 0.138, 1.03, 0.268, 0.041, 0.56, 0.07)
    box(g, glass, sign * 1.26, 1.19, 0.109, 0.27, 2.2, 0.045)
  }
  box(g, aluminium, 0, 0.123, 0.172, 2.94, 0.2, 0.115)
  box(g, aluminium, 0, 2.33, 0.17, 2.92, 0.16, 0.16)
  box(g, pearl, 0, 2.57, 0.28, 3.04, 0.4, 0.49)
  box(g, edge, 0, 2.81, 0.33, 3.13, 0.08, 0.59)
}

function atrium(p) {
  curtain(p, [1261.48, 872.93], [1261.48, 860.81], 0, 15.18, 4, 13)
  curtain(p, [1252.1, 849.93], [1252.1, 862.05], 0, 15.18, 4, 13)
  portal(p, 1261.48, 865.355, right)
  portal(p, 1252.1, 859.02, -right)
  // Two flat, triangular eaves make the apparent chevrons in perspective.
  const east = [
    [1261.45, 860.8],
    [1263.6, 862.5],
    [1268.12, 867.06],
    [1261.45, 873.74],
  ]
  const west = [
    [1252.14, 849.33],
    [1250.05, 849.33],
    [1243.68, 855.69],
    [1250.05, 862.05],
    [1252.14, 862.05],
  ]
  for (const ring of [east, west]) {
    mass(p, ring, 14.86, 15, edge)
    mass(p, ring, 15, 16.34, shell)
    mass(p, ring, 16.34, 16.46, coping)
  }
  // A narrow horizontal reveal runs round each projecting fascia.
  for (const [a, b] of [
    [east[1], east[2]],
    [east[2], east[3]],
    [west[1], west[2]],
    [west[2], west[3]],
  ]) {
    const [g, w] = panel(p, a, b)
    box(g, edge, 0, 15.7, 0, w, 0.032, 0.042)
  }
  const sign = face(p, 1263.67, 867.05, right)
  box(sign, edge, 0, 13.87, 0, 9.02, 0.8, 0.23)
  box(sign, pearl, 0, 13.91, 0.13, 9, 0.72, 0.062)
  for (const s of [-1, 1]) box(sign, shadow, s * 4.19, 14.55, 0, 0.067, 0.78, 0.08)
  const name = label(
    sign,
    'THE PATRICIA AND PHILLIP FROST ART MUSEUM',
    0,
    13.92,
    0.17,
    8.95,
    0.83,
    0,
    null,
    '#272826',
  )
  name.scale.y = 0.51
}

// Prow at the north end. The gallery folds behind it, level with the glass below.
const upper = [
  [1250.05, 823.45],
  [1263.6, 809.9],
  [1263.6, 816.1],
  [1261.44, 818.26],
  [1263.6, 820.42],
  [1263.6, 862.5],
  [1261.48, 860.81],
  [1261.48, 872.93],
  ...arc(16, 90, 19),
  [1210.85, 901.25],
  [1250.05, 862.05],
  [1252.1, 862.05],
  [1252.1, 849.33],
  [1250.05, 849.33],
]

function galleries(p) {
  const stone = group(p)
  mass(stone, ground, 0, soffit, pearl)
  mass(stone, upper, soffit, soffit + 0.15, edge)
  mass(stone, upper, soffit + 0.15, parapet - 0.15, pearl)
  mass(stone, upper, parapet - 0.15, parapet - 0.06, coping)
  mass(stone, upper, parapet - 0.06, parapet, membrane)
  combine(stone, granite)
  // Solid end, two recessed bands and free-standing piers under the long wing.
  curtain(p, [1261.48, 860.81], [1261.48, 815.14], 0, soffit, 30, 3)
  curtain(p, [1261.48, 815.14], [1252.1, 824.52], 0, soffit, 9, 3)
  curtain(p, [1252.1, 824.52], [1252.1, 849.93], 0, soffit, 17, 3)
  for (const x of [1250.88, 1262.81]) {
    // Recessed lights in the soffit between structural bays.
    for (let j = 0; j < (x < 1260 ? 4 : 7); j++)
      box(p, 0xfffadc, x, 3.741, 820.53 + 6.44 * (x < 1260 ? j + 1 : j), 0.19, 0.044, 0.19)
  }
  for (let i = 0; i < 9; i++) cyl(p, pearl, 1263.18, soffit / 2, 810.92 + i * 6.44, 0.3, soffit)
  for (let i = 0; i < 5; i++) cyl(p, pearl, 1250.34, soffit / 2, 823.6 + i * 6.2, 0.3, soffit)
  // The low opening in the convex wall follows the radius, not a straight chord.
  const inset = arc(30, 55, 6, 1.95)
  for (let i = 1; i < inset.length; i++) curtain(p, inset[i], inset[i - 1], 0, soffit, 2, 3)
  for (const a of [38.33, 46.67]) {
    const [x, z] = bend(a, 0.54)
    cyl(p, pearl, x, soffit / 2, z, 0.35, soffit)
  }
  // Narrow vertical lights on opposite ends of the mass.
  for (const g of [face(p, 1250.05, 837.65, -right), face(p, 1230.6, 900.8, 0.16)]) {
    box(g, edge, 0, 9.55, 0.15, 3.72, 8.94, 0.64)
    curtain(g, [-1.68, 0.49], [1.68, 0.49], 5.23, 13.64, 2, 8)
    box(g, coping, 0, 13.8, 0.39, 3.83, 0.32, 0.94)
  }
  // The lakeside hanging volume has a separate ribbon of glass over its head.
  const a = [1217.68, 894.42],
    b = [1237.1, 875]
  const [g, w] = panel(p, b, a)
  box(g, edge, 0, 4.01, 1.46, w, 0.18, 3.01)
  box(g, shell, 0, 6.56, 1.46, w, 4.92, 3.02)
  box(g, coping, 0, 9.09, 1.46, w, 0.14, 3.08)
  curtain(g, [-w / 2 + 0.22, 0.04], [w / 2 - 0.22, 0.04], 9.38, 10.82, 16, 1)
  for (const t of [-0.47, 0.45]) curtain(g, [t * w - 0.78, 0.02], [t * w + 0.78, 0.02], 0, 3.04, 2, 1)
  box(g, shadow, 0, 0.29, 0.019, w, 0.58, 0.054)
}

function roofs(p) {
  for (const [x, z, w, d, a] of [
    [1256.8, 824.6, 5.9, 6.1, 0],
    [1256.8, 836.6, 5.9, 6.1, 0],
    [1256.8, 848.65, 5.9, 6.1, 0],
    [1243.45, 875.25, 4.3, 3.97, right / 2],
    [1250.77, 882.54, 4.3, 4.91, right / 2],
  ]) {
    const g = face(p, x, z, a)
    box(g, shadow, 0, 18.41, 0, w + 0.4, 0.29, d + 0.38)
    box(g, aluminium, 0, 18.77, 0, w, 0.57, d)
    for (const s of [-1, 1]) {
      box(g, 0xddeef1, (s * w) / 4, 19.23, 0, w * 0.51, 0.13, d).rotation.z = -s * 0.245
      for (let j = -1; j <= 1; j++)
        box(g, coping, (s * w) / 4, 19.3, (j * (d - 0.05)) / 2, w * 0.52, 0.08, 0.066).rotation.z = -s * 0.245
    }
    box(g, shell, 0, 19.31, 0, 0.16, 0.84, d + 0.08)
  }
  const screen = face(p, 1233.6, 893.12, right / 2)
  box(screen, 0x77776d, 0, 18.92, 0, 4.85, 1.3, 4.13)
  box(screen, edge, 0, 19.6, 0, 5.1, 0.18, 4.29)
  for (let i = -1; i <= 1; i++) box(screen, aluminium, i * 2.86, 18.58, -4.4, 1.44, 0.58, 1.15)
}

function loading(p) {
  mass(p, service, 0, 3.3, 0xcac5ba)
  mass(p, service, 3.3, 3.44, edge)
  for (const x of [1216.9, 1221.6]) {
    box(p, shadow, x, 1.76, 901.27, 4.13, 3.52, 0.08)
    box(p, 0x909591, x, 1.62, 901.325, 3.81, 3.21, 0.06)
    for (let j = 1; j < 9; j++) box(p, 0x737b7b, x, 0.35 * j, 901.376, 3.78, 0.033, 0.047)
    for (const s of [-1, 1]) box(p, shadow, x + 1.71 * s, 0.45, 901.44, 0.24, 0.82, 0.28)
  }
  for (let j = 0; j < 4; j++) box(p, shadow, 1204.3 + 1.22 * j, 1.84, 901.3, 0.99, 1.8, 0.1)
}

export function frostMuseum(root, plant, wings, mainFaces) {
  const p = group(root)
  galleries(p)
  atrium(p)
  roofs(p)
  loading(p)
  approaches(p)
  artwork(p)
  banners(p)
  planting(p, plant)
}

// The assembly still calls this hook after the main builder.
export function museumCourt() {}
