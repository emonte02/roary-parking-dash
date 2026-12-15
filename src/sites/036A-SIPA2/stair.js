import { box, cyl, group, mesh } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { crossing, decks, flights, halfWidth, landingRadius, steps, supports, trim, turns } from './plan.js'

const rail = 0x929c9d,
  concrete = 0xded2c0,
  nosing = 0xf5efdf

function arm(p, f) {
  return face(p, f.x, f.z, -Math.atan2(f.dz, f.dx))
}

function handrail(p, start, end, low, rise, z) {
  const run = end - start
  box(p, rail, (start + end) / 2, low + 0.98 + rise / 2, z, Math.hypot(run, rise), 0.066, 0.067).rotation.z =
    Math.atan2(rise, run)
  for (const t of [0, 0.5, 1]) box(p, rail, start + run * t, low + rise * t + 0.48, z, 0.057, 1.02, 0.062)
}

function flight(p, f) {
  const g = arm(p, f)
  const run = f.length - 2 * trim,
    tread = run / steps,
    rise = f.rise / steps
  // One stepped prism keeps the inclined soffit clear below the next turn.
  const profile = [
    [trim, -f.low + 0.18],
    [trim + run, -f.low - f.rise + 0.29],
  ]
  for (let k = steps; k > 0; k--) {
    const y = -f.low - k * rise
    profile.push([trim + k * tread, y], [trim + (k - 1) * tread, y])
  }
  const cross = group(g)
  cross.rotation.x = Math.PI / 2
  mass(cross, profile, -halfWidth, halfWidth, nosing)
  for (const s of [-1, 1]) handrail(g, trim, f.length - trim, f.low, f.rise, s * (halfWidth - 0.05))
}

// Leave the outside of the west landing open where it meets the gallery.
function landing(p, i) {
  const [x, z] = turns[(i + 1) % 3]
  const f = flights[i],
    top = f.low + f.rise
  cyl(p, concrete, x, top - 0.14, z, landingRadius, 0.28)
  if (i % 3 === 2) {
    const start = arm(p, crossing)
    box(start, rail, 0, top + 0.98, 0.89, 2.31, 0.067, 0.067)
    if (i === 5) box(start, rail, 0, top + 0.98, -0.89, 2.31, 0.067, 0.067)
    return
  }
  const g = face(p, x, z, i % 3 === 0 ? -Math.PI / 6 : Math.PI / 2)
  for (let j = -2.5; j <= 2.5; j++) {
    const arc = face(g, 0, 0, j * 0.65)
    box(arc, rail, 1.336, top + 0.98, 0, 0.064, 0.065, 0.937)
    box(arc, rail, 1.336, top + 0.49, 0.445, 0.06, 0.98, 0.06)
  }
}

export function stair(p, shaft) {
  for (const [i, f] of flights.entries()) {
    flight(p, f)
    landing(p, i)
  }
  // Supports on the inside of each turn, away from the route through it.
  for (const [x, z, h] of supports) {
    mesh(p, shaft, concrete, x, h / 2, z, 0.21, h, 0.21)
  }
  const g = arm(p, crossing)
  for (const [y, length] of [
    [decks[1], 2.9],
    [decks[2], crossing.length],
  ]) {
    box(g, concrete, (length + 1) / 2, y - 0.15, 0, length - 1, 0.295, 2 * halfWidth)
    for (const s of [-1, 1]) handrail(g, 1.1, length, y, 0, s * (halfWidth - 0.055))
  }
}
