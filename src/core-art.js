// Shared details for the buildings around the original pedestrian mall.
import * as T from 'three'
import { box, group, mesh } from './art.js'
import { glazing } from './materials.js'

export const concrete = 0xe5e1d7,
  bronze = 0x4c4140,
  shade = 0x827869

// First-floor walls and stepped roof volumes. Let simple rooms and piers
// share the campus box instances instead of adding individual draw calls.
export function mass(root, ring, low, high, finish) {
  const [[x, z], , [u, v]] = ring
  if (ring.length === 4 && ring[1][0] === x && ring[1][1] === v && ring[3][0] === u && ring[3][1] === z)
    return box(
      root,
      finish,
      (x + u) / 2,
      (low + high) / 2,
      (z + v) / 2,
      Math.abs(u - x),
      high - low,
      Math.abs(v - z),
    )
  const path = new T.Shape(ring.map(([a, b]) => new T.Vector2(a - x, z - b)))
  const geo = new T.ExtrudeGeometry(path, { depth: high - low, bevelEnabled: false })
  return mesh(root, geo.rotateX(-Math.PI / 2), finish, x, low, z)
}

// In local coordinates +Z faces the viewer, +X travels to their right.
export function face(root, x, z, yaw = 0) {
  const g = group(root, x, 0, z)
  g.rotation.y = yaw
  return g
}
export function windowGrid(g, x, y, z, w, h, cols, rows, finish = concrete, bar = 0.15) {
  box(g, glazing, x, y, z, w, h, 0.18)
  for (let j = 0; j <= cols; j++) box(g, finish, x + w * (j / cols - 0.5), y, z + 0.18, bar, h + bar, 0.28)
  for (let j = 0; j <= rows; j++) box(g, finish, x, y + h * (j / rows - 0.5), z + 0.19, w, bar, 0.33)
}
export function steps(g, w, count, rails, finish = bronze) {
  const rise = 0.16,
    tread = 0.39
  for (let j = 0; j < count; j++)
    box(g, 0xd5cfc3, 0, ((count - j) * rise) / 2, (j + 0.5) * tread, w, (count - j) * rise, tread + 0.015)
  const run = count * tread,
    h = count * rise
  for (const x of rails) {
    for (const t of [0.06, 0.5, 0.94]) box(g, finish, x, (1 - t) * h + 0.44, t * run, 0.074, 1.01, 0.074)
    box(g, finish, x, h / 2 + 0.94, run / 2, 0.087, 0.085, Math.hypot(run, h) + 0.36).rotation.x = Math.atan2(
      h,
      run,
    )
  }
}

export function coffers(g, x, z, w, d, y) {
  box(g, 0xbcb6a9, x, y + 0.098, z, w, 0.2, d)
  for (let i = 0; i <= w; i += 1.45) box(g, concrete, x - w / 2 + i, y - 0.08, z, 0.14, 0.37, d)
  for (let j = 0; j <= d; j += 1.45) box(g, concrete, x, y - 0.08, z - d / 2 + j, w, 0.37, 0.14)
}
