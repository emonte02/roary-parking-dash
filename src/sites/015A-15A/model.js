import { box } from '../../art.js'
import { clear, fieldEdge, gate, south, west } from './plan.js'
import { banner, emblem, eyes, grain, roof, script, sheet, skirt, web } from './sheet.js'

const steel = 0x526275,
  edge = 0x26364a,
  white = 0xffffff
const x0 = 414.1,
  x1 = 434.7,
  center = 424.4
const ridge = 722.3,
  run = 10.7
const posts = [414.55, 421.1, 427.7, 434.25]

function canopy(root, skin) {
  const { quad, flat } = skin
  const rise = 0.97
  for (const side of [-1, 1]) {
    const end = ridge + side * run
    const frame = end - side * 0.4
    const slope = Math.atan2(rise, run)
    box(
      root,
      0x697986,
      center,
      5.05,
      ridge + (side * run) / 2,
      20.6,
      0.13,
      Math.hypot(run, rise),
    ).rotation.x = side * slope
    quad(white, [x0, 5.63, ridge], [x0, 4.66, end], [x1, 4.66, end], [x1, 5.63, ridge], roof)
    quad(white, [x0, 4.61, end], [x0, 2.86, end], [x1, 2.86, end], [x1, 4.61, end], skirt)
    box(root, edge, center, 4.57, end, 20.66, 0.14, 0.18)
    box(root, edge, center, 2.84, end, 20.56, 0.088, 0.11)
    box(root, edge, center, 3.98, frame, 19.95, 0.24, 0.19)
    box(root, 0x1b2837, center, 2.91, end - side * 0.166, 20.46, 0.12, 0.29)
    for (const x of posts) {
      box(root, steel, x, 2.04, frame, 0.21, 4.08, 0.26)
      const z = frame + side * 0.145
      // The paired flanges widen into the beam at each side of a mouth.
      for (const dir of [-1, 1]) {
        quad(
          0x879497,
          [x + dir * 0.29, 2.96, z],
          [x + dir * 0.147, 0.23, z],
          [x + dir * 0.063, 0.23, z],
          [x + dir * 0.106, 2.96, z],
        )
      }
      box(root, 0x313c48, x, 0.17, frame, 0.36, 0.28, 0.38)
    }
    // The two gables are metal-clad down to the same open lintel.
    for (const x of [x0, x1]) {
      quad(white, [x, 5.52, ridge], [x, 2.86, ridge], [x, 2.86, end], [x, 4.59, end], [2, 99, 510, 58])
      box(root, edge, x, 5.04, ridge + (side * run) / 2, 0.17, 0.18, Math.hypot(run, rise)).rotation.x =
        side * slope
    }
  }
  for (const x of [x0, x1]) {
    box(root, edge, x, 2.84, ridge, 0.11, 0.09, 21.4)
    for (const dz of [-5.2, 0, 5.2]) box(root, steel, x, 1.48, ridge + dz, 0.105, 2.94, 0.105)
  }
  box(root, 0xa4b3b8, center, 5.61, ridge, 20.7, 0.09, 0.32)
  for (const x of [417.85, 424.4, 430.95]) {
    box(root, 0x1e2c33, x, 5.75, ridge, 3.04, 0.3, 0.51)
    box(root, 0x516574, x, 5.93, ridge, 3.28, 0.14, 0.72)
  }
  flat(0xb4ae95, 414.05, 711.63, 0.059, 20.7, 22.04)
  flat(0x214e2f, 414.34, 711.76, 0.073, 20.07, 21.18, grain)
}

function cages(root, { quad, flat, barriers }) {
  const rear = 712.1,
    front = 732.6,
    span = front - rear
  for (const [i, x] of posts.entries()) {
    // Hang the dividers in sections. The bottom cords and the walk
    // barriers share endpoints, leaving all three south openings free.
    barriers.push([x, (rear + front) / 2, span, Math.PI / 2, 0.08, 3.92])
    for (let k = 0; k < 4; k++) {
      const a = rear + (k * span) / 4,
        b = a + span / 4
      const top = k % 2 ? 3.64 : 3.94
      quad(white, [x, top, a], [x, 0.11, a], [x, 0.11, b], [x, 7.58 - top, b], [4, 300, 290, 205])
    }
    box(root, edge, x, 0.17, (rear + front) / 2, 0.054, 0.105, span)
    box(root, edge, x, 3.96, (rear + front) / 2, 0.1, 0.11, span)
    for (const dz of [-5.1, 5.1]) box(root, edge, x, 3.8, ridge + dz, 0.044, 0.36, 0.044)
    if (!i) continue
    const left = posts[i - 1]
    quad(white, [left, 3.91, rear], [left, 0.1, rear], [x, 0.1, rear], [x, 3.91, rear], web)
    // Batting mats, tee lines and rear impact curtains stay out of the mouths.
    flat(0x594033, left + 0.98, 729.36, 0.087, x - left - 1.96, 2.52)
    for (const offset of [1.4, 2.55, 4.0, 5.15]) flat(0xdfddd0, left + offset, 729.71, 0.103, 0.056, 1.88)
    quad(
      0x17272a,
      [left + 0.2, 3.43, rear + 0.02],
      [left + 0.2, 0.19, rear + 0.02],
      [x - 0.2, 0.19, rear + 0.02],
      [x - 0.2, 3.43, rear + 0.02],
    )
  }
  barriers.push([center, rear, posts[3] - posts[0], 0, 0.08, 3.92])
}

function boundary(root, { quad, flat, barriers }) {
  for (const [a, b] of [
    [711, gate - clear / 2 - 0.06],
    [gate + clear / 2 + 0.06, south],
  ]) {
    quad(0x192e49, [west, 2.68, a], [west, 0.12, a], [west, 0.12, b], [west, 2.68, b])
    barriers.push([west, (a + b) / 2, b - a, Math.PI / 2, 0.12, 2.68])
    box(root, 0x738186, west, 2.68, (a + b) / 2, 0.07, 0.07, b - a)
    const bays = Math.round((b - a) / 3.05)
    for (let i = 0; i <= bays; i++) {
      const z = a + (i * (b - a)) / bays
      box(root, 0x808980, west, 1.375, z, 0.1, 2.75, 0.12)
    }
  }
  // The west-facing lettering sits proud of the uprights. No mirrored type
  // on the plain reverse of the screen.
  function wrap(start, end, design) {
    const x = west - 0.063
    quad(white, [x, 2.63, start], [x, 0.15, start], [x, 0.15, end], [x, 2.63, end], design)
  }
  wrap(712, 723, eyes)
  wrap(723, 739, banner)
  wrap(739, 750, eyes)
  wrap(750, 762, banner)
  wrap(771, 779.5, script)
  for (const sign of [-1, 1]) {
    const z = gate + sign * (clear / 2 + 0.06)
    box(root, edge, west + 0.87, 1.32, z, 1.74, 2.44, 0.095)
    box(root, 0x91958e, west + 1.68, 1.34, z, 0.12, 2.65, 0.12)
    for (const y of [0.47, 2.19]) box(root, 0xabb4b1, west + 0.055, y, z, 0.27, 0.12, 0.146)
    const face = z - sign * 0.057
    const left = west + (sign < 0 ? 0.07 : 1.62),
      right = west + (sign < 0 ? 1.62 : 0.07)
    quad(
      white,
      [left, 1.86, face],
      [left, 0.83, face],
      [right, 0.83, face],
      [right, 1.86, face],
      sign < 0 ? script : eyes,
    )
    for (const y of [0.19, 2.42]) {
      box(root, 0xc7a359, west + 0.84, y, z, 1.55, 0.07, 0.112)
      box(root, 0xf8f3db, west + 0.84, y + (1.3 - y) * 0.096, z, 1.55, 0.044, 0.11)
    }
  }
  flat(0xd1c9b5, west, gate - clear / 2, 0.074, 1.8, clear)
}

function bullpen(root, { quad, flat, barriers }) {
  const lawn = 0x3c603c,
    soil = 0xba7950
  quad(lawn, [west, 0.043, 711], [west, 0.043, 712], [440, 0.043, 712])
  for (let i = 1; i < fieldEdge.length; i++) {
    const [x, z] = fieldEdge[i - 1],
      [u, v] = fieldEdge[i]
    const bands = Math.ceil((v - z) / 5)
    const point = (j) => [x + ((u - x) * j) / bands, 0.043, z + ((v - z) * j) / bands]
    for (let j = 0; j < bands; j++) {
      const a = point(j),
        b = point(j + 1)
      const color = j % 2 ? 0x3e623e : lawn
      for (let band = 0; band < 3; band++) {
        const along = (p, k) => [west + ((p[0] - west) * k) / 3, p[1], p[2]]
        quad(color, along(a, band), along(b, band), along(b, band + 1), along(a, band + 1), grain)
      }
    }
  }
  // The left-field bullpen narrows toward the stands. The clay table
  // is at the wide end, with a separate plate for each rubber to the south.
  flat(soil, 416.4, 737.6, 0.07, 10.5, 6.02, grain)
  quad(soil, [418.3, 0.07, 736.94], [416.4, 0.07, 737.6], [426.9, 0.07, 737.6], [425.1, 0.07, 736.94])
  quad(soil, [416.4, 0.07, 743.62], [418.2, 0.07, 744.3], [424.95, 0.07, 744.3], [426.9, 0.07, 743.62])
  for (const x of [418.8, 421.55, 424.3]) {
    flat(0x9f643f, x - 0.89, 739.1, 0.08, 1.78, 3.12, grain)
    flat(0xfff4db, x - 0.31, 739.68, 0.091, 0.62, 0.16)
    flat(0x2d5031, x - 1.14, 756.18, 0.063, 2.28, 3.86)
    flat(0xf0ebd9, x - 0.22, 758.1, 0.092, 0.44, 0.23)
    quad(0xf0ebd9, [x - 0.22, 0.092, 758.33], [x, 0.092, 758.55], [x + 0.22, 0.092, 758.33])
  }
  // Park the movable practice screens outside the gate-to-cage walk.
  for (const [x, z] of [
    [416.7, 761.9],
    [426.2, 759.6],
  ]) {
    for (const d of [-1, 1]) {
      box(root, edge, x + d, 1.1, z, 0.064, 2.05, 0.064)
      box(root, steel, x + d, 0.102, z, 0.1, 0.08, 1.04)
    }
    box(root, edge, x, 2.1, z, 2.08, 0.064, 0.064)
    quad(white, [x - 1, 2.08, z], [x - 1, 0.14, z], [x + 1, 0.14, z], [x + 1, 2.08, z], [4, 300, 140, 140])
    barriers.push([x, z, 2, 0, 0.14, 2.1])
  }
  flat(white, 416.65, 767.73, 0.071, 8.14, 9.96, emblem)
}

export function baseballCage(root, plant, rings, mainFaces) {
  const skin = sheet()
  canopy(root, skin)
  cages(root, skin)
  boundary(root, skin)
  bullpen(root, skin)
  skin.install(root)
}
