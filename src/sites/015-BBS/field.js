import { region } from './paint.js'
import { box } from '../../art.js'
import { rect } from '../../plan-ring.js'
import { home, mound, service } from './plan.js'
import { wall } from './surfaces.js'

const clay = 0xbc8051,
  chalk = 0xfff7e5,
  navy = 0x19283d,
  metal = 0x889295
const [x, z] = home
const base = 27.43
const gateL = service.x - service.width / 2,
  gateR = service.x + service.width / 2
function arc(cx, cz, r, start, end, n) {
  return Array.from({ length: n + 1 }, (_, j) => {
    const a = start + ((end - start) * j) / n
    return [cx + r * Math.cos(a), cz + r * Math.sin(a)]
  })
}

// Foul territory tapers into both corners. The centre-field eye sits
// on the tangent between the two straight padded walls.
const curve = arc(497.1, 760, 48, -Math.PI / 2, 0, 14)
const left = [
  [428.5, 782],
  [428.5, 772],
  [429, 766],
  [435.5, 734],
  [440, 712],
]
const right = [
  [474, 830.5],
  [484, 830.5],
  [gateL, 828.8],
  [gateR, 827.6],
  [545.1, 817.6],
]
const boundary = [...left, ...curve, [545.1, 817.6]]
function grass(sheet) {
  const earthen = [[428.5, 819.6], ...boundary, ...right.slice(0, -1).reverse(), [439.4, 830.5]]
  sheet.ground(0xa97450, earthen, 0.057)
  const lawn = [
    [431.9, 818.1],
    [431.9, 768],
    [442.8, 715.5],
    ...arc(497.1, 760, 44.5, -Math.PI / 2, 0, 14),
    [541.6, 814.9],
    [483, 827.1],
    [440.9, 827.1],
  ]
  // Clip the mowing bands to the inner edge of the warning track.
  function clip(ring, limit, dir) {
    const out = []
    let [a, b] = ring.at(-1)
    for (const [u, v] of ring) {
      const inside = dir * (u - limit) >= 0
      if (inside !== dir * (a - limit) >= 0) out.push([limit, b + ((v - b) * (limit - a)) / (u - a)])
      if (inside) out.push([u, v])
      a = u
      b = v
    }
    return out
  }
  for (let i = 0; i < 16; i++) {
    const a = 431.9 + i * 6.86
    sheet.ground([0x44763c, 0x497e43, 0x487b40, 0x42753d][i % 4], clip(clip(lawn, a, 1), a + 6.86, -1), 0.068)
  }
  sheet.ground(0x638242, [[474, 830.5], ...right.slice(1), [545.1, 845.6], [474, 845.6]], 0.05)
  sheet.ground(
    0xb6a997,
    [
      [gateL, 828.8],
      [gateR, 827.6],
      [gateR, 845.6],
      [gateL, 845.6],
    ],
    0.076,
  )
  sheet.ground(0xc9c3b4, rect(413.5, 782, 428.5, 788.4), 0.068)
  sheet.ground(0xc9c3b4, rect(470.6, 830.5, 474, 845.6), 0.068)
}
function diamond(sheet) {
  const spot = (cx, cz, r, y, color, n = 18) =>
    sheet.ground(color, arc(cx, cz, r, 0, (Math.PI * 2 * (n - 1)) / n, n - 1), y)
  const mark = (u, v, w, d, color = chalk, y = 0.104) =>
    sheet.ground(color, rect(u - w / 2, v - d / 2, u + w / 2, v + d / 2), y)
  const [m, k] = mound
  // The skinned infield is a circular cut centred on the mound, with
  // short scallops around the bags. The two running lanes stay narrow.
  sheet.ground(
    clay,
    [[x - 1.9, z - base], ...arc(m, k, 27.56, -2.14, 0.57, 26), [x + base, z + 1.9], [x + base, z - base]],
    0.081,
  )
  mark(x, z - base / 2, 1.52, base, clay, 0.082)
  mark(x + base / 2, z, base, 1.52, clay, 0.082)
  for (const [a, b] of [
    [x, z - base],
    [x + base, z],
    [x + base, z - base],
  ])
    spot(a, b, 3.14, 0.083, clay, 12)
  spot(x, z, 4.06, 0.085, clay)

  const outer = arc(m, k, 2.75, 0, 2 * Math.PI, 14),
    inner = arc(m, k, 1.2, 0, 2 * Math.PI, 14)
  for (let j = 0; j < 14; j++) {
    const pt = ([u, v], h) => [u, h, v]
    sheet.quad(
      clay,
      pt(outer[j], 0.086),
      pt(outer[j + 1], 0.086),
      pt(inner[j + 1], 0.274),
      pt(inner[j], 0.274),
    )
  }
  sheet.ground(0xcc8f5b, inner.slice(1), 0.274)
  mark(m, k, 0.58, 0.17, chalk, 0.29)
  mark(x, 762, 0.12, 100)
  mark(496, z, 98, 0.12)
  for (const s of [-1, 1]) {
    for (const a of [0.23, 1.46]) mark(x + a * s, z, 0.063, 1.85)
    for (const b of [-0.9, 0.9]) mark(x + 0.845 * s, z + b, 1.24, 0.063)
  }
  for (const [a, b] of [
    [x, z - base],
    [x + base, z],
    [x + base, z - base],
  ])
    mark(a, b, 0.47, 0.47, chalk, 0.122)
  sheet.ground(
    chalk,
    [
      [x - 0.24, z - 0.24],
      [x + 0.24, z - 0.24],
      [x + 0.24, z + 0.06],
      [x, z + 0.28],
      [x - 0.24, z + 0.06],
    ],
    0.12,
  )
}

export function field(root, sheet, art) {
  grass(sheet)
  diamond(sheet)
  // Two practice lanes east of the service turn, beyond the storage hut.
  for (const a of [517.4, 534.9]) {
    sheet.ground(0xb58054, rect(a - 2.74, 828.8, a + 2.74, 836.69), 0.069)
    for (const z of [830.64, 834.51]) sheet.ground(chalk, rect(a - 0.08, z - 0.3, a + 0.08, z + 0.3), 0.089)
  }
  // Folded cover and pitching screen stay outside the route to the shed.
  box(root, 0x396091, 487.6, 0.45, 840.71, 2.32, 0.88, 4.13)
  for (const x of [486.36, 488.84]) box(root, metal, x, 0.64, 840.68, 0.08, 1.28, 4.33)
  for (const x of [477, 482]) box(root, metal, x, 1.43, 834, 0.11, 2.86, 0.1)
  box(root, metal, 479.5, 2.82, 834, 5.1, 0.08, 0.08)
  // Protective screens stand outside the 15B path. The mesh shares the
  // backstop texture and the base rail keeps walkers off the frame.
  box(root, metal, 479.5, 0.13, 834, 5.1, 0.21, 0.08)
  function fence(ring, h = 2.6, color = navy) {
    for (let i = 1; i < ring.length; i++) {
      const [x, z] = ring[i - 1],
        [u, v] = ring[i]
      const angle = Math.atan2(z - v, u - x)
      box(root, color, (x + u) / 2, h / 2, (z + v) / 2, Math.hypot(x - u, z - v) + 0.04, h, 0.17).rotation.y =
        angle
      box(
        root,
        0xc0c5be,
        (x + u) / 2,
        h + 0.05,
        (z + v) / 2,
        Math.hypot(x - u, z - v) + 0.09,
        0.105,
        0.217,
      ).rotation.y = angle
    }
  }
  fence(boundary)
  fence(right.slice(0, 3))
  fence(right.slice(3))
  fence([
    [413.5, 711],
    [440, 712],
  ])
  fence(
    [
      [545.1, 817.6],
      [545.1, 845.6],
      [gateR, 845.6],
    ],
    2.2,
  )
  fence(
    [
      [gateL, 845.6],
      [474, 845.6],
    ],
    2.2,
  )
  fence(
    [
      [474, 845.6],
      [474, 830.5],
    ],
    2.2,
  )
  fence(
    [
      [413.5, 782],
      [413.5, 788.4],
    ],
    2.2,
  )
  fence(
    [
      [428.5, 782],
      [428.5, 783.4],
    ],
    2.2,
  )
  for (const [a, b] of [
    [x, 712],
    [545.1, z],
  ]) {
    box(root, 0xf9c523, a, 5.1, b, 0.22, 10.2, 0.22)
  }
  // The batter's eye rises behind the centre pads. The scoreboard faces
  // home from left-centre at the north wall.
  for (let i = 6; i < 10; i++) {
    const [a, b] = curve[i - 1],
      [c, d] = curve[i]
    wall(sheet, 0x152231, [a, b], [c, d], 2.6, 8.55)
    box(root, metal, a, 5.5, b, 0.12, 6, 0.12)
  }
  const boardX = 488.2
  for (const a of [-5, 0, 5]) box(root, metal, boardX + a, 4.3, 709.45, 0.28, 8.6, 0.32)
  box(root, 0x122238, boardX, 7.65, 709.5, 13.5, 10, 0.55)
  for (const [a, b] of [
    [413.21, 808.4],
    [412.6, 781.2],
    [454, 845.87],
    [474.6, 845.87],
    [474, 710.9],
    [518.4, 715],
    [546.4, 746.8],
    [546.4, 789.7],
  ]) {
    const angle = Math.atan2(481 - a, 776 - b)
    box(root, metal, a, 13.8, b, 0.34, 27.6, 0.34)
    box(root, 0x515d66, a, 27, b, 5.4, 1.65, 0.27).rotation.y = angle
    const end = (s) => [
      a + s * Math.cos(angle) + 0.16 * Math.sin(angle),
      b - s * Math.sin(angle) + 0.16 * Math.cos(angle),
    ]
    wall(art, 0xffffff, end(-2.69), end(2.69), 26.18, 27.82, region('lamp'))
  }
}
