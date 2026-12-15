import { court } from './court.js'
import { elevations } from './elevations.js'
import { box, group } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { flights, origin, roof, service, stair, walls, yaw } from './plan.js'

const sand = 0xe0c596,
  ivory = 0xf5ebcb,
  concrete = 0xc9c3b4
const metal = 0x515952,
  frame = 0x514e42,
  door = 0x566964

// Flight frames face outward with +z down the stairs. The same toe, rail
// spacing, landing depth and rise drive the walk sampler.
function entry(root, [x, z, dx, dz]) {
  const g = face(root, x, z, Math.atan2(-dx, -dz))
  const { run, top, half, steps, wall, left, right } = stair
  const tread = run / steps
  const pitch = Math.atan2(top, run)
  for (let i = 1; i <= steps; i++) {
    const h = (i * top) / steps
    box(g, concrete, 0, h - 0.1, (0.5 - i) * tread, half * 2, 0.2, tread + 0.01)
  }
  box(g, 0xa29d8e, 0, top / 2 - 0.145, -run / 2, 2 * half - 0.07, 0.18, Math.hypot(run, top)).rotation.x =
    pitch
  box(g, ivory, (left + right) / 2, top - 0.095, -(wall + run) / 2, right - left, 0.19, wall - run)
  for (const side of [-1, 1]) {
    const edge = half * side
    for (const f of [0, 0.5, 1]) box(g, metal, edge, top * f + 0.46, -run * f, 0.05, 1.09, 0.05)
    const end = side === 1 ? right : left
    box(g, metal, end, top + 0.49, -run, 0.055, 1.04, 0.055)
    for (const h of [0.46, 1]) {
      box(g, metal, edge, top / 2 + h, -run / 2, 0.052, 0.052, Math.hypot(run, top) + 0.1).rotation.x = pitch
      box(g, metal, (edge + end) / 2, top + h, -run, Math.abs(end - edge), 0.05, 0.05)
      box(g, metal, end, top + h, -(wall + run) / 2, 0.05, 0.05, wall - run)
    }
  }
  for (const y of [0, top]) {
    for (const a of [0.15, 1.28]) {
      box(g, frame, a, y + 1.05, -wall + 0.018, 1, 2.1, 0.05)
      box(g, door, a, y + 1.025, -wall + 0.049, 0.89, 2.05, 0.032)
    }
  }
}

export function apartmentL(root, plant) {
  const g = group(root, origin[0], 0, origin[1])
  g.rotation.y = yaw
  mass(g, walls, -0.06, 5.49, sand)
  mass(g, roof, 5.49, 5.64, 0xeeeae0)
  mass(g, service, -0.06, 2.97, sand)
  for (const f of flights) entry(g, f)
  elevations(g)
  court(g, plant)
}
