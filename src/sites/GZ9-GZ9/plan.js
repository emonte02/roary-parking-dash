// Open on all four sides. The walking index picks up the individual supports.
export const GZ9 = []
export const east = 543.83,
  south = 857.77,
  bearing = (41.5 * Math.PI) / 180,
  halfRoof = 3.84

const c = Math.cos(bearing),
  s = Math.sin(bearing)

// Cover the low edge on entry as well as the apex. Keep the running trail
// and the approach from the garden outside the eye-level zone.
export function gazeboEye(x, z) {
  const dx = x - east,
    dz = z - south
  return Math.max(Math.abs(dx * c + dz * s), Math.abs(dz * c - dx * s)) < halfRoof + 0.25
}
