import { box, labelPanel, mesh } from '../../art.js'

const steel = 0xb9c1bd
const ink = 0x132f51
const enamel = 0xe7e5db

// Projecting metal screens on the track. Flat strips keep the outline
// legible through the louvers without adding textures or cylinder batches.
function strip(g, c, x, y, z, w, h, angle = 0) {
  mesh(g, labelPanel, c, x, y, z, w, h).rotation.z = angle
}

function varsity(g, letter) {
  const strokes = {
    F: [
      [-0.85, 0, 0.9, 4.55],
      [0, 1.92, 3.7, 0.82],
      [1.48, 1.49, 0.74, 1.5],
      [0, 0.18, 2.2, 0.74],
      [0.77, 0.16, 0.55, 1.35],
      [-0.89, -1.98, 1.84, 0.72],
    ],
    I: [
      [0, 0, 0.96, 4.58],
      [0, 1.93, 2.6, 0.82],
      [0, -1.93, 2.6, 0.82],
    ],
    U: [
      [-1.35, 0.3, 0.88, 3.99],
      [1.35, 0.3, 0.88, 3.99],
      [-1.34, 1.95, 1.65, 0.79],
      [1.34, 1.95, 1.65, 0.79],
      [0, -1.95, 2.03, 0.83],
      [-1.09, -1.67, 1.18, 0.83, -0.78],
      [1.09, -1.67, 1.18, 0.83, 0.78],
    ],
  }
  for (const [x, y, w, h, a] of strokes[letter]) {
    strip(g, ink, x, 8.8 + y, 0.67, w + 0.32, h + 0.32, a)
    strip(g, enamel, x, 8.8 + y, 0.7, w, h, a)
  }
}

export function screen(g, i) {
  const w = g.span - 0.38
  box(g, steel, 0, 13.05, 0.34, w, 0.15, 0.56)
  box(g, steel, 0, 4.66, 0.34, w, 0.2, 0.61)
  box(g, 0xe9e6da, -g.span / 2, 8.85, 0.19, 0.34, 9.02, 0.5)
  for (const x of [-w / 2, w / 2]) strip(g, steel, x, 8.82, 0.59, 0.12, 8.54)
  for (let j = 1; j < 12; j++) {
    strip(
      g,
      j % 3 === 0 ? 0xd2d6d0 : 0x9aa8ac,
      w * (j / 12 - 0.5),
      8.85,
      0.52,
      j % 3 === 0 ? 0.105 : 0.054,
      8.25,
    )
  }
  for (const y of [5.05, 8.82, 12.63]) strip(g, steel, 0, y, 0.56, w, 0.074)
  if (i >= 3) varsity(g, 'FIU'[i - 3])
}
