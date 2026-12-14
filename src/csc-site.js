import site from '../data/csc.json' with { type: 'json' }

export { site }
const [X, Z] = site.origin
const c = Math.cos(site.angle),
  s = Math.sin(site.angle)

export function cscPoint(x, z) {
  return [X + c * x + s * z, Z - s * x + c * z]
}

// Keep procedural signs and vegetation out of the individually surveyed block.
export function inComplex(x, z) {
  const u = (x - X) * c - (z - Z) * s
  const v = (x - X) * s + (z - Z) * c
  return u > -59 && u < 83.6 && v > -93 && v < 68
}
