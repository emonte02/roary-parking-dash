import { box, combine, cyl, group } from '../../art.js'
import { mass } from '../../core-art.js'
import { courtStone } from '../../materials.js'
import { rect } from '../../plan-ring.js'
import { arc, bend } from './plan.js'
import edges from './edges.json' with { type: 'json' }

const pale = 0xded9cd,
  border = 0xc3bcae,
  grey = 0x8b8c84

function strip(p, [x, z], [u, v], width, y, height, color) {
  const yaw = Math.atan2(z - v, u - x)
  box(p, color, (x + u) / 2, y, (z + v) / 2, Math.hypot(u - x, v - z), height, width).rotation.y = yaw
}

function court(p) {
  const [
    {
      point: [x, , z],
      width,
    },
  ] = edges
  mass(p, rect(x - width / 2, z, x + width / 2, 903.37), -0.054, 0.022, pale)
  mass(p, rect(1261.36, 814.85, 1264.5, 862.25), -0.05, 0.02, border)
  // The upper prow shelters a diagonal cut-through between the two arcades.
  mass(
    p,
    [
      [1249.5, 823.25],
      [1263.64, 809.11],
      [1264.5, 809.11],
      [1264.5, 815.3],
      [1251.96, 827.84],
      [1249.5, 827.84],
    ],
    -0.044,
    0.028,
    pale,
  )
  mass(
    p,
    [
      [1263.5, 811.95],
      [1270.52, 811.4],
      [1270.52, 814.1],
      [1263.5, 815.63],
    ],
    -0.04,
    0.031,
    pale,
  )
  for (const s of [845, 854.5]) mass(p, rect(1264.48, s - 1.11, 1270.49, s + 1.11), -0.04, 0.02, pale)
  mass(
    p,
    [
      [1261.4, 860.67],
      [1264.53, 860.67],
      [1272.5, 868.64],
      [1270, 874.2],
      [1261.4, 874.2],
    ],
    -0.05,
    0.032,
    pale,
  )
  // The circular pad continues into the shared garage diagonal east of 1277.
  for (const [r, y, color] of [
    [5.65, 0.038, border],
    [5.32, 0.044, pale],
  ]) {
    const cut = Math.acos(5 / r)
    const ring = Array.from({ length: 31 }, (_, i) => {
      const a = cut + ((Math.PI - cut) * i) / 15
      return [1272 + r * Math.cos(a), 871 + r * Math.sin(a)]
    })
    mass(p, ring, -0.04, y, color)
  }
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) * Math.PI) / 4
    const at = (r) => [1272 + r * Math.cos(a), 871 + r * Math.sin(a)]
    strip(p, at(1.65), at(5.31), 0.05, 0.045, 0.006, border)
  }
  for (const [r, y, col] of [
    [1.7, 0.049, border],
    [1.57, 0.054, pale],
  ])
    cyl(p, col, 1272, y / 2, 871, r, y)
  mass(p, [...arc(30, 55, 9, 2.02), ...arc(55, 30, 9, -1.1)], -0.04, 0.022, border)
  for (const a of [30, 55]) strip(p, bend(a, -1), bend(a, 1.75), 0.095, 0.023, 0.014, grey)
  // Deep shade directly below the projecting upper storey.
  mass(p, rect(1261.47, 815.14, 1263.52, 860.82), 0.02, 0.027, 0xb7b2a6)
  mass(p, rect(1250.11, 824.58, 1252.13, 839.03), 0.02, 0.029, 0xbab6a9)
  // The service drive and the through sidewalk remain on shared ground.
  mass(
    p,
    [
      [1199.98, 901.23],
      [1224.5, 901.23],
      [1222.18, 903.03],
      [1214.45, 903.1],
      [1204.9, 911.77],
      [1203.4, 910.37],
      [1208.95, 905.2],
      [1200, 905.2],
    ],
    -0.04,
    0.02,
    0xbab6ac,
  )
}

function deck(root, p) {
  mass(p, rect(1249.09, 823.7, 1252.21, 851.52), -0.045, 0.022, border)
  const corners = [
    [1248.44, 839.06],
    [1235.69, 851.81],
    [1246.29, 862.41],
  ]
  mass(p, [...corners, [1252.11, 862.41], [1252.11, 839.06]], -0.27, 0.055, pale)
  // A solid edge protects the terrace without inventing a walk across water.
  for (let i = 0; i < 2; i++) {
    const a = corners[i],
      b = corners[i + 1]
    strip(root, a, b, 0.25, 0.31, 0.68, border)
    strip(root, a, b, 0.29, 0.667, 0.085, pale)
    strip(root, a, b, 0.069, 1.06, 0.074, grey)
    const n = i ? 8 : 10
    for (let j = 0; j < n; j++)
      box(
        root,
        grey,
        a[0] + ((b[0] - a[0]) * j) / n,
        0.87,
        a[1] + ((b[1] - a[1]) * j) / n,
        0.056,
        0.43,
        0.056,
      )
  }
  for (let i = 1; i < 7; i++)
    strip(
      p,
      [1235.9 + i * 1.75, 851.79 - i * 1.75],
      [1246.29 + i * 1.75, 862.18 - i * 1.75],
      0.071,
      0.055,
      0.009,
      border,
    )
}

export function approaches(root) {
  const paving = group(root)
  court(paving)
  deck(root, paving)
  combine(paving, courtStone)
}

export function planting(p, plant) {
  // Keep a sight line across the diagonal from Blue Garage to the entrance.
  for (const [x, z, h] of [
    [1268.1, 817.5, 5.3],
    [1268.4, 826.7, 6.2],
    [1268.55, 834.8, 5.5],
    [1268.25, 842.1, 4.9],
    [1266.52, 875.4, 4.8],
    [1267.5, 879.5, 5.8],
    [1266.9, 885.7, 5.4],
    [1255.6, 897.65, 4.5],
  ]) {
    plant(1, x, z, h)
    box(p, 0x75523b, x, -0.014, z, 1.46, 0.047, 1.46)
  }
  for (const [x, z, h] of [
    [1242.1, 815.9, 6.65],
    [1243.6, 822.45, 7.1],
    [1244.3, 828.35, 7.4],
    [1243.1, 834.85, 6.55],
    [1244.8, 840.22, 6.7],
  ])
    plant(0, x, z, h)
  for (let i = 0; i < 11; i++) plant(2, ...bend(32 + i * 2.1, -1.78), 0.77)
  for (const [x, z] of [
    [1275.5, 819],
    [1275.55, 841.6],
    [1268.9, 857.5],
    [1275.5, 885.1],
    [1268.01, 893.65],
  ]) {
    box(p, grey, x, 2.21, z, 0.113, 4.42, 0.113)
    box(p, 0xfefce0, x, 4.36, z, 0.39, 0.22, 0.39)
    box(p, grey, x, 4.54, z, 0.86, 0.094, 0.86)
  }
}
