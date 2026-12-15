import * as T from 'three'
import { box, mesh } from '../../art.js'
import { face } from '../../core-art.js'
import { approaches } from './grounds.js'
import {
  at,
  bronze,
  chalk,
  repeatMap,
  glass,
  offset,
  shift,
  limestone,
  shadow,
  surfaces,
  timber,
} from './faces.js'
import { bow, cedar, east, inside, lake, mix, notch, pier, portal, tail, tower, towerBase } from './plan.js'
import { sanctuary, apse } from './vault.js'

function campanile(root, f) {
  const { x, z, yaw, width: w, depth: d } = tower
  const g = face(root, x, z, yaw)
  box(g, chalk, 0, 7.22, 0, w, 14.44, d)
  for (const side of [-1, 1]) box(g, chalk, side * 1.045, 18.21, 0, 0.67, 7.62, d)
  const base = towerBase
  for (const y of [6.65, 13.05]) {
    for (const i of [0, 2]) f.wall(base.at(i - 1), base[i], y, y + 0.038, 0xd6d0c7, 0.009)
  }
  const cap = base.map((p, i) => at(p, i < 2 ? 22.38 : 24.48))
  for (let i = 0; i < 4; i++) f.quad(at(base.at(i - 1), 22), at(base[i], 22), cap[i], cap.at(i - 1), chalk)
  f.quad(...cap, limestone)
  f.deck(base, 22, shadow)
  // Open bronze bells with flared lips, dark hollows and cross bars.
  const profile = [
    [0.005, 0.48],
    [0.24, 0.38],
    [0.28, -0.055],
    [0.46, -0.37],
    [0.37, -0.37],
    [0.12, 0.28],
  ]
  const casting = new T.LatheGeometry(
    profile.map(([r, y]) => new T.Vector2(r, y)),
    8,
  )
  for (let j = 0; j < 4; j++) {
    const y = 15.64 + 1.79 * j
    box(g, 0xa37c51, 0, y + 0.54, 0, 1.46, 0.14, 0.35)
    mesh(g, casting, 0xd3aa73, 0, y, 0, 1.08, 1.08, 1.08)
    box(g, 0x634733, 0, y - 0.14, 0, 0.095, 0.62, 0.095)
  }
}

function exterior(root, f) {
  const west = [...bow, portal[0], ...tail]
  const event = [...portal, ...cedar, east, notch, ...inside.slice(1).toReversed()]
  f.edge(west, 0, 7.25, limestone)
  f.deck(west, 7.25, 0xdeddd8)
  f.edge(event, 0, 6.45, timber)
  // Run the low roof in under the leaning blade, past the wall at grade.
  const flashing = inside.map((a, i) =>
    mix(a, lake[i], 0.69 / Math.hypot(a[0] - lake[i][0], a[1] - lake[i][1])),
  )
  f.deck([...portal, ...cedar, east, notch, inside.at(-1), ...flashing.toReversed()], 6.45, 0xdcdad3)

  glass(f, lake[0], tail[0], 0, 6.45, 4, [1, 2])
  glass(f, tail[0], tail[1], 0.08, 5.67, 8, [3, 4])
  glass(f, east, notch, 0.06, 5.7, 5, [2, 3])
  glass(f, notch, inside.at(-1), 0, 6.1, 3)
  glass(f, cedar.at(-1), east, 0.07, 5.75, 9, [3, 4])
  // Walk all the way under the white rim to the deeply recessed screen.
  const roof = [pier, cedar[0], portal[1], portal[0], bow.at(-1)]
  f.deck(roof, 6.25, 0x904825)
  f.deck(roof, 6.86, limestone)
  f.edge(roof, 6.25, 6.86, chalk)
  box(root, chalk, pier[0], 3.15, pier[1], 0.65, 6.3, 0.68).rotation.y = -0.3
  glass(f, ...portal, 0.045, 6.16, 6, [2, 3])
  glass(f, bow.at(-1), portal[0], 0, 6.22, 3)
  glass(f, portal[1], mix(portal[1], cedar[0], 0.88), 0, 3.52, 6)
}

export function bellChapel(root, plant, wings, mainFaces) {
  const f = surfaces(root)
  campanile(root, f)
  exterior(root, f)
  sanctuary(root, f)
  apse(f)
  frontage(root, f)
  approaches(root, f, plant)
  f.finish()
}

// Superseded scene-order hooks. All three parts now share one world frame.
export function bellTower() {}
export function chapelDoor() {}

// The dark lights alternate in height within wide, shallow recessed panels.
// The top course and the projecting side of each reveal catch the sun.
function frontage(root, f) {
  for (let i = 1; i < bow.length; i++) {
    const a = bow[i - 1],
      b = bow[i]
    const bay = (s, t, y, h, c, d) => f.wall(mix(a, b, s), mix(a, b, t), y, h, c, d)
    bay(0, 1, 0, 0.27, 0x9d9993, 0.035)
    bay(0, 1, 6.75, 6.78, 0xbab9b8, 0.022)
    bay(0, 0.015, 3.74, 7.24, 0xbdbab5, 0.024)
    if (i < 5) continue
    const low = [1.28, 0.77, 1.83, 1.1, 1.76, 1.05, 1.87, 0.89, 0.57, 1.27][i - 5]
    const out = offset(a, b, 0.18)
    const p = mix(a, b, 0.54),
      q = mix(a, b, 0.95)
    bay(0, 0.54, 0.27, 3.74, chalk, 0.18)
    bay(0.95, 1, 0.27, 3.74, chalk, 0.18)
    f.wall(p, shift(p, out), 0.27, 3.74, 0xc8bfb3)
    f.wall(q, shift(q, out), 0.27, 3.74, shadow)
    f.quad(at(p, 3.74), at(q, 3.74), at(shift(q, out), 3.74), at(shift(p, out), 3.74), shadow)
    bay(0.54, 0.95, 3.66, 3.74, 0xb8b4a9, 0.015)
    bay(0.565, 0.86, low, low + 1.84, bronze, 0.03)
    bay(0.583, 0.845, low + 0.06, low + 1.78, 0x204653, 0.048)
    bay(0.583, 0.845, low + 1.17, low + 1.78, 0x41626b, 0.055)
  }
  const wood = surfaces(root, boards())
  const clad = (a, b, h) => {
    const step = offset(a, b, 0.02)
    const l = shift(a, step),
      r = shift(b, step)
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]) / 4
    wood.quad(
      [...at(l, 0.17), 0, 0.17],
      [...at(r, 0.17), length, 0.17],
      [...at(r, h), length, h],
      [...at(l, h), 0, h],
      timber,
    )
  }
  for (const [i, b] of cedar.entries())
    if (i) {
      const a = cedar[i - 1]
      f.wall(a, b, 6.31, 6.45, limestone, 0.035)
      f.wall(a, b, 0, 0.19, shadow, 0.025)
      clad(a, b, 6.31)
      if ([2, 4, 5, 6].includes(i)) glass(f, mix(a, b, 0.1), mix(a, b, 0.92), 1.1, 3.58, 2)
    }
  clad(portal[1], cedar[0], 6.26)
  for (const [a, b] of [
    [tail[2], tail[3]],
    [tail[3], tail[4]],
    [tail[0], tail[1]],
  ])
    clad(a, b, 7.23)
  wood.finish()
  glass(f, tail[3], tail[4], 0.12, 4.9, 6, [2, 3])
  glass(f, tail[2], tail[3], 0.07, 4.1, 5)
  glass(f, tail.at(-1), bow[0], 0.1, 3.74, 7, [3, 4])
  const a = portal[1],
    b = cedar[0]
  f.wall(a, b, 3.47, 3.6, bronze, 0.1)
  f.wall(pier, b, 6.2, 6.3, 0xe1d6cc, 0.04)
  for (let i = 1; i < 9; i++) {
    const t = i / 9
    f.wall(mix(portal[0], pier, t), mix(a, b, t), 6.225, 6.256, 0x673b2a)
  }
}

// One metre of narrow horizontal boards. Mipmaps preserve the warm average
// colour without paying for hundreds of thin seams in the road and phone views.
function boards() {
  const data = new Uint8Array(128 * 64 * 4)
  for (let y = 0; y < 64; y++)
    for (let x = 0; x < 128; x++) {
      const v =
        y % 16 === 0
          ? 164
          : Math.round(239 + 5 * Math.sin(y * 53) + 4 * Math.sin(y * 1.3 + Math.cos(x * 0.1)))
      data.set([v, v, v, 255], (y * 128 + x) * 4)
    }
  return repeatMap(data, 128, 64)
}
