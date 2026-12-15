import { box } from '../../art.js'
import { face } from '../../core-art.js'
import { door, light, slider, vent, windowFrames } from './surface.js'
import { depth, flights, top } from './plan.js'

const ivory = 0xfaf3d9,
  white = 0xfffefa,
  bronze = 0x434b43
const half = Math.PI / 2

// Start at the outside left of each wall. Negative stations denote the
// wider sliders. The two long six-bay sides turn the corner in the same
// sequence, but neither the parking wall nor the south return repeats it.
const walls = [
  [25.1, 0, 2, 16.3, [1.15, 3.9, 5.65, 8.55, -11.25, 14.5]],
  [8.8, 0, -1, 6.8, [3, 5.6]],
  [8.8, 6.8, 2, 3.3, []],
  [5.5, 6.8, -1, 4.3, [-2.1]],
  [5.5, 11.1, 2, 5.5, [1.6]],
  [0, 11.1, -1, 16.6, [1.35, 4.2, 5.9, 8.7, -11.5, 14.65]],
  [0, 27.7, 0, 5.8, [3.15]],
  [5.8, 27.7, -1, 13.3, [1.05, 3.6, 6.1, 9.65]],
  [5.8, 41, 0, 13.7, [1.45, 4.15, -6.85, 10.2, 12.3]],
  [19.5, 41, 1, 8.65, [4.75, 6.95]],
  [19.5, 32.35, 2, 7, [3.85, 5.88]],
  [12.4, 27.7, 1, 5.5, [1.7, 3.7]],
  [12.4, 22.2, 2, 6.9, [3.4]],
  [6.85, 15.3, 0, 7.05, [2.9]],
  [13.9, 15.3, 1, 8.7, [1.85, 3.9, 7.55]],
  [21, 6.6, -1, 7.2, [2.8, 5.45]],
  [21, 13.8, 0, 8.4, [1.85, 3.9, 7.5]],
  [29.4, 13.8, 0, 1.75, []],
  [31.15, 22.2, 2, 1.75, []],
  [29.4, 25.45, 0, 8.1, [1.55, 3.55, 7.05]],
  [37.5, 25.45, 1, 16.6, [3.3, -6.65, -10, 14]],
  [37.5, 8.85, 2, 8.1, [1, 4.65, 6.65]],
  [29.4, 8.85, 1, 3.35, []],
  [29.4, 5.5, 2, 4.3, [-2.15]],
  [25.1, 5.5, 1, 5.5, [1.9]],
]

function sliders(frames, wall, stations, direction) {
  const { panel, at } = wall
  for (const [index, station] of stations.entries()) {
    const x = Math.abs(station),
      w = station < 0 ? 1.78 : 1.18
    if (station > 0 && (index % 2 === 0 || stations.length < 3)) panel(ivory, x, 2.56, 0.014, w + 0.14, 5.08)
    for (const floor of [0, 1]) {
      const y = 1.72 + floor * top
      panel(white, x, y, 0.039, w, 1.22, slider(index + floor))
      frames.add(at(x, y, 0), direction, w)
    }
  }
}

function entry({ panel }, x, floor, back) {
  panel(white, x, 1.085 + floor, back + 0.036, 1.07, 2.17, door)
  panel(bronze, x - 0.71, 1.59 + floor, back + 0.041, 0.22, 0.13)
  panel(ivory, x - 0.71, 1.59 + floor, back + 0.051, 0.135, 0.03)
}

export function elevations(root, sheet) {
  const frames = windowFrames(root)
  for (const [x, z, d, length, stations] of walls) {
    const g = face(root, x, z, d * half)
    const wall = sheet.wall(x, z, d)
    box(g, white, length / 2, 5.75, -0.045, length + 0.1, 0.19, 0.19)
    box(g, ivory, length / 2, 2.78, 0.04, length, 0.093, 0.16)
    wall.panel(0xb29c78, length / 2, 2.703, 0.022, length, 0.06)
    wall.panel(0xf8f0da, length / 2, 5.215, 0.065, length, 0.146)
    wall.ledge(ivory, length / 2, 5.288, 0.065, length)
    sliders(frames, wall, stations, d)
    if (length > 7.5) {
      const pipe = length - 0.28
      box(g, 0xd5c498, pipe, 2.72, 0.093, 0.079, 5.38, 0.107)
      box(g, ivory, pipe, 5.34, 0.135, 0.27, 0.28, 0.29)
      for (const y of [0.45, 2.45, 4.97]) wall.panel(0x9b927a, pipe, y, 0.16, 0.11, 0.042)
    }
  }
  frames.install()
  for (const f of flights) {
    const wall = sheet.wall(f.x, f.z, f.direction)
    const w = f.left + f.right,
      x = (f.right - f.left) / 2
    for (const floor of [0, top]) {
      wall.panel(0xc3ae85, x, floor + 1.31, -depth + 0.012, w, 2.62)
      for (const side of [-1, 1]) entry(wall, side * 1.37, floor, -depth)
      wall.panel(white, 0, floor + 2.2, -depth + 0.09, 0.21, 0.29, light)
    }
    const g = face(root, f.x, f.z, f.direction * half)
    box(g, ivory, x, 5.75, -0.06, w, 0.19, 0.17)
  }
  // The single-storey return faces the arriving player.
  const low = face(root, 24.5, 25.45)
  box(low, white, 2.45, 2.95, 0.014, 5, 0.16, 0.18)
  for (const [shade, offset, z] of [
    [0x957f62, 0.04, 0.04],
    [bronze, 0, 0.11],
  ]) {
    for (const side of [-1, 1]) {
      box(low, shade, 1.2 + offset, 1.92 + side * 0.43 - offset, z, 0.62, 0.15, 0.09)
      box(low, shade, 1.46 + offset, 1.92 + side * 0.34 - offset, z, 0.13, 0.2, 0.09)
    }
    box(low, shade, 0.96 + offset, 1.92 - offset, z, 0.15, 0.77, 0.09)
  }
  const inner = sheet.wall(29.4, 22.2, 2)
  for (const x of [1, 3.12]) entry(inner, x, 0, 0)
  box(low, ivory, 2.45, 2.73, 0.06, 4.9, 0.11, 0.13)
  const side = sheet.wall(24.5, 22.2, -1)
  side.panel(white, 0.75, 1.55, 0.032, 0.85, 0.52, vent)
  side.panel(white, 2.4, 1.66, 0.032, 1.1, 1.17, slider(1))
  side.panel(ivory, 1.62, 2.73, 0.052, 3.24, 0.11)
}
