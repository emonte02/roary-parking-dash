import { ink } from './panels.js'
import { nose, porch, ramp, side, site, stair, tread, upper } from './plan.js'

const paving = 0xe5e2db,
  treadTop = 0xe4e4dd,
  face = 0xc9c7bf,
  chalk = 0xfffdf7
const ground = 0.085

function flights(f) {
  const { top, toe, count, inner, outer } = stair
  const run = (toe - top) / count
  for (const sign of [-1, 1]) {
    const [l, r] = sign > 0 ? [inner, outer] : [-outer, -inner]
    if (f.distant) {
      f.quad([l, porch, toe], [r, porch, toe], [r, upper, top], [l, upper, top], treadTop)
    } else {
      for (let i = 1; i <= count; i++) {
        const z = top + i * run
        f.wall([l, z - run], [r, z - run], tread(i), tread(i - 1), 0xffffff, ink.riser)
        f.deck(l, z - run, r, z, tread(i), treadTop)
      }
    }
    for (const x of [l, r]) {
      const a = [x, 0, top],
        b = [x, 0, toe],
        c = [x, porch, toe],
        d = [x, upper, top]
      f.polygon(x === l ? [a, b, c, d] : [d, c, b, a], chalk)
      f.rail([x, top], [x, toe], upper, porch)
      f.rail([x, toe], [x, toe + 1.2], porch, 0.09)
    }
  }
  // A shallow fan of lower treads joins both flights and the sheltered aisle.
  if (f.distant)
    f.quad([-3.2, ground, 11.6], [3.2, ground, 11.6], [3.2, porch, toe], [-3.2, porch, toe], treadTop)
  else
    for (let i = 0; i < 4; i++) {
      const y = porch - i * 0.15
      for (let j = -2; j < 2; j++) {
        const l = j * 1.6,
          r = l + 1.6
        const a = nose(l) + i * 0.32,
          b = nose(r) + i * 0.32
        const deck = [
          [l, y, a],
          [r, y, b],
        ]
        if (i || b > toe) deck.push([r, y, i ? b - 0.32 : toe])
        if (i || a > toe) deck.push([l, y, i ? a - 0.32 : toe])
        f.polygon(deck, treadTop)
        f.wall([l, a], [r, b], y - 0.15, y, face)
      }
    }
  f.deck(-inner, 2.55, inner, toe, porch, 0xdad9d5)
  f.deck(-6.6, 0, 6.6, 2.48, porch, 0xbcb9b2)
  f.deck(-5.04, 2.48, 6.6, 2.55, porch, 0xbcb9b2)
}
function sideEntries(f) {
  // The right-hand landing runs directly onto the ramp. The other
  // landing and the service door are three exposed treads above grade.
  const { head, foot, center } = ramp,
    n = center - 0.8,
    s = center + 0.8
  f.deck(5.04, 2.55, head, s, porch, paving)
  f.quad([head, porch, s], [foot, ground, s], [foot, ground, n], [head, porch, n], paving)
  for (const v of [n, s]) {
    const pts = [
      [head, 0, v],
      [foot, 0, v],
      [foot, ground, v],
      [head, porch, v],
    ]
    f.polygon(v === s ? pts : pts.reverse(), face)
    f.rail([head, v], [foot, v], porch, ground)
  }
  f.rail([5.04, s], [head, s], porch)
  f.wall([5.04, s], [head, s], 0, porch, face)
  f.wall([head, 2.48], [head, n], 0, porch, face)
  f.deck(foot, n, 14.22, s, ground, paving)
  const x = side.wall,
    z = side.center
  f.deck(x, z - 0.85, side.start, z + 0.85, porch, paving)
  for (let i = 0; i < 3; i++) {
    const u = side.start + i * 0.32,
      v = 2.48 + i * 0.32,
      y = porch - (i + 1) * 0.15
    f.wall([u, z + 0.85], [u, z - 0.85], y, y + 0.15, face)
    f.deck(u, z - 0.85, u + 0.32, z + 0.85, y, treadTop)
    f.wall([-6.6, v], [-5.04, v], y, y + 0.15, face)
    f.deck(-6.6, v, -5.04, v + 0.32, y, treadTop)
    f.wall([-6.6, v], [-6.6, v + 0.32], 0, y, face)
    f.wall([u, z + 0.85], [u + 0.32, z + 0.85], 0, y, face)
    f.wall([u + 0.32, z - 0.85], [u, z - 0.85], 0, y, face)
  }
  f.wall([side.end, z + 0.85], [side.end, z - 0.85], 0, 0.15, face)
  f.wall([-6.6, 3.44], [-5.04, 3.44], 0, 0.15, face)
  f.wall([x, z + 0.85], [side.start, z + 0.85], 0, porch, face)
  f.wall([side.start, z - 0.85], [x, z - 0.85], 0, porch, face)
  for (const v of [z - 0.85, z + 0.85]) {
    f.rail([x, v], [side.start, v], porch)
    f.rail([side.start, v], [side.end, v], porch, ground)
  }
  for (const u of [-6.6, 6.6]) {
    f.rail([u, 0], [u, u < 0 ? 2.48 : n], porch)
    f.wall([u, u < 0 ? 0 : 2.48], [u, u < 0 ? 2.48 : 0], 0, porch, face)
  }
  f.rail([-6.6, 2.48], [-6.6, 3.44], porch, ground)
  f.deck(side.end, z - 0.85, side.join, z + 0.85, ground, paving)
  f.deck(-6.6, 3.44, -5.04, 9, ground, paving)
}

function hedge(f, l, n, r, s) {
  const points = [
    [l, s],
    [r, s],
    [r, n],
    [l, n],
  ]
  for (const [i, b] of points.entries()) {
    f.wall(points.at(i - 1), b, 0, 0.74, 0xffffff, ink.leaves)
    f.barrier(points.at(i - 1), b, 0, 0.74)
  }
  if (r - l > s - n) f.deck(l, n, r, s, 0.74, 0xffffff, ink.leaves)
  else f.quad([r, 0.74, s], [r, 0.74, n], [l, 0.74, n], [l, 0.74, s], 0xffffff, ink.leaves)
}
function tuft(f, x, z, y) {
  // Splayed leaves in the two raised pots, without a new sprite batch.
  f.wall([x - 0.55, z], [x + 0.55, z], y, y + 0.65, 0xffffff, ink.grass)
  f.wall([x + 0.55, z], [x - 0.55, z], y, y + 0.65, 0xffffff, ink.grass)
}
function court(f, plant) {
  f.deck(-7.3, 9, 7.3, 10.42, ground, paving)
  f.deck(-9.1, 10.42, 9.1, 18.33, ground, paving)
  f.deck(-7.3, 18.33, 7.3, 20.07, ground, paving)
  f.deck(-1.2, 20.07, 1.2, 23.75, ground, paving)
  if (!f.distant)
    for (const v of [10.42, 14.36, 18.33]) f.deck(-7.29, v, 7.29, v + 0.024, ground + 0.004, 0xb4b2ac)
  if (!f.distant) for (const u of [-4.5, 0, 4.5]) f.deck(u, 12, u + 0.024, 20.07, ground + 0.005, 0xb4b2ac)
  // Low identification plaque in the grass, beyond the expansion joints.
  f.block(2.22, 21.56, 3.92, 21.72, 0.04, 1.28, 0x101c32)
  f.wall([2.22, 21.74], [3.92, 21.74], 0.04, 1.28, 0xffffff, ink.sign)
  f.barrier([2.22, 21.64], [3.92, 21.64], 0, 1.28)
  if (!f.distant)
    for (const [kind, x, z, h] of [
      [0, 8.5, 8.8, 6.3],
      [0, 9.6, 9.65, 7.55],
      [0, 10.33, 8.7, 6.95],
      [0, -7.58, 7, 4.45],
      [0, -8.02, 6.66, 4.1],
      [0, 10.6, 16.75, 4.55],
      [1, -8.24, 0.94, 6.42],
      [1, -11, -12.1, 8.1],
    ])
      plant(kind, ...site(x, z), h)
  // Leave the grass at both faces of the monument clear.
  for (const sign of [-1, 1]) {
    if (!f.distant) tuft(f, sign * 4, 3.37, upper)
    const l = sign < 0 ? -11.8 : 5,
      r = sign < 0 ? -1.6 : 11.8
    hedge(f, l, 22.61, r, 23.46)
    const x = sign * 12.12
    hedge(f, x - 0.42, 7.5, x + 0.42, 22.61)
    if (f.distant) continue
    const u = 3.71 * sign
    f.block(u - 0.51, 9.55, u + 0.51, 10.55, 0, 0.52, 0xf4f3ef, 0x756e59)
    f.block(u - 0.054, 10, u + 0.054, 10.11, 0.52, 6.42, 0xffffff, null)
    f.block(u - 0.178, 9.9, u + 0.178, 10.23, 6.38, 6.55, 0xecf3f6)
    for (const z of [9.6, 10.5]) f.barrier([u - 0.5, z], [u + 0.5, z], 0, 0.52)
    f.barrier([u - 0.05, 10], [u + 0.05, 10], 0, 6.55)
    tuft(f, u + 0.18 * sign, 10.22, 0.52)
  }
  if (f.distant) return
  // Portable goal on the northeast edge, clear of the walk.
  const iron = 0x343234
  f.block(-9.08, 14.1, -7.83, 14.92, 0.08, 0.26, iron)
  f.block(-8.1, 14.44, -7.98, 14.56, 0.25, 3.76, iron)
  f.block(-7.98, 14.42, -7.55, 14.58, 3.35, 3.44, iron)
  f.block(-7.58, 13.62, -7.52, 15.38, 2.98, 4.01, iron)
  f.wall([-7.5, 15.3], [-7.5, 13.7], 3.06, 3.93, 0xd4dad8)
  f.wall([-7.49, 14.8], [-7.49, 14.2], 3.1, 3.53, iron)
  f.wall([-7.48, 14.76], [-7.48, 14.24], 3.14, 3.49, 0xd4dad8)
  f.barrier([-9.02, 14.5], [-7.9, 14.5], 0, 3.7)
  const rim = (i) => [-7.22 + 0.235 * Math.cos((i * Math.PI) / 4), 14.5 + 0.235 * Math.sin((i * Math.PI) / 4)]
  for (let i = 0; i < 8; i++) f.wall(rim(i + 1), rim(i), 3.02, 3.07, 0xad4227)
}
export function approaches(f, plant) {
  flights(f)
  sideEntries(f)
  court(f, plant)
}
