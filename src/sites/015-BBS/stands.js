import { region } from './paint.js'
import { box, group } from '../../art.js'
import { backstop, deck, diagonal, flight, miter, wing } from './plan.js'
import { wall } from './surfaces.js'
const concrete = 0xcac8be,
  navy = 0x1d304a,
  cream = 0xede1c7

function rake(sheet, detail, art, point, ends, upper) {
  const row = (d, y, l, r) => {
    const inset = 0.09
    const a = point(l + inset, d + 0.34),
      b = point(r - inset, d + 0.34)
    const c = point(r - inset, d + 0.76),
      e = point(l + inset, d + 0.76)
    sheet.ground(navy, [a, b, c, e], y + 0.38)
    wall(art, 0xffffff, e, c, y + 0.02, y + 0.98, region('chairs'))
  }
  function line(s, color, d, b, t, a = ends(d)) {
    wall(s, color, point(a[0], d), point(a[1], d), b, t)
  }
  function strip(s, color, d, e, h) {
    const [l, r] = ends(d),
      [a, b] = ends(e)
    s.ground(color, [point(l, d), point(r, d), point(b, e), point(a, e)], h)
  }
  for (let i = 0; i < 5; i++) {
    const d = i * 0.9,
      y = 2.52 + i * 0.224
    line(sheet, 0x68737e, d, y - 0.224, y)
    strip(sheet, concrete, d, d + 0.9, y)
    const [l, r] = ends(d + 0.34)
    const gaps = upper ? [4.7, 13.65, 22.6] : [-4.64, 4.64]
    let start = l
    for (const aisle of gaps) {
      row(d, y, start, aisle - 0.54)
      start = aisle + 0.54
    }
    row(d, y, start, r)
    for (const aisle of gaps) {
      const a = point(aisle - 0.54, d + 0.46),
        b = point(aisle + 0.54, d + 0.46)
      detail.ground(0xe6dfca, [a, b, point(aisle + 0.54, d + 0.89), point(aisle - 0.54, d + 0.89)], y + 0.112)
      wall(detail, 0x939897, a, b, y, y + 0.112)
    }
  }
  line(sheet, 0x7a818a, 4.5, deck - 0.224, deck)
  if (upper) strip(sheet, 0xc8c5b9, 4.5, 7.7, deck)
  else {
    // Stop the aisle at the top step. A full slab would hide the final riser.
    const cut = backstop + flight.start - flight.count * flight.tread
    sheet.ground(
      0xc8c5b9,
      [
        point(ends(4.5)[0], 4.5),
        point(ends(4.5)[1], 4.5),
        point(ends(7.7)[1], 7.7),
        point(2.4, 7.7),
        point(2.4, cut),
        point(-2.4, cut),
        point(-2.4, 7.7),
        point(ends(7.7)[0], 7.7),
      ],
      deck,
    )
  }
  line(detail, navy, 4.49, deck + 0.86, deck + 0.94)
  for (let j = 0; j < 6; j++) {
    const [l, r] = ends(4.48),
      s = l + (j * (r - l)) / 6
    line(detail, navy, 4.49, deck, deck + 0.93, [s, s + 0.07])
  }
  if (!upper) return
  line(sheet, navy, 7.7, deck, 4.41)
  for (let i = 0; i < 8; i++) {
    const d = 7.7 + i * 0.84,
      y = 4.41 + i * 0.245
    if (i) line(sheet, 0x7c868e, d, y - 0.245, y)
    strip(sheet, 0xd0cfc7, d, d + 0.84, y)
    row(d, y, -miter * d, 4.16)
    for (const s of [5.24, 14.19, 23.14]) {
      const r = Math.min(s + 7.87, 31.1)
      sheet.ground(
        0xe2e1d7,
        [point(s, d + 0.25), point(r, d + 0.25), point(r, d + 0.61), point(s, d + 0.61)],
        y + 0.37,
      )
      line(detail, 0xb0babe, d + 0.25, y + 0.27, y + 0.37, [s, r])
    }
  }
  line(sheet, 0xe7e3d6, 14.42, 6.12, 7.21)
  strip(sheet, cream, 14.42, 14.7, 7.21)
}

function sideline(root, sheet, detail, art, west) {
  const point = (s, d) => wing(west, s, d)
  rake(sheet, detail, art, point, (d) => [-miter * d, 31.2], true)
  const block = (color, s, d, w, depth, b, t) => {
    const [x, z] = point(s, d)
    box(root, color, x, (b + t) / 2, z, west ? depth : w, t - b, west ? w : depth)
  }
  // A dark dugout cut into the first rows, with a deep roof below the aisle.
  for (const [a, b] of [
    [0, 11.4],
    [28.3, 31.2],
  ])
    block(navy, (a + b) / 2, 1.65, b - a, 3.3, 0, 2.42)
  block(0x3c4954, 19.85, 3.46, 16.9, 0.32, 0, 2.4)
  block(0xabb1ae, 19.85, 1.6, 16.9, 3.4, 2.26, 2.47)
  block(0x9d8569, 19.85, 2.64, 15.8, 0.51, 0, 0.46)
  block(0x233549, 19.85, -0.28, 14.2, 0.16, 0, 0.87)
  for (const s of [12.75, 17.5, 22.2, 26.95]) block(navy, s, -0.28, 0.07, 0.105, 0.8, 1.2)
  block(metal, 19.85, -0.28, 14.3, 0.09, 1.13, 1.2)

  const [a, b] = west ? [1.86, 9.78] : [9.78, 1.86]
  wall(art, 0xffffff, point(a, -0.036), point(b, -0.036), 0.48, 1.99, region('panthers'))
  wall(
    art,
    0xffffff,
    point(west ? 17.6 : 22, -0.389),
    point(west ? 22 : 17.6, -0.389),
    0.14,
    0.82,
    region('banner'),
  )
  for (const s of [4.7, 13.65, 22.6]) {
    for (const sign of [-1, 1]) {
      const near = point(s + sign * 0.55, 7.8),
        far = point(s + sign * 0.55, 14.36)
      const xyz = ([x, z], y) => [x, y, z]
      detail.quad(navy, xyz(near, 5.12), xyz(far, 7.04), xyz(far, 7.12), xyz(near, 5.2))
      for (let k = 0; k < 3; k++)
        wall(
          detail,
          navy,
          point(s + sign * 0.55, 7.8 + 3.2 * k),
          point(s + sign * 0.63, 7.8 + 3.2 * k),
          4.32 + 0.95 * k,
          5.2 + 0.95 * k,
        )
    }
  }
  // End wall, exterior parapet and blue band turn the two corners.
  block(cream, 15.52, 14.56, 31.36, 0.28, 0, 7.19)
  block(navy, 15.52, 14.74, 31.36, 0.13, 4.78, 6.22)
  block(cream, 31.14, 7.35, 0.13, 14.7, 0, 3.64)
  // L-shaped landings at the free ends of the banks. A clear return
  // below the north canopy joins the bullpen gate to the warning track.
  const top = west ? 2.84 : 3.95
  block(0xcac6bb, 32.31, 7.16, 2.22, 14.22, top - 0.23, top)
  block(0xcac6bb, 34.42, 1.52, 2.03, 2.92, top - 0.23, top)
  for (const d of [1.87, 11.75]) {
    block(navy, 33.27, d, 0.22, 0.22, 0, top)
    block(navy, 31.27, d, 0.14, 2.07, 0, 2.42)
  }
  for (const s of [32.25, 33.37]) block(metal, s, 6.73, 0.095, 13.4, top, top + 0.09)
  block(navy, 31.27, 7.13, 0.14, 3.5, 0.87, 2.37)
  block(0xd7d2c5, 31.39, 7.13, 0.29, 3.8, 0.85, 1.01)
  for (const s of [-0.02, 9.85, 19.7, 31.04]) {
    wall(detail, 0xbfc1bd, point(s - 0.048, 14.91), point(s + 0.048, 14.91), 0.12, 7.1)
  }
  for (const s of [6.81, 25.41]) {
    block(0x9b9787, s - 1.01, 14.88, 2.09, 0.42, 2.54, 2.69)
    block(0x323b49, s + 1.24, 14.79, 1.28, 0.18, 2, 2.38)
    block(0x535e6a, s + 1.24, 14.89, 1.21, 0.06, 2.16, 2.24)
  }
  for (const [d, h] of [
    [2.25, 3.34],
    [11.2, 6.2],
  ])
    block(cream, 31.13, d, 0.16, d < 3 ? 4.5 : 6.95, 3.24, h)
  for (const s of [-4.5, 1.5, 10.65, 19.8, 28.95]) {
    block(navy, s, 14.82, 0.38, 0.33, 0, 7.53)
  }
  for (const s of [5.8, 24.4]) {
    block(navy, s, 14.75, 1.88, 0.17, 0, 2.55)
    wall(detail, 0xa3a9a8, point(s - 0.024, 14.87), point(s + 0.024, 14.87), 0.1, 2.42)
  }
  for (const s of [0, 10, 20, 31]) {
    block(navy, s, 4.48, 0.08, 0.08, deck, deck + 0.91)
  }
}
const metal = 0x9ca3a8
export function stands(root, sheet, detail, art) {
  for (const west of [true, false]) sideline(root, sheet, detail, art, west)
  const point = (u, d) => diagonal(u, d - backstop)
  rake(sheet, detail, art, point, (d) => [-7.9 - miter * d, 7.9 + miter * d], false)
  const g = group(root, 426, 0, 833)
  g.rotation.y = -Math.PI / 4
  box(g, navy, 0, 1.16, -backstop + 0.08, 15.85, 2.32, 0.16)
  // Tubular rails and divided padding at the foot of the net.
  for (let k = -6; k <= 6; k += 2) {
    const p = diagonal(k, -backstop - 0.023)
    wall(detail, 0x293749, p, diagonal(k + 0.038, -backstop - 0.023), 0.14, 2.19)
  }
  for (const s of [-1, 1]) {
    const a = diagonal(s * 2.18, flight.start),
      b = diagonal(s * 2.18, flight.start - flight.tread * flight.count)
    const vec = ([x, z], h) => [x, h, z]
    detail.quad(navy, vec(a, 0.99), vec(b, deck + 0.99), vec(b, deck + 1.07), vec(a, 1.07))
    for (let j = 0; j <= 4; j++) {
      const d = flight.start - j * flight.tread * 5
      wall(
        detail,
        navy,
        diagonal(s * 2.18 - 0.04, d),
        diagonal(s * 2.18 + 0.04, d),
        (j * deck) / 4,
        (j * deck) / 4 + 1.04,
      )
    }
  }
  // The base riser also stops ground-level movement under the stairs.
  box(g, 0x797974, 0, 0.15, 1.8, 4.74, 0.3, 0.23)
  // Build the public flight and its landing from the same step pitch as bbsFloor.
  for (let j = 0; j < flight.count; j++) {
    const h = (deck * (j + 1)) / flight.count,
      d = flight.start - j * flight.tread
    const left = diagonal(-2.4, d),
      right = diagonal(2.4, d)
    wall(sheet, 0x838582, left, right, h - deck / flight.count, h)
    sheet.ground(
      concrete,
      [left, right, diagonal(2.4, d - flight.tread), diagonal(-2.4, d - flight.tread)],
      h,
    )
  }
  for (const s of [-1, 1]) {
    box(g, 0x999b98, 6.5 * s, deck - 0.12, -3.61, 8.2, 0.24, 0.66)
    box(g, navy, s * 2.46, 1.85, -0.7, 0.15, 3.7, 6.79)
  }
}
