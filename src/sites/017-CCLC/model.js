import { ExtrudeGeometry, MeshLambertMaterial, Shape } from 'three'
import { box, cyl, group, labelPanel, mesh } from '../../art.js'
import { archHead, entryArt } from './entry-art.js'
import { glazing } from '../../materials.js'
import { walls, campusPoint, center, north, origin, porch, posts, south, west, yaw } from './plan.js'

const plaster = 0xfffefa,
  sill = 0xc3c0b7,
  shadow = 0x474447,
  glass = 0x32404a,
  red = 0xff5d67,
  slate = 0x475269,
  half = Math.PI / 2

// The east-facing paint stays in shade under the campus sun. Keep its
// brighter local value in the shared instance colors.
const safetyYellow = new MeshLambertMaterial({ color: 0xffda2f })
safetyYellow.color.multiplyScalar(2.35)
const vermilion = new MeshLambertMaterial({ color: 0xff6970 })
vermilion.color.multiplyScalar(1.4)

function slab(root, bounds, base, top, color) {
  const [x, z, u, v] = bounds
  box(root, color, (x + u) / 2, (base + top) / 2, (z + v) / 2, u - x, top - base, v - z)
}

function face(root, x, z, angle) {
  const wall = group(root, x, 0, z)
  wall.rotation.y = angle
  return wall
}

function panel(root, color, x, y, z, w, h) {
  mesh(root, labelPanel, color, x, y, z, w, h)
}

function profile(root, shape, depth, z, color) {
  const geometry = new ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 8 })
  mesh(root, geometry, color, 0, 0, z)
}

function shell(root) {
  const roof = [
    [north[0], north[1], 0, center[1]],
    [south[0], center[3], 0, south[3]],
    [center[2], center[1], 0, north[3]],
    [center[2], south[1], 0, center[3]],
    [west, center[1], center[2], center[3]],
  ]
  for (const bounds of roof) slab(root, bounds, 3.52, 4.75, 0xfaf9f5)
  for (const bounds of walls) {
    slab(root, bounds, -0.06, 0.48, 0xd1cec5)
    slab(root, bounds, 0.48, 3.52, plaster)
  }

  // The coping sits well above the drained membrane. Follow both
  // jogs in the west wall and the open light courts on the east.
  const edge = [
    [0, north[1]],
    [north[0], north[1]],
    [north[0], center[1]],
    [west, center[1]],
    [west, center[3]],
    [south[0], center[3]],
    [south[0], south[3]],
    [0, south[3]],
    [0, south[1]],
    [center[2], south[1]],
    [center[2], north[3]],
    [0, north[3]],
  ]
  for (const [i, [x, z]] of edge.entries()) {
    const [u, v] = edge[(i + 1) % edge.length]
    const dx = Math.abs(u - x),
      dz = Math.abs(v - z)
    box(root, plaster, (u + x) / 2, 5.06, (v + z) / 2, dx + 0.2, 0.64, dz + 0.2)
    box(root, 0xd1d0c8, (u + x) / 2, 5.415, (v + z) / 2, dx + 0.28, 0.09, dz + 0.28)
  }
  for (const x of [-18, -2.1])
    for (const z of [-11.3, 5.75]) {
      box(root, 0xa1a19b, x, 4.94, z, 0.57, 0.4, 0.74)
      box(root, 0xe3e3db, x, 5.16, z, 0.72, 0.09, 0.88)
    }
}

function windowBay(wall, x, width) {
  box(wall, shadow, x, 1.56, 0.055, width, 1.23, 0.13)
  box(wall, glazing, x, 1.56, 0.12, width - 0.12, 1.1, 0.02)
  box(wall, sill, x, 0.925, 0.095, width + 0.09, 0.07, 0.21)
}

function openings(root) {
  for (const [wall, w] of [
    [face(root, 0, north[1], Math.PI), -north[0]],
    [face(root, south[0], south[3], 0), -south[0]],
  ]) {
    for (const x of [2.25, 8.55, w - 8.55, w - 2.25]) windowBay(wall, x, 0.83)
  }
  const east = face(root, 0, 0, half)
  for (const x of [-10.75, -8.9, 10.4, 12.2]) windowBay(east, x, 0.83)
  for (const [x, z, side] of [
    [north[0], porch[1], -1],
    [south[0], porch[3], 1],
  ]) {
    const outside = face(root, x, z, -half)
    for (const d of [1.05, 2.9]) windowBay(outside, d * side, 0.83)
  }
  for (const sign of [-1, 1]) {
    windowBay(face(root, -1.45, sign * 4.15, sign < 0 ? 0 : Math.PI), 0, 0.94)
    windowBay(face(root, center[2], 0, half), sign * 2.85, 1.22)
  }
}

function door(wall, x, paired = false) {
  box(wall, 0x262832, x, 1.2, 0.04, 1, 2.4, 0.1)
  if (!paired) panel(wall, glass, x, 1.23, 0.1, 0.86, 2.13)
  box(wall, 0xa4a399, paired ? x * 0.34 : x + 0.33, 1.08, 0.15, 0.035, 0.48, 0.09)
}

function playPorch(root) {
  slab(root, porch, -0.06, 0.022, 0xbbb4a4)
  for (const z of posts) box(root, plaster, west + 0.24, 1.8, z, 0.48, 3.6, 0.46)
  box(root, plaster, west + 0.24, 3.26, -2.35, 0.48, 0.58, 14)
  const back = face(root, center[0], 0, -half)
  for (const sign of [-1, 1]) {
    const z = sign < 0 ? porch[1] : porch[3]
    door(back, z - sign * 0.85)
    door(face(root, sign < 0 ? -18.8 : -20, z, sign < 0 ? 0 : Math.PI), 0)
    box(root, 0xdddcd7, -19.3, 3.38, -2.35 + sign * 2.7, 6.58, 0.31, 0.25)
  }
}

function entry(root) {
  const front = face(root, 0, 0, half)
  entryArt(front, center[2])
  slab(front, [-1.57, center[2], 1.57, 3.66], -0.055, 0.022, 0xdbcdb5)
  const doors = face(root, center[2], 0, half)
  for (const sign of [-1, 1]) {
    door(doors, sign * 0.5, true)
    box(doors, shadow, sign * 1.2, 1.2, 0.05, 0.4, 2.4, 0.12)
    panel(doors, glass, sign * 1.2, 1.23, 0.115, 0.28, 2.16)
    box(front, vermilion, sign * 1.46, 1.58, 2.51, 0.67, 3.2, 0.54)
    cyl(front, safetyYellow, sign * 1.88, 0.85, 3.02, 0.114, 1.7)
    for (const height of [1.43, 1.58]) panel(front, 0xbe742a, sign * 1.88, height, 3.136, 0.19, 0.017)
    box(front, 0xf7f5ed, sign * 2.71, 4.555, -0.1, 2.91, 0.075, 0.36)
    box(front, slate, sign * 1.47, 3.26, -1.15, 0.23, 0.55, 7.47)
    box(front, plaster, sign * 1.47, 4.09, -1.15, 0.23, 0.88, 7.47)
    for (const x of [1.4, 4.02]) box(front, plaster, sign * x, 1.3, -0.1, 0.31, 2.6, 0.26)
    profile(group(front, sign * 2.71), archHead(), 0.26, -0.23, plaster)
  }
  box(doors, 0x353336, 0, 2.45, 0.1, 2.96, 0.09, 0.25)
  box(doors, 0xdad7ca, 0, 2.78, 0.14, 0.34, 0.21, 0.13)
  box(front, plaster, 0, 3.67, -1.15, 2.8, 0.55, 7.47)
  const gable = new Shape()
  gable.moveTo(-1.8, 3.01)
  gable.lineTo(1.8, 3.01)
  gable.lineTo(1.8, 4.62)
  gable.lineTo(0, 6)
  gable.lineTo(-1.8, 4.62)
  gable.closePath()
  profile(front, gable, 0.56, 2.23, red)
  box(front, 0x8b323c, 0, 2.99, 2.5, 2.28, 0.08, 0.56)
  box(front, slate, 0, 3.78, 3.66, 3.18, 1.56, 1.8)
  box(front, sill, 0, 4.59, 3.66, 3.23, 0.08, 1.84)
}

function courts(root, plant) {
  for (const side of [-1, 1]) {
    const bed = (x, z, kind, h) => plant(kind, ...campusPoint([x, side * z]), h)
    slab(root, [-4.9, side * 2.85 - 1.28, 0.86, side * 2.85 + 1.28], -0.06, 0.028, 0x665342)
    box(root, sill, 0.92, 0.035, side * 2.85, 0.13, 0.13, 2.63)
    bed(-2.48, 3.15, 1, side < 0 ? 1.84 : 1.95)
    for (const x of [-4.04, -3.3, -1.4, -0.69]) bed(x, 3.47, 2, 0.56)
    for (const x of [-3.94, -2.92, -1.85]) bed(x, 2.18, 2, 0.48)
    for (const z of [1.88, 2.48, 3.08, 3.68, 4.26, 4.86]) bed(0.61, z, 2, 0.54)
  }
}

export function childCenter(root, plant, rings, mainFaces) {
  const site = group(root, origin[0], 0, origin[1])
  site.rotation.y = yaw
  shell(site)
  openings(site)
  playPorch(site)
  entry(site)
  courts(site, plant)
}
