import { elevations } from './elevations.js'
import { box, group } from '../../art.js'
import { annex, contacts, court, halfWidth, rise, roof, run, stairs, steps, wings, yaw } from './plan.js'

const plaster = 0xdfc292,
  stone = 0xdccfb9,
  ivory = 0xf5edd6,
  steel = 0x384349

function slab(root, [x, z, u, v], low, high, finish) {
  box(root, finish, (x + u) / 2, (low + high) / 2, (z + v) / 2, u - x, high - low, v - z)
}

function flight(root, { x, z, dx, dz, depth, left, right, turn }) {
  const f = group(root, x, 0, z)
  f.rotation.y = Math.atan2(-dz, dx)
  const deck = [run, left, run + depth, right]
  slab(f, deck, rise - 0.21, rise, stone)
  slab(f, deck, roof - 0.21, roof, ivory)
  box(f, 0xada390, run + depth / 2, rise - 0.224, 0, 0.6, 0.035, 0.33)
  if (turn) {
    const { edge, end, length } = turn
    const corner = [run - length, Math.min(edge, end), run, Math.max(edge, end)]
    slab(f, corner, rise - 0.21, rise, stone)
    slab(f, corner, roof - 0.21, roof, ivory)
    box(f, steel, run - length / 2, rise + 0.5, edge, 0.055, 1.08, 0.055)
    for (const height of [0.34, 0.68, 1.04])
      box(f, steel, run - length / 2, rise + height, edge, length, 0.05, 0.051)
  }
  const pitch = Math.atan2(rise, run)
  for (let i = 1; i <= steps; i++) {
    const y = (rise * i) / steps
    box(f, 0xc4b7a5, (run * (i - 0.5)) / steps, y - 0.075, 0, run / steps + 0.022, 0.15, 2 * halfWidth)
  }
  for (const side of [-1, 1]) {
    const edge = side * halfWidth
    const end = turn && Math.sign(turn.end) === side ? turn.edge : side < 0 ? left : right
    const count = Math.ceil(Math.abs(end - edge) / 1.24)
    for (let i = 0; i <= count; i++)
      box(f, steel, run, rise + 0.5, edge + ((end - edge) * i) / count, 0.055, 1.08, 0.055)
    for (let i = 0; i < 4; i++) box(f, steel, (run * i) / 4, (rise * i) / 4 + 0.48, edge, 0.051, 1.12, 0.051)
    for (const height of [-0.064, 0.34, 0.68, 1.04]) {
      const beam = height < 0
      box(
        f,
        beam ? stone : steel,
        run / 2,
        rise / 2 + height,
        edge,
        Math.hypot(run, rise),
        beam ? 0.19 : 0.049,
        beam ? 0.088 : 0.05,
      ).rotation.z = pitch
      if (!beam) box(f, steel, run, rise + height, (end + edge) / 2, 0.051, 0.05, Math.abs(end - edge))
    }
  }
}

function approaches(root, site) {
  // Horizontal joins stop at the shared apartment walks. No stripe,
  // asphalt or planting is placed in the accessible aisle.
  const { north, west, east } = contacts
  function walk(a, b, width, y) {
    const [x, z] = a,
      [u, v] = b
    const length = Math.hypot(u - x, v - z)
    box(root, stone, (x + u) / 2, y, (z + v) / 2, length, 0.038, width).rotation.y = Math.atan2(z - v, u - x)
  }
  walk(north, [1675.6, 452.2], north[2], 0.021)
  walk(east, [1675, 449], east[2], 0.023)
  walk(west, [1657.6, 449.55], west[2], 0.023)
  walk([1656.85, 450.1], [1657.3, 446.98], 1.48, 0.025)
  walk([1656.8, 447.45], [1668.15, 446.92], 1.36, 0.027)
  walk([1667.65, 446.5], [1669.9, 448.98], 1.5, 0.029)
  walk([1669.35, 448.6], [1675.6, 448.6], 1.5, 0.031)
  walk(court(15.95, 0.25), court(15.95, 10), 1.6, 0.024)
  walk(court(22.5, 4.1), court(20.7, 9.85), 2.05, 0.028)
  walk(court(11.85, 11.25), court(16.1, 9.62), 1.6, 0.032)
  for (const [i, pad] of [
    [15.5, 8.85, 26.3, 10.45],
    [24.7, 7.15, 29.85, 10.1],
    [29.5, 9.4, 31.3, 10.1],
    [25.4, 9.65, 31.3, 14],
    [5.4, 7.9, 8.55, 15.6],
    [7, 11.15, 13.05, 14.57],
    [11.45, 10.7, 13.05, 19.3],
    [10.25, 16.85, 12, 21],
    [7, 19.05, 15.9, 22.45],
  ].entries())
    slab(site, pad, 0, 0.055 + i * 0.001, stone)
}

export function apartmentE(root, plant) {
  const [x, z] = court(0, 0)
  const site = group(root, x, 0, z)
  site.rotation.y = yaw
  for (const bounds of [...wings, annex]) {
    const top = bounds === annex ? 2.98 : roof
    slab(site, bounds, 0, top - 0.15, plaster)
    slab(site, bounds, top - 0.15, top, 0xe6e4dc)
  }
  for (const stair of stairs) flight(site, stair)
  approaches(root, site)
  for (const [x, z] of [
    [5.05, 28.3],
    [11.68, 28.3],
    [23.06, 23.05],
    [33.52, 23.05],
  ]) {
    box(site, 0x858271, x, 0.068, z, 1.05, 0.13, 0.9)
    box(site, 0xb6b5a4, x, 0.46, z, 0.8, 0.68, 0.75)
  }
  elevations(site)
  planting(plant)
}

// Mature crowns fill the elbow and shade the south parking frontage.
// The narrow west strip lies between the shared walk and the long wall.
function planting(plant) {
  for (const [x, z, height] of [
    [1671.12, 451.35, 8.1],
    [1677.6, 452.03, 5.7],
    [1652.68, 462.1, 7.65],
    [1669.8, 478.17, 7.3],
    [1677.3, 474.3, 7.6],
    [1685.4, 475.6, 6.95],
    [1690.3, 472.6, 5.9],
  ])
    plant(1, x, z, height)
  for (const [x, z, n, dx, dz] of [
    [1670.8, 451.6, 3, 0.5, 0.14],
    [1674, 459.9, 5, 0.71, -0.02],
    [1686.2, 450.2, 4, 0.69, 0],
    [1691.6, 459.9, 5, 0.035, 0.78],
    [1652.9, 460.4, 4, 0, 0.61],
    [1655.25, 471.2, 5, 0.035, 0.62],
    [1660.1, 477.15, 6, 0.62, -0.04],
    [1680.6, 470.65, 4, 0.75, -0.04],
  ])
    for (let i = 0; i < n; i++) plant(i % 4 === 1 ? 3 : 2, x + dx * i, z + dz * i, 0.6 + (i % 3) * 0.09)
}
