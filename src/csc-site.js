import site from '../data/csc.json' with { type: 'json' }

export { site }
const [X, Z] = site.origin
const c = Math.cos(site.angle),
  s = Math.sin(site.angle)

export function cscPoint(x, z) {
  return [X + c * x + s * z, Z - s * x + c * z]
}

// Inside the solid court-facing walls. Stop before the covered east
// crossing and the north arcade so the fountain stays visible through them.
export const courtyardWalls = [
  [...cscPoint(0.32, 0.35), ...cscPoint(55.3, 0.35), 0, 17, 90],
  [...cscPoint(-3.6, -9.7), ...cscPoint(-3.6, -20.4), 0, 6.4, 90],
  [...cscPoint(-3.6, -20.9), ...cscPoint(46.8, -20.9), 0, 5.1, 90],
  [...cscPoint(46.9, -6.2), ...cscPoint(46.9, -20.9), 0, 3.8, 90],
]

// Keep procedural signs and vegetation out of the individually surveyed block.
export function inComplex(x, z) {
  const u = (x - X) * c - (z - Z) * s
  const v = (x - X) * s + (z - Z) * c
  return u > -59 && u < 83.6 && v > -93 && v < 68
}
