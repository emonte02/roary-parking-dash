import { PlaneGeometry } from 'three'
import { box, mesh, labelPanel } from '../../art.js'
import { face } from '../../core-art.js'
import { east, west, north, south, front, side, loading, height, doorDepth, bayDepth } from './plan.js'

const joint = 0x353743,
  silver = 0xc3c4c6
const ochre = 0xe0cd4d,
  blue = 0x283762,
  brick = 0x91292c
const reveal = 0x515665
const half = Math.PI / 2

// Thin paint and caulk lines share the campus quad. Reserve solid geometry
// for the recesses, frames, piers and fittings that cast a visible shadow.
function panel(p, color, x, y, w, h, d = 0.025) {
  mesh(p, labelPanel, color, x, y, d, w, h)
}

function entry(p, trim, x, z, yaw, width, doorWidth, pair) {
  const g = face(p, x, z, yaw),
    t = face(trim, x, z, yaw)
  const sign = pair ? -1 : 1
  const span = sign * width
  const jamb = doorWidth / 2
  const center = span / 2 - sign * jamb
  const stop = sign * (width - jamb)
  // Dark continuous transoms above the two independent door groups.
  panel(g, 0x243349, center, 4.31, width, 1.44, 0.037)
  panel(g, 0x182534, center, 2.87, width, 1.44, 0.037)
  panel(g, 0x304055, span / 2, 4.31, width - doorWidth, 1.44, 0.047)
  panel(g, 0x1b222d, span / 2, 1.075, width - doorWidth, 2.15, 0.037)
  panel(g, 0x121f2b, 0, 1.08, doorWidth, 2.16, 0.012 - doorDepth)
  for (const u of [-jamb, jamb, stop]) box(t, silver, u, 2.52, 0.069, 0.076, 5.04, 0.13)
  for (const u of [0, span / 2]) {
    const bottom = u === 0 ? 2.15 : 0
    box(t, silver, u, (bottom + 5.04) / 2, 0.069, 0.055, 5.04 - bottom, 0.09)
  }
  for (const y of [2.15, 3.59, 5.04]) box(t, silver, center, y, 0.065, width, 0.08, 0.13)
  for (const u of [-jamb + 0.05, jamb - 0.05, ...(pair ? [0] : [])])
    panel(g, silver, u, 1.06, 0.075, 2.12, -0.956)
  panel(g, silver, 0, 0.12, doorWidth, 0.13, -0.95)
  for (const u of pair ? [-0.1, 0.1] : [0.42]) box(t, 0xe6ded1, u, 1, -0.865, 0.032, 0.47, 0.075)
  panel(g, joint, -sign * (jamb + 0.21), 1.43, 0.18, 0.23, 0.05)
  panel(g, silver, -sign * (jamb + 0.21), 1.48, 0.13, 0.034, 0.06)
}

function paint(p) {
  // From the lot the corner is on the left. The high yellow field narrows
  // toward the lower joint. Its right edge is deliberately out of plumb.
  const n = face(p, east, north, Math.PI)
  const h = height - 0.11
  const wedge = new PlaneGeometry(2.94, h - 5.04)
  wedge.attributes.position.setX(3, 0.72)
  mesh(n, wedge, ochre, 6.51, (h + 5.04) / 2, 0.024)
  panel(n, brick, 8.13, 1.56, 6.18, 1.13)
  panel(n, blue, 24.28, (h + 5.04) / 2, 2.44, h - 5.04)
  panel(n, brick, 17.58, 4.08, 0.48, 1.18)
  panel(n, brick, 23.05, 1.06, 0.26, 2.12)
  for (const [x, y, w, l] of [
    [5.04, 6.68, 0.044, 3.3],
    [8.14, 5.04, 6.2, 0.05],
    [11.24, h / 2, 0.048, h],
    [12.38, 2.15, 14.68, 0.052],
    [20.23, 5.04, 5.86, 0.046],
    [19.55, 2.52, 0.05, 5.04],
    [21.18, 3.66, 3.28, 0.05],
    [21.38, 2.15, 3.52, 0.045],
  ])
    panel(n, joint, x, y, w, l, 0.041)
  const e = face(p, east, north, half)
  panel(e, blue, -1.49, (h + 5.04) / 2, 2.98, h - 5.04)
  panel(e, brick, -9.04, (h + 2.15) / 2, 0.71, h - 2.15)
  panel(e, ochre, -4.94, 1.53, 1.88, 1.21)
  panel(e, joint, -3.92, 6.7, 0.045, 3.28, 0.042)
  panel(e, joint, -6.66, 2.15, 5.47, 0.05, 0.042)
}

function service(p, trim) {
  const door = face(p, loading, north, Math.PI)
  panel(door, blue, 0, 1.73, 3.7, 3.46, 0.016 - bayDepth)
  panel(door, blue, 4.7, 1.07, 1.05, 2.14)
  panel(door, silver, 4.34, 1, 0.04, 0.28, 0.05)
  for (let j = 1; j < 11; j++) panel(door, 0x182743, 0, j * 0.31, 3.68, 0.016, -0.19)
  panel(door, joint, 4.92, 4.32, 1.17, 1.22)
  for (let j = 0; j < 6; j++) panel(door, silver, 4.92, 3.81 + j * 0.19, 1.1, 0.094, 0.062)
  for (const x of [420.38, 422.65, 424.78, 427.8]) {
    box(p, 0xe6ac28, x, 0.79, 944.94, 0.19, 1.58, 0.19)
    box(trim, 0x754920, x, 1.46, 944.94, 0.2, 0.034, 0.2)
  }
  for (const [x, y] of [
    [441.05, 6.93],
    [429.5, 3.35],
    [419.85, 6.65],
  ]) {
    box(trim, reveal, x, y + 0.15, north - 0.16, 0.046, 0.07, 0.34)
    box(trim, 0x86888a, x, y, north - 0.32, 0.165, 0.255, 0.19)
    box(trim, 0xfaf3db, x, y - 0.14, north - 0.32, 0.165, 0.036, 0.19)
  }
}

function returns(p) {
  // Keep the backs plain where no public view locates a window.
  const back = face(p, 0, south),
    end = face(p, west, 0, -half)
  for (const x of [420.6, 426.2, 431.8, 437.4]) panel(back, reveal, x, 4.16, 0.034, 8.32)
  panel(back, reveal, 428.95, 4.28, 25.5, 0.045)
  panel(end, reveal, 950.85, 4.28, 9.4, 0.046)
  for (const [z, y] of [
    [950.17, 5.12],
    [951.24, 1.07],
    [954.32, 1.07],
  ]) {
    panel(end, reveal, z, y, 1.12, 2.14)
    panel(end, silver, z + 0.37, y, 0.048, 0.27, 0.04)
  }
}

export function elevations(p, trim) {
  paint(p)
  entry(p, trim, front, north, Math.PI, 5.04, 2, true)
  entry(p, trim, east, side, half, 4, 1.3, false)
  service(p, trim)
  returns(p)
}
