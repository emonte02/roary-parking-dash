import { CylinderGeometry } from 'three'
import { box, group, mesh } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { base, decks, high, podium } from './plan.js'
import { facades, precast } from './facades.js'
import { stair } from './stair.js'
import { approach } from './approach.js'

const shaft = new CylinderGeometry(1, 1, 1, 8, 1, true)
const concrete = 0xbbb7ae,
  cap = 0xf4efe6

function edge(p, a, b, bottom, top, depth, color) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1]
  const rail = box(
    p,
    color,
    (a[0] + b[0]) / 2,
    (bottom + top) / 2,
    (a[1] + b[1]) / 2,
    Math.hypot(dx, dz),
    top - bottom,
    depth,
  )
  rail.rotation.y = -Math.atan2(dz, dx)
}
function parapet(p, path, y, h) {
  for (const [i, b] of path.entries()) {
    const a = path.at(i - 1)
    edge(p, a, b, y - 0.06, y + h, 0.24, precast)
    edge(p, a, b, y + h, y + h + 0.06, 0.29, cap)
  }
}

function shell(p) {
  mass(p, base, 0, 4.08, precast)
  mass(p, podium, 4.08, decks[1], precast)
  // The high gallery is behind the balustrade, clear of both landings.
  const recessed = [...podium]
  recessed[7] = [901.65, 559.14]
  recessed[8] = [911.76, 576.65]
  mass(p, recessed, decks[1], 8.36, precast)
  mass(p, podium, 8.36, decks[2], precast)
  mass(p, high, decks[2], 21.85, precast)
  mass(p, high, 21.85, 21.93, 0xdedfdc)
  parapet(p, high, 21.93, 1.17)
  parapet(p, [podium[0], podium[1], podium.at(-2), podium.at(-1)], decks[2], 1)
  const hood = face(p, 895.2, 551, -Math.PI / 6)
  box(hood, 0xd0ccc3, 0, 23.47, 0, 6.2, 3.08, 10.9)
  box(hood, cap, 0, 25.09, 0, 6.5, 0.16, 11.2)
  for (const [x, z] of [
    [864.94, 534.57],
    [874.3, 535.4],
    [884.22, 536.27],
    [894.18, 537.14],
    [900.48, 537.72],
    ...[544.8, 554.8, 564.8, 574.8].map((z) => [864.94, z]),
    [867.15, 584.4],
    [902.5, 557],
    [905.6, 561.9],
    [908.45, 566.9],
    [911.35, 571.9],
    [914, 577.15],
    [918.7, 577.15],
  ])
    mesh(p, shaft, concrete, x, 2.05, z, 0.225, 4.1, 0.225)
}
export function westWing(root, plant, wings, mainFaces) {
  const p = group(root)
  shell(p)
  facades(p)
  stair(p, shaft)
  approach(p, plant)
}
