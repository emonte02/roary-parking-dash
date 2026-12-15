import * as T from 'three'
import { box, group, label, mesh } from './art.js'
import { glazing } from './materials.js'
import { face, mass, steps, windowGrid } from './core-art.js'
import { doors, paving } from './plazas.js'
import { observatory, sciencePlans } from './science-plans.js'

const ash = 0xbebdb7,
  graphite = 0x404e55,
  steel = 0x899597
const half = Math.PI / 2

// Cut two matching shells around a parallel-sided observing slot. The
// dark liner sits below the opening and the shutter retracts to the rear.
function telescope(g, r) {
  const slit = 0.92,
    edge = Math.sqrt(r * r - slit * slit)
  const shell = new T.SphereGeometry(r, 36, 14, 0, Math.PI, 0, Math.acos(slit / r))
    .rotateX(-half)
    .rotateY(half)
  const seam = new T.TorusGeometry(edge, 0.073, 6, 36, Math.PI)
  const drum = group(g, 0, 14.65)
  drum.rotation.y = 0.39
  mesh(drum, new T.SphereGeometry(r - 0.47, 32, 12, 0, Math.PI * 2, 0, half), 0x121d2b, 0, 0, 0)
  for (const s of [-1, 1]) {
    mesh(drum, shell, 0x7297ae, 0, 0, 0).rotation.y = s === 1 ? 0 : Math.PI
    mesh(drum, seam, 0xb2c6c8, s * slit, 0, 0).rotation.y = half
  }
  // Stop every seam at the rim of the slot, including the oblique ones.
  const ribs = new Map()
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16
    if (Math.abs(Math.cos(a)) < 0.25) continue
    const angle = Math.abs(Math.cos(a))
    const key = Math.round(angle * 100)
    if (!ribs.has(key))
      ribs.set(key, new T.TorusGeometry(r + 0.016, 0.034, 4, 18, Math.acos(slit / (r * angle))))
    mesh(drum, ribs.get(key), 0x40576a, 0, 0, 0).rotation.y = a
  }
  // Shutter on the back, with a thin forward sill over the drum.
  mesh(
    drum,
    new T.CylinderGeometry(r + 0.05, r + 0.05, slit * 2, 20, 1, true, half, half).rotateZ(half),
    0x65879d,
    0,
    0,
    0,
  )
  box(drum, graphite, 0, 0.01, r + 0.17, 2.22, 0.15, 1.11)
}
export function stocker(root, plant) {
  const [hall, stair, landing] = sciencePlans.ASTRO
  const stone = 0xcacac6,
    { x, z, radius } = observatory
  mass(root, hall, 0, 11.55, stone)
  mass(root, stair, 0, 12.05, stone)
  const back = face(root, 1306.25, 396.35, Math.PI)
  for (const s of [-1, 1]) windowGrid(back, s * 3.61, 6.08, 0.12, 2.57, 9.63, 2, 6, steel)
  windowGrid(face(root, 1306.7, 390.14, Math.PI), 0, 6.26, 0.12, 1.39, 10.36, 1, 6, steel)
  box(root, steel, 1306.7, 12.13, 391.68, 4.54, 0.19, 3.59)
  mass(root, landing, 0, 3.36, stone)
  box(root, stone, 1306.5, 7.44, 394.75, 3.72, 8.17, 3.42)
  const drum = group(root, x, 0, z)
  const cylinder = new T.CylinderGeometry(1, 1, 1, 40)
  mesh(drum, cylinder, stone, 0, 7.21, 0, radius, 14.42, radius)
  for (const [y, r, h, c] of [
    [0.29, 3.66, 0.58, ash],
    [3.77, 3.81, 0.36, stone],
    [8.2, 3.58, 0.06, steel],
    [12.85, 3.59, 0.058, steel],
    [14.28, 3.7, 0.27, graphite],
    [14.54, 3.8, 0.26, steel],
  ])
    mesh(drum, cylinder, c, 0, y, 0, r, h, r)
  for (let j = -5; j <= 5; j++) {
    const arc = face(drum, 0, 0, (j * Math.PI) / 12)
    box(arc, glazing, 0, 2, 3.53, 0.95, 2.92, 0.1)
    box(arc, steel, 0.46, 2, 3.5, 0.068, 3.2, 0.19)
  }
  const entry = face(drum, 0, 0, 0.19)
  doors(entry, 0, 3.66, 1)
  for (const [i, t] of ['Stocker', 'Astroscience', 'Center'].entries())
    label(entry, t, 0, 12.05 - i * 0.58, 3.59, i === 1 ? 3.28 : 2.1, 0.61, 0, null, '#1d3447')
  telescope(drum, 3.69)
  for (const s of [-1, 1]) {
    const f = face(root, s === 1 ? 1311.65 : 1300.9, 405.5, s * half)
    windowGrid(f, 0, 7.31, 0.09, 14.8, 7.08, 6, 3, steel, 0.12)
    for (let j = 0; j < 15; j++) box(f, graphite, 0, 4 + j * 0.463, 0.38, 14.85, 0.095, 0.5).rotation.x = 0.23
    for (let j = -3; j <= 3; j++) box(f, stone, j * 2.48, 7.28, 0.42, 0.28, 7.76, 0.96)
    for (const y of [3.63, 11.12]) box(f, stone, 0, y, 0.45, 15.54, 0.47, 1.06)
    box(f, stone, -s * 8.51, 5.96, 0.48, 1.21, 11.92, 1.08)
  }
  steps(face(root, 1299.57, 408.5), 2.5, 21, [-1.24, 1.24], steel)
  paving(root, x, 420.36, 11.7, 5)
  for (const u of [1301.7, 1310.9]) for (let i = 0; i < 3; i++) plant(2, u + i * 0.48, 416.55, 1.25)
}
