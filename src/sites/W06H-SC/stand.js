import { box } from '../../art.js'
import {
  aisle,
  deck,
  flights,
  frontSeats,
  rise,
  rows,
  run,
  seatDepth,
  seatWidth,
  section,
  steps,
  tread,
} from './plan.js'
import { sign } from './paint.js'
import { panels } from './panels.js'

const frame = 0x43515d,
  treadColor = 0x999f9f,
  alloy = 0xd5d8d8
const xyz = ([x, z], y) => [x, y, z]
function inset([x, z], [u, v], r) {
  const k = r / Math.hypot(x - u, z - v)
  return [x + (u - x) * k, z + (v - z) * k]
}

function seats(s, west) {
  // The centre is a bank of separate navy seats. The flanking wings
  // have continuous aluminium planks. Leave a gangway at each mitre.
  for (let row = 0; row < rows; row++) {
    const d = aisle + row * run,
      y = deck + row * rise
    const front = section(d),
      back = section(d + run),
      seat = section(d + 0.49)
    for (let i = 0; i < 3; i++) {
      const bank = i === 0 ? west : s
      const a = front[i],
        b = front[i + 1]
      bank.panel(0x879399, a, b, y, y + rise)
      bank.quad(
        treadColor,
        xyz(a, y + rise),
        xyz(b, y + rise),
        xyz(back[i + 1], y + rise),
        xyz(back[i], y + rise),
      )
      const p = inset(seat[i], seat[i + 1], i ? 0.9 : 0.25)
      const q = inset(seat[i + 1], seat[i], i === 2 ? 0.25 : 0.9)
      if (i === 1) {
        if (row < rows - 1) bank.panel(sign.seats, q, p, y + 0.46, y + 0.98)
      } else {
        const u = inset(front[i], front[i + 1], i ? 0.9 : 0.25)
        const v = inset(front[i + 1], front[i], i === 2 ? 0.25 : 0.9)
        bank.quad(alloy, xyz(p, y + 0.65), xyz(q, y + 0.65), xyz(v, y + 0.65), xyz(u, y + 0.65))
        bank.panel(0xc1c6c6, u, v, y + 0.53, y + 0.65)
      }
    }
  }
  // Short banks either side of the front-row wheelchair positions.
  const [, left, right] = section(seatDepth)
  for (const [offset, count] of frontSeats) {
    const a = inset(left, right, offset),
      b = inset(left, right, offset + count * seatWidth)
    s.panel([sign.seats[0], sign.seats[1], count * 39.3, sign.seats[3]], b, a, deck + 0.08, deck + 0.68)
  }
  const first = section(aisle),
    last = section(aisle + rows * run)
  const top = deck + rise * rows
  for (let i = 0; i < 3; i++) {
    const a = last[i],
      b = last[i + 1]
    s.backed(
      [sign.script, sign.name, sign.eyes][i],
      b,
      a,
      top + 0.07,
      top + 1.64,
      [sign.name, sign.eyes, sign.club][i],
    )
    s.panel(frame, a, b, top + 1.64, top + 1.69)
    // Keep a clear diagonal walk to the booth's southwest threshold.
    if (i !== 1) s.panel(sign.brace, a, b, 0, top, true)
    else s.panel(sign.brace, a, b, 2.62, top)
    s.panel(frame, a, b, top - 0.23, top)
    const p = first[i],
      q = first[i + 1]
    s.quad(sign.bench, xyz(a, top - 0.15), xyz(p, deck - 0.11), xyz(q, deck - 0.11), xyz(b, top - 0.15))
  }
  for (let i = 0; i < 4; i++) {
    const a = first[i],
      b = last[i]
    s.quad(frame, xyz(a, deck - 0.34), xyz(a, deck - 0.08), xyz(b, top - 0.1), xyz(b, top - 0.36))
    if (i === 0 || i === 3) {
      s.quad(sign.rail, xyz(a, deck + 1.63), xyz(a, deck + 0.2), xyz(b, top), xyz(b, top + 1.43))
    } else {
      s.quad(
        sign.stair,
        xyz([b[0] - 0.46, b[1] - 0.46], top + 0.18),
        xyz([a[0] - 0.46, a[1] - 0.46], deck + 0.2),
        xyz([a[0] + 0.46, a[1] + 0.46], deck + 0.2),
        xyz([b[0] + 0.46, b[1] + 0.46], top + 0.18),
      )
    }
  }
  // A small shade over the scoring table, not a roof over all three banks.
  s.quad(alloy, [269.82, 8.31, 412.76], [271.93, 8.31, 410.65], [273.7, 8.31, 412.42], [271.59, 8.31, 414.53])
  for (const [x, z] of [
    [269.88, 412.76],
    [271.94, 410.7],
    [273.64, 412.4],
    [271.59, 414.47],
  ])
    s.panel(frame, [x, z], [x + 0.055, z + 0.055], 5.84, 8.33)
}

function stair(s, { x, start }) {
  const lower = x - 1.05,
    upper = x + 1.05
  const end = start - tread * steps
  for (let i = 0; i < steps; i++) {
    const y = ((i + 1) * deck) / steps,
      z = start - i * tread
    s.flat(alloy, lower, z - tread, upper, z, y)
    s.panel(frame, [lower, z], [upper, z], y - deck / steps, y)
  }
  for (const u of [lower, upper]) {
    s.quad(sign.rail, [u, deck + 1.18, end], [u, deck, end], [u, 0, start], [u, 1.18, start])
    s.quad(frame, [u, deck, end], [u, deck - 0.23, end], [u, -0.23, start], [u, 0, start])
    // Guard the low end without making the upper landing solid.
    s.panel(frame, [u, start - 4.24], [u, start], 0, 0.085, true)
  }
  s.panel(sign.brace, [lower, start - 4.12], [upper, start - 4.12], 0, 2.08, true)
}

export function stand(root) {
  // The west flight and benches lie outside the approach from tennis.
  // Give them separate bounds so a phone can skip the entire wing.
  const s = panels(root),
    west = panels(root)
  const lip = section(0),
    back = section(aisle)
  for (let i = 0; i < 3; i++) {
    const a = lip[i],
      b = lip[i + 1]
    s.quad(0xa1a8aa, xyz(a, deck), xyz(b, deck), xyz(back[i + 1], deck), xyz(back[i], deck))
    s.panel(frame, a, b, deck - 0.16, deck)
    s.panel(sign.rail, a, b, deck, deck + 1.15)
  }
  for (const [points, h] of [
    [lip, deck],
    [back, deck],
    [section(aisle + rows * run), deck + rows * rise],
  ])
    for (const [x, z] of points) box(root, frame, x, h / 2, z, 0.16, h, 0.16)
  s.flat(treadColor, 262.85, 395.3, 275.4, 398, deck)
  s.flat(treadColor, 287.6, 410.1, 289.7, 413, deck)
  for (const [a, b] of [
    [
      [262.85, 398],
      [262.85, 395.3],
    ],
    [
      [262.85, 395.3],
      [275.4, 395.3],
    ],
    [
      [275.4, 395.3],
      [275.4, 398],
    ],
    [
      [264.95, 398],
      [273.16, 398],
    ],
    [
      [287.6, 410.1],
      [289.7, 410.1],
    ],
    [
      [289.7, 410.1],
      [289.7, 413],
    ],
  ]) {
    s.panel(frame, a, b, deck - 0.16, deck)
    s.panel(sign.rail, a, b, deck, deck + 1.15)
  }
  stair(west, flights[0])
  stair(s, flights[1])
  seats(s, west)
  west.install()
  s.install()
}
