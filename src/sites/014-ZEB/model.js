import { grounds } from './grounds.js'
import { ends, marker, thresholds } from './stone.js'
import { windows } from './windows.js'
import { ExtrudeGeometry, Shape } from 'three'
import { box, mesh } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { rect } from '../../plan-ring.js'
import { arcadePitch, courtPosts, east, eastPosts, head, origin, roundEnds, west, yaw } from './plan.js'

const stone = 0xf4edde,
  ochre = 0xf3c58d,
  peach = 0xeaa17f,
  shade = 0xbc9061,
  roof = 0x827c73
const half = Math.PI / 2
const soffit = 4.04

// A shallow segmental arch, open all the way through the thickness of the stone.
function spandrel() {
  const shape = new Shape()
  shape.moveTo(-0.5, 1)
  shape.lineTo(-0.5, 0)
  for (let i = 1; i <= 6; i++) {
    const t = i / 6
    shape.lineTo(t - 0.5, 4 * t * (1 - t) * 0.53)
  }
  shape.lineTo(0.5, 1)
  return new ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5)
}
const arch = spandrel()

function openings(p) {
  for (const [x, z] of eastPosts) box(p, stone, x, soffit / 2, z, 0.58, soffit, 0.58)
  for (const [, z] of eastPosts.slice(1)) {
    mesh(
      p,
      arch,
      stone,
      33.15,
      3.05,
      z - arcadePitch / 2,
      arcadePitch - 0.58,
      soffit - 3.05,
      0.58,
    ).rotation.y = half
  }
  for (const z of [14.4, 65.4]) mesh(p, arch, stone, 31.93, 3.05, z, 1.86, soffit - 3.05, 0.58)
  for (const z of [26.07, 28.63]) box(p, stone, 0.26, soffit / 2, z, 0.52, soffit, 0.34)
  mesh(p, arch, stone, 0.26, 3.05, 27.35, 2.22, soffit - 3.05, 0.52).rotation.y = -half
  for (const [x, z] of courtPosts) box(p, shade, x, soffit / 2, z, 0.4, soffit, 0.4)
  for (const z of [28.7, 57.3]) box(p, peach, 16.7, 3.85, z, 13.6, 0.4, 0.4)
  for (const x of [10.1, 23.3]) box(p, peach, x, 3.85, 43, 0.4, 0.4, 28.2)
}

function structure(p) {
  mass(p, head, 0, soffit, stone)
  mass(p, west, 0, soffit, stone)
  mass(p, east, 0, soffit, ochre)
  for (const ring of roundEnds) {
    mass(p, ring, 0, 4.46, stone)
  }
  // The NE corner reverses curvature above the low drum. Only the west
  // and south quadrants meet the high, concave window wall.
  const upper = [...head.slice(0, -2), [33.44, 14.4], [33.44, 28.7], [0, 28.7]]
  const blocks = [upper, rect(0, 28.7, 10.1, 57.3), rect(23.3, 28.7, 33.44, 57.3), rect(0, 57.3, 33.44, 65.4)]
  for (const ring of blocks) {
    mass(p, ring, soffit, 4.46, stone)
    mass(p, ring, 4.46, 12.82, ochre)
    mass(p, ring, 12.82, 13.06, roof)
  }
  // The raised joint north of the court steps around the center curb.
  for (const x of [6.5, 26.94]) box(p, stone, x, 13.22, 26.05, 13, 0.32, 0.31)
  for (const x of [13, 20.44]) box(p, stone, x, 13.22, 25.18, 0.31, 0.32, 2.04)
  box(p, stone, 16.72, 13.22, 24.3, 7.44, 0.32, 0.31)
  for (const [x, z] of [
    [9.5, 21.4],
    [19.3, 21.1],
    [20.9, 24.3],
  ]) {
    box(p, 0x645f58, x, 13.16, z, 1.23, 0.2, 1.56)
    box(p, 0xc1bfb4, x, 13.57, z, 0.96, 0.66, 1.07)
  }
  // Deep enough to read as a parapet from both the street and the court.
  for (const [x, z, u, v] of [
    [-1.05, 4.55, -1.05, 17.7],
    [-1.05, 17.7, 0, 17.7],
    [-1.05, 4.55, 0.95, 4.55],
    [0.95, 0, 0.95, 4.55],
    [18.85, 0, 18.85, 4.25],
    [18.85, 4.25, 21.15, 4.25],
    [29, 12.1, 29, 14.4],
    [29, 14.4, 33.44, 14.4],
    [0, 65.4, 33.44, 65.4],
    [33.44, 14.4, 33.44, 65.4],
    [0, 17.7, 0, 65.4],
    [0.95, 0, 18.85, 0],
    [10.1, 28.7, 23.3, 28.7],
    [10.1, 57.3, 23.3, 57.3],
    [10.1, 28.7, 10.1, 57.3],
    [23.3, 28.7, 23.3, 57.3],
  ]) {
    box(p, stone, (x + u) / 2, 13.06, (z + v) / 2, u - x + 0.28, 0.68, v - z + 0.28)
  }
}

export function ziff(root, plant) {
  const p = face(root, ...origin, yaw)
  structure(p)
  openings(p)
  windows(p, stone, ochre, peach)
  ends(p, arch, stone)
  thresholds(p)
  marker(p)
  grounds(p, plant)
}
