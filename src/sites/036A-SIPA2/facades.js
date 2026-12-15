import { box, group, label } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { base, decks, high, link, podium } from './plan.js'

export const precast = 0xe1d1c1
const aluminum = 0xb4c1bf,
  reveal = 0x566364,
  lintel = 0xccbeae

// Local X follows the wall to the viewer's right. The bands wrap at
// the folds but stop short of the concrete webs between the two towers.
function wall(p, a, b) {
  return face(p, ...a, Math.atan2(a[1] - b[1], b[0] - a[0]))
}
function glass(g, a, b, y, h, transom = 0) {
  const x = (a + b) / 2,
    w = b - a
  box(g, glazing, x, y + h / 2, 0.018, w, h, 0.062)
  if (transom) box(g, aluminum, x, y + transom, 0.068, w, 0.061, 0.07)
}
function band(g, a, b, y, h, transom = 0) {
  glass(g, a, b, y, h, transom)
  const x = (a + b) / 2
  box(g, precast, x, y - 0.058, 0.091, b - a, 0.115, 0.21)
  box(g, lintel, x, y + h + 0.067, 0.092, b - a, 0.135, 0.22)
}

function doors(g, x, surround = false, w = 1.85) {
  const z = surround ? 0.22 : 0.1
  box(g, reveal, x, 1.2, z, w + 0.16, 2.4, 0.16)
  box(g, glazing, x, 1.18, z + 0.082, w, 2.27, 0.05)
  if (w > 1.3) box(g, aluminum, x, 1.18, z + 0.13, 0.11, 2.32, 0.064)
  box(g, aluminum, x, 2.37, z + 0.13, w + 0.1, 0.1, 0.08)
  for (const s of [-1, 1]) {
    box(g, aluminum, x + (s * w) / 2, 1.21, z + 0.13, 0.078, 2.35, 0.08)
    if (w > 1.3 || s === 1)
      box(g, 0xdce1da, x + s * (w > 1.3 ? 0.122 : 0.36), 1.11, z + 0.216, 0.048, 0.48, 0.096)
    if (surround) box(g, precast, x + s * (w / 2 + 0.18), 1.4, 0.53, 0.29, 2.8, 1.13)
  }
  if (surround) {
    box(g, precast, x, 2.9, 0.65, w + 0.8, 0.29, 1.36)
    box(g, 0xf8f1d4, x, 2.74, 0.84, 1.08, 0.035, 0.11)
    box(g, 0x25415a, x - w / 2 - 0.18, 1.45, 1.104, 0.21, 0.18, 0.026)
  }
}

function prow(p) {
  const [, left, inside, right, tip, elbow] = high
  const north = wall(p, tip, right)
  const shoulder = wall(p, left, high[0])
  const cheek = wall(p, inside, left)
  const court = wall(p, elbow, tip)
  const inner = wall(p, high[6], elbow)
  const back = wall(p, high[10], high[0])
  // The lower tip is sliced back to expose the tall, shaded lobby wall.
  const wedge = group(north)
  wedge.rotation.x = Math.PI / 2
  mass(
    wedge,
    [
      [0, -8.85],
      [4.34, 0],
      [5.24, 0],
      [5.24, -8.85],
    ],
    -0.23,
    0.14,
    precast,
  )
  // A diagonal prism avoids indexing the inclined trim as a vertical post.
  mass(
    wedge,
    [
      [-0.08, -8.85],
      [4.26, 0],
      [4.42, 0],
      [0.08, -8.85],
    ],
    -0.27,
    0.16,
    reveal,
  )
  for (const y of decks.slice(2)) {
    band(north, 0, 4.92, y + 0.78, 2.86, 1.08)
    for (const x of [1.64, 3.28]) box(north, aluminum, x, y + 2.21, 0.07, 0.065, 2.86, 0.091)
    glass(cheek, 0, 3.07, y + 0.78, 2.86, 1.08)
    glass(shoulder, 0, 3.1, y + 0.78, 2.86, 1.08)
    glass(shoulder, 5.42, 8.98, y + 0.78, 2.86, 1.08)
    band(court, 0, 31.7, y + 1.03, 1.99)
    band(court, 34.85, 44.08, y + 0.78, 2.86, 1.08)
    band(inner, 0.9, 27.5, y + 1.03, 1.99)
    band(back, 2.15, 58.04, y + 0.88, 2.21)
  }
  for (const x of [4.96, 7.17]) box(north, 0xad9f92, x, 15.84, 0.056, 0.034, 14.45, 0.045)
  label(north, 'FIU', 2.52, 21.99, 0.191, 4.38, 2.18, 0, null, '#847769', 'Georgia')
  label(north, 'FIU', 2.48, 22.04, 0.208, 4.38, 2.18, 0, null, '#d4bda4', 'Georgia')
  glass(cheek, 0.03, 3.05, 0.1, 7.97, 3.19)
  glass(shoulder, 0, 3.1, 0.1, 7.97, 3.19)
  glass(shoulder, 5.42, 8.98, 0.1, 3.94, 3.19)
  glass(shoulder, 5.42, 8.98, 5.38, 1.97)
}

function arcade(p) {
  const front = wall(p, base[1], base[0])
  glass(front, 0.05, 27.36, 0.1, 3.96, 3.18)
  band(wall(p, podium[1], podium[0]), 0, 29.73, 5.38, 1.97)
  band(face(p, 864.5, 534.2, -Math.PI / 2), 1.88, 43.2, 5.38, 1.97)
  const service = face(p, 866.75, 536.5, -Math.PI / 2)
  for (const [a, b] of [
    [0.2, 5.9],
    [10, 24.6],
    [29, 33],
    [37.5, 46.3],
  ])
    glass(service, a, b, 0.11, 3.88, 3.15)
  for (const x of [3.54, 13.55, 16.46]) doors(service, x)
  const entrance = face(p, 908.6, 547.6, Math.PI / 2)
  glass(entrance, 0.05, 9.45, 0.08, 8.27, 3.23)
  doors(entrance, 0.9, true)
  const diagonal = wall(p, base[8], base[7])
  glass(diagonal, 0, 12.56, 0.09, 3.98, 3.18)
  const gallery = wall(p, base[9], base[8])
  glass(gallery, 0.03, 20.93, 0.08, 3.97, 2.6)
  doors(gallery, 2.1)
  doors(gallery, 18.25, false, 1)
  const upper = wall(p, podium[8], podium[7])
  const inset = face(upper, 0, -1.85)
  glass(inset, 1.3, 21.15, 4.62, 3.64, 2.56)
  for (const [a, b] of [
    [0, 11.68],
    [14.38, 22.45],
  ]) {
    for (const y of [decks[1], decks[2]]) box(upper, precast, (a + b) / 2, y + 0.51, 0.01, b - a, 1.07, 0.22)
  }
  label(upper, 'FIU', 2.15, 4.98, 0.143, 1.55, 0.73, 0, null, '#67625b', 'Georgia')
  label(upper, 'School of International & Public Affairs', 7.1, 4.98, 0.143, 7.94, 0.47, 0, null, '#67625b')
}

function south(p) {
  const g = face(p, 865.2, 586.95)
  for (const y of decks.slice(1)) band(g, 1.05, 51.75, y + 0.96, 2.18)
  glass(g, 3.06, 47.9, 0.14, 3.88, 3.04)
  const end = face(p, link.x, link.z, Math.PI / 2)
  for (const y of decks.slice(1)) {
    box(end, reveal, 0, y + 1.25, 0.034, 1.78, 2.5, 0.085)
    box(end, glazing, 0, y + 1.245, 0.082, 1.47, 2.25, 0.055)
  }
  const exit = wall(p, base[12], base[11])
  doors(exit, 1.54, false, 1.55)
}

export function facades(p) {
  prow(p)
  arcade(p)
  south(p)
}
