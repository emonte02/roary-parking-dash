import { box } from '../../art.js'
import { landing, ramp, rampHeight, site, walk } from './plan.js'

const paving = 0xe1d9c8
function connections(base) {
  // Build a single continuous ribbon through the two bends. The section
  // at each end belongs to the shared avenue spur and drop-off respectively.
  const stations = [
    [-20.2, 9.8],
    walk.west,
    [-19.94, -11.6],
    [-19.1, -12.9],
    [-17.8, -13.55],
    [-16.7, -13.72],
    [-7, -13.72],
    [-4.4, -14.68],
    [-2.4, -14.95],
    walk.north,
    [2.4, -14.95],
    [4.4, -14.68],
    [7, -13.72],
    [20, -13.72],
    [21.34, -13.52],
    [22.52, -12.93],
    [23.11, -11.97],
    walk.east,
    [23.35, 5.6],
    [23.6, 9.1, 1.7],
    [...walk.drop, 1.7],
  ]
  let previous
  for (const [i, [x, z, w = 0.95]] of stations.entries()) {
    const [a, b] = stations[i - 1] ?? [x, z],
      [c, d] = stations[i + 1] ?? [x, z]
    const scale = w / Math.hypot(c - a, d - b)
    const dx = -(d - b) * scale,
      dz = (c - a) * scale
    const left = [x + dx, 0.054, z + dz],
      right = [x - dx, 0.054, z - dz]
    if (previous) base.top(paving, ...previous, right, left)
    previous = [left, right]
  }
  base.slab(paving, 0.056, -1, -15, 1, -12.55)
  base.slab(paving, 0.057, -6.3, -14.07, 6.3, -11)
  base.slab(paving, 0.059, 14.4, -13.8, 16.25, -9)
  base.slab(paving, 0.056, 18.74, -1.45, 23.4, 1.16)
  base.slab(paving, 0.057, 18.74, 1.16, 23.55, 10.45)
  base.slab(paving, 0.055, -20.28, -1.45, -14.74, 1.18)
  base.slab(paving, 0.058, -20.23, 8.53, 22.4, 10.61)
  base.slab(paving, 0.059, -9.7, 10.5, 9.7, 13.87)
  base.slab(paving, 0.059, 22.2, 8.7, 23.85, 10.94)
}

function porch(g, base, detail) {
  const tile = 0xa85540
  // The wide courses are real grade-supported boxes. Their dimensions let
  // the standard walk index handle both directions, including the landing.
  for (const [x, v, w, d, h] of [
    [0.12, -9.91, 12.96, 1.84, landing],
    [0, -11.49, 11.7, 1.34, landing],
    [0, -12.34, 5.68, 0.38, landing],
    [0, -12.73, 5.62, 0.41, 0.32],
    [0, -13.13, 5.62, 0.41, 0.18],
    [0, -12.355, 11.5, 0.38, 0.32],
    [0, -12.74, 11.5, 0.39, 0.18],
  ]) {
    box(g, tile, x, h / 2, v, w, h, d)
    detail.slab(0xdc9670, h + 0.006, x - w / 2, v - d / 2, x + w / 2, v - d / 2 + 0.059)
  }
  const { high, low, north, south } = ramp
  // Back the sloping finish with shallow courses, like the broad treads.
  // The ordinary walking index can still cross before the shared
  // continuous height callback is installed.
  for (const [end, h] of [
    [12, 0.16],
    [9.55, 0.305],
  ])
    box(g, 0xcab79e, end / 2, h / 2, -9.92, end, h, 1.78)
  box(g, 0xe2cca8, (high + low) / 2, 0.245, north, low - high, 0.49, 0.12)
  detail.face(0, north, -1).lip(0xf7eacc, -low, -high, 0.495, -0.08, 0.08)
  base.top(0xd7c4a6, [high, landing, north], [high, landing, south], [low, 0.06, south], [low, 0.06, north])
  // Thin rail strips share the near facade batch. The solid curb, wall
  // and ramp limits in the walking index supply the actual shoulder clearance.
  for (const v of [north, south - 0.055]) {
    for (const side of [-1, 1]) {
      const rail = detail.face(0, v, side)
      for (const u of [high, high + 2.6, high + 5.2, low])
        rail.panel(0xf3ebdd, side * u - 0.028, side * u + 0.028, rampHeight(u), rampHeight(u) + 0.93, 0.024)
      const a = side > 0 ? high : low,
        b = side > 0 ? low : high
      for (const h of [0.5, 0.91]) {
        const point = (x, dh) => rail.at(side * x, rampHeight(x) + h + dh, 0.027)
        detail.facet(0xe9e0ce, point(a, -0.035), point(b, -0.035), point(b, 0.035), point(a, 0.035))
      }
    }
  }
}
export function approaches(g, base, detail, plant) {
  connections(base)
  porch(g, base, detail)
  const mulch = 0x8d6345
  for (const [a, b] of [
    [-16.7, -6.78],
    [6.83, 14.25],
    [16.4, 19.38],
  ]) {
    base.slab(mulch, 0.062, a, -12.54, b, -10.91)
    for (let u = a + 0.42; u < b; u += 1.38) plant(2, ...site(u, -12.02), 0.68 + 0.13 * Math.sin(u * 5))
  }
  for (const sign of [-1, 1]) {
    base.slab(mulch, 0.062, sign * 2.97, -13.94, sign * 4.52, -13.03)
    for (const u of [3.3, 4.13]) plant(2, ...site(sign * u, -13.46), 0.83)
  }
  for (const [u, v, h] of [
    [-15.7, -10.9, 4.8],
    [-12.2, -11.57, 4.7],
    [-9.65, -11.6, 4],
    [-7.72, -11.51, 4.8],
    [7.5, -11.85, 4.7],
    [9.6, -11.76, 4.24],
    [12.15, -11.78, 4.9],
    [17.5, -11.7, 4.1],
  ])
    plant(0, ...site(u, v), h)
  for (const [u, v] of [
    [-17.65, -8.23],
    [-17.78, -5.65],
    [-17.68, 5.86],
    [21.56, -9.23],
    [21.44, -6.53],
    [21.53, -4.31],
  ])
    plant(0, ...site(u, v), 4.58)
  // Joints stop at the shoulders of the walk and never cross the steps.
  for (const u of [-14.8, -12.44, -10.08, -7.72, 7.95, 10.31, 12.67, 15.03, 17.39, 19.75])
    detail.slab(0xb2a79a, 0.059, u, -14.64, u + 0.023, -12.79)
  for (const v of [-8, -5.65, -3.3, -0.95, 1.4, 3.75, 6.1])
    detail.slab(0xb2a79a, 0.061, 22.45, v, 24.25, v + 0.025)
}
