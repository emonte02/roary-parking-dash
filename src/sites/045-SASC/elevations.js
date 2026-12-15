import * as T from 'three'
import { box, label, mesh } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { glazing, sky } from '../../materials.js'
import { banks, east, folds } from './plan.js'

export const sand = 0xe4d1b0,
  shell = 0xefe2c9,
  soffit = 0xe4dfd3,
  cap = 0xf1eee2
const bronze = 0x354349,
  aluminum = 0xfcfcf5
const turquoise = new T.MeshPhongMaterial({
  color: 0x177e76,
  envMap: sky,
  combine: T.MixOperation,
  reflectivity: 0.14,
  specular: 0x688789,
  shininess: 42,
})

// The folded precast facing has its widest reveal just above the first
// horizontal joint. The panels and darker reveals each share one geometry.
function frond(reveal) {
  const pos = []
  const tri = (a, b, c) => pos.push(...a, ...b, ...c)
  const quad = (a, b, c, d) => {
    tri(a, b, c)
    tri(a, c, d)
  }
  const section = (y, x, d) => [
    [-0.5, y, 0],
    [x - 0.08, y, 0],
    [x, y, d],
    [-0.5, y, 0.22],
  ]
  const bands = folds.map((band) => section(...band))
  for (let i = 1; i < bands.length; i++) {
    const a = bands[i - 1],
      b = bands[i]
    if (reveal) {
      quad(a[1], b[1], b[2], a[2])
      quad(a[3], b[3], b[0], a[0])
    } else quad(a[2], b[2], b[3], a[3])
  }
  if (reveal) {
    quad(...bands[0])
    quad(...bands[3].reverse())
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.computeVertexNormals()
  return geo
}
const folded = frond(false),
  pocket = frond(true)

export function wall(root, a, b) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1]
  const g = face(root, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(-dz, dx))
  g.userData.width = Math.hypot(dx, dz)
  return g
}

// Set narrow high lights into the precast edge. The broader curtain walls
// use real horizontal caps and keep their vertical seams in the shared glass.
function curtain(g, l, r, y, h, bright = false, lobby = false) {
  const w = r - l,
    x = (r + l) / 2
  box(g, bright ? turquoise : glazing, x, y + h / 2, 0.035, w, h, 0.092)
  const floors = h > 9 ? 3 : 1
  for (let i = 1; !lobby && i < floors; i++) {
    const t = y + (i * h) / floors
    box(g, 0x29454c, x, t, 0.094, w, 0.49, 0.045)
    box(g, bronze, x, t + 0.245, 0.14, w, 0.075, 0.12)
  }
  for (let j = 0; j <= floors * 2; j++) box(g, bronze, x, y + (j * h) / (floors * 2), 0.12, w, 0.063, 0.072)
  if (bright) {
    const panes = Math.round(w / 1.52)
    for (let i = 0; i <= panes; i++) box(g, bronze, l + (i * w) / panes, y + h / 2, 0.112, 0.066, h, 0.072)
  }
}

function blades(g, l, r, y, h, count, depth = 1.24) {
  const pitch = (r - l) / count
  box(g, turquoise, (l + r) / 2, y + h / 2, 0.06, r - l, h, 0.13)
  for (let i = 0; i < count; i++) {
    const x = l + pitch * (i + 0.5)
    mesh(g, folded, i % 3 === 1 ? 0xdec6a3 : sand, x, y, 0.13, pitch, h, depth)
    // Dark pocket beside the leading edge stays visible in glancing light.
    mesh(g, pocket, 0x806952, x, y, 0.13, pitch, h, depth)
  }
  for (const t of [0.36, 0.64]) box(g, bronze, (l + r) / 2, y + h * t, 0.16, r - l, 0.07, 0.09)
}

export function doubleDoor(g, x, y = 0) {
  box(g, glazing, x, y + 1.14, 0.17, 1.94, 2.28, 0.12)
  for (const s of [-1, 0, 1]) box(g, aluminum, x + 0.955 * s, y + 1.16, 0.254, 0.085, 2.32, 0.095)
  for (const h of [0.073, 2.28]) box(g, aluminum, x, y + h, 0.256, 1.98, 0.13, 0.108)
  for (const s of [-1, 1]) box(g, 0xc2c5b5, x + 0.152 * s, y + 1.1, 0.329, 0.045, 0.52, 0.07)
}

// The short ends splay forward above the glass. Return the ivory inner
// lining to the reveal and leave the bronze outer edge in shadow.
export function portal(g, width, y, h, depth, welcome = false) {
  const mid = y + h / 2
  const sill = y ? 0.46 : 0
  curtain(g, -width / 2 + 0.32, width / 2 - 0.32, y + sill, h - sill - 0.65, welcome, welcome)
  for (const sign of [-1, 1]) {
    const x = sign * (width / 2 - 0.25)
    const taper = welcome ? 2.5 : 1.28
    const jamb = face(g, x - 0.25, 0)
    jamb.rotation.z = -Math.PI / 2
    mass(
      jamb,
      [
        [-y, 0],
        [-y - h, 0],
        [-y - h, depth],
        [-y, depth - taper],
      ],
      0,
      0.5,
      soffit,
    )
    box(g, 0xcdbb9f, x, mid, depth - taper / 2, 0.53, Math.hypot(h, taper), 0.12).rotation.x = Math.atan2(
      taper,
      h,
    )
  }
  box(g, cap, 0, y + h - 0.37, depth * 0.5, width, 0.74, depth)
  box(g, 0xbba789, 0, y + h - 0.18, depth, width, 0.36, 0.11)
  box(g, 0x637477, 0, y + h + 0.012, depth, width, 0.055, 0.13)
  if (y) box(g, soffit, 0, y + 0.24, depth * 0.45, width, 0.48, depth * 0.9)
  if (welcome) {
    for (const x of [-5, 0, 5]) doubleDoor(g, x)
    lettering(g)
  }
}

// Original flat block lettering, outlined in gold. The strokes share one
// mesh so all three glyphs remain legible at phone scale with no font load.
function lettering(g) {
  const positions = [],
    colors = []
  function polygon(points, z, tint) {
    const shape = points.map(([x, y]) => new T.Vector2(x, y))
    const color = new T.Color(tint)
    for (const triangle of T.ShapeUtils.triangulateShape(shape, []))
      for (const i of triangle) {
        positions.push(shape[i].x, shape[i].y, z)
        colors.push(color.r, color.g, color.b)
      }
  }
  for (const [d, z, color] of [
    [0.145, 0.187, 0xdac583],
    [0, 0.206, 0x08274b],
  ]) {
    const a = 3.68 - d,
      b = 10.12 + d,
      t = 8.84 - d,
      s = 4.87 + d
    polygon(
      [
        [-7 - d, b],
        [-2.31 + d, b],
        [-2.31 + d, 8.37 - d],
        [-3.8 - d, 8.37 - d],
        [-3.8 - d, t],
        [-4.86 + d, t],
        [-4.86 + d, 7.5 + d],
        [-3.09 + d, 7.5 + d],
        [-3.09 + d, 6.16 - d],
        [-4.86 + d, 6.16 - d],
        [-4.86 + d, s],
        [-4.21 + d, s],
        [-4.21 + d, a],
        [-7 - d, a],
        [-7 - d, s],
        [-6.49 - d, s],
        [-6.49 - d, t],
        [-7 - d, t],
      ],
      z,
      color,
    )
    polygon(
      [
        [-1.84 - d, b],
        [0.97 + d, b],
        [0.97 + d, t],
        [0.43 + d, t],
        [0.43 + d, s],
        [0.97 + d, s],
        [0.97 + d, a],
        [-1.84 - d, a],
        [-1.84 - d, s],
        [-1.31 - d, s],
        [-1.31 - d, t],
        [-1.84 - d, t],
      ],
      z,
      color,
    )
    polygon(
      [
        [1.43 - d, b],
        [4.04 + d, b],
        [4.04 + d, t],
        [3.6 + d, t],
        [3.6 + d, 5.36 + d],
        [3.88 + d, 5.12 + d],
        [4.75 - d, 5.12 + d],
        [5.05 - d, 5.36 + d],
        [5.05 - d, t],
        [4.6 - d, t],
        [4.6 - d, b],
        [7.18 + d, b],
        [7.18 + d, t],
        [6.72 + d, t],
        [6.72 + d, 4.83 - d],
        [5.55 + d, a],
        [3.06 - d, a],
        [1.9 - d, 4.83 - d],
        [1.9 - d, t],
        [1.43 - d, t],
      ],
      z,
      color,
    )
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  mesh(g, geo, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), 0, 0, 0)
  label(g, 'W E L C O M E   T O', 0, 11.79, 0.19, 15.6, 2.1, 0, null, '#20282a', 'Georgia')
}

export function elevations(p, upper, school) {
  for (const [a, b, n] of [
    [3, 4, 6],
    [4, 5, 9],
    [5, 6, 10],
    [7, 8, 2],
  ]) {
    const g = wall(p, upper[a], upper[b]),
      r = g.userData.width / 2
    blades(g, -r + 0.85, r - 0.75, 4.82, 12.42, n)
  }
  const inner = wall(p, upper[9], upper[10])
  const end = inner.userData.width * 0.5
  blades(inner, -end + 0.65, -end + 16.1, 4.78, 12.6, 5, 1.32)
  curtain(inner, -end + 17, end, 4.84, 11.96, true)
  const turn = wall(p, upper[10], upper[11])
  const r = turn.userData.width / 2
  curtain(turn, -r, r, 4.84, 11.96, true)
  const north = wall(p, upper[11], upper[0])
  curtain(north, -13.48, -4.6, 4.84, 11.96, true)
  blades(north, -3.78, 12.1, 4.82, 12.5, 5)
  for (const { a, b, length, start, end, count } of banks) {
    blades(wall(p, a, b), start - length / 2, end - length / 2, east.base, east.height, count, east.depth)
  }
  // Ground storefronts face the mall. Continue the open colonnade
  // toward the lake and wrap the strip around to the lower entry.
  for (const j of [0, 1, 2, 3, 10]) {
    const g = wall(p, school[j], school[j + 1]),
      w = g.userData.width * 0.5
    curtain(g, -w + 0.1, w - 0.1, 0.18, 3.88)
    if (j === 1 || j === 2 || j === 3) doubleDoor(g, j === 1 ? 4 : 0)
  }
  const rear = face(p, -42.02, -3.1, Math.PI)
  curtain(rear, -8.8, 8.8, 0.18, 3.78)
  doubleDoor(rear, 1.25)
  const gallery = face(p, -22.95, 23.55, -Math.PI / 2)
  curtain(gallery, -8, 6.8, 4.86, 6.92)
  doubleDoor(gallery, 2.1, 4.8)
  const door = face(p, -22.95, 11, -Math.PI / 2)
  curtain(door, -4.8, 3.9, 0.1, 3.88)
  doubleDoor(door, 0)
  const aisle = wall(p, school[9], school[10])
  curtain(aisle, -1.48, 1.48, 0.17, 3.85)
  doubleDoor(aisle, 0)
  const level = face(p, -39.35, 39, Math.PI / 2 + 0.071)
  doubleDoor(level, 0, 4.8)
}
