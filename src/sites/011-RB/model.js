import * as T from 'three'
import { box, group, mesh } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { facades, glassEntry } from './facades.js'
import { garden } from './garden.js'
import { approaches, landing } from './approaches.js'
import { center, cheeks, court, nose, origin, rotation, tower, upper } from './plan.js'

const stucco = 0xe8e1d2
const roof = 0x969086

// A shallow segment under a square recessed panel. The back of each bay
// stays open, even when looking along an entire row of piers.
const segment = new T.Shape()
segment.moveTo(-0.5, 0)
segment.quadraticCurveTo(0, 1.02, 0.5, 0)
segment.lineTo(0.5, 1.12)
segment.lineTo(-0.5, 1.12)
segment.closePath()
const spandrel = new T.ExtrudeGeometry(segment, { depth: 0.39, curveSegments: 8, bevelEnabled: false })
function arcade(g, count, span, base = 0, skipFirst = false) {
  const pitch = span / count
  for (let i = 0; i <= count; i++) {
    const x = (i - count / 2) * pitch
    if (i !== 0 || !skipFirst) box(g, stucco, x, base + 1.87, -0.18, 0.46, 3.74, 0.48)
    if (i === count) continue
    mesh(g, spandrel, stucco, x + pitch / 2, base + 2.56, -0.4, pitch - 0.45)
  }
  box(g, stucco, 0, (base + 3.68 + 4.48) / 2, -0.18, span + 0.46, 4.48 - base - 3.68, 0.48)
  for (let i = 0; i < count; i++) {
    const x = (i - (count - 1) / 2) * pitch
    box(g, 0xc7bca8, x, base + 3.59, 0.004, pitch - 0.46, 0.09, 0.045)
    for (const s of [-1, 1]) box(g, 0xded4c0, x + s * (pitch / 2 - 0.24), base + 1.8, 0.024, 0.048, 3.6, 0.06)
  }
}

function volumes(g) {
  mass(g, court, 0, 4.45, stucco)
  mass(g, upper(22.25), 4.45, 9.05, stucco)
  mass(g, upper(19.25), 9.05, 13.9, stucco)
  mass(g, upper(19.25), 13.9, 13.98, roof)
  mass(
    g,
    [
      [39.7, 19.25],
      [69.2, 19.25],
      [69.2, 22.25],
      [39.7, 22.25],
    ],
    9.05,
    9.12,
    roof,
  )
  mass(
    g,
    [
      [41.1, 22.25],
      [48.9, 30.05],
      [55.1, 30.05],
      [63, 22.25],
    ],
    4.45,
    4.53,
    roof,
  )
  for (const side of [-1, 1]) {
    mass(g, tower(side), 0, 13.4, stucco)
    mass(g, tower(side), 13.4, 13.48, roof)
    arcade(face(g, center + side * 18.2, 0, Math.PI), 6, 18.4, landing)
  }
  // Low, scattered cowls and parapets are visible from the elevated camera.
  for (const [x, z, w] of [
    [19.6, 8.4, 1.26],
    [18.24, 13.8, 1.04],
    [46.35, 13.36, 1.68],
  ]) {
    box(g, 0x757368, x, 14.22, z, w, 0.55, w * 1.14)
    box(g, 0xc8c6bb, x, 14.52, z, w + 0.12, 0.12, w * 1.14 + 0.16)
  }
  arcade(face(g, 0, 20.65, -Math.PI / 2), 3, 9.3)
  arcade(face(g, 4.7, 25.3), 3, 9.4, 0, true)
}

function atrium(g) {
  mass(g, [...cheeks, nose], 4.45, 13.4, 0x20464e)
  mass(g, [...cheeks, nose], 13.4, 13.51, roof)
  for (const [i, [x, z]] of cheeks.entries()) {
    const a = face(g, (x + center) / 2, (z + nose[1]) / 2, ((i ? 1 : -1) * 3 * Math.PI) / 4)
    glassEntry(a, i ? 1 : -1)
  }
  const cap = group(g, center, 13.99, 8.5)
  mesh(cap, new T.ConeGeometry(5.1, 5.34, 4, 1, true), 0x427785, 0, 2.67, 0)
  for (let i = 0; i < 4; i++) {
    const rib = face(cap, 0, 0, (i * Math.PI) / 2)
    box(rib, 0x293f42, 0, 2.67, 2.55, 0.105, 0.12, 7.4).rotation.x = 0.808
    const side = face(cap, 0, 0, ((i + 0.5) * Math.PI) / 2)
    box(side, 0x263e45, 0, 0.14, 3.62, 7.27, 0.28, 0.16)
    for (const k of [-1, 0, 1]) {
      const angle = k * 0.436
      const seam = face(side, 0, 0, angle)
      const run = 3.64 / Math.cos(angle)
      box(seam, 0x384e50, 0, 2.67, run / 2, 0.056, 0.058, Math.hypot(5.34, run)).rotation.x = Math.atan2(
        5.34,
        run,
      )
    }
  }
}

export function ryder(root, plant) {
  const g = group(root, origin[0], 0, origin[1])
  g.rotation.y = rotation
  volumes(g)
  atrium(g)
  facades(g)
  approaches(root, g)
  garden(g, plant)
}
