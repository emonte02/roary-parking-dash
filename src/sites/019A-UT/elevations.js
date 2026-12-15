import { CanvasTexture, MeshBasicMaterial, SRGBColorSpace } from 'three'
import { box, labelPanel, mesh } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { inside, origin, outside, towers, yaw } from './plan.js'

const plaster = 0xf3efde,
  trim = 0xaba998,
  bronze = 0x26343b,
  champagne = 0xd4c49e,
  blue = 0x35485e
const half = Math.PI / 2
const panel = (g, color, x, y, z, w, h) => mesh(g, labelPanel, color, x, y, z, w, h)

// In the pool photograph, three large windows interrupt pairs of
// smaller ones. Recess the glazing behind shared full-height jambs.
// The shorter panels have a raised sill and share the same head.
function punched(root, x, z, dir, width, rows, centers) {
  const g = face(root, x, z, dir),
    high = rows === 3 ? 13.49 : 31.2
  let last = 0
  for (const [mid, big] of centers) {
    const w = big ? 1.73 : 1.13,
      l = mid - w / 2,
      r = mid + w / 2
    if (l > last) box(g, plaster, (last + l) / 2, (high + 4.36) / 2, 0.092, l - last, high - 4.36, 0.19)
    for (let j = 0; j < rows; j++) {
      const head = 6.15 + 2.94 * j
      panel(g, glazing, mid, head - 0.86, 0.018, w, 1.73)
      if (!big) panel(g, plaster, mid, head - 1.425, 0.187, w, 0.61)
    }
    last = r
  }
  box(g, plaster, (last + width) / 2, (high + 4.36) / 2, 0.092, width - last, high - 4.36, 0.19)
  for (let j = 0; j < rows; j++) {
    const y = 6.15 + 2.94 * j,
      top = j === rows - 1 ? high : y + 1.22
    box(g, plaster, width / 2, (y + top) / 2, 0.097, width, top - y, 0.19)
  }
  box(g, plaster, width / 2, 4.37, 0.089, width, 0.12, 0.2)
  box(g, 0x929ea1, width / 2, high, 0.058, width + 0.05, 0.115, 0.32)
}
function pairs(length) {
  const step = length / 3
  return Array.from({ length: 3 }, (_, k) =>
    [1.5, 3.67, 7.55, 11.43, 13.6].map((d, i) => [(k + d / 15.1) * step, i === 2]),
  ).flat()
}
function trimEnd(root, x, z, sign, depth) {
  const g = face(root, x, z, sign * half)
  // The cores facing the pool are mostly blind, with narrow returns.
  for (let i = 0; i < 9; i++) {
    const h = 5.45 + i * 2.94
    for (const d of [1.3, 3.48]) panel(g, glazing, d, h, 0.035, 1.14, 1.14)
    panel(g, trim, depth / 2, h + 1.48, 0.023, depth, 0.043)
  }
}

function doors(g, x, w = 3.6) {
  panel(g, glazing, x, 1.53, 0.026, w, 2.98)
  for (const u of [-w / 2, -0.93, 0, 0.93, w / 2]) box(g, bronze, x + u, 1.54, 0.073, 0.078, 3, 0.1)
  for (const y of [0.13, 2.26, 2.98]) box(g, bronze, x, y, 0.078, w, 0.092, 0.115)
  for (const s of [-1, 1]) {
    box(g, trim, x + s * 0.14, 1.1, 0.158, 0.045, 0.62, 0.068)
    panel(g, champagne, x + s * 0.46, 0.23, 0.092, 0.82, 0.17)
  }
}
function service(g, x, w = 0.99) {
  panel(g, bronze, x, 1.2, 0.02, w + 0.15, 2.35)
  panel(g, 0x747674, x, 1.15, 0.036, w, 2.22)
  box(g, champagne, x + w * 0.33, 1, 0.065, 0.09, 0.25, 0.07)
}
export function windows(root, g) {
  punched(root, 912, 751.7, 0, 45.55, 3, pairs(45.55))
  punched(root, 957.55, 736.25, Math.PI, 45.55, 3, pairs(45.55))
  punched(root, 965.65, 757.55, 0, 20.9, 3, [[1.87], [4.17], [8.1, true], [12.03], [14.2], [18.08, true]])
  punched(root, 980.75, 741.65, Math.PI, 15.1, 3, [[1.5], [3.68], [7.55, true], [11.42], [13.6]])
  for (const { start, end, side } of towers) {
    const w = end - start
    punched(g, side < 0 ? end : start, side * outside, side < 0 ? Math.PI : 0, w, 9, pairs(w))
    const from = side < 0 ? start : -end,
      to = side < 0 ? end : -start
    const stop = side < 0 ? -9.7 : 6.6,
      resume = side < 0 ? -6.6 : 9.7
    const reverse = side < 0 ? 0 : Math.PI
    for (const [a, b] of [
      [from, stop],
      [resume, to],
    ]) {
      const n = Math.round((b - a) / 2.87)
      punched(
        g,
        -a * side,
        side * inside,
        reverse,
        b - a,
        9,
        Array.from({ length: n }, (_, i) => [((i + 0.5) * (b - a)) / n, i === 2 && n >= 6]),
      )
    }
    trimEnd(g, start, side < 0 ? -outside : inside, -1, outside - inside)
    trimEnd(g, end, side < 0 ? -inside : outside, 1, outside - inside)
    const back = face(g, 0, side * 11.8, reverse)
    doors(back, (-side * (start - 14)) / 2, 4.42)
    const street = face(g, 0, side * outside, side < 0 ? Math.PI : 0)
    box(street, 0xd4bc88, ((start + end) * side) / 2, 4, 0.1, w, 0.76, 0.28)
    for (let j = 0; j < 8; j++) {
      const x = side * (start + ((j + 0.5) * w) / 8)
      if (j === 3 || j === 6) service(street, x, 1.24)
      else panel(street, glazing, x, 1.85, 0.032, 3.75, 2.22)
    }
    const court = face(g, 0, side * inside, reverse)
    for (let u = -3.7; u < end - 1.5; u += 4.93) panel(court, glazing, -u * side, 1.82, 0.031, 3.65, 2.47)
  }
  const lot = face(root, 957.55, 736.25, Math.PI)
  for (const d of [3.7, 8.65, 13.7, 18.74, 23.78, 28.82, 33.86, 38.9, 43.44]) {
    if (d === 8.65 || d === 28.82) service(lot, d, 1.82)
    else panel(lot, glazing, d, 1.82, 0.03, 2.94, 2)
  }
  box(lot, 0xd2b886, 22.775, 4.02, 0.084, 45.55, 0.75, 0.23)
  const pool = face(root, 912, 747.95)
  for (const d of [6.2, 21.25, 36.3]) service(pool, d)
  doors(face(root, 957.55, 744, half), 0, 3.1)
  doors(face(root, 962.45, 746, -half), 0, 4.5)
  doors(face(root, 965.65, 753.45), 7.85, 4.85)
  doors(face(root, 980.75, 741.65, Math.PI), 7.52, 4.64)
  service(face(root, 909.75, 741, -half), 0, 1.62)
  const south = face(root, 960, 751.35),
    north = face(root, 960, 742.9, Math.PI)
  for (let i = 0; i < 3; i++) {
    panel(south, glazing, 0, 5.47 + i * 2.94, 0.04, 4.58, 2.15)
    panel(north, glazing, 0, 5.47 + i * 2.94, 0.04, 4.58, 2.15)
  }
}

function lettering() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 168
  const ctx = canvas.getContext('2d')
  ctx.font = 'bold 80px Arial'
  ctx.textAlign = 'center'
  for (const [ink, d] of [
    ['#23282c', 4],
    ['#efe9cf', 0],
  ]) {
    ctx.fillStyle = ink
    ctx.fillText('University', 256 + d, 68 + d)
    ctx.fillText('Towers', 256 + d, 143 + d)
  }
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  return new MeshBasicMaterial({ map, alphaTest: 0.42 })
}
// Southwest face: three bowed galleries, each with five differently
// foreshortened openings. Short tangent panels follow the curve.
function bow(g, profile, y) {
  const point = (i) => [-7.75 + i * 2.48, 4.34 - 0.091 * i * i]
  for (let i = 0; i < 5; i++) {
    const [x, z] = point(i),
      [u, v] = point(i + 1)
    const segment = face(g, (x + u) / 2, (z + v) / 2, Math.atan2(z - v, u - x))
    const w = Math.hypot(u - x, v - z)
    for (const sign of [-1, 1]) {
      box(segment, 0xe6cf9f, (sign * (w + 1.42)) / 4, y, -0.08, (w - 1.42) / 2 + 0.045, 3.03, 0.32)
      box(segment, 0xe6cf9f, 0, y + sign * 1.136, -0.084, w + 0.05, 0.77, 0.32)
    }
    panel(segment, glazing, 0, y, -0.19, 1.48, 1.56)
    box(segment, 0xaf9a70, 0, y - 0.73, -0.08, 1.45, 0.073, 0.36)
  }
  // A single shaped soffit avoids protruding corners on the curved edge.
  const outline = [[-7.75, 0], ...Array.from({ length: 6 }, (_, i) => point(i)), [4.65, 0]]
  for (const t of [-1, 1])
    mass(profile, outline, y + 1.35 * t - 0.1, y + 1.35 * t + 0.1, t === 1 ? trim : 0xb09564)
  box(g, 0xd7bc85, 4.62, y, 1, 0.24, 3.01, 2.26)
}
export function bridge(g, profiles) {
  const sign = lettering()
  const profile = face(face(profiles, ...origin, yaw), -9.7, 0, -half)
  const front = face(g, -9.7, 0, -half),
    road = face(g, -6.6, 0, half)
  for (const f of [front, road]) {
    for (const s of [-1, 1]) {
      doors(f, s * 5.23, 4.55)
      box(f, blue, s * 2.52, 1.79, 0.022, 0.85, 3.57, 0.13)
    }
    box(f, blue, 0, 4, 0.02, 15.6, 1.3, 0.14)
    panel(f, sign, 0, 4, 0.114, 3.78, 1.23)
    box(f, champagne, 0, 3.21, 0.15, 0.12, 0.22, 0.19)
    for (let i = 0; i < 9; i++) {
      const y = 5.68 + i * 2.92
      for (let j = 0; j < 3; j++) panel(f, glazing, 5.15 * (j - 1), y, 0.024, 4.94, 2.65)
      box(f, bronze, 0, y - 1.37, 0.048, 15.45, 0.106, 0.103)
    }
    for (const x of [-6.38, -3.92, -1.22, 1.22, 3.92, 6.38])
      box(f, bronze, x, 17.23, 0.055, 0.065, 25.45, 0.09)
  }
  for (const s of [-1, 1]) doors(face(g, -8.15, 2.3 * s, s === 1 ? Math.PI : 0), 0, 2.52)
  for (const y of [8.12, 16.9, 25.68]) bow(front, profile, y)
  // Dark bowed crest and its four open lights, visible from the quad.
  box(front, blue, 0, 30.62, 0.08, 15.58, 1.23, 0.43)
  const crown = (x) => 33.17 - 0.051 * x * x
  for (let i = 0; i < 12; i++) {
    const a = i - 6,
      h = crown(a),
      d = crown(a + 1) - h
    box(front, blue, a + 0.5, h + d / 2, 0.11, Math.hypot(1, d) + 0.05, 0.39, 0.37).rotation.z = Math.atan(d)
  }
  for (const x of [-4, -2.3, 0, 2.3, 4])
    box(front, blue, x, (31 + crown(x)) / 2, 0.11, 0.57, crown(x) - 31, 0.36)
}
