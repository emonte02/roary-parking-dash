import * as T from 'three'
import { box, mesh, combine, group, labelPanel } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { arcadeWall, elevations } from './finish.js'
import { marquee } from './marquee.js'
import { rect } from '../../plan-ring.js'
import { center, music, theatre, court, radius, pitch, stage, galleries, volumes, sitePoint } from './plan.js'

const limestone = 0xe7dcc6,
  cream = 0xf6f0df,
  coping = 0xfffbf2
const roof = 0x8b857b,
  paving = 0xded6c6,
  navy = 0x22354f
const half = Math.PI / 2

function shell(root) {
  for (const [angle, h, ring] of volumes) {
    const g = face(root, ...center, angle)
    mass(g, ring, 0, h, h > 10 ? cream : limestone)
    const x = ring.reduce((s, v) => s + v[0], 0) / ring.length
    const z = ring.reduce((s, v) => s + v[1], 0) / ring.length
    const inner = ring.map(([u, v]) => [x + (u - x) * 0.975, z + (v - z) * 0.975])
    const shape = new T.Shape(inner.map(([a, b]) => new T.Vector2(a, -b)))
    mesh(g, new T.ShapeGeometry(shape), roof, 0, h + 0.015, 0).rotation.x = -half
  }
  const g = face(root, ...center, theatre)
  mass(g, rect(-31, -8.35, -14.4, 8.1), 8.09, 11.4, cream)
  mass(g, rect(-30.8, -8.15, -14.6, 7.9), 11.4, 11.42, roof)
}

// Substantial horizontal boxes are also the game's walkable step surfaces.
// Keep the deck continuous at the miters and allow entry at both ends.
function deck(g, x, a, b, w, y = stage) {
  box(g, paving, x, y / 2, (a + b) / 2, w, y, b - a)
}
function stair(g, x, z, w, dir) {
  for (let i = 0; i < 4; i++) {
    const h = (stage * (4 - i)) / 4
    box(g, i % 2 ? 0xccc3b3 : paving, x, h / 2, z + dir * (i + 0.5) * 0.44, w, h, 0.445)
  }
}

function rail(g, x, z, length = 2.36) {
  for (const i of [0, 0.5, 1]) {
    const h = 0.96 + stage * i
    box(g, coping, x, h / 2, z + length * i, 0.07, h, 0.07)
  }
  for (const y of [0.59, 0.96]) {
    box(
      g,
      coping,
      x,
      y + stage / 2,
      z + length / 2,
      0.068,
      0.067,
      Math.hypot(length, stage) + 0.25,
    ).rotation.x = -Math.atan2(stage, length)
  }
}

// Segmental openings spring below the projecting band. A single repeated
// solid supplies the reveals and curved soffits in both colonnades.
function arch() {
  const r = pitch / 2 - 0.315
  const s = new T.Shape()
  s.moveTo(-r, 0.82)
  for (let i = -4; i <= 4; i++) {
    const u = i / 4
    s.lineTo(r * u, 0.74 * (1 - u * u))
  }
  s.lineTo(r, 0.82)
  return new T.ExtrudeGeometry(s, { depth: 0.54, bevelEnabled: false })
}
const opening = arch()

function gallery(g, wing) {
  const { side, start, bays, height } = wing
  arcadeWall(g, wing)
  const end = start + bays * pitch
  const x = side * 0.68
  deck(g, x, start + 1.8, -11, 5.3, stage - 0.005)
  stair(g, x, start + 1.8, 5.3, -1)
  rail(g, -side * 1.29, start - 0.2)
  rail(g, side * 1.18, start - 0.2)
  deck(g, side * 5.14, -18.9, 7.8, 9.22, stage - 0.012)
  box(g, cream, x, height - 0.44, (start + end) / 2, 5.36, 0.88, end - start + 0.63)
  box(g, roof, x, height - 0.03, (start + end) / 2, 4.9, 0.08, end - start - 0.36)
  for (let i = 0; i <= bays; i++) {
    const z = start + pitch * i
    box(g, limestone, -side * 1.72, (height - 0.88) / 2, z, 0.54, height - 0.88, 0.63)
    if (i < bays) mesh(g, opening, cream, -side * 1.72 - 0.27, height - 1.69, z + pitch / 2).rotation.y = half
  }
  // The silver-edged canopies run past the last arch to the rotunda.
  // The inner edge runs along the side of the open forecourt. The
  // sheltered lane follows the wall and turns toward the drum doors.
  const edge = side > 0 ? 4.45 : 4.82
  box(g, 0xd2c7b3, (side * (edge + 9.8)) / 2, 4.99, -13.36, 9.8 - edge, 0.88, 11.84)
  box(g, 0xd2c7b3, side * 8.9, 4.98, -3.31, 1.88, 0.87, 8.42)
  box(g, 0xd2c7b3, side * 7.41, 4.99, -6.06, 3.1, 0.88, 2.8)
  for (let i = 0; i < 4; i++) box(g, coping, side * (edge + 0.49), 4.39, -17.42 + i * 2.63, 0.25, 0.34, 0.25)
  box(g, 0x9a9fa3, side * (edge - 0.04), 5.03, -13.55, 0.16, 0.63, 11.55)
}

// Sloped outer lanes flank a lower central stair on the south terrace.
// Wide, shallow strips let the standard walking index follow the incline.
// The continuous surface rises to the deck without a lip at the top.
function rearApron(g) {
  const start = 10.8,
    run = 7.68
  stair(g, 0, start, 6.6, 1)
  for (const side of [-1, 1]) {
    const x = side * 5.94
    for (let i = 0; i < 8; i++) {
      const z = start + (run * i) / 8
      // Slight overlap keeps rounded instance transforms from opening a seam.
      deck(g, x, z - 0.002, z + run / 8, 5.28, stage - (i + 1) * 0.075)
    }
    const slope = mesh(g, labelPanel, paving, x, 0.346, start + run / 2, 5.28, Math.hypot(run, 0.6))
    slope.rotation.x = -half + Math.atan2(0.6, run)
    const hand = face(g, side * 3.31, start + run, Math.PI)
    rail(hand, 0, 0, run)
  }
}

function rotunda(g, top) {
  marquee(g)
  deck(g, 0, -17.7, 10.8, 17.8)
  for (const side of [-1, 1]) rail(g, side * 3.38, -19.75, 3.55)
  stair(g, 0, -17.7, 11.3, -1)
  rearApron(g)
  const fascia = new T.CylinderGeometry(radius, radius, 1.31, 40)
  mesh(top, fascia, navy, 0, 9.25, 0)
  mesh(top, new T.CylinderGeometry(radius - 0.21, radius - 0.21, 0.085, 32), 0xcac0a9, 0, 8.58, 0)
  for (let j = 0; j < 8; j++) box(face(g, 0, 0, (j * Math.PI) / 8), 0x797772, 0, 8.5, 0, 0.12, 0.11, 16.85)
  mesh(top, new T.ConeGeometry(radius - 0.1, 0.74, 12), 0xedece7, 0, 10.27, 0)
  for (let i = 0; i < 16; i++) {
    const support = face(g, 0, 0, ((i + 0.5) * Math.PI) / 8)
    box(support, navy, 0, 4.6, radius - 0.34, 1.32, 8.05, 0.56)
  }
}

function walk(g, x, z, w, end) {
  box(g, paving, x, 0.01, (z + end) / 2, w, 0.066, end - z)
}

// Tall royal palms alternate with short clusters against the limestone.
// Set measured tree coordinates in the same frames as the raised walks.
function grounds(root, plant) {
  for (const { angle, side, bays, start } of galleries) {
    const g = face(root, ...center, angle)
    for (let j = 0; j < bays; j += 2) {
      const z = start + pitch * (j + 0.63)
      const x = -side * 4.1
      plant(0, ...sitePoint(angle, x, z), 9.45 + 0.55 * Math.cos(2 * j))
      const small = z + pitch
      if (j + 1 >= bays) continue
      box(g, 0x856046, -side * 3.22, 0.005, small, 2.26, 0.08, 2.8)
      for (const offset of [-0.47, 0.47]) {
        plant(0, ...sitePoint(angle, -side * 3.32, small + offset), offset > 0 ? 3.62 : 4.1)
        plant(2, ...sitePoint(angle, -side * 4.04, small + offset), 0.62)
      }
    }
  }
  // Paired walks continue the two building axes behind the portico.
  for (const side of [-1, 1]) {
    for (const z of [21.6, 27.3, 33.2, 39]) {
      plant(0, ...sitePoint(music, side * 2.38 - 0.2, z), 6.37 + 0.42 * side)
      plant(0, ...sitePoint(theatre, side * 2.53 + 1, z + 2), 6.2 - 0.4 * side)
    }
  }
  for (const [x, z, h] of [
    [1256, 1051, 7.8],
    [1282, 1050, 9],
    [1341, 1037, 10.3],
    [1350, 1029, 8.1],
  ]) {
    plant(1, x, z, h)
  }
  // South hedge leaves both pavement landings clear.
  for (let i = 0; i < 17; i++) {
    const a = 0.11 + i * 0.037
    plant(3, center[0] + 41.3 * Math.sin(a), center[1] + 41.3 * Math.cos(a), 1.31)
  }
}

export function wertheim(root, plant) {
  grounds(root, plant)
  const shells = group(root)
  shell(shells)
  elevations(root)
  for (const wing of galleries) {
    const g = face(root, ...center, wing.angle)
    gallery(g, wing)
    if (wing.angle === theatre) walk(g, 0, -69, 3.25, wing.start + 0.2)
    else walk(g, -0.2, -68.6, 3.25, wing.start + 0.2)
  }
  rotunda(face(root, ...center, court), face(shells, ...center, court))
  combine(shells)
  const east = face(root, ...center, music)
  walk(east, -0.2, 12, 2.3, 42.2)
  walk(face(root, ...center, theatre), 1, 12, 2.1, 48.85)
  walk(east, 52, -36, 9.9, -25.1)
  walk(east, -48, -24, 10, -18.8)
  walk(east, 40.5, 12.4, 3, 17.2)
}

export function hallDetails() {}
