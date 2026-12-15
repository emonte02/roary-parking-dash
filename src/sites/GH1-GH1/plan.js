// The origin follows the entry gable, west of the centre of the long roof.
// North is the open porch towards SW 16th. The curved south bay is enclosed.
export const origin = [1589.85, 849.1]
export const yaw = -0.039
const c = Math.cos(yaw),
  s = Math.sin(yaw)
export function site(u, v) {
  return [origin[0] + u * c + v * s, origin[1] - u * s + v * c]
}

export const west = -14.75,
  east = 18.75
export const piers = [-6.24, -2.22, 2.22, 6.24]
export const bow = (u) => 12.47 - 0.041 * u * u
export const southBay = [-6.55, -5.25, -3.9, -2.22, 0, 2.22, 3.9, 5.25, 6.55].map((u) => [u, bow(u)])
export const landing = 0.48
export const ramp = { high: 6.6, low: 14.4, north: -10.84, south: -9 }
export const walk = {
  north: [0, -14.95],
  east: [23.35, -10.7],
  west: [-20.2, -10.2],
  drop: [23.98, 10.98],
}

function ring(points) {
  return points.map(([u, v]) => site(u, v))
}

export const GH1 = [ring([[west, -9], [west, 9], [-6.55, 9], ...southBay, [6.55, 9], [east, 9], [east, -9]])]

const [x, z] = site(0, -23.1),
  [tx, tz] = site(0, -9)
export const view = [x, 1.72, z, tx, 4, tz]

export function rampHeight(u) {
  return landing - (landing - 0.06) * Math.max(0, Math.min(1, (u - ramp.high) / (ramp.low - ramp.high)))
}

// Only intercept the inclined surface. Keep the building, pier and handrail
// on the normal shoulder index, as well as the three broad entry treads.
export function greekHouseFloor(x, z, previous, pad = 0.4) {
  const dx = x - origin[0],
    dz = z - origin[1]
  if (dx < 5 || dx > 16 || dz < -12 || dz > -7) return
  const u = dx * c - dz * s,
    v = dx * s + dz * c
  if (u < ramp.high || u > ramp.low || v < ramp.north + 0.06 + pad || v > ramp.south - 0.12 - pad) return
  const h = rampHeight(u)
  return Math.abs(h - previous) > 0.28 ? null : h
}

export function greekHouseEye(x, z) {
  const dx = x - origin[0],
    dz = z - origin[1]
  if (dx < -8 || dx > 16 || dz < -15 || dz > -7) return false
  const u = dx * c - dz * s,
    v = dx * s + dz * c
  return v < -8.65 && ((Math.abs(u) < 6.8 && v > -bow(u) - 1.18) || (u >= 6.8 && u < 14.5 && v > -11.1))
}
