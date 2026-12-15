import * as T from 'three'
import { box, group, label, mesh, white } from './art.js'
import { glazing } from './materials.js'
import { groundPlans, mallColumns } from './core-plans.js'
import { concrete, face, mass, windowGrid } from './core-art.js'
import { benches, doors, paving } from './plazas.js'
import { arcade } from './architecture.js'

const stone = 0xe9e3d5,
  pi = Math.PI
// Roll the arch down to the spandrel, preserving the real opening below.
function arch(g, x, y, z, width, rise, depth) {
  const w = width / 2
  const shape = new T.Shape()
  shape.moveTo(-w, 0)
  shape.bezierCurveTo(-w * 0.75, (rise * 4) / 3, w * 0.75, (rise * 4) / 3, w, 0)
  shape.lineTo(w, rise + 0.62)
  shape.lineTo(-w, rise + 0.62)
  shape.closePath()
  const geo = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 16 })
  mesh(g, geo, stone, x, y, z)
}
function portal(root, side) {
  const p = face(root, 1171.9 + side * 34.5, 509.6, (side * pi) / 2)
  box(p, stone, 0, 24.54, -2.6, 15.2, 34.44, 5.4)
  windowGrid(p, 0, 11.92, 0.28, 12.5, 9.21, 7, 2, 0x788a8c, 0.115)
  arch(p, 0, 12, 0.2, 12.5, 4.8, 1.36)
  box(p, 0xc9bdab, 0, 7.64, 0.9, 12.55, 0.72, 2.77)
  label(p, 'STEVEN AND DOROTHEA GREEN LIBRARY', 0, 7.65, 2.32, 11.94, 0.58, 0, null, '#242832')
  for (const sign of [-1, 1]) {
    const x = sign * 9.27
    box(p, stone, x, 18.86, -4.23, 6.04, 37.72, 11.61)
    box(p, white, x, 37.82, -4.25, 6.4, 0.34, 12.04)
    box(p, stone, sign * 6.52, 9.08, 1.34, 0.65, 18.16, 0.83)
    for (let j = 0; j < 6; j++) {
      const y = 5.94 + j * 5.34
      box(p, glazing, x, y, 1.6, 1.47, 2.58, 0.21)
      box(p, white, x, y - 1.31, 1.7, 1.78, 0.2, 0.54)
    }
  }
  windowGrid(p, 0, 28.07, 0.4, 12.49, 18.85, 6, 6, white, 0.34)
  label(p, 'FIU', 0, 39.65, 0.35, 10.49, 4.22, 0, null, '#112950', 'Georgia')
}
function mall(root, plant) {
  const g = group(root, 1171.9, 0, 509.6)
  paving(g, 0, 0, 145, 12.3)
  box(g, 0xd4c5af, 0, 0.011, 0, 68.6, 0.068, 20)
  box(g, 0xba9074, 0, 0.052, 0, 141, 0.016, 7.5)
  for (let i = -14; i <= 14; i++) box(g, 0xe3d5c2, 4.83 * i, 0.067, 0, 0.18, 0.018, 7.5)
  // The north and south walls are 18.5 metres apart. The two rows
  // of freestanding columns flank the central east-west walking route.
  box(g, 0xb5aa96, 0, 7.32, 0, 69, 0.41, 20.1)
  for (const [x, z] of mallColumns) {
    const pier = Math.abs(x - 1171.9) > 32
    box(root, stone, x, 3.6, z, pier ? 1.38 : 0.74, 7.2, pier ? 0.88 : 0.74)
    box(root, 0xaca491, x, 0.33, z, pier ? 1.45 : 0.82, 0.66, pier ? 0.96 : 0.82)
    box(root, concrete, x, 6.71, z, 1.19, 0.75, 1.17)
    if (z < 509) {
      box(root, stone, x, 7, 509.6, 0.54, 0.63, 19.9)
      box(root, 0xffeacf, x, 6.65, 509.6, 0.3, 0.063, 2.46)
    }
  }
  for (const s of [-1, 1]) {
    box(g, stone, 0, 7, s * 4.8, 68, 0.66, 0.59)
    windowGrid(g, s * 15.85, 3.62, -9.3, 23.97, 5.49, 12, 2, 0x81776b, 0.13)

    for (let j = 0; j < 4; j++) {
      const x = 1171.9 + s * (41.1 + j * 7.35)
      for (const f of [-1, 1]) {
        plant(0, x, 509.6 + f * 7.86, 12.38 + (j % 3))
        for (let d = -2; d <= 2; d++) plant(f < 0 ? 2 : 3, x + d, 509.6 + f * 7.86, 1.04)
      }
    }
    portal(root, s)
  }
  for (let i = -2; i <= 2; i++) box(g, 0x91624c, 0, 0.068, i * 1.55, 137, 0.01, 0.034)
  doors(g, 0, -9.25, 2)
  const auditorium = face(root, 1171.9, 518.58, pi)
  windowGrid(auditorium, 0, 3.9, 0, 28.5, 5.94, 15, 2, 0xa79984)
  doors(auditorium, 0, 0.18, 3)
  label(auditorium, 'GL 100', 0, 4.24, 0.38, 3.9, 0.87)
  benches(g, 17, 7.34)
}

function lakeFront(root, plant) {
  // The central library rises well above the two lower lakeside wings.
  const g = face(root, 1171.9, 446, pi)
  box(g, stone, 0, 15.1, -24.4, 50, 30.2, 42.3)
  box(g, stone, 0, 22.5, -2.6, 50, 15.2, 5.42)
  box(g, stone, 0, 30.66, -23, 48.7, 0.98, 42.22)
  box(g, concrete, 0, 32, -22, 15.2, 2.66, 35)
  for (const s of [-1, 1]) {
    box(g, stone, s * 12.21, 7.52, -1.03, 4.77, 15.04, 7.49)
    box(g, stone, s * 15.87, 8.9, -2.79, 3.94, 12.08, 9.01)
  }
  for (const x of [-12.9, 0, 12.9]) {
    windowGrid(g, x, 22.21, 0.22, 8.88, 14.38, 4, 5, white, 0.35)
    arch(g, x, 27.55, 0.53, 8.94, 1.74, 0.73)
    for (const side of [-1, 1]) box(g, stone, x + side * 4.7, 21.46, 0.6, 0.69, 16.61, 1.64)
  }
  for (const s of [-1, 1]) {
    box(g, stone, s * 6.5, 23.55, 1.25, 2.74, 16.38, 3.38)
    box(g, 0x777c71, s * 6.5, 24.73, 2.99, 2.14, 13.64, 0.16)
    box(g, stone, s * 21.24, 20.3, 2.93, 6.9, 17.32, 6.79)
    for (let j = 0; j < 3; j++) box(g, glazing, s * 21.24, 17.1 + 4.23 * j, 6.37, 1.09, 1.6, 0.11)
    const w = s > 0 ? 31.7 : 41.2
    const wing = face(root, s > 0 ? 1142.2 : 1206.8, 441.75, pi)
    windowGrid(wing, 0, 5.43, 0, w, 3.16, Math.round(w / 1.6), 1, 0x8f9b96)
    for (let j = 0; j < w / 4.8; j++) {
      const x = w / 2 - 2.4 - j * 4.8
      box(wing, 0xa06f47, x, 1.94, 0, 4.52, 3.84, 0.18)
      box(wing, concrete, x, 4.89, 4.2, 0.64, 9.78, 0.67)
      box(wing, glazing, x, 12.47, 4.44, 1.72, 1.94, 0.17)
    }
    box(wing, stone, 0, 11.76, 2, w, 8.2, 4.72)
    box(wing, white, 0, 15.9, 2, w + 0.24, 0.39, 5.15)
    for (let k = 0; k < 4; k++) plant(0, 1171.9 + s * (12 + 6.6 * k), 429, 11.95 + (k % 2))
  }
  // Set the glazed lobby back from the portal, behind the covered terrace.
  windowGrid(g, 0, 7, -1.86, 13.7, 13.87, 6, 4, white, 0.28)
  doors(g, 0, -1.56, 3)
  arch(g, 0, 11.51, -1.18, 13.62, 2.76, 4.82)
  for (const side of [-1, 1]) {
    box(g, stone, side * 8.81, 7.47, 1.6, 4.1, 14.94, 4.32)
    box(g, glazing, side * 8.81, 11.65, 3.84, 1.57, 1.71, 0.22)
  }
  paving(g, 0, 4.81, 21, 14)
}

export function greenLibrary(root, plant) {
  for (const [i, ring] of groundPlans.GL.entries()) mass(root, ring, 0, i === 0 ? 8.34 : 7.41, stone)
  // Low wings, cross-axis tower and auditorium have distinct roof heights.
  // Keep the recess in the lakeside entrance clear above the doors.
  for (const [x, z, w, d] of [
    [1176.9, 475.73, 101.2, 42.7],
    [1141.8, 445.98, 31, 17.02],
    [1206.85, 445.98, 41.37, 17.02],
  ]) {
    box(root, stone, x, 11.95, z, w, 7.8, d)
    box(root, 0xc9c4b9, x, 15.89, z, w, 0.33, d)
  }
  box(root, stone, 1171.9, 15.33, 509.6, 63.1, 16.02, 40.91)
  box(root, stone, 1171.9, 31.87, 509.6, 62.6, 19.7, 23.8)
  box(root, concrete, 1171.9, 41.83, 509.6, 63.7, 0.39, 24)
  box(root, stone, 1171.9, 10.67, 537, 46.1, 6.73, 34.78)
  for (const s of [-1, 1]) {
    const tall = face(root, 1171.9, 509.6 + s * 11.9, s < 0 ? pi : 0)
    windowGrid(tall, 0, 32.34, 0.09, 60, 16.11, 20, 5, concrete, 0.22)
    for (let i = -6; i <= 6; i++) box(tall, stone, i * 4.91, 32.5, 0.37, 1.54, 18.61, 0.93)
    const flank = face(root, 1171.9 + s * 25, 466.56, (s * pi) / 2)
    for (let j = -3; j <= 3; j++) {
      const x = j * 5.21
      box(flank, stone, x, 23.26, 0.27, 1.19, 14.19, 0.77)
      for (let k = 0; k < 3; k++) box(flank, glazing, x + 2.58, 18.53 + k * 4.07, 0.09, 2.01, 2.22, 0.23)
    }
    // Smaller punched windows in the set-back shoulders of the tower.
    const shoulder = face(root, 1171.9 + s * 31.6, 509.6, (s * pi) / 2)
    for (const j of [-1, 1])
      for (let k = 0; k < 3; k++) box(shoulder, glazing, j * 16.25, 10.32 + k * 4.57, 0.02, 2.62, 2.32, 0.26)
    const returnWall = face(root, 1171.9 + s * 23.05, 542, (s * pi) / 2)
    arcade(returnWall, 22.09, stone, 5.06, 0.21, true)
    for (let j = -1; j <= 1; j++) box(returnWall, glazing, j * 5.5, 10.67, 0.08, 1.58, 2.22, 0.23)
    const wing = face(root, s > 0 ? 1227.3 : 1126.39, 467.32, (s * pi) / 2)
    if (s > 0) {
      arcade(wing, 58.35, stone, 3.92, 0.12, true)
      windowGrid(wing, 0, 3.4, -3.81, 51, 4.12, 19, 1, concrete, 0.17)
    } else windowGrid(wing, 0, 5.89, -2.42, 48, 2.11, 18, 1, concrete, 0.18)
    for (let j = -5; j <= 5; j++) {
      box(wing, glazing, 5.15 * j, 12.16, 0.27, 1.53, 2.57, 0.21)
      box(wing, stone, 5.15 * j, 10.78, 0.4, 1.89, 0.19, 0.55)
    }
  }
  mall(root, plant)
  lakeFront(root, plant)
  const south = face(root, 1171.9, 553.4)
  paving(south, 0, -3, 46, 17)
  arcade(south, 45.2, stone, 5.06, 0.61, true)
  box(south, 0xb54129, 0, 2, -2.38, 10.52, 4, 0.32)
  for (let i = -3; i <= 3; i++) box(south, 0x632f26, i * 1.49, 2, -2.19, 0.091, 4, 0.12)
  for (let i = -4; i <= 4; i++) box(south, glazing, i * 4.53, 10.57, 1.06, 1.53, 2.07, 0.21)
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++) plant(0, 1171.9 + s * (10.7 + 5 * i), 560.7, 11.7 + (i % 2))
}
