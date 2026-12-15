// West of W05. Local +X runs along the short ridge, just north of east.
export const center = [345.76, 691.91]
export const yaw = 0.028
export const halfLength = 2.47,
  halfDepth = 1.4
export const pier = 0.32,
  projection = 0.055
export const opening = 1.18,
  inset = 0.2

const c = Math.cos(yaw),
  s = Math.sin(yaw)
function at(u, v) {
  return [center[0] + u * c + v * s, center[1] + v * c - u * s]
}

// Trace the raised corners and the closed back of the north reveal. The
// overhanging eaves and the low landing stay outside the walking solid.
function corner(i, j) {
  const u = i * (halfLength + projection),
    v = j * (halfDepth + projection)
  const a = u - i * pier,
    b = v - j * pier
  const points = [at(i * halfLength, b), at(u, b), at(u, v), at(a, v), at(a, j * halfDepth)]
  return i === j ? points.reverse() : points
}

export const W05A = [
  [
    ...corner(-1, -1),
    ...corner(-1, 1),
    ...corner(1, 1),
    ...corner(1, -1),
    at(opening / 2, -halfDepth),
    at(opening / 2, inset - halfDepth),
    at(-opening / 2, inset - halfDepth),
    at(-opening / 2, -halfDepth),
  ],
]
