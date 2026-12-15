import { box } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { cap, doubleDoor, shell, soffit, wall } from './elevations.js'
import { stair, pitch, height, ramp, deck, posts } from './plan.js'

const steel = 0xa6aeb0,
  nosing = 0xf6f1e4
// Sloping cap and intermediate cable, with slender uprights.
function rail(p, a, b, ya, yb, count = 1) {
  const g = wall(p, a, b),
    w = g.userData.width
  for (const y of [0.56, 1.01]) {
    const bar = box(g, steel, 0, (ya + yb) / 2 + y, 0, Math.hypot(w, yb - ya) + 0.03, 0.05, 0.052)
    bar.rotation.z = Math.atan2(yb - ya, w)
  }
  for (let i = 0; i < count; i++) {
    const t = i / count
    box(g, steel, w * (t - 0.5), ya + (yb - ya) * t + 0.49, 0, 0.058, 1.05, 0.058)
  }
}

function socialStair(p) {
  const { left, rail: middle, right, toe, tread, tiers, rise } = stair
  // Eight planted seats flank the right-hand stair. Each group of four
  // treads has a full-depth rest before the next short run.
  for (let i = 0; i < tiers; i++) {
    const front = toe - i * pitch,
      top = 4 * (i + 1) * rise
    const x = (left + middle) / 2,
      w = middle - left
    box(p, soffit, x, top / 2, front - pitch / 2, w, top, pitch)
    box(p, nosing, x, top - 0.048, front - pitch / 2, w + 0.04, 0.096, pitch + 0.024)
    box(p, 0x668044, x, top + 0.012, front - pitch * 0.56, w - 0.49, 0.024, pitch - 0.78)
    box(p, 0x978e7e, x, top - 0.31, front + 0.02, 0.87, 0.15, 0.05)
    box(p, 0xfce6ad, x, top - 0.31, front + 0.054, 0.75, 0.082, 0.025)
    for (let j = 0; j < 4; j++) {
      const y = top - (3 - j) * rise
      const depth = j === 3 ? pitch - 3 * tread : tread
      box(
        p,
        j % 2 ? shell : soffit,
        (middle + right) / 2,
        y * 0.5,
        front - j * tread - depth / 2,
        right - middle,
        y,
        depth + 0.006,
      )
      box(p, nosing, (middle + right) / 2, y - 0.025, front - j * tread, right - middle, 0.05, 0.048)
    }
    for (const u of [middle, right]) {
      rail(p, [u, front], [u, front - 4 * tread], top - 0.6, top)
      rail(p, [u, front - 4 * tread], [u, front - pitch], top, top)
    }
    rail(p, [left, front], [left, front - pitch], top, top)
  }
}

function returnRamp(p) {
  const { foot, high, end, front, back, top } = ramp
  const x = (high + end) / 2,
    v = (front + back) / 2,
    run = foot - high
  box(p, cap, x, top / 2, v, high - end, top, front - back)

  // Thin inclined slab. Its walking profile is shared with the landing
  // and capped at the three risers at the far end.
  box(p, soffit, (foot + high) / 2, top / 2 - 0.08, v, Math.hypot(run, top), 0.16, front - back).rotation.z =
    -Math.atan2(top, run)
  for (const z of [front, back]) rail(p, [foot, z], [high, z], 0, top, 4)
  for (let j = 0; j < 3; j++) {
    const h = (3 - j) * 0.15
    box(p, soffit, x, h / 2, front + 0.18 + 0.36 * j, high - end, h, 0.36)
  }
  for (const u of [end, high]) rail(p, [u, front], [u, front + 1.08], top, 0, 2)
  rail(p, [end, back], [end, front], top, top, 2)
  const door = face(p, x, 66.82, 0.071)
  doubleDoor(door, 0, top)
}

export function terrace(p) {
  mass(p, deck, 4.23, height, soffit)
  box(p, cap, -31.34, 8.22, 33, 16.72, 0.26, 6.12)
  for (const [u, v] of posts) box(p, shell, u, 6.45, v, 0.36, 3.36, 0.36)
  for (const v of [30.2, 35.8]) box(p, 0x53555a, -31.34, 8.015, v, 16.7, 0.16, 0.12)
  for (const u of [-36.2, -31.4, -26.6]) box(p, 0xeadca1, u, 8.05, 33, 2.4, 0.089, 0.24)
  rail(p, deck[0], deck[4], height, height, 8)
  for (const [a, b] of [
    [-39, stair.rail],
    [stair.right, -22.95],
  ])
    rail(p, [a, stair.head], [b, stair.head], height, height, Math.ceil((b - a) / 1.45))
  for (let i = 0; i < 12; i++) box(p, 0xb3a893, -29.4, height + 0.009, 16.06 + i * 1.22, 12.66, 0.016, 0.032)
  socialStair(p)
  returnRamp(p)
}
