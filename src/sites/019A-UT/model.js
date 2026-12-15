import { ExtrudeGeometry, Shape } from 'three'
import { box, mesh, cyl, group, combine } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { court } from './court.js'
import { bridge, windows } from './elevations.js'
import { arcades, halls, inside, origin, outside, returns, towers, west, yaw } from './plan.js'

const ivory = 0xf3efde,
  ochre = 0xdcc189,
  sand = 0xe8d3a2,
  slate = 0x35485e,
  cap = 0x88959e,
  paving = 0xd7d2c6
const base = 3.62,
  low = 13.49,
  high = 31.2

function block(g, rect, bottom, top, color) {
  const [x, z, u, v] = rect
  box(g, color, (x + u) / 2, (top + bottom) / 2, (z + v) / 2, Math.abs(u - x), top - bottom, Math.abs(v - z))
}

// Each arch is a shallow segment with a flat soffit behind it. A single
// profile serves both runs. Merge it with the shaped link and soffits.
const arch = new Shape()
arch.moveTo(-0.5, 1)
arch.lineTo(-0.5, 0)
for (let i = 1; i <= 10; i++) {
  const t = i / 10
  arch.lineTo(t - 0.5, 2.9 * t * (1 - t))
}
arch.lineTo(0.5, 1)
arch.closePath()
const archGeometry = new ExtrudeGeometry(arch, { depth: 1, bevelEnabled: false })

function gallery(root, profiles, { start, end, count, front }) {
  const pitch = (end - start) / count,
    g = face(root, start, front)
  for (let i = 0; i <= count; i++) {
    const w = i === 0 || i === count ? 0.9 : 1.67
    const x = i * pitch + (i === 0 ? w / 2 : i === count ? -w / 2 : 0)
    box(g, sand, x, 1.42, -0.35, w, 2.84, 0.7)
    box(g, ochre, x, 0.27, -0.35, w + 0.06, 0.54, 0.76)
    box(g, 0xebd7ad, x, 1.13, -0.34, w + 0.08, 0.11, 0.81)
    if (i === count) continue
    const u = x + w / 2,
      r = (i + 1) * pitch - (i === count - 1 ? 0.9 : 0.835)
    // Slim shadow beneath the projecting head and a recessed ceiling light.
    box(g, 0xffebbd, (u + r) / 2, 3.535, -2, 0.43, 0.125, 0.43)
    mesh(profiles, archGeometry, sand, start + (u + r) / 2, 2.32, front - 0.7, r - u + 0.02, 0.99, 0.7)
  }
  box(g, ochre, (end - start) / 2, 3.83, -0.34, end - start, 1.08, 0.73)
  box(g, sand, (end - start) / 2, 4.39, -0.35, end - start + 0.04, 0.1, 0.78)
}
function wing(root, profiles) {
  const shade = 0xab966e
  const finishes = [shade, sand, shade, sand, shade, slate]
  for (const [i, r] of west.entries()) block(root, r, -0.12, base, finishes[i])
  for (const r of [
    [912, 736.25, 957.55, 751.7],
    [909.75, 736.55, 912, 747.55],
    [957.55, 742.9, 962.45, 751.35],
    [962.45, 741.65, 980.75, 757.55],
    [962.45, 740.35, 965.65, 741.65],
  ])
    block(root, r, base, low, ivory)
  mass(
    profiles,
    [
      [980.75, 748.85],
      [982, 748.85],
      [987.1, 743.8],
      [994, 750.8],
      [990.9, 753.75],
      [986.55, 753.75],
      [986.55, 757.55],
      [980.75, 757.55],
    ],
    base,
    low,
    ivory,
  )
  block(root, [962.45, 753.4, 965.65, 757.6], base, low + 0.32, slate)
  block(root, [957.5, 742.85, 962.5, 751.4], 3.35, 4.32, ochre)
  block(root, [957.4, 751.35, 962.56, 757.45], 3.33, 3.65, sand)
  block(root, [957.4, 756.88, 962.56, 757.45], 3.33, 4.49, ochre)
  box(root, sand, 957.75, 1.7, 757.1, 0.7, 3.4, 0.7)
  for (const run of arcades) gallery(root, profiles, run)
  block(root, [911, 747.6, 957.65, 751.85], -0.04, 0.05, paving)
  block(root, [965.55, 753.42, 987.35, 757.75], -0.04, 0.05, paving)
  block(root, [958.5, 732, 961.5, 741], -0.04, 0.055, paving)
  block(root, [957.5, 741, 962.55, 757.5], -0.04, 0.055, paving)
  block(root, [958.2, 757.5, 961.8, 758], -0.04, 0.055, paving)
  // Lot-side sills and their small pads stop at the shared walk.
  for (const x of [928.73, 948.9]) block(root, [x - 1.37, 734, x + 1.37, 736.32], -0.04, 0.05, paving)
  block(root, [970.4, 739.65, 976, 741.7], -0.04, 0.055, paving)
  block(root, [908.1, 739.6, 909.78, 742.4], -0.04, 0.055, paving)
  // Low western headhouse and small equipment clusters visible above
  // the pool. Keep the roof deck separate from the coping.
  block(root, [912.35, 741.4, 916.95, 745.25], low, low + 1.17, ivory)
  block(root, [912.25, 741.3, 917.05, 745.35], low + 1.17, low + 1.27, cap)
  for (const x of [922.8, 938.6, 953.45, 973.1]) {
    for (const s of [-1, 1]) {
      box(root, 0xacaea6, x + s * 0.87, low + 0.26, 746.12, 1.55, 0.52, 1.24)
      box(root, cap, x + s * 0.87, low + 0.54, 746.12, 0.76, 0.095, 0.76)
    }
  }
}
function rise(g) {
  for (const r of halls) block(g, r, -0.12, base, sand)
  for (const { start, end, side } of towers) {
    block(g, [start, side * outside, end, side * inside], base, high, ivory)
    for (let x = start + 0.47; x < -14; x += 5.04) {
      box(g, ochre, x, 1.86, side * 8.18, 0.92, 3.72, 0.86)
    }
    block(g, [start, side * 7.75, -14, side * 8.61], 3.13, 4.4, ochre)
    block(g, [start, side * 7.56, -13.9, side * 11.9], -0.06, 0.055, paving)
    block(g, [start, side * inside, end, side * outside], high, high + 0.09, 0xd3d5cf)
    for (const u of [start + 5, end - 4.5]) {
      for (const delta of [-1, 1]) {
        box(g, 0xbabcb8, u + delta * 0.82, high + 0.38, side * 15.75, 1.34, 0.61, 1.76)
        box(g, cap, u + delta * 0.82, high + 0.7, side * 15.75, 0.81, 0.05, 1.29)
      }
    }
  }
  for (const [i, r] of returns.entries()) block(g, r, -0.12, high + 0.23, i % 2 ? ivory : slate)
  for (const [u, v, w, d, h] of [
    [-6.3, -13.8, 6.45, 11.7, 35.98],
    [-6.45, 10.7, 6.4, 5.85, 35.05],
  ]) {
    box(g, ivory, u, (high + h) / 2, v, w, h - high, d)
    box(g, cap, u, h, v, w + 0.15, 0.14, d + 0.15)
    for (const s of [-1, 1])
      for (let i = 0; i < 5; i++)
        box(g, 0x77838a, u, high + 1.2 + i * 0.19, v + (s * d) / 2, w * 0.67, 0.119, 0.088)
  }
}
function link(g) {
  block(g, [-9.7, -inside, -6.6, inside], 3.36, high, slate)
  block(g, [-9.72, -inside, -6.58, inside], 2.88, 3.52, ochre)
  for (const s of [-1, 1]) {
    for (const u of [-9.57, -6.73]) box(g, slate, u, 1.79, s * 2.5, 0.34, 3.58, 0.84)
    for (const [bottom, top] of [
      [0, 6.65],
      [9.58, 15.43],
      [18.36, 24.21],
    ]) {
      cyl(g, sand, s < 0 ? -13.27 : -12.07, (bottom + top) / 2, s * 2.6, 0.37, top - bottom)
    }
  }
}
export function universityTowers(root, plant) {
  const profiles = group(root)
  wing(root, profiles)
  const g = face(root, ...origin, yaw)
  rise(g)
  link(g)
  windows(root, g)
  bridge(g, profiles)
  combine(profiles)
  court(g, plant)
}
