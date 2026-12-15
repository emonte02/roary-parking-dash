// Long axis of the office wing, slightly south of east. Keep the game
// collision rings and render transform on the same datum.
export const origin = [1198.76, 756.92]
export const yaw = -0.011
const c = Math.cos(yaw),
  s = Math.sin(yaw)
export function campusPoint([u, v]) {
  return [origin[0] + c * u + s * v, origin[1] - s * u + c * v]
}

export function arc(x, z, radius, start, end, count) {
  return Array.from({ length: count + 1 }, (_, i) => {
    const a = start + ((end - start) * i) / count
    return [x + radius * Math.cos(a), z + radius * Math.sin(a)]
  })
}

// At grade the glass wall continues along the link. The east end of the
// office block and the curved balcony are both clear underneath.
export const lobby = [
  [0, 0.65],
  [43.9, 0.65],
  [43.9, 4.9],
  [51.8, 4.9],
  [51.8, 0.65],
  [56.1, 0.65],
  [56.1, 44.4],
  [54.9, 45.3],
  [50.4, 47.45],
  ...arc(47.7, 38.85, 8.6, Math.PI / 2, 4.05, 14),
  [42.4, 31.85],
  [42.4, 20.98],
  [0, 20.98],
]
export const MARC = [lobby.map(campusPoint)]
// From the garage side, keep both return flights north of the roof
// until they clear the parapet. The 22 m walking stop is on the path.
export const view = [1303, 9, 773, 1250.65, 6.3, 783.5]

// On foot, start one junction farther south, facing the entrance.
export const walkView = [1272.25, 2.2, 800, 1254.6, 4.65, 796.5]

export const stair = { toe: 57.2, run: 7.2, end: 47.8, z: 49.08, half: 1.13, height: 4.08, count: 24 }

// The straight outdoor flight returns to a door at the end of the
// curved balcony. No side entry over the rails or through the balcony.
export function marcFloor(x, z, previous, pad) {
  if (x < 1245 || x > 1257 || z < 804 || z > 809) return
  const dx = x - origin[0],
    dz = z - origin[1]
  const u = dx * c - dz * s,
    across = Math.abs(dx * s + dz * c - stair.z)
  if (u < stair.end - pad || u > stair.toe + pad || across > stair.half + pad) return
  if (across > stair.half - pad - 0.06 || u < stair.end + pad + 0.18) return null
  const h = stair.height * Math.min(1, Math.max(0, (stair.toe - u) / stair.run))
  return Math.abs(h - previous) <= 0.28 ? h : null
}
