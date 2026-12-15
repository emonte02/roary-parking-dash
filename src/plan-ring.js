export const rect = (x, z, u, v) => [
  [x, z],
  [x, v],
  [u, v],
  [u, z],
]

// Rotate the two diagonal health buildings into campus coordinates.
// Match the local model's yaw of -π/4 with south on the positive Z axis.
export function southeast([x, z], rings) {
  return rings.map((ring) => ring.map(([u, v]) => [x + (u - v) * Math.SQRT1_2, z + (u + v) * Math.SQRT1_2]))
}
