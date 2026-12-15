import { box, cyl, label } from '../../art.js'
import { face } from '../../core-art.js'
import { approaches } from './approach.js'
import { cap, edge, elevations, glass, soffit } from './elevations.js'
import { east, TAM, tower, west, wings } from './plan.js'
import { skin, elevation } from './skin.js'

const lime = 0xeeeae4,
  ash = 0xb7b6b1,
  concrete = 0xc5c4c0,
  reveal = 0x737878,
  frame = 0x354653

function doors(g, x) {
  box(g, frame, x, 1.4, 0.136, 2.54, 2.8, 0.14)
  for (const s of [-1, 1]) {
    glass(g, x + s * 0.604, 1.42, 0.257, 1.139, 2.54)
    box(g, 0xd4d9d6, x + s * 0.175, 1.21, 0.353, 0.049, 0.89, 0.051)
    box(g, 0x939fa0, x + s * 0.604, 0.17, 0.27, 1.16, 0.14, 0.05)
    for (const h of [0.8, 1.62]) box(g, frame, x + s * 0.175, h, 0.3, 0.042, 0.04, 0.108)
  }
}
function storefront(g, entries = []) {
  const w = g.span,
    n = Math.round(w / 1.65)
  for (const y of [2.11, 6.03]) glass(g, w / 2, y, 0.089, w, 3.95)
  for (let i = 0; i <= n; i++) box(g, frame, (i * w) / n, 4, 0.12, 0.075, 8, 0.115)
  for (const y of [0.12, 2.81, 4.075, 7.88]) box(g, frame, w / 2, y, 0.13, w, 0.116, 0.14)
  for (const x of entries) doors(g, x)
}

function passage(root, sheet) {
  // Overhead lintel, lit soffit and the much lower glazed footbridge on
  // the opposite side are visible simultaneously through the portal.
  const g = face(root, 960.52, 959.72, Math.PI - 0.031)
  box(g, ash, 3.07, 8.12, -2.98, 6.35, 1.49, 6.12)
  box(g, reveal, 3.07, 8.82, 0.107, 6.37, 0.092, 0.22)
  label(g, 'Tamiami Hall', 3.07, 8.1, 0.155, 3.85, 0.78, 0, null, '#faf8ef')
  for (const x of [1.22, 3.09, 4.95])
    for (const z of [-0.64, -2.81, -4.9]) box(g, 0xffe8bb, x, 7.353, z, 0.155, 0.063, 0.155)
  // Slab returns, vertical joint and low kick strip inside each cheek.
  for (const [ring, i] of [
    [east, 13],
    [west, 6],
  ]) {
    const wall = edge(root, ring, i)
    const { panel } = elevation(sheet, wall)
    panel(0x858783, 0, wall.span, 0.045, 0.19, 0.019)
    for (const y of [2.71, 5.41]) panel(0x898b89, 0, wall.span, y, y + 0.032, 0.014)
    for (let j = 2.85; j < wall.span; j += 2.85) panel(0x969896, j - 0.016, j + 0.016, 0.19, 7.36, 0.017)
  }
  const bridge = face(root, 957.67, 968.19, -0.03)
  box(bridge, ash, 0, 4.09, 0, 7.42, 0.33, 2.22)
  for (const s of [-1, 1]) {
    box(bridge, frame, 0, 4.245, s * 1.095, 7.46, 0.091, 0.075)
    box(bridge, 0x738691, 0, 5.38, s * 1.075, 7.4, 0.059, 0.074)
    box(bridge, 0xadc4c5, 0, 5.27, s * 1.075, 7.4, 0.041, 0.048)
    for (let i = -3; i <= 3; i++) {
      const x = i * 1.05
      box(bridge, 0x879496, x, 4.78, s * 1.075, 0.038, 1.12, 0.043)
      for (const y of [4.37, 5.17]) box(bridge, frame, x, y, s * 1.075, 0.096, 0.059, 0.068)
    }
  }
  storefront(edge(root, east, 12), [4.08])
  storefront(edge(root, east, 11))
  storefront(edge(root, west, 7))
}
function base(root, sheet) {
  for (const ring of TAM) sheet.solid(ring, 0, soffit, concrete)
  // Flared slab on the stadium side, overhanging both the west patio and
  // the connecting walk to SW 17 Street.
  const ledge = [
    [910.78, 961.58],
    [942.8, 969.4],
    [954.5, 969.1],
    [962, 969.4],
    [973.3, 973.9],
    [961.7, 974.55],
    [947, 975.94],
    [913.3, 967.7],
  ]
  sheet.solid(ledge, 8.21, 8.81, ash)
  sheet.solid(ledge, 8.81, 8.96, 0xe5e4dd)
  const lip = [
    [1016.38, 955.51],
    [1075.51, 946.51],
    [1072.9, 963.81],
    [1017.82, 969.56],
  ]
  sheet.solid(lip, 8.38, 8.79, ash)
  sheet.solid(lip, 8.79, 8.93, lime)
  for (const [x, z] of [
    [907.27, 952.81],
    [911.43, 951.1],
    [919.41, 952.14],
    [931.8, 955.11],
    [945, 958.34],
    [971.3, 961.07],
    [1072.32, 949.85],
  ])
    cyl(root, concrete, x, 4.39, z, 0.39, 8.78)
  storefront(edge(root, west, 0), [16.1])
  storefront(edge(root, west, 12), [5.3])
  storefront(edge(root, east, 2))
  storefront(edge(root, east, 3), [53.4, 75.4])
  storefront(edge(root, east, 9), [36.79])
  // A recessed silver screen above the loading doors continues around
  // the wall facing the lay-by. Keep solid concrete at street level.
  for (const i of [5, 6, 7]) {
    const wall = edge(root, east, i)
    const { panel } = elevation(sheet, wall)
    panel(0xa8aeb0, 0, wall.span, 4.87, 8.39, 0.018)
    for (let j = 0; j < 14; j++) {
      const y = 4.9 + j * 0.246
      panel(0x7f898c, 0, wall.span, y, y + 0.05, 0.033)
    }
    for (let x = 1.23; x < wall.span; x += 2.46) panel(0xc3c6c6, x - 0.039, x + 0.039, 4.88, 8.39, 0.047)
  }
  const end = edge(root, east, 5)
  for (const offset of [2.7, 7.11]) {
    box(end, reveal, offset, 1.89, 0.046, 3.86, 3.78, 0.17)
    box(end, 0xa4aaa9, offset, 1.82, 0.158, 3.52, 3.57, 0.077)
    for (let j = 0; j < 9; j++) box(end, 0x777f80, offset, 0.28 + 0.36 * j, 0.21, 3.5, 0.037, 0.04)
  }
  box(end, 0x727878, 11.25, 1.36, 0.066, 1.41, 2.72, 0.16)
  box(end, 0xadb4b1, 11.25, 1.29, 0.184, 1.22, 2.58, 0.105)
  passage(root, sheet)
}
function roof(root, sheet) {
  sheet.solid(wings, soffit, cap, 0xf3f2ef, 0xa6a7a5)
  sheet.solid(tower, cap, 48.63, concrete)
  const chase = [
    [973, 960],
    [1012, 955.75],
    [1012.54, 960.2],
    [973.48, 964.45],
  ]
  sheet.solid(chase, cap, 47.21, ash)
  sheet.solid(chase, 47.21, 47.39, lime)
  // Short white housings on the west roof and the stepped plant bank
  // at the other end. Leave continuous low runs between the breaks.
  for (const [x, z, yaw, width] of [
    [918, 957, -0.238, 3.8],
    [947, 964, -0.238, 4.6],
    [1049, 954.55, 0.109, 9.3],
    [1056, 954, 0.109, 4.3],
  ]) {
    const g = face(root, x, z, yaw)
    box(g, 0x939b9d, 0, cap + 0.71, 0, width, 1.42, 2.8)
    box(g, 0xe3e4df, 0, cap + 1.43, 0, width + 0.19, 0.13, 3)
  }
  for (const i of [1, 7, 11, 15, 19, 24]) {
    const g = edge(root, wings, i)
    box(g, 0xe3e3dc, g.span / 2, cap + 0.11, 0, g.span, 0.22, 0.23)
  }
}
export function tamiamiHall(root, plant) {
  const sheet = skin(root)
  base(root, sheet)
  roof(root, sheet)
  elevations(root, sheet)
  approaches(root, sheet, plant)
  sheet.install()
}
