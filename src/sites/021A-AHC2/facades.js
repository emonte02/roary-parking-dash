import { box, label } from '../../art.js'
import { face } from '../../core-art.js'
import { half, silver, pearl, alloy } from '../../health-art.js'
import { glazing } from '../../materials.js'

export const panel = 0xd1d4db
const seam = 0xa4a9ae
const sea = 0x65a49e
const tint = 0x28615f
const floors = [6.87, 11.14, 15.41, 19.68, 23.95]

// A continuous recessed pane behind a row of raised concrete panels.
// Each gap is [center, width, divisions]. No glass across the end returns.
function openings(g, width, y, height, gaps, depth = 0.165, finish = panel) {
  const end = width / 2
  box(g, glazing, 0, y, 0.04, width - 0.12, height + 0.06, 0.085)
  let start = -end
  for (const [x, w, n = 1] of gaps) {
    const left = x - w / 2
    box(g, finish, (start + left) / 2, y, depth / 2, left - start, height, depth)
    for (let i = 1; i < n; i++) box(g, silver, left + (w * i) / n, y, 0.115, 0.055, height, 0.09)
    start = x + w / 2
  }
  box(g, finish, (start + end) / 2, y, depth / 2, end - start, height, depth)
  // Carry the infill to the next floor joint. Only the reveal casts
  // a shadow, not a projecting shelf along the full wall.
  const course = (4.25 - height) / 2
  for (const s of [-1, 1]) box(g, finish, 0, y + (s * (height + course)) / 2, depth / 2, width, course, depth)
}

function joints(g, width, depth = 0.015) {
  for (let j = 0; j <= 5; j++) box(g, seam, 0, 4.44 + j * 4.27, depth, width, 0.042, 0.05)
}

// Slim aluminum frames and alternating opaque green risers at the stairs.
function curtain(g, x, bottom, w, n, levels) {
  box(g, tint, x, (bottom + 26.34) / 2, 0.045, w, 26.34 - bottom, 0.1)
  for (const y of levels) {
    box(g, glazing, x, y, 0.11, w, 2.85, 0.07)
    box(g, sea, x, y + 1.94, 0.11, w, 1.01, 0.085)
    for (const offset of [-1.47, -0.48, 0.5, 1.47]) box(g, silver, x, y + offset, 0.18, w, 0.066, 0.09)
  }
  for (let j = 0; j <= n; j++)
    box(
      g,
      j === n || !j ? pearl : silver,
      x + w * (j / n - 0.5),
      (26.4 + bottom) / 2,
      0.18,
      !j || j === n ? 0.16 : 0.06,
      26.4 - bottom,
      0.15,
    )
}

function entrance(g, x, w) {
  box(g, alloy, x, 1.88, 0.035, w + 0.12, 3.76, 0.11)
  box(g, glazing, x, 1.88, 0.095, w, 3.66, 0.095)
  for (const u of [-w / 2, -1, 0, 1, w / 2]) box(g, silver, x + u, 1.88, 0.17, 0.062, 3.68, 0.092)
  for (const y of [0.14, 2.52, 3.72]) box(g, silver, x, y, 0.175, w, 0.1, 0.105)
  for (const s of [-1, 1]) box(g, pearl, x + 0.14 * s, 1.25, 0.27, 0.052, 0.64, 0.088)
}

function roofRail(g, w) {
  for (let i = 0; i <= 4; i++) box(g, silver, (i / 4 - 0.5) * w, 27.1, 0, 0.047, 0.94, 0.047)
  for (const y of [26.9, 27.2, 27.55]) box(g, silver, 0, y, 0, w, 0.048, 0.053)
}

export function bridgeEnd(g) {
  // Campus south is the chamfer between the two diagonal elevations.
  const chamfer = face(g, 51.75, 23.85, Math.PI / 4)
  joints(chamfer, 7.76, 0.16)
  for (const y of floors)
    openings(chamfer, 7.76, y, 0.96, [
      [-1.27, 0.94],
      [1.27, 0.94],
    ])
  openings(
    chamfer,
    7.76,
    2.55,
    0.96,
    [
      [-1.27, 0.94],
      [1.27, 0.94],
    ],
    0.19,
    0xbabdc0,
  )

  // The connector lands on this return. Small paired lights above the
  // deck give way to full-height green glass at the top floor only.
  const side = face(g, 54.5, 17.325, half)
  entrance(side, 2.1, 2.85)
  joints(side, 7.55, 0.16)
  for (const y of floors.slice(2, 4))
    openings(side, 7.55, y, 0.93, [
      [-1.67, 0.91],
      [0.93, 0.91],
    ])
  curtain(side, -0.16, 21.71, 6.28, 4, [23.95])
  roofRail(side, 7.5)

  const tower = face(g, 58.1, 6.3, half)
  curtain(tower, -5.67, 0.15, 2.91, 1, [2.6, ...floors])
  roofRail(face(g, 58.1, 12.05, half), 2.94)
  curtain(face(g, 56.38, 2.1, Math.PI), 0, 0.1, 3.4, 2, [2.6, ...floors])
  box(tower, panel, 0, 15.05, -0.43, 8.4, 30.1, 1.29)
  joints(tower, 8.4, 0.22)
  for (const x of [-1.42, 1.42]) box(tower, 0xb7bac1, x, 13.6, 0.22, 0.03, 27.2, 0.035)
  box(tower, 0x959aa5, 0, 28.46, 0.245, 8.4, 2.44, 0.17)
  box(tower, alloy, 0, 27.2, 0.25, 8.39, 0.07, 0.26)
  box(tower, pearl, 0, 30.11, -0.43, 8.48, 0.075, 1.36)
  for (const [str, y, w] of [
    ['Herbert Wertheim', 28.98, 7.94],
    ['College of Medicine', 27.98, 8.6],
  ]) {
    label(tower, str, 0.04, y - 0.075, 0.36, w, 1.07, 0, null, '#434b57')
    label(tower, str, 0, y, 0.39, w, 1.07, 0, null)
  }
}

export function court(g) {
  const f = face(g, 24, 26.6)
  joints(f, 48, 0.16)
  const wide = Array.from({ length: 7 }, (_, i) => [6.6 + i * 6.3 - 24, 4.58, 4])
  // The western half steps out above the lower window banks.
  box(f, panel, -10.9, 20.13, 0.55, 19.5, 13.1, 1.14)
  box(f, silver, -10.9, 26.69, 0.58, 19.7, 0.1, 1.26)
  const west = face(f, -10.9, 1.12)
  const east = face(f, 11.6, 0)
  for (const [j, y] of floors.entries()) {
    if (j < 2) openings(f, 48, y, 1.87, wide)
    else {
      openings(
        west,
        19.5,
        y,
        1.89,
        j === 2
          ? [
              [-6.3, 4.6, 4],
              [0, 4.6, 4],
              [6.3, 4.6, 4],
            ]
          : Array.from({ length: 6 }, (_, i) => [(i - 2.5) * 3.15, 1.61, 2]),
      )
      openings(
        east,
        25.5,
        y,
        1.87,
        j === 2
          ? [
              [-10.05, 4.52, 4],
              [-3.75, 4.52, 4],
              [2.55, 4.52, 4],
              [8.85, 4.52, 4],
            ]
          : Array.from({ length: 7 }, (_, i) => [(i - 3) * 3.15, 1.61, 2]),
      )
      box(west, seam, 0, y - 2.4, 0.16, 19.5, 0.045, 0.04)
    }
  }

  box(g, 0x8e9198, 24, 4.19, 24.78, 48, 0.12, 3.63)
  box(g, panel, 24, 4.09, 26.39, 48, 0.4, 0.43)
  const ground = face(g, 0, 23)
  for (let i = 0; i < 8; i++) {
    const x = 3.46 + i * 6.3
    box(g, panel, x, 2.13, 26.12, 0.67, 4.26, 0.7)
    box(g, 0x92979a, x, 0.21, 26.12, 0.71, 0.42, 0.75)
  }
  for (const [x] of wide) {
    box(ground, glazing, x + 24, 1.99, 0.04, 2.47, 2.85, 0.1)
    box(ground, silver, x + 24, 1.99, 0.12, 0.087, 2.89, 0.08)
    box(ground, panel, x + 24, 0.54, 0.09, 2.64, 0.11, 0.26)
  }
  entrance(ground, 2.15, 3.1)
}

export function north(g) {
  const end = face(g, -5.6, 17.97, -half)
  curtain(end, 0, 4.18, 7.33, 4, floors)
  entrance(end, -0.42, 4.48)
  const corner = face(g, 0, 6.51, -half)
  joints(corner, 13, 0.16)
  for (const y of floors)
    openings(corner, 13, y, 1.87, [
      [-3.1, 1.65, 2],
      [0, 1.65, 2],
      [3.1, 1.65, 2],
    ])
  // Five broad laboratory groups set in a projecting surround on just
  // the two middle storeys. Single windows continue around both ends.
  const lab = face(g, 20.1, 0, Math.PI)
  const surround = face(lab, 0, 0.17)
  box(lab, panel, 0, 13.27, 0.083, 31.4, 8.54, 0.17)
  const narrow = [
    [2.2, 0, 4.4],
    [38.4, 0, 5.2],
    [47.78, -0.55, 13.55],
  ]
  for (const [u, z, w] of narrow) {
    const side = face(g, u, z, Math.PI)
    joints(side, w, 0.16)
    for (const y of floors) openings(side, w, y, 0.94, [[u > 41 ? 5.14 : 0, 0.91]])
  }
  for (const [i, y] of floors.entries()) {
    const broad = i === 1 || i === 2
    const count = i ? 5 : 10
    const gaps = Array.from({ length: count }, (_, j) => [
      (j - (count - 1) / 2) * (i ? 6.32 : 3.15),
      broad ? 4.93 : i ? 1.68 : 0.82,
      broad ? 4 : i ? 2 : 1,
    ])
    openings(broad ? surround : lab, 31.4, y, broad ? 1.78 : i ? 1.72 : 0.84, gaps)
  }
  for (const y of [9, 17.54]) box(surround, panel, 0, y, 0, 31.4, 0.13, 0.34)
}
