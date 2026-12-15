import { box, group, label, white } from '../../art.js'
import { bronze, concrete, face, mass, windowGrid } from '../../core-art.js'
import { benches, doors } from '../../plazas.js'
import { glazing } from '../../materials.js'
import { GL, mallColumns } from './plan.js'
import { arch, stone, tower } from './tower.js'
import { approaches } from './approaches.js'

const pi = Math.PI
const reveal = 0x81776b

// Repeated openings along the east walk and under the low auditorium.
// A shared corner needs only one post, especially where CW4 turns in.
function gallery(g, span, count, start, end) {
  const pitch = span / count
  for (let i = 0; i <= count; i++) {
    const x = (i - count / 2) * pitch
    if ((i || start) && (i < count || end)) {
      box(g, stone, x, 3.18, 0, 0.61, 6.36, 0.68)
      box(g, concrete, x, 0.31, 0, 0.71, 0.62, 0.76)
    }
    if (i < count) arch(g, x + pitch / 2, 4.82, -0.35, pitch - 0.57, 1.16, 0.7)
  }
  box(g, stone, 0, 6.42, 0, span + 0.62, 0.36, 0.72)
}

function mall(root) {
  const g = group(root, 1171.9, 0, 509.6)
  // Two rows of columns frame the east-west walk. The central pair of
  // bays opens up across the full passage between the opposing doors.
  box(g, 0xb5aa96, 0, 6.75, 0, 57.9, 0.23, 19.3)
  for (const [x, z] of mallColumns) {
    const pier = Math.abs(x - 1171.9) > 32
    box(root, 0xaca491, x, 0.33, z, pier ? 1.45 : 0.82, 0.66, pier ? 0.96 : 0.82)
    // The end positions carry the full-depth arch jambs in portal().
    if (pier) continue
    box(root, stone, x, 3.35, z, 0.74, 6.7, 0.74)
    box(root, concrete, x, 6.34, z, 1.16, 0.65, 1.17)
    if (z < 509) {
      box(root, stone, x, 6.53, 509.6, 0.48, 0.45, 19.9)
      if (x < 1200) {
        for (const dz of [-2.85, 2.85]) box(root, 0xffedcd, x + 2.38, 6.56, 509.6 + dz, 2.34, 0.16, 0.25)
      }
    }
  }
  for (const s of [-1, 1]) {
    box(g, stone, 0, 6.49, s * 4.8, 58, 0.53, 0.59)
    windowGrid(g, s * 15.85, 3.26, -9.33, 23.97, 5.52, 12, 2, reveal, 0.13)
    box(g, bronze, s * 15.85, 0.24, -9.26, 24, 0.47, 0.17)
    // Return glazing follows the angled entrance walls of the hall.
    const [a, b] = s < 0 ? GL[1].slice(1, 3) : GL[1].slice(-3, -1)
    const angle = Math.atan2(a[1] - b[1], b[0] - a[0])
    const side = face(root, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, angle)
    windowGrid(side, 0, 3.2, 0.1, 4.27, 5.42, 3, 2, reveal, 0.1)
  }
  for (const dz of [-2.85, 2.85]) box(g, 0xffedcd, 2.38, 6.56, dz, 2.34, 0.16, 0.25)
  windowGrid(g, 0, 3.24, -9.32, 7.65, 6.24, 4, 2, concrete)
  doors(g, 0, -9.05, 2)
  label(g, 'GREEN LIBRARY', 0, 4.12, -8.81, 5.27, 0.79)
  const auditorium = face(root, 1171.9, 518.58, pi)
  windowGrid(auditorium, 0, 3.21, 0, 28.5, 5.94, 15, 2, 0xa79984)
  doors(auditorium, 0, 0.21, 3)
  label(auditorium, 'GL 100', 0, 4.24, 0.38, 3.9, 0.87)
  benches(g, 18.3, 7.34)
}

function auditorium(root) {
  box(root, stone, 1171.9, 9.51, 537, 46.1, 5.78, 34.78)
  box(root, 0xc4beb1, 1171.9, 12.42, 537, 46.25, 0.26, 34.94)
  for (const s of [-1, 1]) {
    const side = face(root, 1171.9 + s * 22.6, 542, (s * pi) / 2)
    // At the northeast corner the shared walk already has a post.
    gallery(side, 24, 3, s < 0, false)
    for (let j = -1; j <= 1; j++) box(side, glazing, j * 8, 9.41, 0.49, 1.78, 2.24, 0.23)
  }
  const south = face(root, 1171.9, 554)
  // Odd bay count puts an opening on axis with the red doors.
  gallery(south, 45.2, 9, true, true)
  box(south, 0x704538, 0.7, 4.02, -2.79, 10.61, 0.47, 0.46)
  box(south, 0x8e3024, 0.7, 1.89, -2.94, 10.53, 3.78, 0.21)
  for (let i = -3; i <= 3; i++) {
    const x = 0.7 + i * 1.48
    box(south, 0xb8412a, x, 1.81, -2.79, 1.39, 3.51, 0.12)
    box(south, glazing, x, 2.24, -2.7, 0.75, 1.1, 0.09)
    box(south, 0xc2ad95, x, 1.18, -2.64, 0.85, 0.078, 0.12)
  }
  for (let i = -4; i <= 4; i++) box(south, glazing, i * 5.02, 9.43, 0.46, 1.61, 2.07, 0.21)
}

// Inset upper lights over the sheltered terrace. The wall behind the
// pillars stops short at each end to leave the side walks open.
function lakeWing(root, x, width, bays) {
  const g = face(root, x, 437.54, pi)
  const pitch = width / bays
  for (let j = 0; j <= bays; j++) {
    const u = width / 2 - j * pitch
    box(g, stone, u, 3.26, -0.38, 0.72, 6.52, 0.8)
    if (j === bays) continue
    const mid = u - pitch / 2
    windowGrid(g, mid, 8.04, 0.24, 5.65, 3.8, 4, 2, 0x9d9c90, 0.12)
    arch(g, mid, 9.09, 0.35, 5.82, 1.06, 0.34)
    box(g, stone, u, 9.01, 0.13, 1.86, 3.06, 0.39)
    box(g, 0x635f54, u, 9.14, 0.36, 0.7, 0.68, 0.11)
    // Stop the infill and rear supports at the inset ground wall.
    // The first and last openings turn the corner into the side walks.
    const worldX = x - mid
    if (worldX < 1132 || worldX > 1220) continue
    box(g, 0xa85839, mid, 2, -4.36, 5.85, 4, 0.16)
    box(g, glazing, mid, 2.14, -4.26, 1.28, 1.4, 0.11)
    if (x - u > 1129.6 && x - u < 1223) box(g, stone, u, 3.17, -3.98, 0.62, 6.34, 0.64)
  }
  box(g, stone, 0, 5.85, 0.12, width, 0.63, 0.88)
}

function lakeFront(root) {
  lakeWing(root, 1142.2, 30.5, 3)
  lakeWing(root, 1208.06, 38.18, 4)
  const g = face(root, 1171.9, 445.75, pi)
  // Recess the entrance all the way to the courtyard back wall.
  windowGrid(g, 0, 7.77, -8.12, 18.56, 15.45, 8, 5, white, 0.19)
  doors(g, 0, -7.93, 3)
  label(g, 'STEVEN AND DOROTHEA GREEN LIBRARY', 0, 3.74, -7.61, 8.74, 0.54, 0, null, '#302e2c')
  arch(g, 0, 13.53, -7.84, 9.2, 2.01, 7.98)
  box(g, stone, 0, 17.42, -3.82, 10.78, 2.63, 8.04)
  for (const s of [-1, 1]) {
    box(g, stone, s * 4.94, 8.34, -3.91, 0.74, 16.68, 8.07)
    box(g, stone, s * 7.65, 12.33, -3.6, 4.88, 11.81, 4.91)
    windowGrid(g, s * 7.45, 8.18, -1.07, 4.14, 3.62, 2, 2, 0x9d9c90, 0.12)
    box(g, stone, s * 9.57, 3.29, -2, 0.69, 6.58, 0.77)
    box(g, stone, s * 16.9, 14.13, 2.1, 14.5, 8.04, 3.91)
    for (const dx of [0, 5.2]) box(g, glazing, s * (12.8 + dx), 14.76, 4.1, 1.9, 1.94, 0.16)
    box(g, glazing, s * 7.44, 13.14, -1.04, 1.88, 1.95, 0.3)
    windowGrid(g, s * 12.05, 8.18, 3.56, 4.61, 3.65, 2, 2, concrete, 0.12)
    box(g, stone, s * 12.06, 6.17, 0, 5.14, 0.59, 7.16)
    box(g, stone, s * 12.06, 8.2, 1.94, 5.14, 3.97, 3.02)
    box(g, stone, s * 9.95, 5.24, 3.2, 0.74, 10.48, 0.74)
  }
}

function podium(root) {
  for (const [x, z, w, d] of [
    [1176.9, 475.785, 101.2, 42.59],
    [1142.1, 445.98, 31.6, 17.02],
    [1206.85, 445.98, 41.3, 17.02],
  ]) {
    box(root, stone, x, 9.42, z, w, 5.99, d)
    box(root, 0xc9c4b9, x, 12.45, z, w, 0.33, d)
  }
  for (const s of [-1, 1]) {
    const wing = face(root, s > 0 ? 1227.15 : 1126.65, 467.32, (s * pi) / 2)
    if (s > 0) {
      gallery(wing, 58.35, 10, true, false)
      windowGrid(wing, 0, 3.19, -3.66, 51, 5.34, 25, 2, reveal, 0.12)
    } else {
      windowGrid(wing, 0, 5.2, -2.27, 48, 2.13, 18, 1, concrete, 0.13)
      for (let j = -3; j <= 3; j++) {
        if (j > -3) box(wing, stone, j * 9.69, 3.23, -0.39, 0.72, 6.46, 0.74)
        if (j < 3) {
          const x = (j + 0.5) * 9.69
          box(wing, 0x9a553e, x + (j === -3 ? 1.04 : 0), 2, -2.26, j === -3 ? 4.14 : 6.23, 4, 0.25)
          windowGrid(wing, x, 8.52, 0.45, 5.82, 3.13, 4, 2, 0x969489, 0.13)
          arch(wing, x, 9.15, 0.54, 5.96, 1.09, 0.35)
        }
      }
    }
    for (let j = -5; j <= 5; j++) {
      if (s < 0 && j % 2 !== 0) continue
      box(wing, glazing, 4.85 * j, 9.36, 0.39, 1.53, 2.57, 0.21)
      box(wing, stone, 4.85 * j, 7.98, 0.4, 1.89, 0.19, 0.55)
    }
  }
}

export function greenLibrary(root, plant) {
  for (const [i, ring] of GL.entries()) mass(root, ring, 0, i === 0 ? 6.47 : 6.71, stone)
  tower(root)
  podium(root)
  mall(root)
  lakeFront(root)
  auditorium(root)
  approaches(root, plant)
}
