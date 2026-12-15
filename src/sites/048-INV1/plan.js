// Under the northwest corner of the glass. U runs southeast along the
// building, V southwest toward campus. All exported game rings are absolute.
export const origin = [1593.7, 63.8]
export const yaw = -0.6576
const c = Math.cos(yaw),
  s = Math.sin(yaw)
export const site = (u, v) => [origin[0] + u * c + v * s, origin[1] - u * s + v * c]
export const length = 107.2,
  depth = 22.8,
  soffit = 8,
  coping = 28.8
export const street = 3,
  court = 19.8,
  wing = 29.8,
  loading = -4.7,
  corner = 64.2

// The glass entry crosses the structural grid at a slight angle.
export const portal = 10.65
export const lobby = (v) => 70.55 - Math.tan(Math.PI / 36) * (v - portal)
// The roof runs straight past the recessed service end and shopfront.
export const returnEnd = 17.9,
  returnWall = 26.2,
  ribbon = 29.28
const podium = [
  [loading, street],
  [loading, returnWall],
  [returnEnd, returnWall],
  [returnEnd, wing],
  [37.8, wing],
  [37.8, ribbon],
  [63.55, ribbon],
  [63.55, wing],
  [corner, wing],
  [corner, court],
  [lobby(court), court],
  [lobby(street), street],
]
// Staggered blades carry the upper plate across a fully open public walk.
export const blades = [
  [81.1, 19.8, 1, 2.16],
  [83.1, 4.8, 1, 2.16],
  [94, 6.7, 1, 2.16],
  [100.6, 20.6, 1, 2.16],
  [100.6, 8.6, 1, 5.2],
]
export const stair = { outer: -6.94, foot: 8.86, run: 0.31, rise: 0.16, count: 4, end: 13.6 }
export const dock = [-7, 21, loading, returnWall]
// The map shows occupied floor area. The walking index adds the real
// blades, dock, railings and treads from their placed box instances.
export const INV1 = [podium.map(([u, v]) => site(u, v))]

// Shared walking code can lift the player only within the two handrails.
// The public court at the other end stays at grade all the way through.
export function innovationFloor(x, z, previous, pad = 0.4) {
  if (x < 1578 || x > 1586 || z < 64 || z > 74) return
  const a = x - origin[0],
    b = z - origin[1],
    u = a * c - b * s,
    v = a * s + b * c
  const { outer, foot, run, rise, count, end } = stair
  if (u < outer - pad || u > loading || v < foot - pad || v > end) return
  if (u < outer + pad + 0.05 || u > loading - pad - 0.05 || v > end - pad - 0.05) return null
  const step = Math.min(count, Math.max(0, Math.floor((v - foot) / run) + 1))
  const y = step * rise
  return Math.abs(y - previous) <= 0.28 ? y : null
}

const [x, z] = site(72, 48),
  [tx, tz] = site(74, 16)
export const view = [x, 7.15, z, tx, 10.2, tz]
