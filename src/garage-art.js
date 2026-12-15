import { link } from './sites/044-ACC/plan.js'
import { batch, box, group, navy, white, yellow } from './art.js'
import { parkedCars } from './landscape.js'
import { garageBays, rampHeight, inAisle } from './garages.js'

const concrete = 0xb8b9b5
const pavement = 0x626b76
const trim = 0xece5d5

function incline(scene, r) {
  const p = group(scene)
  const sections = 28
  for (let i = 0; i < sections; i++) {
    const x = r.x + ((r.end - r.x) * i) / sections,
      next = r.x + ((r.end - r.x) * (i + 1)) / sections
    const y = rampHeight(r, x),
      dy = rampHeight(r, next) - y
    const panel = group(p, (x + next) / 2, y + dy / 2, r.z)
    panel.rotation.z = Math.atan(dy / (next - x))
    const length = Math.hypot(next - x, dy) + 0.014
    box(panel, pavement, 0, -0.075, 0, length, 0.28, r.width)
    box(panel, yellow, 0, 0.08, r.split ? r.width / 6 : 0, length, 0.02, 0.14)
    if (r.split && i % 2 === 0) box(panel, white, 0, 0.08, -r.width / 6, length, 0.02, 0.14)
    for (const s of [-1, 1]) {
      box(panel, concrete, 0, 0.34, s * (r.width / 2 + 0.14), length, 0.75, 0.31)
      box(panel, white, 0, 0.08, s * (r.width / 2 - 0.27), length, 0.02, 0.13)
      if (i % 4 === 1) box(panel, yellow, 0, 0.73, s * (r.width / 2 + 0.14), length, 0.04, 0.32)
    }
  }
  batch(p)
  return p
}

function slab(parent, g) {
  // Bridge the low ends of the two ramps where the cross aisles pass over
  // them. Keep an actual slot open all the way along each rising section.
  const floor = (x0, z0, x1, z1) =>
    box(parent, concrete, (x0 + x1) / 2, -0.105, (z0 + z1) / 2, x1 - x0, 0.3, z1 - z0)
  let start = g.top
  for (const r of [...g.ramps].sort((a, b) => a.z - b.z)) {
    const a = r.z - r.width / 2 - 0.32,
      b = r.z + r.width / 2 + 0.32
    floor(g.left, start, g.right, a)
    const low = r.x + r.dx * 15
    floor(g.left, a, Math.min(low, r.end), b)
    floor(Math.max(low, r.end), a, g.right, b)
    start = b
  }
  floor(g.left, start, g.right, g.bottom)
  for (const s of [-1, 1]) {
    if (g.number === 5 && s < 0) {
      for (const [l, r] of [
        [g.left, link.x - link.width / 2],
        [link.x + link.width / 2, g.right],
      ])
        box(parent, trim, (l + r) / 2, 0.53, g.top + 0.24, r - l, 1.07, 0.46)
    } else box(parent, trim, g.cx, 0.53, g.cz + s * (g.h / 2 - 0.24), g.w, 1.07, 0.46)
    box(parent, trim, g.cx + s * (g.w / 2 - 0.24), 0.53, g.cz, 0.46, 1.07, g.h)
  }
}

function lanes(parent, paths, g) {
  for (const [x, z, u, v, width = 7.6] of paths) {
    const a = Math.max(g.left, Math.min(x, u) - width / 2),
      b = Math.min(g.right, Math.max(x, u) + width / 2)
    const c = Math.max(g.top, Math.min(z, v) - width / 2),
      d = Math.min(g.bottom, Math.max(z, v) + width / 2)
    box(parent, pavement, (a + b) / 2, 0.052, (c + d) / 2, b - a, 0.026, d - c)
  }
}

// Give through traffic its own visual boundaries below the parking level.
// Omit the plinths at cross aisles and leave both inclined spans clear.
function throughLanes(parent, g) {
  for (const line of g.ground) {
    const [x, z, u, v, w] = line
    const neighbors = g.ground.filter((t) => t !== line)
    const heading = Math.atan2(u - x, v - z)
    const dx = Math.sin(heading),
      dz = Math.cos(heading)
    const length = Math.hypot(u - x, v - z)
    const lane = group(parent, x, 0, z)
    lane.rotation.y = heading
    for (let d = 2; d < length - 1; d += 2) {
      const a = x + dx * d,
        b = z + dz * d
      if (w > 6 && !inAisle(neighbors, a, b, 1)) box(lane, yellow, 0, 0.078, d, 0.13, 0.02, 2)
      for (const s of [-1, 1]) {
        const offset = s * (w / 2 + 0.46)
        const X = a + offset * dz,
          Z = b - offset * dx
        if (inAisle(neighbors, X, Z, 1.6)) continue
        box(lane, white, s * (w / 2 - 0.22), 0.082, d, 0.115, 0.02, 2)
        if (g.ramps.some((r) => Math.abs(r.z - Z) < r.width / 2 + 1.45)) continue
        box(lane, trim, offset, 0.27, d, 0.76, 0.48, 2)
        if (d % 8 !== 4) continue
        box(lane, concrete, offset, 1.84, d, 0.82, 3.67, 0.83)
        box(lane, navy, offset, 0.87, d, 0.85, 0.79, 0.86)
        box(lane, yellow, offset, 1.31, d, 0.86, 0.17, 0.87)
      }
    }
  }
}

function parking(parent, g) {
  const bays = garageBays(g)
  for (const { x, z, angle } of bays) {
    const bay = group(parent, x, 0, z)
    bay.rotation.y = angle
    for (const edge of [-1, 1]) box(bay, white, edge * 1.57, 0.074, 0, 0.105, 0.02, 5.14)
    box(bay, 0x9d9d95, 0, 0.16, 2.24, 1.88, 0.24, 0.28)
  }
  parkedCars(parent, bays)
}

export function garageFloor(scene, g, accent, front) {
  const base = group(scene),
    shell = group(scene)
  const deck = group(scene, 0, g.y, 0)
  box(base, concrete, g.cx, -0.05, g.cz, g.w, 0.19, g.h)
  front(base, shell, g, accent)
  if (g.y) {
    slab(deck, g)
    lanes(base, g.ground, g)
    throughLanes(base, g)
  }
  lanes(deck, g.aisles, g)
  parking(deck, g)
  const ramps = g.ramps.map((r) => incline(scene, r))
  batch(base)
  batch(shell)
  batch(deck)
  // An exterior view starts outside. Use the same state as live play
  // before the first frame, including in the offline campus survey.
  // The driving cutaway reveals the upper deck on the ramp.
  deck.visible = !g.y
  return { base, shell, deck, ramps }
}
